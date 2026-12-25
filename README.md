# RNN: Roo's News Network

A personal, installable web page that shows the past week of Gmail messages labeled "Newsletters". No server, no build step: the files here are the app.

- **js/config.js** holds the Google Client ID. If it is empty the app shows sample data.
- **js/auth.js** signs in by full-page redirect, with a copy-and-paste fallback if iOS returns to Safari instead of the Home Screen app.
- **js/gmail.js** has every Gmail request; all are read-only.
- **js/clean.js** strips and sanitizes email HTML, holds back remote images until asked (`AUTO_IMAGES` in config.js loads them on opening), and builds the reading page.
- **js/pubs.js** recognises publications by sender and gives them their name and logo. Add new ones here.
- **js/colors.js** has the 20 color pairs, one per day.
- **js/store.js** saves newsletters on the phone. They leave only when they are older than the same weekday last week (or a different Google account signs in).
- **art/** is the pencil art, as flat shapes the app fills with the day's colors. `design/art.mjs` and `design/art.py` redraw it.
- **sw.js** makes the app open offline. Raise `VERSION` whenever any file changes, and list any new file there, or phones keep the old copy.

**NOTES.md** has the design decisions and what is left to do.

Checks: `node tests/check.mjs` (needs Playwright with Chromium).
