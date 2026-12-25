import { CLIENT_ID, AUTO_IMAGES } from './config.js';
import { windowStart, dayKey, dayLabel, shortDate, longDate, time } from './dates.js';
import { clean, frame, preview, sender } from './clean.js';
import * as store from './store.js';
import * as auth from './auth.js';
import * as gmail from './gmail.js';
import { publication, logoOf } from './pubs.js';
import { pairFor } from './colors.js';
import { DAY_WIDTH } from './art.js';
import { samples, samplePictures, sampleLogo } from './sample.js';

const $ = id => document.getElementById(id);
const SAMPLE = !CLIENT_ID;
let tiles = [], syncing = null, problem = null, openId = null, feedScroll = 0, lastTry = 0, colors = null;
let sampleBodies = new Map(), sampleLive = false;

// The preview build carries its files inside the page; everywhere else they sit next to it.
const file = p => window.PREVIEW_FILES?.[p] || new URL(p, location.href).href;
const logo = t => t.pub ? file(logoOf(t.pub)) : SAMPLE ? sampleLogo(t.from) : null;
const tileOf = m => { const p = publication(m.from); return { ...basics(m), from: p?.name || sender(m.from), pub: p?.key || null }; };
const basics = m => ({ id: m.id, subject: m.subject.trim() || '(No subject)', date: m.date, preview: preview(m) });
const bodyOf = m => ({ html: m.html, plain: m.plain, snippet: m.snippet });

/* ---------- Feed ---------- */
function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

function paint() {
  const c = pairFor();
  if (colors?.[0] === c[0]) return;
  colors = c;
  document.documentElement.style.setProperty('--main', c[0]);
  document.documentElement.style.setProperty('--second', c[1]);
}

// A drawing is one or more flat shapes, each filled with one of today's colours.
function art(name, layers, cls) {
  const s = el('span', `art ${cls || name}`);
  s.setAttribute('aria-hidden', 'true');
  s.append(...[...layers].map(l => { const i = el('i', l); i.style.setProperty('--art', `var(--${name}-${l})`); return i; }));
  return s;
}

function dayHeading(k) {
  const [name, date] = dayLabel(k), last = name.startsWith('Last ');
  const h = el('h2'), word = name.replace('Last ', '').toLowerCase(), a = art(word, 'c', 'dayname');
  a.style.width = DAY_WIDTH[word] + 'px';
  h.append(a, el('span', 'vh', name + ', '), el('span', 'on', last ? 'last week, ' + date : date));
  return h;
}

function drawTile(t, i) {
  const b = el('button', 'tile'), m = el('span', 'pub'), src = logo(t);
  b.dataset.id = t.id;
  if (src) {
    const s = art('stamp', 'm'), img = el('img');
    img.src = src; img.alt = '';
    s.append(img); m.append(s);
  }
  m.append(el('b', '', t.from));
  b.append(art('tile' + (i % 4 + 1), 'm', 'edge'), m, el('h3', '', t.subject), el('p', '', t.preview));
  b.onclick = () => { history.pushState({ read: t.id }, ''); route(); };
  return b;
}

function drawFeed() {
  const since = windowStart(), days = new Map();
  for (const t of tiles.filter(t => t.date >= since).sort((a, b) => b.date - a.date)) {
    const k = dayKey(t.date);
    days.set(k, [...(days.get(k) || []), t]);
  }
  $('days').replaceChildren(...[...days].map(([k, list], d) => {
    const s = el('section', 'day'), g = el('div', 'tiles');
    g.append(...list.map((t, i) => drawTile(t, i + d)));
    if (list.length % 2) {
      const e = el('div', 'done');
      e.append(art('done', 'c', 'edge'), el('p', '', 'That’s all\nfor today!'), art('cup', 'cm'));
      g.append(e);
    }
    s.append(dayHeading(k), art('squiggle', 'c'), g);
    return s;
  }));
  if (!days.size && !syncing) $('days').append(el('p', 'empty', 'No newsletters since ' + dayLabel(since)[0] + '. New ones appear here once Gmail labels them “Newsletters”.'));
}

