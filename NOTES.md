# Daily Limud: project notes

Read this first in a new chat. The code is the source of truth.

## What it is
One phone-first page for the worldwide daily limud programs, with shiurim and the text. Static site on GitHub Pages (`index.html`, `app.js`, `lib/hebcal.js`); choices stay on the phone in localStorage (`dl.v2`), no accounts. Audience: frum learners, mostly yeshivish men. Shiurim must be Jewish only; women teachers can stay but not first.

## Dec 17, 2026: progression (owner: "you click Follow, and then what?")
- **Step-by-step setup** (`drawWelcome`, `wSteps`, `wGo`): 1 What do you learn? → 2 How do you like the text? (Hebrew only / with English, sets `state.mode`) → 3 Do you have a maggid shiur? (only for programs with 2+ shiur links; optional, "Skip for now") → 4 You're all set: today's learning per program with ⭐ their shiur, plus the home-screen tip, "Start learning". Progress dots and Back on steps 2-4.
- **Your shiur** (`state.fav[key] = shiur name`): shows first on the program page with "⭐ Your shiur" and a gold border, and under the program on Today. Owner decided not to guess a shiur from questions (pace and style are personal), so it's only what the person picks.
- **Ask once after a tap**: opening a shiur link saves `state.lastTap`; when they come back (Today or the program page), a card asks "Make it your shiur for X? ⭐ Yes / No thanks". Each shiur is asked about once per program (`state.asked`).
- **Learned moment** (`doneSheet`, dialog `#done`): after checking one off: where you are ("Daf 30 of 34 in Arachin · 4 to go"), the streak (🔥), tomorrow's portion, and the next siyum if within 120 days; on a siyum day, "Mazel tov on the siyum". Today cards show "🔥 N days in a row".
- Cache version bumped to v23 (`sw.js`, `app.js?v=23`). Tested at 375 px, light and dark, in a desktop browser; not yet on a real phone.

## Ideas not built
- A reminder at the time they learn (would need notifications).
- Short/long, b'iyun/bekiyus labels on shiurim, only where the label is reliable.
- A promo video (owner: wait until the app is further along).
