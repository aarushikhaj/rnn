// Invented newsletters for reviewing the design. They go through exactly the same cleaning as real email.
const svg = s => 'data:image/svg+xml;base64,' + btoa(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400">${s}</svg>`);
export const samplePictures = {
  harbor: svg('<rect width="640" height="400" fill="#f3c9a0"/><circle cx="455" cy="150" r="52" fill="#fbeedb"/><path d="M0 190q120-60 250-20t390-25v80H0z" fill="#7d8fa8"/><rect y="215" width="640" height="185" fill="#2f5873"/><path d="M405 235h100M390 262h130M412 290h85" stroke="#fbeedb" stroke-width="6"/><path d="M150 262h150l-26 44H178z" fill="#8f2f2a"/><path d="M222 100v156h-66z" fill="#fff"/><path d="M232 126v130h52z" fill="#f0e2cf"/>'),
  beans: svg('<rect width="640" height="400" fill="#39545a"/><circle cx="320" cy="205" r="165" fill="#e9e3d6"/><circle cx="320" cy="205" r="128" fill="#c8662f"/><g fill="#f4e6c8"><ellipse cx="265" cy="160" rx="27" ry="16"/><ellipse cx="345" cy="145" rx="27" ry="16" transform="rotate(30 345 145)"/><ellipse cx="395" cy="205" rx="27" ry="16" transform="rotate(80 395 205)"/><ellipse cx="300" cy="225" rx="27" ry="16" transform="rotate(-30 300 225)"/><ellipse cx="350" cy="275" rx="27" ry="16"/><ellipse cx="248" cy="262" rx="27" ry="16" transform="rotate(50 248 262)"/></g><path d="M300 180q20-30 45 0-25 25-45 0M330 235q25-25 45 5-28 18-45-5" fill="#4c7a3d"/>'),
  train: svg('<rect width="640" height="400" fill="#bcd6df"/><path d="M0 250 130 90l90 100 110-140 160 170 60-60 90 90v150H0z" fill="#66808f"/><path d="m330 50 45 48-32-6-20 16-28-13z" fill="#fff"/><path d="M0 280q300-50 640 0v120H0z" fill="#4f6b4a"/><g transform="translate(90 246)"><rect width="140" height="58" rx="6" fill="#b3302b"/><rect x="146" width="140" height="58" rx="6" fill="#b3302b"/><path d="M292 0h100q40 10 50 58H292z" fill="#b3302b"/><path d="M14 12h112v18H14zM160 12h112v18H160zM306 12h80v18h-80z" fill="#f5edd8"/></g><path d="M0 312h640" stroke="#2c3330" stroke-width="6"/>'),
};

const pic = (k, alt) => `<tr><td style="padding:12px 0"><img src="https://pictures.example/${k}" alt="${alt}" width="600" style="display:block;width:100%"></td></tr>`;
const row = h => `<tr><td style="font-family:Helvetica,Arial;font-size:16px;color:#333;padding:8px 24px">${h}</td></tr>`;
const wrap = (name, subject, rows) => `<html><head><style>.x{color:red}</style></head><body style="background:#eee">
<div style="display:none;max-height:0">Hidden preview text &zwnj;&nbsp;&zwnj;&nbsp;</div>
<table width="600" align="center" bgcolor="#ffffff"><tr><td align="right" style="font-size:11px"><a href="https://news.example/view">View in browser</a></td></tr>
<tr><td style="font-size:30px;font-weight:bold">${subject}</td></tr>${rows}
<tr><td style="font-size:11px;color:#999;padding:24px">You get this because you signed up for ${name}. <a href="https://news.example/bye">Unsubscribe</a></td></tr></table>
<img src="https://track.example/open.gif" width="1" height="1"></body></html>`;
const p = (...t) => t.map(x => row(`<p>${x}</p>`)).join('');
const h = t => row(`<span style="font-size:22px;font-weight:700">${t}</span>`);

const LIST = [
  [0, 7, 4, 'The Tidewater Letter', 'The harbor that moved its own lighthouse', pic('harbor', 'A red-hulled sailboat in the harbor at sunrise') +
    p('For ninety years the light at Coster Point stood forty steps from the water. Last spring it stood nine steps away, and the town had to decide what a lighthouse is for once every boat carries a satellite receiver.',
      'The answer, it turned out, was a set of steel rails, four hydraulic jacks and a crew that had only ever moved barns. They moved it <b>eleven feet a day</b> for three weeks, and most afternoons the school let out early so the children could watch it not appear to move at all.') +
    h('What the keeper’s log says') + p('The logbooks came out first. The earliest entries are weather and oil, weather and oil, and then in the winter of 1931 a single line: “Fog nine days. Played both sides of every record twice.”',
      '<a href="https://news.example/log">Read the scanned pages</a>, which the library has put online in full.') +
    h('Tides this week') + row(`<table><tr><th>Day</th><th>High</th><th>Low</th></tr><tr><td>Thursday</td><td>6:12 AM</td><td>12:31 PM</td></tr><tr><td>Friday</td><td>7:01 AM</td><td>1:20 PM</td></tr><tr><td>Saturday</td><td>7:52 AM</td><td>2:11 PM</td></tr></table>`)],
  [0, 6, 15, 'Plain Numbers', 'Why your grocery bill rounds the way it does', p('A price ending in nine is the oldest trick in the shop, but it is quietly losing ground. When people order from a list instead of a shelf, round numbers sell better, and stores have noticed.',
      'The reason seems to be speed. On a shelf, you compare neighbors. On a phone, you are keeping a running total in your head, and round numbers are easier to add.') + h('Try it yourself') +
      row('<ul><li>Pull up your last online order and count the prices ending in a zero.</li><li>Do the same with a paper receipt.</li><li>Send us both numbers. We’ll add them up.</li></ul>')],
  [1, 17, 30, 'Second Helping', 'White beans, burnt tomatoes, very little effort', pic('beans', 'A bowl of white beans in tomato sauce with torn basil') +
    p('This is the dinner I make when I have already decided not to cook. The tomatoes go under the broiler until they blacken in spots, and that is the whole trick: the char does the work that an hour of simmering would.') +
    h('You need') + row('<ul><li>Two cans of white beans, drained</li><li>A pint of small tomatoes</li><li>Four cloves of garlic, skins on</li><li>Good olive oil, more than feels right</li><li>Basil, or whatever green thing is wilting</li></ul>') +
    h('What to do') + row('<ol><li>Broil the tomatoes and garlic in the oil for 12 minutes.</li><li>Squeeze the garlic from its skins and mash it into the tomatoes.</li><li>Stir in the beans and warm everything through. Salt it. Eat it from the pan.</li></ol>')],
  [1, 8, 0, 'Margin Notes', 'Three short novels for a long weekend', p('All three of these can be finished between breakfast and a late lunch, and each one feels bigger afterward than it did in the hand.',
      '<b>The Orchard Clerk.</b> A man is hired to count pears and begins, slowly, to count everything else. Funny until about page eighty, and then something better than funny.',
      '<b>Salt Year.</b> Two sisters run a ferry in alternating chapters and never once agree about the weather.',
      '<b>A Room in the Wall.</b> A ghost story told by the plasterer. I read the last ten pages standing up.')],
  [2, 9, 20, 'Slow Trains', 'Nine hours, four tunnels, one very good sandwich', pic('train', 'A red train crossing a valley beneath snowy mountains') +
    p('The express does this route in under four hours. I took the other one, which stops at every platform long enough for the conductor to say hello to somebody.',
      'Sit on the left. The guidebooks say right, and the guidebooks are thinking of the lake, which you will see plenty of. On the left you get the gorge, twice, because the line doubles back on itself to climb.') +
    h('Where to get off') + p('The third stop after the long tunnel has a kiosk with a hand-lettered sign. There is one kind of sandwich. Buy two.')],
  [3, 7, 45, 'Field Desk', 'Crows remember the mask, not the face', p('A student wore a rubber mask to band a few crows, then walked the same path a year later without it. Nothing happened. With the mask back on, she was scolded from one end of campus to the other.',
      'The surprising part is who did the scolding. Many of the loudest birds had not hatched when the banding took place. They had learned who to dislike from their parents.')],
  [3, 6, 0, 'Plain Numbers', 'The bus that is always late, on schedule', p('If a bus comes every ten minutes, you should wait five on average. You don’t, and it isn’t bad luck. You are more likely to turn up during a long gap than a short one, simply because long gaps take up more of the day.')],
  [4, 10, 10, 'The Small Hours', 'A record made entirely in a stairwell', p('Seven floors, bare concrete, one microphone on the ground and the singer on the fourth landing. You can hear a door close at the end of side one, and they were right to leave it in.',
      'Listen for the moment in the third song when somebody starts climbing. The footsteps drift in and out of time and then, for about eight bars, land exactly on it.')],
  [5, 8, 30, 'Second Helping', 'Your freezer is a pantry with better manners', p('Label it, date it, and freeze it flat. Those are the only three rules, and the third one is the one that changes your life: a flat bag of soup thaws in the time it takes to find the good bowls.')],
  [6, 7, 15, 'Margin Notes', 'In praise of the unfinished book', p('I keep a shelf for the ones I stopped reading. It is not a shelf of failures. It is closer to a list of people I met once at a party and would be glad to run into again.')],
  [7, 9, 0, 'Field Desk', 'How moss tells the time', p('Moss has no roots and no hurry. It dries to a crisp, waits, and is green again minutes after rain, which makes a patch of it a fairly honest record of the last wet hour.',
      'We left a camera on a north-facing wall for a month. The full film is four minutes long and nothing happens in it, over and over, beautifully.')],
];

export function samples(now = new Date()) {
  return LIST.map(([ago, hh, mm, from, subject, rows], i) => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ago, hh, mm).getTime();
    return { id: 's' + i, from: `"${from}" <hello@news.example>`, subject, date: Math.min(d, now - (i + 1) * 6e4), html: wrap(from, subject, rows), plain: '', snippet: '' };
  });
}

