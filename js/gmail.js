// Read-only Gmail access. Every request in this file is a GET, and only the one label is ever listed.
import { LABEL } from './config.js';
import { token, dropToken } from './auth.js';

const BASE = 'https://gmail.googleapis.com/gmail/v1/users/me/';
export class GmailError extends Error { constructor(kind, msg) { super(msg || kind); this.kind = kind; } }
const wait = ms => new Promise(r => setTimeout(r, ms));

async function api(path, params, tries = 0) {
  const t = token();
  if (!t) throw new GmailError('expired');
  let res;
  try {
    res = await fetch(BASE + path + (params ? '?' + new URLSearchParams(params) : ''), { headers: { Authorization: 'Bearer ' + t }, cache: 'no-store' });
  } catch { throw new GmailError('offline'); }
  if (res.ok) return res.json();
  if (res.status === 401) { dropToken(); throw new GmailError('expired'); }
  const err = (await res.json().catch(() => null))?.error;
  const why = err?.errors?.[0]?.reason || err?.status || '';
  if ((res.status === 429 || res.status >= 500 || /rateLimit/i.test(why)) && tries < 4) {
    await wait(2 ** tries * 700 + Math.random() * 300);
    return api(path, params, tries + 1);
  }
  if (/accessNotConfigured|SERVICE_DISABLED/i.test(why)) throw new GmailError('setup');
  if (res.status === 404) throw new GmailError('gone');
  if (/insufficient/i.test(why)) { dropToken(); throw new GmailError('expired'); }
  throw new GmailError('other', `Gmail error ${res.status}`);
}

export const profile = async () => (await api('profile')).emailAddress;

export async function labelId() {
  const { labels = [] } = await api('labels');
  const l = labels.find(l => l.name === LABEL) || labels.find(l => l.name.toLowerCase() === LABEL.toLowerCase());
  if (!l) throw new GmailError('nolabel');
  return l.id;
}

export async function listIds(label, since) {
  const ids = [];
  let pageToken;
  do {
    const p = { labelIds: label, q: `after:${Math.floor(since / 1000) - 1}`, maxResults: 500 };
    if (pageToken) p.pageToken = pageToken;
    const r = await api('messages', p);
    ids.push(...(r.messages || []).map(m => m.id));
    pageToken = r.nextPageToken;
  } while (pageToken);
  return ids;
}

const bytes = b64 => Uint8Array.from(atob(b64.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
export function decode(b64, charset) {
  const b = bytes(b64);
  try { return new TextDecoder('utf-8', { fatal: true }).decode(b); } catch {}
  try { return new TextDecoder(charset || 'windows-1252').decode(b); } catch { return new TextDecoder().decode(b); }
}
const header = (part, name) => part.headers?.find(h => h.name.toLowerCase() === name)?.value || '';
const flat = p => [p, ...(p.parts || []).flatMap(flat)];

export async function message(id) {
  const m = await api('messages/' + encodeURIComponent(id), { format: 'full' });
  const parts = flat(m.payload);
  const data = async p => p.body?.data || (p.body?.attachmentId
    ? (await api(`messages/${encodeURIComponent(id)}/attachments/${encodeURIComponent(p.body.attachmentId)}`)).data : '');
  const text = async type => {
    const p = parts.find(p => p.mimeType === type && !p.filename && (p.body?.data || p.body?.attachmentId));
    return p ? decode(await data(p), /charset="?([^";\s]+)/i.exec(header(p, 'content-type'))?.[1]) : '';
  };
  let html = await text('text/html');
  const plain = html ? '' : await text('text/plain');
  // Pictures carried inside the email itself (not remote) are stored with it.
  for (const p of parts) {
    const cid = header(p, 'content-id').replace(/^<|>$/g, '');
    if (!cid || !/^image\/(png|jpe?g|gif|webp)$/i.test(p.mimeType) || p.body?.size > 2e6 || !html.includes('cid:' + cid)) continue;
    const raw = (await data(p)).replace(/-/g, '+').replace(/_/g, '/');
    html = html.replaceAll('cid:' + cid, `data:${p.mimeType};base64,${raw}`);
  }
  return { id, from: header(m.payload, 'from'), subject: header(m.payload, 'subject'), date: +m.internalDate, html, plain, snippet: m.snippet || '' };
}
