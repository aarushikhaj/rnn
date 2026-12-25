// End-to-end checks against a stand-in for Google and Gmail. Run: node tests/check.mjs
import { createRequire } from 'node:module';
import http from 'node:http';
import fs from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = new URL('..', import.meta.url).pathname;
const types = { html: 'text/html', js: 'text/javascript', css: 'text/css', woff2: 'font/woff2', png: 'image/png', webmanifest: 'application/manifest+json', webp: 'image/webp', svg: 'image/svg+xml' };
const srv = http.createServer((q, r) => {
  let f = new URL(q.url, 'http://x').pathname.replace('/feed/', '') || 'index.html';
  if (!fs.existsSync(root + f)) { r.writeHead(404); return r.end(); }
  let b = fs.readFileSync(root + f);
  if (f === 'js/config.js') b = String(b).replace(/CLIENT_ID = '.*'/, "CLIENT_ID = 'test-client'").replace(/AUTO_IMAGES = \w+/, 'AUTO_IMAGES = ' + auto);
  r.writeHead(200, { 'content-type': types[f.split('.').pop()] || 'text/plain' }); r.end(b);
}).listen(0);
const URL_ = `http://localhost:${srv.address().port}/feed/`;
let bad = 0, auto = false; // most checks run with tap-to-load, the stricter setting
const ok = (c, n) => { console.log(c ? 'pass' : 'FAIL', n); if (!c) bad++; };

