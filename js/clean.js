// Turns an email's HTML into plain, safe reading markup.
//  1. Parsed in an inert document: nothing runs and nothing loads.
//  2. The sender's layout, styling, hidden text and tracking pixels are removed.
//  3. DOMPurify has the final word on what survives, using a short allow-list.
//  4. It is shown in a sandboxed frame with scripts off and its own policy, which allows remote images only when the app asks for them.
import DOMPurify from '../vendor/purify.js';

const BLANK = /[\s\u00a0\u00ad\u034f\u061c\u180e\u200b-\u200f\u2060-\u2064\ufeff\u2007]+/g;
const bare = s => (s || '').replace(BLANK, ' ').trim();
const BLOCK = new Set('ADDRESS ARTICLE ASIDE BLOCKQUOTE BR CENTER DD DIV DL DT FIGURE FIGCAPTION FOOTER H1 H2 H3 H4 H5 H6 HEADER HR LI MAIN OL P PRE SECTION TABLE TBODY TD TH TR UL'.split(' '));
const DROP = 'script,style,link,meta,base,title,head,template,noscript,iframe,object,embed,svg,math,form>input,input,button,select,textarea,video,audio,source,map,[hidden]';
const ALLOW = {
  ALLOWED_TAGS: 'a abbr b blockquote br code del div em figure figcaption h1 h2 h3 h4 h5 h6 hr i img ins li mark ol p pre s section small span strong sub sup table tbody td tfoot th thead tr u ul'.split(' '),
  ALLOWED_ATTR: ['href', 'src', 'alt', 'width', 'target', 'rel', 'class', 'colspan', 'rowspan', 'start', 'dir', 'lang'],
  ALLOW_DATA_ATTR: false, ALLOW_ARIA_ATTR: false,
};
const px = v => /^\s*[\d.]+(px)?\s*$/.test(v || '') ? parseFloat(v) : NaN;

function rename(el, tag) {
  const n = el.ownerDocument.createElement(tag);
  if (el.className) n.className = el.className;
  if (el.dir) n.dir = el.dir;
  n.append(...el.childNodes);
  el.replaceWith(n);
}

// Newsletters use tables for layout. Only small grids of short text are treated as real tables.
function isData(t) {
  if (t.querySelector('table,img,h1,h2,h3,.ph') || t.rows.length < 2) return false;
  const n = t.rows[0].cells.length;
  return n > 1 && [...t.rows].every(r => r.cells.length === n && [...r.cells].every(c => bare(c.textContent).length < 60));
}

