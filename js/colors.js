// Twenty pairs, one per day by the phone's date, then round again. First colour: letters, outlines, subjects. Second: tagline, day names, doodles.
const PAIRS = [
  ['#3a0d63', '#b3470f'], ['#b3261e', '#1f3a8a'], ['#17452c', '#d6457f'], ['#a84300', '#0b7f80'], ['#2b2b33', '#bd7400'],
  ['#b0185a', '#6f7a12'], ['#14275e', '#d95f0e'], ['#7d5a00', '#7a2a8c'], ['#6b1029', '#2a86c7'], ['#0b5f63', '#dd4f38'],
  ['#9c1f7d', '#0a8556'], ['#4a2412', '#cf4a72'], ['#1a49b0', '#b87000'], ['#8c3210', '#00868f'], ['#565c0c', '#cf3a24'],
  ['#a83a55', '#1f6b3f'], ['#75401c', '#2456c9'], ['#6a2fb0', '#5f8a00'], ['#8f5200', '#b3245f'], ['#a3123a', '#7a45c0'],
];
const FIRST = Date.UTC(2026, 11, 24) / 864e5; // the day the list starts
export function pairFor(d = new Date()) {
  const n = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5 - FIRST;
  return PAIRS[((n % 20) + 20) % 20];
}