const day = 864e5, now = Date.now();
const midnight = n => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate() - n).getTime(); };
const b64 = s => Buffer.from(s).toString('base64url');
const EVIL = `<style>@import url(https://evil.test/a.css)</style><body background="https://evil.test/bg.png" onload="top.PWN=1">
<div style="display:none">SECRET PREHEADER</div><p style="background:url(https://evil.test/css.png)">Hello <b>readers</b>, this sentence is the real opening line of the newsletter today.</p>
<img src=x onerror="top.PWN=1"><script>top.PWN=1</script><svg onload="top.PWN=1"></svg><a href="javascript:top.PWN=1" id="js">click</a><a href="https://good.test/">good link</a>
<form action="https://evil.test"><input name=q></form><iframe src="https://evil.test/f"></iframe>
<img src="http://pics.test/one.png" width="400" alt="A picture"><img src="https://pics.test/pixel.gif" width="1" height="1"><img srcset="https://evil.test/set.png 2x" src="//pics.test/two.png" alt="Second"><img src="cid:inline1" alt="inline">
<table><tr><td>Name</td><td>Score</td></tr><tr><td>Ann</td><td>9</td></tr></table><math><mtext></form><form><mglyph><style></math><img src onerror=top.PWN=1>`;
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
const msgs = {
  evil: { internalDate: now - 6e4, payload: { mimeType: 'multipart/related', headers: [{ name: 'From', value: '"Evil, Inc." <a@evil.test>' }, { name: 'Subject', value: '<img src=x onerror=top.PWN=1> Hi' }], parts: [
    { mimeType: 'text/html', headers: [], body: { data: b64(EVIL) } }, { mimeType: 'image/png', filename: 'a.png', headers: [{ name: 'Content-ID', value: '<inline1>' }], body: { attachmentId: 'att', size: 70 } }] } },
  latin: { internalDate: midnight(2) + 36e5, payload: { mimeType: 'text/plain', headers: [{ name: 'From', value: 'plain@x.test' }, { name: 'Subject', value: 'Plain' }, { name: 'Content-Type', value: 'text/plain; charset=iso-8859-1' }], body: { data: Buffer.from('Caf\xe9 news <b>not bold</b> https://x.test/a?b=1&c=2 and some more words to read', 'latin1').toString('base64url') } } },
  edge: { internalDate: midnight(7), payload: { mimeType: 'text/html', headers: [{ name: 'From', value: 'Edge <e@x.test>' }, { name: 'Subject', value: 'Exactly a week' }], body: { data: b64('<p>First minute of the window.</p>') } } },
  old: { internalDate: midnight(7) - 1000, payload: { mimeType: 'text/html', headers: [{ name: 'From', value: 'Old <e@x.test>' }, { name: 'Subject', value: 'Too old' }], body: { data: b64('<p>old</p>') } } },
};
let gmail = [], remote = [], mode = 'ok', labels = [{ id: 'L1', name: 'Newsletters' }, { id: 'INBOX', name: 'INBOX' }], authUrl, returnTo = 'state';
const browser = await chromium.launch();
async function fresh() {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.route(u => !u.href.startsWith(URL_), async r => {
    const u = new URL(r.request().url());
    if (u.host === 'accounts.google.com') {
      authUrl = u;
      const h = new URLSearchParams({ access_token: 'tok', expires_in: 3599, scope: u.searchParams.get('scope'), state: returnTo === 'state' ? u.searchParams.get('state') : returnTo });
      return r.fulfill({ contentType: 'text/html', body: `<script>location.replace(${JSON.stringify(u.searchParams.get('redirect_uri') + '#' + h)})</script>` });
    }
    if (u.host === 'gmail.googleapis.com') {
      const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
      if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 204, headers: cors });
      gmail.push([r.request().method(), u]);
      const send = (j, status = 200) => r.fulfill({ status, json: j, headers: cors });
      if (mode === '401') return send({ error: { code: 401 } }, 401);
      const p = u.pathname.split('/me/')[1];
      if (p === 'labels') return send({ labels });
      if (p === 'profile') return send({ emailAddress: 'me@x.test' });
      if (p === 'messages') return send(u.searchParams.get('pageToken') ? { messages: [{ id: 'edge' }, { id: 'old' }] } : { messages: [{ id: 'evil' }, { id: 'latin' }], nextPageToken: 'n' });
      if (p.includes('/attachments/')) return send({ data: PNG.toString('base64url') });
      return send({ id: p.split('/')[1], ...msgs[p.split('/')[1]] });
    }
    remote.push(u.href);
    return r.fulfill({ contentType: 'image/png', body: PNG });
  });
  ctx.setDefaultTimeout(6000);
  const page = await ctx.newPage();
  page.on('pageerror', e => ok(false, 'page error: ' + e.message));
  await page.goto(URL_);
  return { ctx, page };
}
// Publication names and daily colours
const { publication } = await import('../js/pubs.js'), { pairFor } = await import('../js/colors.js');
const who = f => publication(f)?.key;
ok(who('Nick C <boilingfrogs@thedispatch.com>') === 'td' && who('"Morning Brew" <crew@morningbrew.com>') === 'mb' && who('A Writer <hi@internationalintrigue.io>') === 'ii' && who('BBC News <x@email.bbc.com>') === 'bbc' && who('Al Jazeera <n@aljazeera.com>') === 'aj', 'the five publications are recognised, even under a writer’s name');
ok(!who('The Columbus Dispatch <x@dispatch.test>') && !who('Bob <bob@notthedispatch.com>'), 'similar names are not mistaken for them');
const pairs = Array.from({ length: 21 }, (_, i) => pairFor(new Date(2027, 2, 1 + i, 23)).join());
ok(new Set(pairs).size === 20 && pairs[0] === pairs[20] && pairFor(new Date(2027, 2, 1, 0)).join() === pairs[0], 'colours change every day and come round after 20');
const { ctx, page } = await fresh();
const body = page.frameLocator('#body');

