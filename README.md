# Daily limud

One page for the worldwide daily learning programs: Daf Yomi, Amud Yomi (Dirshu), Yerushalmi Yomi, Mishnah Yomis, Perek Yomi, Daf HaYomi B'Halacha (Dirshu), Kitzur Shulchan Aruch, Aruch HaShulchan, Rambam, Nach Yomi, Tehillim, Chofetz Chaim, Shemiras HaLashon and Tanya.

On first open you pick the programs you learn. Each day you check off what you've learned, open shiurim or the text (Hebrew, or with English), and you can add schedules of your own for any masechta, Mishnah or sefer of Tanach. Choices and check marks stay on the phone (localStorage); there are no accounts.

## Credits

- Schedules: [Hebcal](https://github.com/hebcal/hebcal-learning) (`lib/hebcal.js`, a bundle of `@hebcal/core` and `@hebcal/learning`, GPL-2.0-or-later; license notices are kept inside the file).
- Texts: [Sefaria](https://www.sefaria.org) API. Each text shows its version and license under it.

## How it runs

A static site on GitHub Pages: `index.html`, `app.js` and `lib/hebcal.js`. No build step and no server.
