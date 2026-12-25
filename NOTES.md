# Project notes

Explain things in plain language, one step at a time, and wait for confirmation before moving on.

## What it must do
PWA, personal newsfeed of Gmail emails labeled "Newsletters". Google sign-in, read-only. One tile per email, tap opens a clean reading view. Grouped by day, newest first, today back through the same weekday last week. Saved on the phone for offline reading, removed from the app once older; never change or delete anything in Gmail. When access expires keep saved ones and show "Reconnect to refresh". Sanitize HTML, remote images load when a newsletter is opened (owner's choice; `AUTO_IMAGES` in js/config.js, tracking pixels still removed). No backend, AI or summaries. Sign-in must work from the iPhone home screen (full-page redirect, with a copy-and-paste fallback, both built).

## Status
- Hosted with GitHub Pages from the `main` branch. Pushing to `main` updates the app.
- `js/config.js` has the Google Client ID (project "Aarushi RNN", in Testing mode; only listed test users can sign in). Empty it to see sample newsletters.
- Google redirect address must equal the app address, including the final slash. Sign-in works on the owner's phone.
- Raise `VERSION` in `sw.js` with every change.

## Design decisions
- Beige textured paper, pencil-drawn look, tiles with no color of their own, wobbly outlines, zigzag stamp around each logo.
- Two square tiles across under each day. Small heading: publication name. Large: subject line. Then a 2-line preview. No date or time on tiles.
- Fonts: PT Serif in tiles. Short Stack for dates and "Updated". Covered By Your Grace for "Roo's News Network" and "That's all for today!" (25px). Also on the buttons "for now" (27px, Load images 21px); a pencil-drawn lowercase version was mocked up as an alternative. RNN and day names are drawn pencil letters (design/pencil.js).
- Dates short: "Tue, Dec 22". "That's all for today!" tile with coffee cup fills the gap on odd-numbered days.
- Publication logos keep their own colors: Morning Brew, International Intrigue, BBC News Briefing, Al Jazeera, The Dispatch. Match senders to publication names.
- 20 color pairs, one per day by phone date, in this order (main / second):
1. Plum & copper: #3a0d63 / #b3470f
2. Tomato & navy: #b3261e / #1f3a8a
3. Forest & pink: #17452c / #d6457f
4. Burnt orange & teal: #a84300 / #0b7f80
5. Charcoal & marigold: #2b2b33 / #bd7400
6. Raspberry & olive: #b0185a / #6f7a12
7. Navy & tangerine: #14275e / #d95f0e
8. Mustard & purple: #7d5a00 / #7a2a8c
9. Burgundy & sky blue: #6b1029 / #2a86c7
10. Teal & coral: #0b5f63 / #dd4f38
11. Magenta & emerald: #9c1f7d / #0a8556
12. Chocolate & rose: #4a2412 / #cf4a72
13. Cobalt & gold: #1a49b0 / #b87000
14. Rust & turquoise: #8c3210 / #00868f
15. Olive & tomato: #565c0c / #cf3a24
16. Rose & forest: #a83a55 / #1f6b3f
17. Cinnamon & cobalt: #75401c / #2456c9
18. Violet & lime: #6a2fb0 / #5f8a00
19. Amber & berry: #8f5200 / #b3245f
20. Crimson & grape: #a3123a / #7a45c0

- App icon: folded RNN newspaper, to-go cup, notebook, yellow sun. Header: big RNN letters with cup, notebook and sun.