// Invented stamps for the invented senders above; two have none, to show how an unknown newsletter looks.
const mark = (bg, d) => 'data:image/svg+xml;base64,' + btoa(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" rx="4" fill="${bg}"/>${d}</svg>`);
const LOGOS = {
  'The Tidewater Letter': mark('#1d5c7a', '<path d="M4 17q5-6 10.500 0t10.500 0 11 0M4 27q5-6 10.500 0t10.500 0 11 0" fill="none" stroke="#fff" stroke-width="3.500"/>'),
  'Plain Numbers': mark('#f2c230', '<path d="M15 7 12 33M28 7l-3 26M7 15h27M6 25h27" stroke="#222" stroke-width="3.500"/>'),
  'Second Helping': mark('#c8452d', '<circle cx="20" cy="20" r="13" fill="#fff"/><circle cx="20" cy="20" r="7.500" fill="#c8452d"/>'),
  'Slow Trains': mark('#2f6b45', '<rect x="9" y="8" width="22" height="20" rx="4" fill="#fff"/><path d="M13 13h14v6H13z" fill="#2f6b45"/><path d="m12 34 3-5M28 34l-3-5" stroke="#fff" stroke-width="3"/>'),
  'Field Desk': mark('#7b4a9e', '<path d="M20 34V16M20 22q-11 0-11-11 11 0 11 11M20 18q0-10 11-11 0 11-11 11" fill="#fff" stroke="#fff" stroke-width="2.500"/>'),
};
export const sampleLogo = name => LOGOS[name] || null;