const MESSAGES = {
  offline: 'You’re offline. Your saved newsletters are all here.',
  nolabel: 'This Gmail account has no label called “Newsletters”.',
  setup: 'Gmail access isn’t switched on in your Google project yet.',
  storage: 'This phone couldn’t save some newsletters. It may be low on space.',
  other: 'Gmail didn’t answer properly. Try again in a minute.',
};

function drawStatus() {
  const live = SAMPLE ? sampleLive : !!auth.token();
  const at = auth.account.synced;
  const when = !at ? '' : dayKey(at) === dayKey(Date.now()) ? time(at) : shortDate(at);
  $('status').textContent = syncing ? 'Checking Gmail…' : SAMPLE ? 'Sample newsletters' : when ? `Updated ${when}` : '';
  $('refresh').hidden = !live;
  $('refresh').classList.toggle('busy', !!syncing);
  $('refresh').disabled = !!syncing;
  const ask = !live ? 'Reconnect to refresh' : problem === 'nolabel' ? 'Use a different account' : '';
  const text = problem?.text || MESSAGES[problem] || (live ? '' : 'Showing your saved newsletters.');
  $('notice').hidden = !!syncing && live || !text;
  $('notice-text').textContent = text;
  $('notice-button').hidden = !ask;
  $('notice-button').textContent = ask;
  $('paste').hidden = SAMPLE || live || !auth.pending();
}

function show(screen) { for (const id of ['feed', 'welcome', 'handoff', 'reader']) $(id).hidden = id !== screen; }

function home() {
  const fresh = !SAMPLE && !auth.token() && !auth.account.synced && !tiles.length;
  paint();
  show(fresh ? 'welcome' : 'feed');
  if (fresh) {
    $('welcome-error').textContent = problem?.text || '';
    const standalone = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
    $('install-tip').hidden = standalone || !/iPhone|iPad/.test(navigator.userAgent);
    // The paste box is shared between both screens.
    $('signin').after($('paste'));
  } else { $('notice').after($('paste')); drawFeed(); }
  drawStatus();
}

/* ---------- Keeping saved newsletters up to date ---------- */
async function expire() {
  const since = windowStart(), old = tiles.filter(t => t.date < since).map(t => t.id);
  if (!old.length) return;
  tiles = tiles.filter(t => t.date >= since);
  if (!SAMPLE) await store.remove(old).catch(() => {});
}

async function sync() {
  lastTry = Date.now();
  const label = await gmail.labelId();
  const email = await gmail.profile();
  if (auth.account.email && auth.account.email !== email) { await store.clear(); tiles = []; }
  auth.account.email = email;
  const since = windowStart(), have = new Set(tiles.map(t => t.id));
  const todo = (await gmail.listIds(label, since)).filter(id => !have.has(id));
  let failed = null, drawn = 0;
  const worker = async () => {
    for (let id; !failed && (id = todo.shift());) {
      try {
        const m = await gmail.message(id);
        if (m.date < since) continue;
        const t = tileOf(m);
        try { await store.save(t, bodyOf(m)); } catch { throw new gmail.GmailError('storage'); }
        tiles.push(t);
        if (Date.now() - drawn > 600) { drawn = Date.now(); drawFeed(); }
      } catch (e) { if (e.kind !== 'gone') failed = e; }
    }
  };
  await Promise.all([1, 2, 3, 4, 5].map(worker));
  if (failed) throw failed;
  auth.account.synced = Date.now();
}

function refresh() {
  if (syncing) return syncing;
  problem = null;
  syncing = (SAMPLE ? new Promise(r => setTimeout(r, 900)) : sync())
    .catch(e => { problem = e.kind === 'expired' ? null : MESSAGES[e.kind] ? e.kind : 'other'; if (!e.kind) console.error(e); })
    .finally(async () => { syncing = null; await expire(); openId ? drawFeed() : home(); drawStatus(); });
  drawStatus();
  return syncing;
}

function connect(opts) {
  if (SAMPLE) { sampleLive = true; return refresh(); }
  if (!navigator.onLine) { problem = 'offline'; return drawStatus(); }
  auth.connect(opts);
}

/* ---------- Reading view ---------- */
let current = null;