ok(await page.isVisible('#signin'), 'first run asks you to sign in');
await page.click('#signin');
await page.waitForSelector('.tile >> nth=2');
await page.waitForFunction(() => document.querySelector('#status').textContent.startsWith('Updated'));
ok(authUrl.searchParams.get('scope') === 'https://www.googleapis.com/auth/gmail.readonly', 'asks Google only for read-only Gmail');
ok(page.url() === URL_, 'sign-in pass is removed from the address');
ok(await page.locator('.tile').count() === 3, 'shows 3 tiles across two result pages; the too-old email is left out');
ok(gmail.every(([m]) => m === 'GET'), 'every Gmail request is read-only');
ok(gmail.filter(([, u]) => u.pathname.endsWith('/messages')).every(([, u]) => u.searchParams.get('labelIds') === 'L1'), 'only the Newsletters label is listed');
const pv = await page.locator('.tile p').first().textContent();
ok(pv.startsWith('Hello readers, this sentence') && !pv.includes('SECRET'), 'preview is the email’s own visible text');
ok((await page.locator('.day h2').allTextContents())[2].startsWith('Last '), 'oldest day is the same weekday last week');
ok(await page.locator('.tile h3').first().textContent() === '<img src=x onerror=top.PWN=1> Hi', 'subject is shown as text');
ok(await page.locator('.done').count() === 3 && await page.locator('.tile time').count() === 0, 'odd days end with the sign-off tile, and tiles carry no time');

await page.locator('.tile').first().click();
await body.locator('text=Hello').waitFor();
await page.waitForTimeout(500);
ok(remote.length === 0, 'nothing remote is loaded before tapping: ' + remote);
ok(await page.evaluate(() => window.PWN) === undefined, 'hostile email runs no code');
ok(await body.locator('script,style:not(head style),main .stamp,form,input,iframe,svg,[onerror],[style],a[href^=javascript]').count() === 0, 'hostile markup is gone');
ok(await body.locator('img[src^="data:image/png"]').count() === 1, 'picture attached to the email is shown');
ok(await body.locator('.data table').count() === 1, 'small real tables are kept');
ok((await page.textContent('#images-text')) === '2 images blocked', 'counts blocked images, not trackers');
await page.click('#images-button');
for (let i = 0; i < 50 && remote.length < 2; i++) await page.waitForTimeout(100);
await page.waitForTimeout(500);
ok(remote.length === 2 && remote.every(u => /^https:\/\/pics.test\/(one|two)/.test(u)), 'tapping loads the pictures only: ' + remote);
ok(await page.evaluate(() => { const f = document.querySelector('#body'), w = f.contentWindow, d = w.document; for (let i = 0; i < 60; i++) d.querySelector('main').append(Object.assign(d.createElement('p'), { textContent: 'line ' + i })); w.scrollTo(0, 1e6); const last = d.querySelector('main').lastElementChild.getBoundingClientRect(), box = f.getBoundingClientRect(); return box.top + last.bottom <= innerHeight && box.bottom <= innerHeight + 1 && d.documentElement.scrollWidth <= w.innerWidth; }), 'after loading images you can scroll to the very end');
const [popup] = await Promise.all([ctx.waitForEvent('page'), body.locator('text=good link').click()]);
ok(popup.url().startsWith('https://good.test'), 'links open outside the reader'); await popup.close();
await page.click('#back');
ok(await page.locator('.tile').first().waitFor({ timeout: 5000 }).then(() => true, () => false), 'Back returns to the feed');
ok((await page.locator('.tile p').nth(1).textContent()).startsWith('Café news <b>not bold</b>'), 'older text encodings are read properly');

// Offline
await page.evaluate(() => navigator.serviceWorker.ready); await page.waitForTimeout(500);
srv.closeAllConnections(); await ctx.setOffline(true);
await page.reload();
await page.waitForSelector('.tile');
await page.locator('.tile').nth(1).click();
await body.locator('text=Café').waitFor();
ok(true, 'opens and reads saved newsletters offline');
await page.click('#back'); await ctx.setOffline(false);

// Expired
mode = '401';
await page.evaluate(() => { const t = JSON.parse(localStorage['newsfeed.token']); localStorage['newsfeed.token'] = JSON.stringify(t); });
await page.reload(); await page.waitForSelector('text=Reconnect to refresh');
ok(await page.locator('.tile').count() === 3, 'expired access keeps newsletters and offers Reconnect to refresh');
mode = 'ok';
await page.click('text=Reconnect to refresh'); await page.waitForSelector('#refresh:not([disabled])');
ok(authUrl.searchParams.get('login_hint') === 'me@x.test' && await page.isHidden('#notice'), 'reconnecting works and remembers the account');

