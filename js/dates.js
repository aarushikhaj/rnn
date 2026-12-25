// Midnight on the same weekday last week. Calendar arithmetic, so clock changes don't shift it.
export const windowStart = (now = new Date()) =>
  new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7).getTime();

const midnight = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const fmt = (d, o) => new Intl.DateTimeFormat('en-US', o).format(d);

export const dayKey = ms => midnight(new Date(ms)).getTime();

export function dayLabel(key, now = new Date()) {
  const d = new Date(key);
  const ago = Math.round((midnight(now) - d) / 864e5);
  const weekday = fmt(d, { weekday: 'long' });
  const date = fmt(d, { month: 'short', day: 'numeric' }), short = fmt(d, { weekday: 'short' });
  if (ago <= 0) return ['Today', `${short}, ${date}`];
  if (ago === 1) return ['Yesterday', `${short}, ${date}`];
  return [ago === 7 ? `Last ${weekday}` : weekday, date];
}
export const time = ms => fmt(ms, { hour: 'numeric', minute: '2-digit' });
export const shortDate = ms => fmt(ms, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
export const longDate = ms => fmt(ms, { weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' });
