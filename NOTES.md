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

## Dec 17, 2026: Tanya Yomi fix
- Owner saw only a few lines of text for Tanya while the shiurim covered all of chapter 6. Cause: Hebcal gives only where each day's portion *starts* (e.g. 6:8), and the app fetched just that one segment. Now `tanyaPart()` runs the portion to the line before the next day's start: same chapter → a range (7:1–5); next day starts a new chapter → from the start line to the end of the chapter (6:8–end; the app fetches the chapter and drops the earlier lines, `r.from`); the rare portion that runs into the next chapter fetches that part too (`r.extra`). The Compiler's Foreword (no chapters) works the same way. Today's "6:8–end" matches Chabad.org's "end of Chapter 6".
- Shiurim for Tanya: "Chabad.org Daily Tanya" (today's portion with short classes) now comes first, today only. The YouTube search uses just the chapter ("Tanya Likkutei Amarim 6 shiur"); those videos usually cover the whole chapter.
- Tested with a fake Sefaria reply (this workspace can't reach Sefaria); not yet with the real text.

## Dec 17, 2026: launch screen stuck (v26)
- The launch screen itself already leaves three ways (CSS 7 s, inline script 8 s, app.js ~6 s), so a stuck screen meant the page never finished loading. Two causes on a weak signal:
  1. The Google Fonts stylesheet blocked the whole page (and the inline safety script) until fonts.googleapis.com answered. Meanwhile the phone shows its own launch screen, which on Android looks the same as ours (manifest colour + icon + name). Fonts now load in the background (`media="print" onload`); the app opens in the phone's font and switches when they arrive.
  2. `sw.js` waited for the network with no limit on every open, including the 600 KB hebcal.js. Now: `?v=N` files come straight from the saved copy (a new version has a new name); the page and icons try the network for 3 s, then open the saved copy (and still save the fresh one for next time).
- `sw.js` saves `app.js?v=N` and `lib/hebcal.js?v=N` up front; N comes from the cache name, so bumping stays the same three places.
- Tested in desktop Chrome at 375 px: fonts hanging → app opens normally; server taking 20 s per file → app opens from the saved copy in 3 s. Not yet on a real phone.

## Dec 17, 2026: more direct shiurim (v28)
- Daf Yomi: R' Sruly Bornstein (Lakewood Daf Yomi, All Daf series 4045; his shiur often runs a day or two ahead) right after MDY, then R' Moshe Elefant (All Daf series 4049, cycle 14).
- Daf HaYomi B'Halacha had no direct links: now Dirshu on TorahAnytime (org 56), Rabbi Moshe Nadoff (KSDP, nightly on the Dirshu schedule) and Rabbi Ami Maierovits (an amud in under 15 min), both podcasts.
- Rambam 1 and 3 perakim: Chabad.org Daily Rambam (today only; `rambamChapters=1|3&auto=audio` opens today's shiurim).
- Chofetz Chaim Yomi: Rabbi Bentzy Rosenberg's podcast (two halachos a day on Rav Segal's schedule).
- Not added (couldn't confirm a stable link): R' Shalom Rosner's Nach Yomi series page on OU, a Shemiras HaLashon daily shiur on the same schedule as Hebcal's.

## Dec 18, 2026: Review tab (v29), Zach's idea
- Programs with a written summary online get a third tab, **Review** (Shiurim · Text · Review): "Main points" and "Review questions" links, then **Mark as reviewed** (`state.rev[date][key]`; also checks it off as learned). Today cards show "✓ Reviewed", or "Next: review the main points" once learned. The Learned sheet has a "📝 Review the main points" button that opens the tab.
- Source: Kollel Iyun Hadaf (dafyomi.co.il), point-by-point outline (`{folder}/points/{ab}-ps-NNN.htm`) and review Q&A (`{folder}/review/{ab}-rg-NNN.htm?q=1`) for every daf; Mishnah review (`{folder}/review/{ab}-rm-PPP.htm?q=0#mK` summaries, no `q` = questions). Maps in `KIH_DAF` / `KIH_MISHNAH` (`reviewLinks`).
- Covered: Daf Yomi, Amud Yomi (Dirshu), Oraysa (the whole daf of the amud), Mishnah Yomis, Perek Yomi (only masechtos with a checked prefix).
- File prefixes checked on their site: Berachos br, Pesachim ps, Shekalim sk, Sukkah su, Sotah so, Menachos mn, Chullin ch, Bechoros be, Arachin er, Temurah tm, Kerisus kr, Meilah ml, Tamid ml, Nidah ni; Mishnah: Keilim kl, Negaim ng, Parah pr, Mikvaos mk, Nidah ni, Temurah tm. Other masechtos open the Kollel's list for the masechta (`section.php?gid=N&sid=6`, `sid=21` review); Mishnah Yomis falls back to `calendars/myomi/todays_mishnah.php` (today only). Add a prefix to the map to make that masechta direct.
- Nothing reliable found for Nach Yomi (the OU Nach Yomi Companion is now a printed book), Yerushalmi, Rambam, Mishnah Berurah, Kitzur, Aruch HaShulchan, Chofetz Chaim, Shemiras HaLashon, Tanya, Tehillim.
- Not checked live: this workspace can't reach dafyomi.co.il; URLs come from their own index pages.

## Dec 20, 2026: clearer "Make your own" button (v31), schedule links (v32)
- Programs page: the yellow "Make your own schedule" card looked like a note. It now has a gold border, dark text, a bigger + and a "Start ›" pill.
- Schedule links: `#new?t=TYPE&s=SEFER&p=PACE&d=YYYY-MM-DD&x=1` (x=1 = Shabbos off; s is the Sefaria name, e.g. Ketubot). Opening one shows the My own form filled in, with a "A schedule was shared with you" note; nothing is added until they tap Add to my day. Works for a brand-new visitor too (skips the welcome). Bad values fall back to the form's defaults.
- Each own schedule's page has "Share this schedule", which shares that link. Claude can also write these links for the owner in chat.

## Dec 20, 2026: Tehillim in My own (v33)
- Owner asked to mix and match: some programs on the worldwide schedule, some at his own pace (e.g. Daf Yomi as usual, Tehillim every week). Mixing already worked (Today lists `state.follow` and `state.plans` together); what was missing was a Tehillim pace.
- New My own type **Tehillim** (`PLAN_TYPES.tehillim`, `tehillimDay`). It repeats forever: Finish every week (the minhag by day of the week: Sun 1–29, Mon 30–50, Tue 51–72, Wed 73–89, Thu 90–106, Fri 107–119, Shabbos 120–150; goes by the weekday, so no Shabbos-off box), Finish every 5 days (the five sefarim of Tehillim), three perakim a day (50 days), a perek a day (150 days). A siyum on Sefer Tehillim at the end of each round.
- Share links work the same: `#new?t=tehillim&s=Psalms&p=week`.
- Tested in desktop Chrome at 375 px with Daf Yomi followed plus two Tehillim schedules; not yet on a real phone.

## Dec 24, 2026: Mishnah by any number (v34)
- Owner wanted four mishnayos a day; My own only had two or a perek. Mishnah now has "Mishnayos a day" with a box for any number, 1 to 99 (starts at 2), or a perek a day.
- The pace is saved as the number itself (`'4'`); older schedules saved as `'two'` still work (`mishPer`, `paceName`). Links: `#new?t=mishnah&s=Shabbat&p=4`.
- Typing refreshes only the preview (`newPreview`), so the keyboard stays open.
- Tested in desktop Chrome at 375 px; not yet on a real phone.