// A new frame each time: changing an existing one would add a step to the browser's Back history.
function newFrame(content) {
  const f = $('body').cloneNode();
  if (content) f.srcdoc = content; else f.removeAttribute('srcdoc');
  $('body').replaceWith(f);
  return f;
}

function drawBody(images) {
  const { html, remote } = clean(current, images);
  let from = 0;
  try { from = $('body').contentWindow.scrollY; } catch {}
  // Sample pictures are drawn in the app itself, so the preview works without a network.
  const shown = SAMPLE && images ? html.replace(/https:\/\/pictures\.example\/([\w-]+)/g, (_, k) => samplePictures[k]) : html;
  const f = newFrame(frame(shown, images, current.top, colors, file));
  if (images && from) f.onload = () => { try { f.contentWindow.scrollTo(0, from); } catch {} };
  $('images').hidden = images || !remote;
  $('images-text').textContent = remote === 1 ? '1 image blocked' : `${remote} images blocked`;
}

async function read(id) {
  const t = tiles.find(t => t.id === id);
  if (!t) { history.replaceState(null, ''); openId = null; return home(); }
  if (openId !== id) feedScroll = scrollY;
  openId = id;
  const b = SAMPLE ? sampleBodies.get(id) : await store.body(id).catch(() => null);
  if (openId !== id) return;
  paint();
  const top = { from: t.from, subject: t.subject, date: longDate(t.date), logo: logo(t) };
  current = b ? { ...b, subject: t.subject, top } : { top, plain: 'This newsletter could not be opened from this phone’s storage.' };
  drawBody(AUTO_IMAGES && (SAMPLE || navigator.onLine)); // offline: keep the button, for when there is a connection again
  show('reader');
  $('back').focus({ preventScroll: true });
}

function route() {
  const id = history.state?.read;
  if (id) return read(id);
  const was = openId;
  openId = current = null;
  newFrame('');
  home();
  if (was) {
    scrollTo(0, feedScroll);
    document.querySelector(`.tile[data-id="${CSS.escape(was)}"]`)?.focus({ preventScroll: true });
  }
}

/* ---------- Start ---------- */
$('back').onclick = () => history.back();
$('images-button').onclick = () => {
  if (!navigator.onLine && !SAMPLE) { $('images-text').textContent = 'Images need an internet connection'; return; }
  drawBody(true);
};
$('refresh').onclick = refresh;
$('signin').onclick = () => connect();
$('notice-button').onclick = () => connect({ choose: problem === 'nolabel' });
$('paste-input').oninput = e => {
  const v = e.target.value;
  if (v.length < 20) return;
  e.target.value = '';
  const r = auth.acceptCode(v);
  problem = r.error ? { text: r.error } : null;
  home();
  if (r.ok) refresh();
};
$('handoff-copy').onclick = async () => {
  try { await navigator.clipboard.writeText($('handoff-code').value); $('handoff-copy').textContent = 'Copied. Now open RNN'; }
  catch { $('handoff-code').select(); $('handoff-copy').textContent = 'Press and hold the code to copy it'; }
};
addEventListener('popstate', route);

async function wake() {
  if (document.hidden || !$('handoff').hidden) return;
  await expire();
  if (!openId) home();
  if (!SAMPLE && auth.token() && navigator.onLine && Date.now() - lastTry > 5 * 6e4) refresh();
}
document.addEventListener('visibilitychange', wake);
addEventListener('pageshow', e => { if (e.persisted) wake(); });
setInterval(wake, 6e4);

async function start() {
  if ('serviceWorker' in navigator && !window.PREVIEW_FILES) navigator.serviceWorker.register('sw.js').catch(() => {});
  if (SAMPLE) {
    const list = samples();
    tiles = list.map(tileOf);
    sampleBodies = new Map(list.map(m => [m.id, m]));
    return route();
  }
  const back = auth.finishRedirect();
  if (back?.handoff) { $('handoff-code').value = back.handoff; return show('handoff'); }
  if (back?.error) problem = { text: back.error };
  tiles = await store.tiles().catch(() => []);
  await expire();
  navigator.storage?.persist?.().catch(() => {});
  route();
  if (auth.token()) refresh();
}
start();