// Aging out
await page.clock.install({ time: new Date(midnight(-1) + 9 * 36e5) });
await page.evaluate(() => localStorage.removeItem('newsfeed.token'));
await page.reload(); await page.waitForSelector('.tile');
const left = await page.evaluate(() => new Promise(r => { indexedDB.open('newsfeed').onsuccess = e => { const t = e.target.result.transaction(['tiles', 'bodies']); const a = t.objectStore('tiles').getAllKeys(), b = t.objectStore('bodies').getAllKeys(); t.oncomplete = () => r([a.result, b.result]); }; }));
ok(JSON.stringify(left) === '[["evil","latin"],["evil","latin"]]', 'next day, the oldest is removed from the phone: ' + JSON.stringify(left));
ok(gmail.every(([m]) => m === 'GET'), 'still only read-only requests');

// Pictures load by themselves
auto = true; remote = [];
const self = await fresh();
await self.page.goto(URL_); await self.page.click('#signin'); await self.page.waitForSelector('.tile'); await self.page.waitForSelector('#refresh:not([disabled])');
await self.page.waitForTimeout(500);
ok(remote.length === 0, 'the feed itself loads no pictures: ' + remote);
await self.page.locator('.tile').first().click();
for (let i = 0; i < 50 && remote.length < 2; i++) await self.page.waitForTimeout(100);
await self.page.waitForTimeout(500);
ok(remote.length === 2 && remote.every(u => /^https:\/\/pics.test\/(one|two)/.test(u)) && await self.page.isHidden('#images'), 'opening loads the pictures only, never trackers: ' + remote);
ok(await self.page.evaluate(() => window.PWN) === undefined, 'hostile email still runs no code');
await self.page.evaluate(() => navigator.serviceWorker.ready);
await self.page.click('#back'); await self.page.locator('.tile').first().waitFor();
await self.ctx.setOffline(true); await self.page.locator('.tile').first().click(); await self.page.frameLocator('#body').locator('text=Hello').waitFor();
ok(await self.page.isVisible('#images-button'), 'offline, the text opens and Load images is offered');
await self.ctx.setOffline(false); auto = false; remote = [];

// iPhone returns to Safari instead of the Home Screen app
const app = await fresh(), safari = await fresh();
await app.ctx.route('https://accounts.google.com/**', r => { authUrl = new URL(r.request().url()); return r.abort(); });
authUrl = null; await app.page.click('#signin'); for (let i = 0; i < 50 && !authUrl; i++) await app.page.waitForTimeout(100);
const st = authUrl.searchParams.get('state');
await safari.page.goto(URL_ + '#' + new URLSearchParams({ access_token: 'tok', expires_in: 3599, scope: 'https://www.googleapis.com/auth/gmail.readonly', state: st }));
await safari.page.reload().catch(() => {});
await safari.page.waitForSelector('#handoff:not([hidden])').catch(() => {});
const code = await safari.page.inputValue('#handoff-code');
await app.page.goto(URL_); await app.page.waitForSelector('#paste-input');
await app.page.fill('#paste-input', btoa(JSON.stringify({ state: 'forged', token: 'x', scope: 'gmail' })));
ok((await app.page.textContent('#welcome-error')).includes('doesn’t match') && await app.page.isVisible('#paste-input'), 'a code from another sign-in is refused');
await app.page.fill('#paste-input', code);
await app.page.waitForSelector('.tile');
ok(true, 'copy-and-paste fallback signs the Home Screen app in');

labels = [];
const none = await fresh(); await none.page.click('#signin');
await none.page.waitForSelector('text=no label called');
ok(await none.page.isVisible('text=Use a different account'), 'missing label is explained');

await browser.close(); srv.close();
console.log(bad ? `${bad} FAILED` : 'All checks passed'); process.exit(bad ? 1 : 0);