function tidy(html, images) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const all = s => [...doc.body.querySelectorAll(s)];
  let remote = 0;
  all(DROP).forEach(e => e.remove());
  all('*').forEach(e => { e.removeAttribute('class'); e.removeAttribute('id'); });

  for (const e of all('[style]')) {
    const s = e.style;
    if (s.display === 'none' || s.visibility === 'hidden' || s.maxHeight === '0px' || /mso-hide\s*:\s*all/i.test(e.getAttribute('style'))) e.remove();
  }
  for (const i of all('img')) {
    const src = (i.getAttribute('src') || '').trim();
    const w = px(i.getAttribute('width')) || px(i.style.width), h = px(i.getAttribute('height')) || px(i.style.height);
    const alt = bare(i.getAttribute('alt'));
    if (w <= 3 || h <= 3 || +i.getAttribute('width') === 0 && i.hasAttribute('width')) { i.remove(); continue; } // tracking pixels and spacers
    if (/^data:image\/(png|jpe?g|gif|webp);/i.test(src)) continue;
    const far = /^(https?:)?\/\//i.test(src);
    if (far) remote++;
    if (far && images) { i.setAttribute('src', src.replace(/^(https?:)?\/\//i, 'https://')); continue; }
    if (!alt && (!far || w <= 48)) { i.remove(); continue; }
    const ph = doc.createElement('span');
    ph.className = w <= 48 ? 'ph tiny' : 'ph';
    ph.textContent = alt || 'Image';
    i.replaceWith(ph);
  }
  // Keep the sender's emphasis, but not their fonts, sizes or colours.
  for (const e of all('[style]')) {
    if (e.closest('h1,h2,h3,h4,h5,h6')) continue;
    const size = px(e.style.fontSize), text = bare(e.textContent);
    if (!text) continue;
    if (size >= 20 && text.length < 140 && !e.querySelector('p,div,table,ul,ol,h1,h2,h3,h4')) {
      let b = e;
      while (!BLOCK.has(b.tagName) && b.parentElement !== doc.body && bare(b.parentElement.textContent) === text) b = b.parentElement;
      b.classList.add('h');
    } else if (size && size <= 12) e.classList.add('sm');
    if (/^(bold|bolder|[6-9]00)$/.test(e.style.fontWeight) && !BLOCK.has(e.tagName)) e.classList.add('b');
  }
  for (const t of all('table').reverse()) {
    if (isData(t)) { const w = doc.createElement('div'); w.className = 'data'; t.replaceWith(w); w.append(t); continue; }
    const rows = [...t.rows], cells = rows.flatMap(r => [...r.cells]);
    const groups = [...t.children].filter(c => /^(TBODY|THEAD|TFOOT|CAPTION|COLGROUP)$/.test(c.tagName));
    cells.forEach(c => rename(c, 'div')); rows.forEach(r => rename(r, 'div'));
    groups.forEach(g => g.tagName === 'COLGROUP' ? g.remove() : rename(g, 'div'));
    rename(t, 'div');
  }
  all('center,font').forEach(e => rename(e, e.tagName === 'FONT' ? 'span' : 'div'));
  for (const a of all('a')) {
    if (!/^\s*(https?:|mailto:|tel:)/i.test(a.getAttribute('href') || '')) a.removeAttribute('href');
    else { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
  }
  for (const e of all('*').reverse()) {
    if (!/^(IMG|BR|HR|TD|TH|TR)$/.test(e.tagName) && !bare(e.textContent) && !e.querySelector('img,hr')) {
      if (e.querySelector('br') && !BLOCK.has(e.tagName)) e.replaceWith(doc.createElement('br')); else e.remove();
    }
  }
  for (const b of all('br+br+br')) b.remove();
  return { root: doc.body, remote };
}

const letters = s => (s || '').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
const esc = s => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const fromPlain = t => t.replace(/\r/g, '').split(/\n\s*\n/).map(p => '<p>' + p.split(/(https?:\/\/[^\s<>"]+)/).map((s, i) =>
  i % 2 ? `<a href="${esc(s)}">${esc(s)}</a>` : esc(s).replace(/\n/g, '<br>')).join('') + '</p>').join('');
const source = m => m.html || fromPlain(m.plain || m.snippet || '');

export function clean(m, images = false) {
  const { root, remote } = tidy(source(m), images);
  // The reading view already shows the subject, so don't repeat it when it opens the email.
  const first = root.querySelector('h1,h2,.h');
  if (first && letters(m.subject) && letters(first.textContent) === letters(m.subject) && !first.querySelector('img')) first.remove();
  return { html: DOMPurify.sanitize(root.innerHTML, ALLOW), remote };
}

function lines(root) {
  const out = ['']; 
  (function walk(n) {
    if (n.nodeType === 3) out[out.length - 1] += n.data;
    if (n.nodeType !== 1 || n.classList.contains('ph')) return;
    const b = BLOCK.has(n.tagName);
    if (b) out.push('');
    n.childNodes.forEach(walk);
    if (b) out.push('');
  })(root);
  return out.map(bare).filter(Boolean);
}

const FURNITURE = /\b(view|read|open|see|having trouble|click here)\b.{0,40}\b(browser|online|web|app)\b|unsubscribe|forwarded this|was this email|manage (your )?preferences|^(sign up|subscribe|share|read more|advertisement|sponsored)\b.{0,20}$/i;

// First real sentences of the email, word for word.
export function preview(m) {
  const skip = [letters(m.subject), letters(m.from)];
  const good = lines(tidy(source(m), false).root).filter(l => /\p{L}/u.test(l) && !(l.length < 140 && FURNITURE.test(l)) && !skip.includes(letters(l)));
  const start = Math.max(0, good.findIndex(l => l.length >= 50));
  let t = good.slice(start).join(' ');
  if (!t) t = bare(new DOMParser().parseFromString(m.snippet || '', 'text/html').body.textContent);
  return t.length > 240 ? t.slice(0, 240).replace(/\s+\S*$/, '') + '…' : t;
}

export function sender(from) {
  const name = from.replace(/<[^>]*>\s*$/, '').trim().replace(/^"(.*)"$/, '$1').replace(/\\(.)/g, '$1').trim();
  return name || /<([^>]+)>/.exec(from)?.[1] || from || 'Unknown sender';
}

const CSS = `
:root{color-scheme:light;--line:color-mix(in srgb,var(--main) 28%,transparent);--soft:color-mix(in srgb,var(--main) 78%,#7a6a55)}
html{background:transparent;-webkit-text-size-adjust:100%}
body{margin:0;padding:6px max(18px,calc(50vw - 330px)) calc(64px + env(safe-area-inset-bottom));color:#241c2b;font:18px/1.6 "PT Serif",Georgia,serif;overflow-wrap:break-word}
main{overflow-x:clip}
#top{margin-bottom:22px;color:var(--main)}
#top h1{margin:12px 0 10px;font-size:clamp(27px,7.4vw,38px);line-height:1.14;font-weight:700;letter-spacing:-.01em;text-wrap:balance}
.from{display:flex;align-items:center;gap:10px;font-size:17px;line-height:1.2}
.stamp{position:relative;flex:none;width:46px;height:46px;display:grid;place-items:center}
.stamp i{position:absolute;inset:0;background:var(--main)}
.stamp img{width:31px;height:31px;object-fit:contain;margin:0;border-radius:0}
.date{margin:0 0 12px;font:14px/1.3 "Short Stack",cursive}
.wave{display:block;height:12px;background:var(--second)}
main p,main ul,main ol,blockquote,pre,figure,.data{margin:0 0 1em}
main :is(h1,h2,h3,h4,h5,h6,.h){font-size:23px;line-height:1.22;font-weight:700;margin:1.35em 0 .45em;color:var(--main)}
main :is(h3,h4,h5,h6){font-size:20px}
.h *{font-size:inherit}
main>:first-child,main>:first-child .h:first-child{margin-top:0}
main a{color:var(--second);text-underline-offset:.16em;text-decoration-thickness:1px}
main a:not([href]){color:inherit}
main img{max-width:100%;height:auto;border-radius:3px;vertical-align:middle}
main img:not([width]),main img[width^='3'],main img[width^='4'],main img[width^='5'],main img[width^='6']{margin:.4em 0 .8em}
.ph{display:block;margin:.6em 0 1em;padding:20px 16px;border:1.5px dashed var(--second);border-radius:4px;color:var(--soft);font-size:15px;line-height:1.4;text-align:center}
.ph.tiny{display:inline-block;margin:2px;padding:2px 8px;font-size:14px}
.b{font-weight:700}.sm,small{font-size:15px;color:var(--soft)}main .sm a{color:inherit}
blockquote{padding-left:1em;border-left:2px solid var(--second);margin-left:0;margin-right:0}
ul,ol{padding-left:1.3em}li{margin:.35em 0}
hr{border:0;border-top:1px solid var(--line);margin:1.8em 0}
pre{white-space:pre-wrap;font-size:15px}
.data{overflow-x:auto}table{border-collapse:collapse;width:100%;font-size:16px;line-height:1.35}
td,th{text-align:left;padding:8px 14px 8px 0;border-bottom:1px solid var(--line);vertical-align:top}`;

const EXT = 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF';
const FACES = [['serif', 'PT Serif', 'font-weight:400'], ['serif-bold', 'PT Serif', 'font-weight:700'], ['serif-italic', 'PT Serif', 'font-weight:400;font-style:italic'],
  ['serif-ext', 'PT Serif', 'font-weight:400;unicode-range:' + EXT], ['serif-bold-ext', 'PT Serif', 'font-weight:700;unicode-range:' + EXT], ['stack', 'Short Stack', '']];

// `file` turns one of the app's own paths into an address the frame can load.
export function frame(html, images, top, colors, file) {
  const policy = `default-src 'none'; style-src 'unsafe-inline'; font-src ${location.origin} data:; img-src ${location.origin} data:${images ? ' https:' : ''}`;
  const mask = n => `-webkit-mask:url("${file(`art/${n}.webp`)}") 0 0/100% 100% no-repeat;mask:url("${file(`art/${n}.webp`)}") 0 0/100% 100% no-repeat`;
  const css = FACES.map(([f, name, more]) => `@font-face{font-family:"${name}";src:url("${file(`fonts/${f}.woff2`)}") format("woff2");${more}}`).join('') +
    `:root{--main:${colors[0]};--second:${colors[1]}}` + CSS + `.stamp i{${mask('stamp-m')}}.wave{${mask('squiggle-c')}}`;
  const stamp = top.logo ? `<span class="stamp"><i></i><img src="${esc(top.logo)}" alt=""></span>` : '';
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta http-equiv="Content-Security-Policy" content="${policy}"><meta name="referrer" content="no-referrer"><style>${css}</style></head><body><header id="top"><div class="from">${stamp}<span>${esc(top.from)}</span></div><h1>${esc(top.subject)}</h1><p class="date">${esc(top.date)}</p><i class="wave"></i></header><main>${html}</main></body></html>`;
}
