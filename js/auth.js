// Google sign-in by full-page redirect. Pop-ups are unreliable in iPhone Home Screen apps, so none are used.
// Google gives a browser-only app a pass that lasts about an hour, and no way to renew it silently.
import { CLIENT_ID } from './config.js';

const SCOPE = 'https://www.googleapis.com/auth/gmail.readonly';
const K = 'newsfeed.';
const get = k => { try { return JSON.parse(localStorage.getItem(K + k)); } catch { return null; } };
const set = (k, v) => v == null ? localStorage.removeItem(K + k) : localStorage.setItem(K + k, JSON.stringify(v));

export const account = {
  get email() { return get('email'); }, set email(v) { set('email', v); },
  get synced() { return get('synced'); }, set synced(v) { set('synced', v); },
};
export const token = () => { const t = get('token'); return t && t.until > Date.now() ? t.value : null; };
export const dropToken = () => set('token', null);
export const pending = () => { const p = get('pending'); return p && Date.now() - p.at < 36e5 ? p : null; };

export const redirectUri = () => new URL('./', location.href).href.split(/[?#]/)[0];

export function connect({ choose = false } = {}) {
  const state = [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join('');
  set('pending', { state, at: Date.now() });
  const q = new URLSearchParams({ client_id: CLIENT_ID, redirect_uri: redirectUri(), response_type: 'token', scope: SCOPE, state });
  if (choose) q.set('prompt', 'select_account');
  else if (account.email) q.set('login_hint', account.email);
  location.assign('https://accounts.google.com/o/oauth2/v2/auth?' + q);
}

function accept(r) {
  const p = pending();
  if (!p || r.state !== p.state) return { error: 'That sign-in code doesn’t match this app’s last sign-in. Please try again.' };
  set('pending', null);
  if (r.error) return { error: r.error === 'access_denied' ? 'Google sign-in was canceled, or this account isn’t allowed yet.' : `Google couldn’t sign you in (${r.error}).` };
  if (!r.scope?.split(' ').includes(SCOPE)) return { error: 'Gmail access wasn’t ticked. Sign in again and tick the box that lets RNN view your email.' };
  // End a minute early so a refresh never starts with a pass that is about to run out.
  set('token', { value: r.token, until: r.at + (r.ttl - 60) * 1000 });
  return { ok: true };
}

// Called once at launch: did we just come back from Google?
export function finishRedirect() {
  const h = new URLSearchParams(location.hash.slice(1));
  if (!h.has('access_token') && !(h.has('error') && h.has('state'))) return null;
  history.replaceState(null, '', redirectUri());
  const r = { token: h.get('access_token'), state: h.get('state'), scope: h.get('scope'), error: h.get('error'), ttl: +h.get('expires_in') || 3600, at: Date.now() };
  // iOS sometimes returns to Safari, whose storage is separate from the Home Screen app. Then the
  // sign-in we started isn't known here, and the result has to be carried across by copy and paste.
  if (pending()?.state !== r.state) return { handoff: btoa(JSON.stringify(r)) };
  return accept(r);
}

export function acceptCode(text) {
  try { return accept(JSON.parse(atob(text.trim()))); }
  catch { return { error: 'That isn’t a sign-in code. Go back to Safari and tap Copy again.' }; }
}
