// Daily Limud — a static, phone-first site. Schedules come from Hebcal (bundled in lib/hebcal.js),
// texts from Sefaria's free API, shiurim through search links. Everything a person picks or checks off
// is kept on their own phone (localStorage) — no accounts.
import { DailyLearning, HDate, Locale, BAVLI, MISHNAYOT, TANACH, RAMBAM } from './lib/hebcal.js?v=34';

/* ---------- Names ---------- */

// Sefaria names → [how frum learners say it, Hebrew]
const MASECHTOS = {
  'Berakhot': ['Berachos', 'ברכות'], 'Peah': ['Peah', 'פאה'], 'Demai': ['Demai', 'דמאי'], 'Kilayim': ['Kilayim', 'כלאים'],
  'Sheviit': ['Sheviis', 'שביעית'], 'Terumot': ['Terumos', 'תרומות'], 'Maasrot': ['Maaseros', 'מעשרות'],
  'Maaser Sheni': ['Maaser Sheni', 'מעשר שני'], 'Challah': ['Challah', 'חלה'], 'Orlah': ['Orlah', 'ערלה'],
  'Bikkurim': ['Bikkurim', 'ביכורים'], 'Shabbat': ['Shabbos', 'שבת'], 'Eruvin': ['Eruvin', 'עירובין'],
  'Pesachim': ['Pesachim', 'פסחים'], 'Shekalim': ['Shekalim', 'שקלים'], 'Yoma': ['Yoma', 'יומא'], 'Sukkah': ['Sukkah', 'סוכה'],
  'Beitzah': ['Beitzah', 'ביצה'], 'Rosh Hashanah': ['Rosh Hashanah', 'ראש השנה'], 'Taanit': ['Taanis', 'תענית'],
  'Megillah': ['Megillah', 'מגילה'], 'Moed Katan': ['Moed Katan', 'מועד קטן'], 'Chagigah': ['Chagigah', 'חגיגה'],
  'Yevamot': ['Yevamos', 'יבמות'], 'Ketubot': ['Kesubos', 'כתובות'], 'Nedarim': ['Nedarim', 'נדרים'], 'Nazir': ['Nazir', 'נזיר'],
  'Sotah': ['Sotah', 'סוטה'], 'Gittin': ['Gittin', 'גיטין'], 'Kiddushin': ['Kiddushin', 'קידושין'],
  'Bava Kamma': ['Bava Kamma', 'בבא קמא'], 'Bava Metzia': ['Bava Metzia', 'בבא מציעא'], 'Bava Batra': ['Bava Basra', 'בבא בתרא'],
  'Sanhedrin': ['Sanhedrin', 'סנהדרין'], 'Makkot': ['Makkos', 'מכות'], 'Shevuot': ['Shevuos', 'שבועות'], 'Eduyot': ['Eduyos', 'עדיות'],
  'Avodah Zarah': ['Avodah Zarah', 'עבודה זרה'], 'Avot': ['Avos', 'אבות'], 'Horayot': ['Horayos', 'הוריות'],
  'Zevachim': ['Zevachim', 'זבחים'], 'Menachot': ['Menachos', 'מנחות'], 'Chullin': ['Chullin', 'חולין'],
  'Bekhorot': ['Bechoros', 'בכורות'], 'Arakhin': ['Arachin', 'ערכין'], 'Temurah': ['Temurah', 'תמורה'], 'Keritot': ['Kerisos', 'כריתות'],
  'Meilah': ['Meilah', 'מעילה'], 'Tamid': ['Tamid', 'תמיד'], 'Middot': ['Middos', 'מדות'], 'Kinnim': ['Kinnim', 'קינים'],
  'Kelim': ['Keilim', 'כלים'], 'Oholot': ['Oholos', 'אהלות'], 'Negaim': ['Negaim', 'נגעים'], 'Parah': ['Parah', 'פרה'],
  'Tahorot': ['Taharos', 'טהרות'], 'Mikvaot': ['Mikvaos', 'מקואות'], 'Niddah': ['Niddah', 'נדה'], 'Makhshirin': ['Machshirin', 'מכשירין'],
  'Zavim': ['Zavim', 'זבים'], 'Tevul Yom': ['Tevul Yom', 'טבול יום'], 'Yadayim': ['Yadayim', 'ידים'], 'Oktzin': ['Uktzin', 'עוקצין'],
};
// Hebcal's Bavli spellings → Sefaria names
const BAVLI_SEFARIA = { Berachot: 'Berakhot', 'Rosh Hashana': 'Rosh Hashanah', Gitin: 'Gittin', 'Baba Kamma': 'Bava Kamma',
  'Baba Metzia': 'Bava Metzia', 'Baba Batra': 'Bava Batra', Bechorot: 'Bekhorot', Arachin: 'Arakhin', Midot: 'Middot' };
// Sefaria Tanach names → [Yeshivish, Hebrew]
const SEFARIM = {
  'Genesis': ['Bereishis', 'בראשית'], 'Exodus': ['Shemos', 'שמות'], 'Leviticus': ['Vayikra', 'ויקרא'], 'Numbers': ['Bamidbar', 'במדבר'],
  'Deuteronomy': ['Devarim', 'דברים'], 'Joshua': ['Yehoshua', 'יהושע'], 'Judges': ['Shoftim', 'שופטים'],
  'I Samuel': ['Shmuel Aleph', 'שמואל א'], 'II Samuel': ['Shmuel Beis', 'שמואל ב'], 'I Kings': ['Melachim Aleph', 'מלכים א'],
  'II Kings': ['Melachim Beis', 'מלכים ב'], 'Isaiah': ['Yeshayahu', 'ישעיהו'], 'Jeremiah': ['Yirmiyahu', 'ירמיהו'],
  'Ezekiel': ['Yechezkel', 'יחזקאל'], 'Hosea': ['Hoshea', 'הושע'], 'Joel': ['Yoel', 'יואל'], 'Amos': ['Amos', 'עמוס'],
  'Obadiah': ['Ovadyah', 'עובדיה'], 'Jonah': ['Yonah', 'יונה'], 'Micah': ['Michah', 'מיכה'], 'Nahum': ['Nachum', 'נחום'],
  'Habakkuk': ['Chavakuk', 'חבקוק'], 'Zephaniah': ['Tzefanyah', 'צפניה'], 'Haggai': ['Chaggai', 'חגי'], 'Zechariah': ['Zecharyah', 'זכריה'],
  'Malachi': ['Malachi', 'מלאכי'], 'Psalms': ['Tehillim', 'תהלים'], 'Proverbs': ['Mishlei', 'משלי'], 'Job': ['Iyov', 'איוב'],
  'Song of Songs': ['Shir HaShirim', 'שיר השירים'], 'Ruth': ['Rus', 'רות'], 'Lamentations': ['Eichah', 'איכה'],
  'Ecclesiastes': ['Koheles', 'קהלת'], 'Esther': ['Esther', 'אסתר'], 'Daniel': ['Daniel', 'דניאל'], 'Ezra': ['Ezra', 'עזרא'],
  'Nehemiah': ['Nechemyah', 'נחמיה'], 'I Chronicles': ['Divrei HaYamim Aleph', 'דברי הימים א'], 'II Chronicles': ['Divrei HaYamim Beis', 'דברי הימים ב'],
};
// Turn the start of a portion ("Ezekiel 44", "Berachot 5", "Taanit 4") into the frum name.
const SAY = {};
for (const [s, [en]] of Object.entries(MASECHTOS)) SAY[s] = en;
for (const [h, s] of Object.entries(BAVLI_SEFARIA)) SAY[h] = MASECHTOS[s][0];
for (const [s, [en]] of Object.entries(SEFARIM)) SAY[s] = en;
SAY['Nachum'] = 'Nachum';
const SAY_RE = new RegExp('^(' + Object.keys(SAY).sort((a, b) => b.length - a.length).map(k => k.replace(/ /g, '\\s')).join('|') + ')(?=\\s|$)');
const frum = t => t.replace(SAY_RE, m => SAY[m]);

/* ---------- Programs ---------- */

const PROGRAMS = [
  { id: 'dafyomi', cal: 'dafyomi', grp: 'Gemara', en: 'Daf Yomi', he: 'דף יומי', b: 'ד״י', q: 'Daf Yomi', daf: true, d: 'A daf of Gemara a day — all of Shas in about 7½ years' },
  { id: 'oraysa', custom: 'oraysa', grp: 'Gemara', en: 'Amud Yomi (Oraysa)', he: 'אורייתא עמוד וחזרה', b: 'אורי׳', q: 'Oraysa', d: 'One amud Sunday to Thursday, chazara on Friday and Shabbos',
    note: "Worked out from Oraysa's schedule (a new amud every Sunday to Thursday, Kiddushin from November 1, 2026, then Kesubos). If it ever differs, Oraysa's own luach is right." },
  { id: 'amudyomi', cal: 'dirshuamudyomi', grp: 'Gemara', en: 'Amud Yomi (Dirshu)', he: 'עמוד היומי', b: 'ע״י', q: 'Amud Yomi', d: 'One amud of Gemara a day' },
  { id: 'yerushalmi-sch', cal: 'yerushalmi-schottenstein', grp: 'Gemara', en: 'Yerushalmi Yomi (ArtScroll)', he: 'ירושלמי יומי', b: 'ירו׳', q: 'Yerushalmi', d: 'A daf of Yerushalmi a day, by the Schottenstein (Oz V’hadar) pages',
    note: 'This is the cycle All Daf and ArtScroll follow. The Text tab is not available for it, because Sefaria numbers the Yerushalmi differently.' },
  { id: 'yerushalmi', cal: 'yerushalmi-vilna', grp: 'Gemara', en: 'Yerushalmi Yomi (Vilna)', he: 'ירושלמי יומי וילנא', b: 'ירו׳', q: 'Yerushalmi Yomi', d: 'A daf of Yerushalmi a day, by the Vilna pages' },
  { id: 'mishnayomis', cal: 'mishnayomi', grp: 'Mishnah', en: 'Mishnah Yomis', he: 'משנה יומית', b: 'מ״י', q: 'Mishnah Yomis', d: 'Two mishnayos a day — all of Mishnah in about 6 years' },
  { id: 'perekyomi', cal: 'perekyomi', grp: 'Mishnah', en: 'Perek Yomi', he: 'פרק יומי במשנה', b: 'פ״י', q: 'Mishnah', d: 'One perek of Mishnah a day' },
  { id: 'halacha', cal: 'dirshudafhalacha', grp: 'Halacha', en: "Daf HaYomi B'Halacha (Dirshu)", he: 'דף היומי בהלכה', b: 'מ״ב', q: '', d: 'Mishnah Berurah, an amud a day',
    note: "The text shown is the Shulchan Aruch se'ifim; open it on Sefaria to see the Mishnah Berurah beside it. The Dirshu luach here runs through August 2027." },
  { id: 'kitzur', cal: 'kitzurshulchanaruch', grp: 'Halacha', en: 'Kitzur Shulchan Aruch', he: 'קיצור שולחן ערוך', b: 'קצש״ע', q: 'Kitzur Shulchan Aruch', d: 'A daily portion of the Kitzur' },
  { id: 'aruch', cal: 'arukhhashulchanyomi', grp: 'Halacha', en: 'Aruch HaShulchan Yomi', he: 'ערוך השולחן היומי', b: 'ערוה״ש', q: 'Aruch HaShulchan', d: 'A daily portion of the Aruch HaShulchan' },
  { id: 'rambam1', cal: 'rambam1', grp: 'Halacha', en: 'Rambam — 1 perek', he: 'רמב״ם פרק אחד', b: 'רמב״ם', q: 'Rambam', heBrief: true, d: 'One perek of Mishneh Torah a day — about 3 years' },
  { id: 'rambam3', cal: 'rambam3', grp: 'Halacha', en: 'Rambam — 3 perakim', he: 'רמב״ם ג׳ פרקים', b: 'רמב״ם', q: 'Rambam', heBrief: true, d: 'Three perakim a day — all of Mishneh Torah in a year' },
  { id: 'nachyomi', cal: 'nachyomi', grp: 'Tanach', en: 'Nach Yomi', he: 'נ״ך יומי', b: 'נ״ך', q: 'Nach Yomi', d: 'One perek of Nach a day' },
  { id: 'tehillim', cal: 'psalms', grp: 'Tanach', en: 'Tehillim', he: 'תהלים', b: 'תהלים', q: '', d: 'All of Sefer Tehillim each month' },
  { id: 'chofetzchaim', cal: 'chofetzchaim', grp: 'Mussar', en: 'Chofetz Chaim Yomi', he: 'חפץ חיים', b: 'ח״ח', q: 'Chofetz Chaim', d: 'Daily halachos of shmiras halashon' },
  { id: 'shemiras', cal: 'shemirathalashon', grp: 'Mussar', en: 'Shemiras HaLashon', he: 'שמירת הלשון', b: 'שמה״ל', q: 'Shemiras HaLashon', d: 'A daily portion of the sefer' },
  { id: 'tanya', cal: 'tanyayomi', grp: 'Mussar', en: 'Tanya Yomi', he: 'תניא יומי', b: 'תניא', q: 'Tanya', d: 'The daily Tanya portion' },
];

// All Mishnah (OU) names: Sefaria name -> [seder, All Mishnah's spelling]. Its page opens on a masechta and perek with no sign-in.
const ALLMISHNAH = {};
for (const [seder, m] of Object.entries({"Zeraim": {"Berakhot": "Berachos", "Peah": "Peah", "Demai": "Demai", "Kilayim": "Kilaim", "Sheviit": "Shevi'is", "Terumot": "Terumos", "Maasrot": "Ma'asros", "Maaser Sheni": "Ma'aser Sheini", "Challah": "Challah", "Orlah": "Orlah", "Bikkurim": "Bikkurim"}, "Moed": {"Shabbat": "Shabbos", "Eruvin": "Eruvin", "Pesachim": "Pesachim", "Shekalim": "Shekalim", "Yoma": "Yoma", "Sukkah": "Succah", "Beitzah": "Beitzah", "Rosh Hashanah": "Rosh Hashanah", "Taanit": "Taanis", "Megillah": "Megilah", "Moed Katan": "Moed Katan", "Chagigah": "Chagiga"}, "Nashim": {"Yevamot": "Yevamos", "Ketubot": "Kesuvos", "Nedarim": "Nedarim", "Nazir": "Nazir", "Sotah": "Sotah", "Gittin": "Gitin", "Kiddushin": "Kidushin"}, "Nezikin": {"Bava Kamma": "Bava Kama", "Bava Metzia": "Bava Metzia", "Bava Batra": "Bava Basra", "Sanhedrin": "Sanhedrin", "Makkot": "Makos", "Shevuot": "Shevuos", "Eduyot": "Edyos", "Avodah Zarah": "Avodah Zarah", "Avot": "Avot", "Horayot": "Horayos"}, "Kodashim": {"Zevachim": "Zevachim", "Menachot": "Menachos", "Chullin": "Chulin", "Bekhorot": "Bechoros", "Arakhin": "Erchin", "Temurah": "Temurah", "Keritot": "Kerisus", "Meilah": "Meilah", "Tamid": "Tamid", "Middot": "Middos", "Kinnim": "Kinnim"}, "Tohorot": {"Kelim": "Keilim", "Oholot": "Ohalos", "Negaim": "Negaim", "Parah": "Parah", "Tahorot": "Taharos", "Mikvaot": "Mikvaos", "Niddah": "Nidah", "Makhshirin": "Machshirin", "Zavim": "Zavim", "Tevul Yom": "Tevul Yom", "Yadayim": "Yadayim", "Oktzin": "Uktzin"}})) for (const [k, v] of Object.entries(m)) ALLMISHNAH[k] = [seder, v];
function allMishnahUrl(ref) {
  const m = (ref || '').match(/^Mishnah_(.+?)\.(\d+)/);
  const am = m && ALLMISHNAH[m[1].replace(/_/g, ' ')];
  return am ? { url: `https://allmishnah.org/mishnah?seder=${am[0]}&masechta=${encodeURIComponent(am[1])}&perek=${m[2]}`, label: `${am[1]}, perek ${m[2]}` } : null;
}

// Where shiurim come from. Direct links where a site has a page for the day; YouTube search as the fallback.
const YT = q => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;
const dafWords = brief => brief.replace(/ (\d+)[ab]?$/, ' Daf $1'); // "Arachin 30" -> "Arachin Daf 30"
function shiurQ(it, r) {
  const p = it.p;
  return r && !r.off ? (p?.id === 'tanya' ? `Tanya ${r.brief.replace(/:.*$/, '')} shiur` : p?.id === 'yerushalmi-sch' ? `Yerushalmi ${dafWords(r.brief)} shiur` : p?.id === 'kitzur' ? `Kitzur Shulchan Aruch ${(r.brief.match(/Siman \d+/) || [r.brief])[0]}` : p ? `${p.q} ${r.heBrief || r.brief} shiur` : it.pl?.type === 'rambam' ? `Rambam ${r.heBrief} shiur` : it.pl?.type === 'sa' ? `Mishnah Berurah ${r.brief.replace('Orach Chaim ', '')} shiur` : `${r.brief} shiur`).replace(/\s+/g, ' ').trim() : '';
}
// Shiurim for an item, with the person's own shiur (⭐) first.
function myShiurim(it, r, today) {
  const src = shiurim(it, r, shiurQ(it, r), today), f = state.fav[it.key];
  const i = f ? src.findIndex(x => x.name === f) : -1;
  if (i > 0) src.unshift(src.splice(i, 1)[0]);
  if (i >= 0) src[0] = { ...src[0], mine: true };
  return src;
}
const favName = it => { const f = state.fav[it.key]; if (!f) return ''; const r = it.get(noon(new Date())); return r && !r.off && shiurim(it, r, shiurQ(it, r), true).some(x => x.name === f) ? f : ''; };
const TA = q => `https://torahanytime.com/search/lectures/${encodeURIComponent(q)}`;
const OUT = q => `https://outorah.org/search?q=${encodeURIComponent(q)}`;
// Words for a site's own search, worded the way shiur titles there are ("Arachin 30", "Mishnah Negaim 9", "Yechezkel Perek 44").
function siteQ(it, r) {
  if (!r || r.off) return '';
  const id = it.p?.id, t = it.pl?.type;
  const b = r.brief.replace(/:.*$/, '').replace(/(\d+)[ab]\b/, '$1').replace(/[-–]\d+.*$/, '').replace(/\.\d+$/, '').replace(/\s+/g, ' ').trim();
  const num = (b.match(/(\d+)\s*$/) || ['', ''])[1];
  if (id === 'yerushalmi' || id === 'yerushalmi-sch') return `Yerushalmi ${b}`;
  if (id === 'mishnayomis' || id === 'perekyomi' || t === 'mishnah') return `Mishnah ${b}`;
  if (id === 'halacha' || t === 'sa') return `Mishnah Berurah ${num}`;
  if (id === 'kitzur' || t === 'kitzur') return `Kitzur Shulchan Aruch ${num}`;
  if (id === 'aruch') return `Aruch HaShulchan ${num}`;
  if (id === 'rambam1' || id === 'rambam3' || t === 'rambam') return (r.heBrief || '').replace(/[-–]\d+.*$/, '').trim() || 'Rambam Yomi';
  if (id === 'nachyomi' || id === 'tehillim' || t === 'tanach' || t === 'tehillim') return b.replace(/ (\d+)$/, ' Perek $1');
  if (id === 'tanya') return `Tanya ${b.replace(/^Likkutei Amarim /, 'Chapter ')}`;
  if (id === 'chofetzchaim') return `Chofetz Chaim ${b}`;
  if (id === 'shemiras') return 'Shemiras HaLashon';
  return b;
}
function shiurim(it, r, q, today) {
  const id = it.p?.id, out = [];
  const mdy = { name: "R' Eli Stefansky (MDY)", c: '#c4302b', l: 'MDY', sub: `His shiur on ${r.brief}, on YouTube`, href: `https://www.youtube.com/@MercazDafYomi/search?query=${encodeURIComponent(dafWords(r.brief))}` };
  const allDaf = { name: 'All Daf (OU)', c: '#0a7a6a', l: 'OU', sub: "Today's shiurim from many maggidei shiur", href: 'https://alldaf.org/todays-daf' };
  if (id === 'dafyomi') {
    out.push(mdy,
      { name: "R' Sruly Bornstein", c: '#1d6b3a', l: 'SB', sub: 'The Lakewood Daf Yomi shiur (All Daf). Often a day or two ahead', href: 'https://alldaf.org/series/4045' },
      { name: "R' Moshe Elefant", c: '#8a5a12', l: 'ME', sub: 'Daf Yomi with the meforshim and halacha (All Daf)', href: 'https://alldaf.org/series/4049' });
    out.push({ name: 'Shas Illuminated', c: '#3d2a6b', l: 'SI', sub: 'In-depth shiur on each daf (All Daf)', href: 'https://alldaf.org/series/2933' });
    if (today) out.push(allDaf, { name: 'Rav Grossman · DafYomi.org', c: '#7a4a12', l: 'DY', sub: "Today's daf, audio for each amud", href: 'https://dafyomi.org/' });
  } else if (id === 'mishnayomis' || id === 'perekyomi' || it.pl?.type === 'mishnah') {
    const am = allMishnahUrl(r.ref);
    out.push({ name: 'All Mishnah (OU)', c: '#0a7a6a', l: 'OU', sub: am ? `Shiurim on ${am.label} from many maggidei shiur` : 'Many maggidei shiur on every mishnah', href: am ? am.url : 'https://allmishnah.org/mishnah' });
    if (id === 'mishnayomis') out.push(
      { name: 'Mishna Yomi on YUTorah', c: '#0b3d7a', l: 'YU', sub: 'Rabbi David Block, two mishnayos a day, newest first', href: "https://www.yutorah.org/series/Mishna-Yomi-(LZ'N-Daniel-Ari-ben-Avraham-Kadesh)" },
      { name: 'Philadelphia Community Kollel', c: '#7a4a12', l: 'PCK', sub: "R' Yedidyah Pollack on the Mishnah Yomis schedule (podcast)", href: 'https://podcasts.apple.com/podcast/id1795315690' },
      { name: 'Rabbi Joel Padowitz · Mishna U’Mada', c: '#3d2a6b', l: 'MM', sub: 'Clear daily Mishnah shiur (podcast)', href: 'https://podcasts.apple.com/podcast/id1665961752' });
  } else if (id === 'kitzur' || it.pl?.type === 'kitzur') {
    const siman = (r.brief.match(/[Ss]iman (\d+)/) || [])[1];
    if (id === 'kitzur') out.push({ name: 'Rabbi Asher Sova · Kitzur Yomi', c: '#6b3fa0', l: 'KY', sub: 'Short daily shiur on the Kitzur Yomi schedule (podcast)', href: 'https://podcasts.apple.com/podcast/id1775762553' });
    out.push({ name: 'Rabbi Mendel Yusewitz · Chabad.org', c: '#1f4e8c', l: 'CH', sub: siman ? `A shiur on every siman. Tap “Chapter ${siman}”` : 'A shiur on every siman', href: 'https://www.chabad.org/multimedia/audio_cdo/aid/6564785/jewish/Kitzur-Shulchan-Aruch-with-Rabbi-Yusewitz.htm' });
  } else if (id === 'oraysa') {
    out.push({ name: 'Oraysa on TorahAnytime', c: '#1f5aa6', l: 'TA', sub: "Oraysa's maggidei shiur, newest first", href: 'https://www.torahanytime.com/organizations/102' },
      { name: 'Oraysa website', c: '#5a1730', l: 'אור׳', sub: 'Shiurim, quizzes and the luach', href: 'https://www.oraysa.org/' });
  } else if (id === 'amudyomi') {
    out.push({ name: 'Dirshu on TorahAnytime', c: '#1f5aa6', l: 'TA', sub: "Dirshu's Amud Yomi shiurim, newest first", href: 'https://www.torahanytime.com/organizations/56' });
  } else if (id === 'yerushalmi-sch') {
    out.push({ name: 'All Daf Yerushalmi (OU)', c: '#0a7a6a', l: 'OU', sub: 'Daily shiur on this cycle. In All Daf, set Learning Type to Yerushalmi', href: 'https://alldaf.org/yerushalmi' });
  } else if (id === 'yerushalmi') {
    out.push({ name: 'DafYomi.co.il Yerushalmi', c: '#7a4a12', l: 'DY', sub: 'Study material for the Vilna Yerushalmi daf', href: 'https://www.dafyomi.co.il/yeru_picker_daf.php' });
  } else if (id === 'nachyomi') {
    out.push({ name: 'Rabbi Yaakov Trump · Nach Yomi', c: '#5a1730', l: 'RT', sub: 'A perek a day, about 10 minutes (podcast)', href: 'https://podcasts.apple.com/us/podcast/nach-yomi/id1342475294' },
      { name: 'OU Nach Yomi', c: '#0b3d7a', l: 'OU', sub: "The OU's original one-perek-a-day shiur (podcast)", href: 'https://podcasts.apple.com/us/podcast/nach-yomi/id267721005' },
      { name: 'Torat Imecha Nach Yomi (OU)', c: '#0a7a6a', l: 'OU', sub: 'Daily shiur from women teachers', href: 'https://outorah.org/series/4046' });
  } else if (id === 'halacha') {
    out.push({ name: 'Dirshu on TorahAnytime', c: '#1f5aa6', l: 'TA', sub: "Dirshu's own shiurim, newest first", href: 'https://www.torahanytime.com/organizations/56' },
      { name: 'Rabbi Moshe Nadoff · KSDP', c: '#5a1730', l: 'MN', sub: "Nightly shiur on the Daf HaYomi B'Halacha schedule (podcast)", href: 'https://podcasts.apple.com/podcast/id1752907339' },
      { name: 'Rabbi Ami Maierovits', c: '#3d2a6b', l: 'AM', sub: 'An amud of Mishnah Berurah with poskim, under 15 minutes (podcast)', href: 'https://podcasts.apple.com/podcast/id1685008437' });
  } else if ((id === 'rambam1' || id === 'rambam3') && today) {
    out.push({ name: 'Chabad.org Daily Rambam', c: '#1f4e8c', l: 'CH', sub: "Today's chapters with shiurim from several maggidei shiur", href: `https://www.chabad.org/dailystudy/rambam.asp?rambamChapters=${id === 'rambam1' ? 1 : 3}&auto=audio` });
  } else if (id === 'chofetzchaim') {
    out.push({ name: 'Rabbi Bentzy Rosenberg · Chofetz Chaim Yomi', c: '#1d6b3a', l: 'BR', sub: "Two halachos a day on Rav Segal's schedule (podcast)", href: 'https://podcasts.apple.com/podcast/id1721431953' });
  } else if (it.pl?.type === 'gemara') {
    out.push(mdy);
  }
  if (id === 'tanya' && today) out.push({ name: 'Chabad.org Daily Tanya', c: '#1f4e8c', l: 'CH', sub: "Today's portion, with short classes to watch or listen", href: 'https://www.chabad.org/dailystudy/tanya.asp' });
  // Big shiur sites, searched with their own search page: many maggidei shiur, closest matches first.
  const sq = siteQ(it, r);
  if (sq) {
    out.push({ name: 'TorahAnytime', c: '#1f5aa6', l: 'TA', sub: `Search TorahAnytime for “${sq}”`, href: TA(sq), search: true });
    if (id !== 'tanya' && id !== 'shemiras' && !/[\u0590-\u05ff]/.test(sq)) out.push({ name: 'OU Torah', c: '#0a7a6a', l: 'OU', sub: `Search OU Torah for “${sq}”`, href: OUT(sq), search: true });
  }
  out.push({ name: out.length ? 'More on YouTube' : 'YouTube', c: '#c4302b', l: '▶', sub: `Search for “${q}”`, href: YT(q), search: true });
  return out;
}


/* ---------- Saved choices (on this phone only) ---------- */

const KEY = 'dl.v2';
const state = (() => {
  let s = {};
  try { s = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch {}
  return Object.assign({ onboarded: false, follow: [], plans: [], done: {}, mode: 'both', tab: 'listen', tipHidden: false, fav: {}, asked: {}, lastTap: null, rev: {} }, s);
})();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} };

/* ---------- Helpers ---------- */

const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const noon = d => { const x = new Date(d); x.setHours(12, 0, 0, 0); return x; };
const dkey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const fromKey = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d, 12); };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
/* ---------- Review: main points and review questions ---------- */
// Kollel Iyun Hadaf (dafyomi.co.il) writes a point-by-point outline and review questions for every daf of Bavli,
// and review questions with answers for every mishnah. Their files are named by masechta; only the names checked
// on their site are listed here. Any other masechta opens the Kollel's list of dafim for it instead.
// Sefaria name → [the Kollel's masechta number, folder, file prefix]
const KIH = 'https://www.dafyomi.co.il/';
const KIH_DAF = {
  Berakhot: [1, 'berachos', 'br'], Shabbat: [2], Eruvin: [3], Pesachim: [4, 'pesachim', 'ps'], Shekalim: [5, 'shekalim', 'sk'], Yoma: [6],
  Sukkah: [7, 'sukah', 'su'], Beitzah: [8], 'Rosh Hashanah': [9], Taanit: [10], Megillah: [11], 'Moed Katan': [12], Chagigah: [13],
  Yevamot: [14], Ketubot: [15], Nedarim: [16], Nazir: [17], Sotah: [18, 'sotah', 'so'], Gittin: [19], Kiddushin: [20],
  'Bava Kamma': [21], 'Bava Metzia': [22], 'Bava Batra': [23], Sanhedrin: [24], Makkot: [25], Shevuot: [26], 'Avodah Zarah': [27],
  Horayot: [30], Zevachim: [31], Menachot: [32, 'menachos', 'mn'], Chullin: [33, 'chulin', 'ch'], Bekhorot: [34, 'bechoros', 'be'],
  Arakhin: [35, 'erchin', 'er'], Temurah: [36, 'temurah', 'tm'], Keritot: [37, 'kerisus', 'kr'], Meilah: [38, 'meilah', 'ml'],
  Tamid: [39, 'tamid', 'ml'], Kinnim: [40], Middot: [41], Niddah: [42, 'nidah', 'ni'],
};
// Mishnah: Sefaria name → [folder, file prefix]
const KIH_MISHNAH = { Kelim: ['taharos', 'kl'], Negaim: ['taharos', 'ng'], Parah: ['taharos', 'pr'], Mikvaot: ['taharos', 'mk'], Niddah: ['nidah', 'ni'], Temurah: ['temurah', 'tm'] };
const pad3 = n => String(n).padStart(3, '0');

// Review links for a day, or [] where nothing reliable exists online.
function reviewLinks(it, r, today) {
  if (!r || r.off || !r.ref) return [];
  const id = it.p?.id;
  const kih = { c: '#7a4b12', l: 'KIH' };
  // Gemara (Daf Yomi, Amud Yomi, Oraysa)
  if (['dafyomi', 'amudyomi', 'oraysa'].includes(id)) {
    const m = r.ref.match(/^([A-Za-z_]+)\.(\d+)[ab]?/);
    const k = m && KIH_DAF[m[1].replace(/_/g, ' ')];
    if (!k) return [];
    const [gid, folder, ab] = k, daf = +m[2], nm = MASECHTOS[m[1].replace(/_/g, ' ')]?.[0] || m[1];
    if (r.chazara || !folder) {
      const hint = r.chazara ? `Pick this week's dafim (${r.brief.replace(/^Chazara: /, '')})` : `Tap daf ${daf} in the list`;
      return [
        { ...kih, name: 'Main points', sub: `Point-by-point outline of ${nm}. ${hint}`, href: `${KIH}section.php?gid=${gid}&sid=6` },
        { ...kih, name: 'Review questions', sub: `Questions and answers on ${nm}. ${hint}`, href: `${KIH}section.php?gid=${gid}&sid=21` }];
    }
    const amud = id === 'dafyomi' ? '' : ` (the whole daf; today's amud is ${daf}${/b$/.test(r.ref.split('-')[0]) ? 'b' : 'a'})`;
    return [
      { ...kih, name: 'Main points', sub: `Point-by-point outline of ${nm} ${daf}${amud}`, href: `${KIH}${folder}/points/${ab}-ps-${pad3(daf)}.htm` },
      { ...kih, name: 'Review questions', sub: `Test yourself on ${nm} ${daf}, answers included`, href: `${KIH}${folder}/review/${ab}-rg-${pad3(daf)}.htm?q=1` }];
  }
  // Mishnah (Mishnah Yomis, Perek Yomi)
  if (['mishnayomis', 'perekyomi'].includes(id)) {
    const m = r.ref.match(/^Mishnah_([A-Za-z_]+)\.(\d+)(?:\.(\d+))?/);
    if (!m) return [];
    const k = KIH_MISHNAH[m[1].replace(/_/g, ' ')], perek = +m[2], mish = +(m[3] || 1);
    if (k) {
      const base = `${KIH}${k[0]}/review/${k[1]}-rm-${pad3(perek)}.htm`;
      return [
        { ...kih, name: 'Main points', sub: `Each mishnah explained in short, from ${id === 'perekyomi' ? `perek ${perek}` : `${perek}:${mish}`}`, href: `${base}?q=0#m${mish}` },
        { ...kih, name: 'Review questions', sub: 'Test yourself, answers included', href: `${base}#m${mish}` }];
    }
    // The Kollel's own page for today's Mishnah Yomis works for any masechta, but only shows today.
    if (id === 'mishnayomis' && today) return [{ ...kih, name: "Today's main points and review", sub: "Kollel Iyun Hadaf's page for today's mishnayos", href: `${KIH}calendars/myomi/todays_mishnah.php` }];
  }
  return [];
}
const isRev = (k, d) => !!state.rev[dkey(d)]?.[k];
function setRev(k, d, v) {
  const dk = dkey(d);
  state.rev[dk] = state.rev[dk] || {};
  if (v) state.rev[dk][k] = 1; else delete state.rev[dk][k];
  if (!Object.keys(state.rev[dk]).length) delete state.rev[dk];
  save();
}

const COPY = `<p class="copy">© ${new Date().getFullYear()} Nesanel. All rights reserved. · <a href="privacy.html">Privacy</a><br>Schedules from Hebcal · Texts from Sefaria</p>`;
const SHAREICON = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M7.5 7.5 12 3l4.5 4.5"/><path d="M8 10H6a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-9a1 1 0 0 0-1-1h-2"/></svg>';
const CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const sefariaUrl = ref => `https://www.sefaria.org/${ref}?lang=bi`;
const slug = s => s.replace(/ /g, '_');

let day = noon(new Date());

/* ---------- What to learn on a day ---------- */

// Oraysa Amud V'chazara: a new amud each Sunday–Thursday (Yom Tov too), Friday and Shabbos review the week.
// Checked against Oraysa's own dates: Kiddushin began Sunday Nov 1, 2026. Not in Shas order, so only the
// masechtos Oraysa has announced are listed; after them the app points to Oraysa's luach.
const ORAYSA = { start: '2026-11-01', seq: [['Kiddushin', 82], ['Ketubot', 112]] };
function oraysaDay(d) {
  const start = fromKey(ORAYSA.start);
  if (d < start) return null;
  const learn = x => x.getDay() <= 4; // Sun=0 … Thu=4
  let n = 0;
  for (let x = new Date(start); x <= d; x = addDays(x, 1)) if (learn(x)) n++;
  const at = k => { for (const [s, size] of ORAYSA.seq) { const len = (size - 1) * 2; if (k < len) return { s, daf: 2 + Math.floor(k / 2), side: k % 2 ? 'b' : 'a', k, len }; k -= len; } return null; };
  const name = s => MASECHTOS[s][0];
  if (learn(d)) {
    const a = at(n - 1);
    if (!a) return { brief: "See Oraysa's luach", off: true, ref: null, url: 'https://oraysa.org/' };
    return { begins: a.k === 0 ? name(a.s) : null, siyum: a.k === a.len - 1 ? name(a.s) : null, brief: `${name(a.s)} ${a.daf}${a.side}`, ref: `${slug(a.s)}.${a.daf}${a.side}`, url: sefariaUrl(`${slug(a.s)}.${a.daf}${a.side}`),
      progress: { at: a.k, of: a.len, label: `Amud ${a.daf}${a.side} in ${name(a.s)}` } };
  }
  // Friday / Shabbos: chazara of this week's amudim
  const first = at(Math.max(0, n - 5)), last = at(n - 1);
  if (!first || !last) return { brief: "See Oraysa's luach", off: true, ref: null, url: 'https://oraysa.org/' };
  const same = first.s === last.s;
  const ref = same ? `${slug(first.s)}.${first.daf}${first.side}-${last.daf}${last.side}` : `${slug(last.s)}.2a-${last.daf}${last.side}`;
  return { brief: `Chazara: ${name(last.s)} ${same ? first.daf + first.side : '2a'}–${last.daf}${last.side}`, ref, url: sefariaUrl(ref), chazara: true,
    progress: { at: last.k, of: last.len, label: `This week's amudim in ${name(last.s)}` } };
}

function yomi(p, d) {
  if (p.custom === 'oraysa') return oraysaDay(d);
  try {
    const ev = DailyLearning.lookup(p.cal, new HDate(d));
    if (!ev) return null;
    const raw = (ev.renderBrief ? ev.renderBrief('en') : ev.render('en')).replace(/^[^:]*(Yomi|HaYomi|Amud HaYomi):\s*/, '');
    const brief = p.id === 'kitzur' ? 'Siman ' + raw : frum(raw);
    let url = ev.url ? ev.url() : null, ref = null;
    if (url && url.includes('sefaria.org/')) {
      ref = new URL(url).pathname.slice(1);
      if (p.daf) ref = ref.replace(/\.(\d+)a$/, '.$1a-$1b');
    }
    let progress = null;
    const m = p.daf && raw.match(/^(.+) (\d+)$/);
    if (m && BAVLI[m[1]]) progress = { at: +m[2] - 1, of: BAVLI[m[1]] - 1, label: `Daf ${m[2]} of ${BAVLI[m[1]]} in ${SAY[m[1]] || m[1]}` };
    const begins = m && +m[2] === 2 ? SAY[m[1]] || m[1] : null, siyum = m && BAVLI[m[1]] && +m[2] === BAVLI[m[1]] ? SAY[m[1]] || m[1] : null;
    const out = { begins, siyum, brief, heBrief: p.heBrief ? ev.render('he') : '', url, ref, progress };
    if (p.id === 'tanya' && ref && ev.reading) Object.assign(out, tanyaPart(ev.reading, d, ref));
    return out;
  } catch (e) { console.warn(p.cal, e); return null; }
}

// Hebcal gives only where each day's Tanya starts, so the portion runs until the next day's start.
function tanyaPart(a, d, ref) {
  let b = null;
  try { b = DailyLearning.lookup('tanyayomi', new HDate(addDays(d, 1)))?.reading; } catch {}
  if (a.chap == null) { // a section without chapters (like the Compiler's Foreword)
    const sec = ref.replace(/\.\d+$/, '');
    if (b && b.section === a.section && b.verse > a.verse) return { ref: `${sec}.${a.verse}-${b.verse - 1}` };
    return { ref: sec, from: a.verse };
  }
  if (!/\.\d+\.\d+$/.test(ref)) return {};
  const base = ref.replace(/\.\d+\.\d+$/, ''), name = `${a.book} ${a.chap}`;
  if (b && b.book === a.book && b.chap === a.chap && b.verse > a.verse)
    return { ref: `${base}.${a.chap}.${a.verse}-${b.verse - 1}`, brief: `${name}:${a.verse}–${b.verse - 1}` };
  const whole = a.verse === 1;
  const spill = b && b.book === a.book && b.chap === a.chap + 1 && b.verse > 1;
  return { ref: `${base}.${a.chap}`, from: a.verse, extra: spill ? `${base}.${b.chap}.1-${b.verse - 1}` : null,
    brief: spill ? `${name}:${a.verse} – ${b.chap}:${b.verse - 1}` : whole ? name : `${name}:${a.verse}–end` };
}

// Custom plans: a sefer, a pace, a start date.
const PLAN_TYPES = {
  gemara: { label: 'Gemara', b: 'גמ׳', paces: { daf: 'A daf a day', amud: 'An amud a day' },
    list: () => Object.entries(BAVLI).filter(([h]) => !['Shekalim', 'Kinnim', 'Tamid', 'Midot'].includes(h))
      .map(([h, n]) => { const s = BAVLI_SEFARIA[h] || h; return { s, en: MASECHTOS[s][0], he: MASECHTOS[s][1], size: n }; }) },
  mishnah: { label: 'Mishnah', b: 'משנה', count: true, paces: { num: 'Mishnayos a day', perek: 'A perek a day' },
    list: () => Object.entries(MISHNAYOT).map(([s, per]) => ({ s, en: MASECHTOS[s][0], he: MASECHTOS[s][1], per })) },
  tanach: { label: 'Tanach', b: 'תנ״ך', paces: { perek: 'A perek a day', two: 'Two perakim a day' },
    list: () => Object.entries(TANACH).map(([k, n]) => { const s = k === 'Nachum' ? 'Nahum' : k; return { s, en: SEFARIM[s][0], he: SEFARIM[s][1], size: n }; }) },
  // The kinds below are plain lists of units (perakim or simanim); units() lists them in order.
  rambam: { label: 'Rambam', b: 'רמב״ם', pick: 'Hilchos', paces: { one: 'A perek a day', three: 'Three perakim a day' }, per: { one: 1, three: 3 },
    list: () => [{ s: '*', en: 'All of Mishneh Torah, from the start', he: '' },
      ...Object.keys(RAMBAM).map(n => ({ s: n, en: Locale.gettext(n, 'he'), he: '' }))],
    units: sf => (sf.s === '*' ? Object.entries(RAMBAM) : [[sf.s, RAMBAM[sf.s]]]).flatMap(([n, c]) => Array.from({ length: c }, (_, i) => ({ book: n, n: i + 1 }))),
    ref: u => `Mishneh_Torah,_${slug(u.book)}.${u.n}`, he: u => `${Locale.gettext(u.book, 'he')} פרק ${u.n}`, en: u => `perek ${u.n}`, title: 'Rambam' },
  sa: { label: 'Shulchan Aruch', b: 'שו״ע', pick: 'Sefer', paces: { one: 'A siman a day', two: 'Two simanim a day' }, per: { one: 1, two: 2 },
    list: () => [{ s: 'Shulchan Arukh, Orach Chayim', en: 'Orach Chaim, with the Mishnah Berurah', he: 'אורח חיים' }],
    units: () => Array.from({ length: 697 }, (_, i) => ({ n: i + 1 })),
    ref: u => `Shulchan_Arukh,_Orach_Chayim.${u.n}`, en: u => `Orach Chaim siman ${u.n}`, title: 'Shulchan Aruch' },
  kitzur: { label: 'Kitzur', b: 'קצש״ע', pick: 'Sefer', paces: { one: 'A siman a day', two: 'Two simanim a day' }, per: { one: 1, two: 2 },
    list: () => [{ s: 'Kitzur Shulchan Arukh', en: 'Kitzur Shulchan Aruch', he: 'קיצור שולחן ערוך' }],
    units: () => Array.from({ length: 221 }, (_, i) => ({ n: i + 1 })),
    ref: u => `Kitzur_Shulchan_Arukh.${u.n}`, en: u => `Kitzur siman ${u.n}`, title: 'Kitzur' },
  // Tehillim goes round and round: each pace finishes the sefer, then starts again.
  tehillim: { label: 'Tehillim', b: 'תהלים', pick: 'Sefer', cycle: true,
    paces: { week: 'Finish every week', five: 'Finish every 5 days', three: 'Three perakim a day', perek: 'A perek a day' },
    list: () => [{ s: 'Psalms', en: 'Tehillim', he: 'תהלים' }] },
};
// The minhag for saying all of Tehillim in a week, by the day of the week (Sunday first), and by its five sefarim.
const TEH_WEEK = [[1, 29], [30, 50], [51, 72], [73, 89], [90, 106], [107, 119], [120, 150]];
const TEH_FIVE = [[1, 41], [42, 72], [73, 89], [90, 106], [107, 150]];
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Shabbos'];
function tehillimDay(pl, d, n) {
  let p1, p2, k, len;
  if (pl.pace === 'week') { k = d.getDay(); len = 7; [p1, p2] = TEH_WEEK[k]; }
  else if (pl.pace === 'five') { len = 5; k = n % len; [p1, p2] = TEH_FIVE[k]; }
  else { const per = pl.pace === 'three' ? 3 : 1; len = 150 / per; k = n % len; p1 = k * per + 1; p2 = p1 + per - 1; }
  const ref = `Psalms.${p1}${p2 > p1 ? '-' + p2 : ''}`;
  return { siyum: k === len - 1 ? 'Sefer Tehillim' : null, brief: `Tehillim ${p1}${p2 > p1 ? '–' + p2 : ''}`, ref, url: sefariaUrl(ref),
    progress: { at: p1 - 1, of: 150, label: pl.pace === 'week' ? `${DAYS[k]}'s Tehillim, perek ${p1} of 150` : `Perek ${p1} of 150 in Tehillim` } };
}
// Mishnah by the number: the pace is the number itself ('4'). Schedules made before v34 say 'two'.
const mishPer = pl => (pl.pace === 'two' ? 2 : +pl.pace);
const COUNT_OK = /^[1-9]\d?$/;
const paceOk = (t, p) => (t.count && (p === 'two' || COUNT_OK.test(p))) || (p !== 'num' && Object.hasOwn(t.paces, p));
const firstPace = t => (t.count ? '2' : Object.keys(t.paces)[0]);
function paceName(pl) {
  const t = PLAN_TYPES[pl.type];
  if (!t.count || pl.pace === 'perek') return t.paces[pl.pace];
  const k = mishPer(pl);
  return k === 1 ? 'One mishnah a day' : `${k === 2 ? 'Two' : k} mishnayos a day`;
}
const findSefer = pl => PLAN_TYPES[pl.type].list().find(x => x.s === pl.sefer);

function learningDay(pl, d) { // 0 on the start day; null before it or on a skipped Shabbos
  const start = fromKey(pl.start);
  if (d < start) return null;
  if (pl.skipShabbos && pl.pace !== 'week' && d.getDay() === 6) return null;
  let n = 0;
  for (let x = new Date(start); dkey(x) !== dkey(d); x = addDays(x, 1)) if (!(pl.skipShabbos && x.getDay() === 6)) n++;
  return n;
}

function planDay(pl, d) {
  const sf = findSefer(pl);
  if (!sf) return null;
  const n = learningDay(pl, d);
  if (n === null) return { brief: d < fromKey(pl.start) ? 'Starts ' + fromKey(pl.start).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'Shabbos — no learning scheduled', ref: null, off: true };
  let brief, ref, at, of, label;
  const T = PLAN_TYPES[pl.type];
  if (pl.type === 'tehillim') return tehillimDay(pl, d, n);
  if (T.units) {
    const all = T.units(sf), per = T.per[pl.pace] || 1, day = all.slice(n * per, n * per + per);
    if (!day.length) return finished(pl);
    const a = day[0], z = day[day.length - 1], same = !a.book || a.book === z.book;
    ref = same && z !== a ? `${T.ref(a)}-${z.n}` : T.ref(a);
    brief = z !== a ? `${T.en(a)}–${z.n}` : T.en(a);
    const heBrief = T.he ? (z !== a && same ? `${T.he(a)}-${z.n}` : T.he(a)) : '';
    if (T.he) brief = `Rambam, ${brief}`;
    const left = all.length - n * per;
    return { begins: n === 0 ? sf.en : null, siyum: left <= per ? sf.en : null, brief, heBrief, ref, url: sefariaUrl(ref),
      progress: { at: n * per, of: all.length, label: `${n * per + 1} of ${all.length} ${pl.type === 'rambam' ? 'perakim' : 'simanim'}` } };
  }
  if (pl.type === 'gemara') {
    of = sf.size - 1;
    if (pl.pace === 'daf') { const daf = 2 + n; if (daf > sf.size) return finished(pl); at = n; brief = `${sf.en} ${daf}`; ref = `${slug(sf.s)}.${daf}a-${daf}b`; label = `Daf ${daf} of ${sf.size}`; }
    else { const daf = 2 + Math.floor(n / 2), side = n % 2 ? 'b' : 'a'; if (daf > sf.size) return finished(pl); at = n / 2; brief = `${sf.en} ${daf}${side}`; ref = `${slug(sf.s)}.${daf}${side}`; label = `Amud ${daf}${side} of ${sf.size}b`; }
  } else if (pl.type === 'mishnah') {
    if (pl.pace === 'perek') { const p = n + 1; if (p > sf.per.length) return finished(pl); at = n; of = sf.per.length; brief = `${sf.en} perek ${p}`; ref = `Mishnah_${slug(sf.s)}.${p}`; label = `Perek ${p} of ${sf.per.length}`; }
    else {
      const all = sf.per.flatMap((c, i) => Array.from({ length: c }, (_, j) => [i + 1, j + 1]));
      const per = mishPer(pl), a = all[per * n], z = all[Math.min(per * n + per - 1, all.length - 1)];
      if (!a) return finished(pl);
      at = per * n; of = all.length;
      brief = a[0] === z[0] ? `${sf.en} ${a[0]}:${a[1]}${z[1] !== a[1] ? '-' + z[1] : ''}` : `${sf.en} ${a[0]}:${a[1]}-${z[0]}:${z[1]}`;
      ref = a[0] === z[0] ? `Mishnah_${slug(sf.s)}.${a[0]}.${a[1]}${z[1] !== a[1] ? '-' + z[1] : ''}` : `Mishnah_${slug(sf.s)}.${a[0]}.${a[1]}-${z[0]}.${z[1]}`;
      label = `Mishnah ${per * n + 1} of ${all.length}`;
    }
  } else {
    const per = pl.pace === 'two' ? 2 : 1, p1 = n * per + 1, p2 = Math.min(p1 + per - 1, sf.size);
    if (p1 > sf.size) return finished(pl);
    at = n * per; of = sf.size; brief = `${sf.en} ${p1}${p2 > p1 ? '-' + p2 : ''}`; ref = `${slug(sf.s)}.${p1}${p2 > p1 ? '-' + p2 : ''}`; label = `Perek ${p1} of ${sf.size}`;
  }
  return { begins: n === 0 ? sf.en : null, siyum: n === planLength(pl, sf) - 1 ? sf.en : null, brief, ref, url: sefariaUrl(ref), progress: { at, of, label: `${label} in ${sf.en}` } };
}
function planLength(pl, sf) {
  const T = PLAN_TYPES[pl.type];
  if (T.units) return Math.ceil(T.units(sf).length / (T.per[pl.pace] || 1));
  if (pl.type === 'tehillim') return { week: 7, five: 5, three: 50, perek: 150 }[pl.pace];
  if (pl.type === 'gemara') return pl.pace === 'daf' ? sf.size - 1 : (sf.size - 1) * 2;
  if (pl.type === 'mishnah') return pl.pace === 'perek' ? sf.per.length : Math.ceil(sf.per.reduce((a, b) => a + b, 0) / mishPer(pl));
  return Math.ceil(sf.size / (pl.pace === 'two' ? 2 : 1));
}
const finished = pl => ({ brief: `Finished ${findSefer(pl).en} — mazel tov!`, ref: null, off: true, siyum: true });

const COLORS = ['#d39b2a', '#c2456e', '#2f8f83', '#5b6ee1', '#e0733a', '#8a5cc7', '#4f9d3a', '#b0476f'];
function items() { // everything this person follows, in order
  const out = [];
  for (const id of state.follow) { const p = PROGRAMS.find(x => x.id === id); if (p) out.push({ key: p.id, p, name: p.en, b: p.b, get: d => yomi(p, d) }); }
  for (const pl of state.plans) { const t = PLAN_TYPES[pl.type]; const sf = findSefer(pl); if (sf) out.push({ key: pl.id, pl, name: `${t.units && (sf.s === '*' || t.title === 'Rambam') ? t.title : sf.en} · ${paceName(pl).toLowerCase()}`, b: t.b, get: d => planDay(pl, d) }); }
  out.forEach((it, i) => { it.color = COLORS[i % COLORS.length]; });
  return out;
}
const itemByKey = k => items().find(i => i.key === k) || (PROGRAMS.find(p => p.id === k) && { key: k, p: PROGRAMS.find(p => p.id === k), name: PROGRAMS.find(p => p.id === k).en, b: PROGRAMS.find(p => p.id === k).b, get: d => yomi(PROGRAMS.find(p => p.id === k), d) });

const isDone = (k, d) => !!state.done[dkey(d)]?.[k];
function setDone(k, d, v) {
  const dk = dkey(d);
  state.done[dk] = state.done[dk] || {};
  if (v) state.done[dk][k] = 1; else delete state.done[dk][k];
  if (!Object.keys(state.done[dk]).length) delete state.done[dk];
  save();
}
function streak(k) { // days in a row, counting back from today (or yesterday if today isn't checked yet)
  let d = noon(new Date()), n = 0;
  if (!isDone(k, d)) d = addDays(d, -1);
  while (isDone(k, d) && n < 5000) { n++; d = addDays(d, -1); }
  return n;
}

// After someone opens a shiur, ask once: make it their shiur for this program?
function askHtml(it) {
  const lt = state.lastTap;
  if (!lt || lt.key !== it.key || state.fav[it.key] === lt.name) return '';
  return `<div class="ask"><p>You opened <b>${esc(lt.name)}</b>. Make it your shiur for ${esc(it.name)}? <small>It will show first every day.</small></p>
    <div><button class="go" data-ask="${esc(it.key)}" data-ans="yes">⭐ Yes</button><button class="no" data-ask="${esc(it.key)}" data-ans="no">No thanks</button></div></div>`;
}
// "Learned" moment: where you are, your streak, what's next, the next siyum.
function doneSheet(it, d) {
  if (!it) return;
  const r = it.get(d); if (!r || r.off) return;
  const s = dkey(d) === dkey(noon(new Date())) ? streak(it.key) : 0;
  let next = null, siyumIn = 0, siyumOn = '';
  for (let i = 1; i <= 120; i++) { const x = it.get(addDays(d, i)); if (!x) continue; if (!next) next = x; if (x.off) break; if (x.siyum) { siyumIn = i; siyumOn = x.siyum; break; } }
  const left = r.progress ? r.progress.of - r.progress.at : null;
  const lines = [];
  if (r.siyum) lines.push(`<li class="big">🎉 You finished ${esc(r.siyum)}! Mazel tov on the siyum.</li>`);
  else if (r.progress) lines.push(`<li><span>📖</span>${esc(r.progress.label)}${left > 0 ? ` · ${left} to go` : ''}</li>`);
  if (s > 1) lines.push(`<li><span>🔥</span>${s} days in a row</li>`);
  else if (s === 1) lines.push(`<li><span>🔥</span>Day 1 of your streak. Come back tomorrow to keep it going.</li>`);
  if (next && !next.off) lines.push(`<li><span>➡️</span>Tomorrow: ${esc(next.brief)}</li>`);
  if (siyumIn && !r.siyum) lines.push(`<li><span>🎉</span>Siyum on ${esc(siyumOn)} ${siyumIn === 1 ? 'tomorrow' : `in ${siyumIn} days`}</li>`);
  const rv = isRev(it.key, d) ? [] : reviewLinks(it, r, isTodayKey(d));
  $('doneIn').innerHTML = `<div class="tick">${CHECK}</div><h2>Learned!</h2><p class="what">${esc(it.name)} · ${esc(r.brief)}</p><ul>${lines.join('')}</ul>${rv.length ? `<button class="revgo" data-revgo="${esc(it.key)}">📝 Review the main points ›</button>` : ''}`;
  const dg = $('done');
  if (dg.showModal) dg.showModal(); else dg.setAttribute('open', '');
}

/* ---------- Screens ---------- */

function setBar(title, sub, back, dates = !back) {
  $('barTitle').innerHTML = esc(title) + (sub ? `<small>${esc(sub)}</small>` : '');
  $('barBack').hidden = !back;
  for (const id of ['prev', 'today', 'next']) $(id).hidden = !dates;
}
function dateLine(d) {
  const t = dkey(d) === dkey(noon(new Date()));
  return (t ? 'Today · ' : '') + d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

const isTodayKey = d => dkey(d) === dkey(noon(new Date()));
function notToday() {
  if (isTodayKey(day)) return '';
  return `<div class="away"><span>You're looking at <b>${esc(day.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' }))}</b></span><button data-act="today">Back to today</button></div>`;
}

function ring(done, total) {
  const r = 26, c = 2 * Math.PI * r, f = total ? done / total : 0;
  return `<svg class="ring" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="${r}" fill="none" stroke="#ffffff33" stroke-width="7"/>
    <circle cx="32" cy="32" r="${r}" fill="none" stroke="#d39b2a" stroke-width="7" stroke-linecap="round" stroke-dasharray="${c * f} ${c}" transform="rotate(-90 32 32)"/>
    <text x="32" y="37" text-anchor="middle" fill="#fff" font-size="15" font-weight="700" font-family="Rubik,sans-serif">${done}/${total}</text></svg>`;
}

function drawToday() {
  setBar('Daily Limud', new HDate(day).renderGematriya(), false);
  const list = items();
  const rows = list.map(i => ({ i, r: i.get(day) }));
  const countable = rows.filter(x => x.r && !x.r.off);
  const done = countable.filter(x => isDone(x.i.key, day)).length;
  const tip = !standalone() && !state.tipHidden ? `<div class="tip"><img src="icons/icon-192.png" alt=""><p><b>Use it like an app</b></p><button class="go" data-act="guide">Show me how</button><button class="x" data-act="tipx" aria-label="Hide">✕</button></div>` : '';
  $('v-today').innerHTML = `
    ${tip}
    ${notToday()}
    ${list.map(i => askHtml(i)).join('')}
    <div class="hello"><h2>${esc(dateLine(day))}</h2></div>
    ${list.length ? `
    <div class="prog">${ring(done, countable.length)}<div><b>${done === countable.length && countable.length ? 'All done for the day!' : `${countable.length - done} left to learn`}</b><span>Tap the circle when you finish one.</span></div></div>
    ${rows.map(({ i, r }) => {
      const dn = isDone(i.key, day), s = streak(i.key);
      return `<div class="card ${dn ? 'done' : ''}">
        <button class="open" data-open="${esc(i.key)}"><span class="badge">${esc(i.b)}</span>
          <span><span class="nm">${esc(i.name)}</span><br><span class="pt">${r ? (r.heBrief ? `<span class="he">${esc(r.heBrief)}</span>` : esc(r.brief)) : 'Nothing scheduled'}</span>
          ${favName(i) ? `<br><span class="st">⭐ ${esc(favName(i))}</span>` : ''}${s > 1 ? `<br><span class="st">🔥 ${s} days in a row</span>` : ''}${isRev(i.key, day) ? `<br><span class="st">✓ Reviewed</span>` : dn && reviewLinks(i, r, isTodayKey(day)).length ? `<br><span class="st">Next: review the main points</span>` : ''}</span></button>
        ${r && !r.off ? `<button class="check" data-check="${esc(i.key)}" aria-pressed="${dn}" aria-label="Mark ${esc(i.name)} as learned">${CHECK}</button>` : ''}
      </div>`;
    }).join('')}` : `<div class="empty"><p><b>Pick what you learn</b><br>Choose Daf Yomi, Mishnah Yomis, Nach Yomi or any other program, and today's learning shows up here.</p><button class="primary" data-go="explore">Choose my programs</button></div>`}
    <button class="add" data-go="explore">+ Add a program or make your own</button>
    <button class="sharebtn light" data-act="share">${SHAREICON} Share Daily Limud</button>
    ${COPY}`;
}

function drawExplore() {
  setBar('Programs', 'Pick what you learn', false, false);
  const groups = [...new Set(PROGRAMS.map(p => p.grp))];
  $('v-explore').innerHTML = `
    <button class="make" data-go="new"><span class="badge">+</span><span class="txt"><b>Make your own schedule</b><span>Any masechta, Mishnah, Tanach or Tehillim, at your pace.</span></span><span class="go">Start ›</span></button>
    ${state.plans.length ? `<h2 class="sec">My own schedules</h2>${state.plans.map(pl => { const sf = findSefer(pl); return sf ? `<div class="row"><span class="badge">${PLAN_TYPES[pl.type].b}</span><div class="info"><div class="t">${esc(sf.en)}</div><div class="d">${esc(paceName(pl))}, from ${esc(fromKey(pl.start).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }))}</div></div><button class="tog" data-open="${esc(pl.id)}">Open</button></div>` : ''; }).join('')}` : ''}
    ${groups.map(g => `<h2 class="sec">${esc(g)}</h2>${PROGRAMS.filter(p => p.grp === g).map(p => {
      const on = state.follow.includes(p.id);
      return `<div class="row"><span class="badge">${esc(p.b)}</span><div class="info"><div class="t">${esc(p.en)} <span class="he" style="color:var(--soft)">${esc(p.he)}</span></div><div class="d">${esc(p.d)}</div></div>
        <button class="tog" data-follow="${p.id}" aria-pressed="${on}">${on ? '✓ Following' : 'Follow'}</button></div>`;
    }).join('')}`).join('')}
    <h2 class="sec">This app</h2>
    <div class="row"><div class="info"><div class="t">Add to your home screen</div><div class="d">Open it like an app</div></div><button class="tog" data-act="guide">Show me</button></div>
    <div class="row"><div class="info"><div class="t">Share Daily Limud</div><div class="d">Send the link to a friend or your shul's chat</div></div><button class="tog" data-act="share">Share</button></div>
    <div class="row"><div class="info"><div class="t">Start over</div><div class="d">Go back to the welcome screen</div></div><button class="tog" data-act="welcome">Open</button></div>
    <p class="note">Your choices and check marks stay on this phone.</p>
    ${COPY}`;
}

/* ---------- Calendar ---------- */

const GEM = n => { const o = ['', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט'], t = ['', 'י', 'כ', 'ל']; if (n === 15) return 'ט״ו'; if (n === 16) return 'ט״ז'; const s = t[Math.floor(n / 10)] + o[n % 10]; return s.length > 1 ? s.slice(0, -1) + '״' + s.slice(-1) : s + '׳'; };
const heMonth = d => new HDate(d).renderGematriya().split(' ').slice(1, -1).join(' ').replace(/[\u0591-\u05C7]/g, '');
let calMonth = null, calSel = null;
function drawCal() {
  setBar('Calendar', 'Look ahead and plan', false, false);
  const list = items();
  if (!calMonth) { calMonth = new Date(day.getFullYear(), day.getMonth(), 1, 12); calSel = dkey(day); }
  const y = calMonth.getFullYear(), m = calMonth.getMonth();
  const first = new Date(y, m, 1, 12), days = new Date(y, m + 1, 0).getDate();
  const todayK = dkey(noon(new Date()));
  const events = [];
  const cells = [];
  for (let i = 0; i < first.getDay(); i++) cells.push('<span></span>');
  for (let n = 1; n <= days; n++) {
    const d = new Date(y, m, n, 12), k = dkey(d);
    const rs = list.map(it => ({ it, r: it.get(d) })).filter(x => x.r && !x.r.off);
    const done = rs.filter(x => isDone(x.it.key, d)).length;
    const star = rs.some(x => x.r.siyum);
    rs.forEach(x => { if (x.r.siyum) events.push({ d, t: `Siyum on ${x.r.siyum}`, it: x.it, star: 1 }); if (x.r.begins) events.push({ d, t: `${x.r.begins} begins`, it: x.it }); });
    const cls = [k === todayK ? 'tdy' : '', k === calSel ? 'sel' : '', rs.length && done === rs.length ? 'all' : done ? 'some' : ''].join(' ');
    cells.push(`<button class="cd ${cls}" data-day="${k}" aria-label="${esc(d.toDateString())}${done ? `, ${done} of ${rs.length} learned` : ''}">
      <b>${n}</b><i class="he">${GEM(new HDate(d).getDate())}</i>
      <span class="dots">${rs.slice(0, 5).map(x => `<em class="${isDone(x.it.key, d) ? 'on' : ''}" style="background:${isDone(x.it.key, d) ? x.it.color : 'transparent'};border-color:${x.it.color}"></em>`).join('')}</span>
      ${star ? '<s aria-hidden="true">★</s>' : ''}</button>`);
  }
  const sd = fromKey(calSel);
  const selRows = list.map(it => ({ it, r: it.get(sd) }));
  $('v-cal').innerHTML = `
    <div class="mh"><button data-cal="-1" aria-label="Previous month">‹</button>
      <div><b>${esc(first.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }))}</b><span class="he">${esc(heMonth(first))}${heMonth(first) !== heMonth(new Date(y, m, days, 12)) ? ' – ' + esc(heMonth(new Date(y, m, days, 12))) : ''}</span></div>
      <button data-cal="1" aria-label="Next month">›</button></div>
    <div class="wk">${['S', 'M', 'T', 'W', 'T', 'F', 'ש'].map(w => `<span>${w}</span>`).join('')}</div>
    <div class="grid">${cells.join('')}</div>
    <div class="legend">${list.map(it => `<span><em style="background:${it.color}"></em>${esc(it.name)}</span>`).join('')}<span><s>★</s> Siyum</span></div>
    <section class="dayc">
      <div class="dh"><div><b>${esc(sd.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }))}</b><span class="he">${esc(new HDate(sd).renderGematriya())}</span></div>
        <button class="go" data-goday="${calSel}">Open this day</button></div>
      ${list.length ? selRows.map(({ it, r }) => `<div class="dr"><em style="background:${it.color}"></em><div><span class="nm">${esc(it.name)}</span><br><b>${r ? esc(r.brief) : 'Nothing scheduled'}</b>${r?.siyum ? ' <span class="sy">★ Siyum</span>' : ''}</div>${r && !r.off ? `<button class="check sm" data-ccheck="${esc(it.key)}" aria-pressed="${isDone(it.key, sd)}" aria-label="Mark ${esc(it.name)} as learned">${CHECK}</button>` : ''}</div>`).join('') : '<p class="note">Follow a program to see it here.</p>'}
    </section>
    ${events.length ? `<h2 class="sec">Coming up in ${esc(first.toLocaleDateString('en-US', { month: 'long' }))}</h2>${events.map(e => `<button class="ev" data-day="${dkey(e.d)}"><span class="evd"><b>${e.d.getDate()}</b>${esc(e.d.toLocaleDateString('en-US', { weekday: 'short' }))}</span><span>${e.star ? '★ ' : ''}${esc(e.t)}<br><small>${esc(e.it.name)}</small></span></button>`).join('')}` : ''}`;
}

let draft = null;
function newPreview() {
  const t = PLAN_TYPES[draft.type], pl = { ...draft, id: 'draft' };
  const first = planDay(pl, fromKey(draft.start)), sf = findSefer(pl), len = planLength(pl, sf);
  return `<b>First day:</b> ${first?.heBrief ? `<span class="he">${esc(first.heBrief)}</span>` : esc(first?.brief || '')}<br><span class="note">${draft.pace === 'week' && t.cycle ? 'Goes by the day of the week: Sunday 1–29, Monday 30–50, Tuesday 51–72, Wednesday 73–89, Thursday 90–106, Friday 107–119, Shabbos 120–150. Then again the next week.' : t.cycle ? `Finishes ${esc(sf.en)} every ${len} learning days, then starts again.` : `${len} learning ${len === 1 ? 'day' : 'days'} to finish ${esc(sf.en)}.`}</span>`;
}
function drawNew() {
  setBar('My own schedule', 'Pick a sefer and your own pace', false, false);
  draft = draft || { type: 'gemara', sefer: 'Berakhot', pace: 'daf', start: dkey(noon(new Date())), skipShabbos: false };
  const t = PLAN_TYPES[draft.type], list = t.list();
  if (!list.find(x => x.s === draft.sefer)) draft.sefer = list[0].s;
  if (!paceOk(t, draft.pace)) draft.pace = firstPace(t);
  const byNum = t.count && draft.pace !== 'perek';
  $('v-new').innerHTML = `<div class="form">
    ${draft.fromLink ? `<div class="linked"><b>A schedule was shared with you</b><span>Check it below, then tap <b>Add to my day</b>.</span></div>` : ''}
    <label>What do you want to learn?</label>
    <div class="chips">${Object.entries(PLAN_TYPES).map(([k, v]) => `<button data-type="${k}" aria-pressed="${draft.type === k}">${v.label}</button>`).join('')}</div>
    <label for="f-sefer">${t.pick || (draft.type === 'tanach' ? 'Sefer' : 'Masechta')}</label>
    <select id="f-sefer">${list.map(x => `<option value="${esc(x.s)}" ${x.s === draft.sefer ? 'selected' : ''}>${esc(x.en)}${x.he ? ' — ' + esc(x.he) : ''}</option>`).join('')}</select>
    <label>How much each day?</label>
    <div class="chips">${Object.entries(t.paces).map(([k, v]) => `<button data-pace="${k}" aria-pressed="${k === 'num' ? !!byNum : draft.pace === k}">${v}</button>`).join('')}</div>
    ${byNum ? `<label for="f-num">How many mishnayos a day?</label>
    <input type="text" id="f-num" inputmode="numeric" pattern="[0-9]*" maxlength="2" autocomplete="off" value="${mishPer(draft)}">` : ''}
    <label for="f-start">Start on</label>
    <input type="date" id="f-start" value="${esc(draft.start)}">
    ${draft.pace === 'week' ? '' : `<label class="cb"><input type="checkbox" id="f-shabbos" ${draft.skipShabbos ? 'checked' : ''}> Take Shabbos off</label>`}
    <div class="preview" id="f-preview">${newPreview()}</div>
    <button class="primary" id="f-save">Add to my day</button></div>`;
}

function drawDetail(key) {
  const it = itemByKey(key);
  if (!it) { location.hash = ''; return; }
  const p = it.p, r = it.get(day);
  setBar(it.name, dateLine(day), true);
  const q = shiurQ(it, r);
  const isToday = dkey(day) === dkey(noon(new Date()));
  const src = r && !r.off ? myShiurim(it, r, isToday) : [];
  const dn = isDone(key, day);
  const rv = r && !r.off ? reviewLinks(it, r, isToday) : [];
  const tab = state.tab === 'text' ? 'text' : state.tab === 'review' && rv.length ? 'review' : 'listen';
  const rd = isRev(key, day);
  $('v-detail').innerHTML = `${notToday()}
    <div class="hero"><div class="top"><span class="badge">${esc(it.b)}</span><div><div class="nm">${esc(p ? p.en + ' · ' + p.he : it.name)}</div>
      <div class="pt">${r ? esc(r.brief) : 'Nothing scheduled'}</div>${r?.heBrief ? `<div class="hp he">${esc(r.heBrief)}</div>` : ''}</div></div>
      ${r?.progress ? `<div class="bar2"><i style="width:${Math.min(100, Math.round(100 * r.progress.at / Math.max(1, r.progress.of)))}%"></i></div><div class="bar2txt">${esc(r.progress.label)}</div>` : ''}
      ${p?.note ? `<p class="note">${esc(p.note)}</p>` : ''}
    </div>
    ${r && !r.off ? `
    <button class="learned" id="learned" aria-pressed="${dn}">${dn ? CHECK.replace('<svg', '<svg width="22" height="22"') + ' Learned' : 'Mark as learned'}</button>
    <div class="tabs${rv.length ? ' three' : ''}" role="tablist"><button role="tab" id="t-listen" aria-selected="${tab === 'listen'}">Shiurim</button><button role="tab" id="t-text" aria-selected="${tab === 'text'}">Text</button>${rv.length ? `<button role="tab" id="t-review" aria-selected="${tab === 'review'}">Review${rd ? ' ✓' : ''}</button>` : ''}</div>
    <div id="pane-listen" ${tab === 'listen' ? '' : 'hidden'}>
      ${askHtml(it)}
      ${src.map(s => `<a class="site${s.mine ? ' mine' : ''}" href="${esc(s.href)}" data-shiur="${esc(s.search ? '' : s.name)}" data-key="${esc(key)}">
        <span class="lg" style="background:${s.c}">${esc(s.l)}</span><span>${s.mine ? '<em class="star">⭐ Your shiur</em>' : ''}<b>${esc(s.name)}</b><span>${esc(s.sub)}</span></span><span class="ar">›</span></a>`).join('')}
      <p class="note">${src.some(x => !x.search) ? 'The top ones open the shiurim directly. TorahAnytime, OU Torah and YouTube search their own sites, closest matches first.' : 'Searches of TorahAnytime, OU Torah and YouTube, closest matches first.'}${!isToday && it.p?.id === 'dafyomi' ? ' All Daf and DafYomi.org links show only on today’s date.' : ''}</p>
    </div>
    <div id="pane-text" ${tab === 'text' ? '' : 'hidden'}>
      <div class="tline"><div class="seg" role="group" aria-label="Text language"><button data-mode="he">Hebrew</button><button data-mode="both">With English</button></div>
      ${r.url ? `<a class="btn" href="${esc(r.url)}">Open on Sefaria</a>` : ''}</div>
      <div id="textbox" class="text"></div>
    </div>
    ${rv.length ? `<div id="pane-review" ${tab === 'review' ? '' : 'hidden'}>
      <p class="lead2">Go over the main points after you learn, so it stays with you.</p>
      ${rv.map(s => `<a class="site" href="${esc(s.href)}"><span class="lg" style="background:${s.c}">${esc(s.l)}</span><span><b>${esc(s.name)}</b><span>${esc(s.sub)}</span></span><span class="ar">›</span></a>`).join('')}
      <button class="learned" id="reviewed" aria-pressed="${rd}">${rd ? CHECK.replace('<svg', '<svg width="22" height="22"') + ' Reviewed' : 'Mark as reviewed'}</button>
      <p class="note">From Kollel Iyun Hadaf (dafyomi.co.il), written in English by talmidei chachamim in Yerushalayim.</p>
    </div>` : ''}` : ''}
    ${it.pl ? `<button class="sharebtn light" id="sharePlan">${SHAREICON} Share this schedule</button><button class="danger" id="delPlan">Remove this schedule</button>` : ''}`;
  if (!r || r.off) return;
  $('learned').onclick = () => { const v = !isDone(key, day); setDone(key, day, v); drawDetail(key); if (v) doneSheet(it, day); };
  const pick = t => { state.tab = t; save(); for (const x of ['listen', 'text', 'review']) { if (!$('t-' + x)) continue; $('t-' + x).setAttribute('aria-selected', t === x); $('pane-' + x).hidden = t !== x; } if (t === 'text') drawText(r); };
  $('t-listen').onclick = () => pick('listen');
  $('t-text').onclick = () => pick('text');
  if (rv.length) {
    $('t-review').onclick = () => pick('review');
    $('reviewed').onclick = () => { const v = !isRev(key, day); setRev(key, day, v); if (v && !isDone(key, day)) setDone(key, day, true); drawDetail(key); if (v) toast('Reviewed ✓ Kol hakavod!'); };
  }
  document.querySelectorAll('.seg button').forEach(b => b.onclick = () => { state.mode = b.dataset.mode; save(); drawText(r); });
  if (tab === 'text') drawText(r);
}

/* ---------- Text from Sefaria ---------- */

function clean(html) {
  const doc = new DOMParser().parseFromString(`<div>${html}</div>`, 'text/html');
  doc.querySelectorAll('sup, i.footnote').forEach(n => n.remove());
  const walk = node => [...node.childNodes].map(n => {
    if (n.nodeType === 3) return esc(n.textContent);
    if (n.nodeType !== 1) return '';
    const tag = n.tagName.toLowerCase(), inner = walk(n);
    if (tag === 'b' || tag === 'strong') return `<b>${inner}</b>`;
    if (tag === 'i' || tag === 'em') return `<i>${inner}</i>`;
    if (tag === 'br') return '<br>';
    return inner;
  }).join('');
  return walk(doc.body.firstChild);
}
const flat = t => Array.isArray(t) ? t.flatMap(flat) : [t ?? ''];
async function getVersion(ref, which) {
  const res = await fetch(`https://www.sefaria.org/api/v3/texts/${ref}?version=${which}`);
  if (!res.ok) throw new Error(res.status);
  const v = (await res.json()).versions?.[0];
  return v && v.text ? { segs: flat(v.text), title: v.versionTitle, license: v.license } : null;
}
const cache = new Map();
const getText = ref => { if (!cache.has(ref)) cache.set(ref, Promise.all([getVersion(ref, 'source'), getVersion(ref, 'translation').catch(() => null)])); return cache.get(ref); };

async function drawText(r) {
  const box = $('textbox');
  if (!box) return;
  const mode = state.mode === 'he' ? 'he' : 'both';
  document.querySelectorAll('.seg button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
  if (!r.ref) { box.innerHTML = `<p class="msg">${r.url ? 'This text isn’t available here yet. Use “Open on Sefaria”.' : 'The text isn’t available in the app for this program yet.'}</p>`; return; }
  box.innerHTML = `<p class="msg">Loading the text…</p>`;
  try {
    let [src, tr] = await getText(r.ref);
    if (!src) throw new Error('no text');
    if (r.from > 1) { src = { ...src, segs: src.segs.slice(r.from - 1) }; if (tr) tr = { ...tr, segs: tr.segs.slice(r.from - 1) }; }
    if (r.extra) { const [s2, t2] = await getText(r.extra); if (s2) { src = { ...src, segs: [...src.segs, ...s2.segs] }; if (tr) tr = t2 ? { ...tr, segs: [...tr.segs, ...t2.segs] } : null; } }
    const showTr = mode === 'both' && tr;
    box.innerHTML = (mode === 'both' && !tr ? `<p class="note">No English translation on Sefaria for this one.</p>` : '') +
      src.segs.map((s, i) => `<div class="seg-r"><div class="he" lang="he">${clean(s)}</div>${showTr ? `<div class="tr">${clean(tr.segs[i] || '')}</div>` : ''}</div>`).join('') +
      `<p class="src">Text from Sefaria: ${[src, showTr ? tr : null].filter(Boolean).map(v => `${esc(v.title)} (${esc(v.license)})`).join(' · ')}</p>`;
  } catch {
    box.innerHTML = `<p class="msg">Couldn't load the text right now. ${r.url ? `<a href="${esc(r.url)}">Open it on Sefaria</a> instead.` : ''}</p>`;
  }
}

/* ---------- Welcome (first open) ---------- */

let wStep = 1, wPick = null;
// Shiurim someone can choose as "their" shiur for a program (not the YouTube search).
function favChoices(id) {
  const it = itemByKey(id); if (!it) return [];
  const r = it.get(noon(new Date()));
  return r && !r.off ? shiurim(it, r, shiurQ(it, r), true).filter(x => !x.search) : [];
}
const wFavIds = () => [...wPick].filter(id => favChoices(id).length > 1);
function wSteps() { return wFavIds().length ? [1, 2, 3, 4] : [1, 2, 4]; }
function wHead() {
  const st = wSteps(), i = st.indexOf(wStep);
  return `<div class="wtop">${i > 0 ? '<button class="back" id="wBack" aria-label="Back">‹ Back</button>' : '<span></span>'}<span class="dots">${st.map((_, k) => `<i class="${k <= i ? 'on' : ''}"></i>`).join('')}</span><span class="n">Step ${i + 1} of ${st.length}</span></div>`;
}
function wGo(dir) { const st = wSteps(); wStep = st[Math.max(0, Math.min(st.length - 1, st.indexOf(wStep) + dir))]; drawWelcome(); $('v-welcome').scrollTop = 0; }
function drawWelcome() {
  wPick = wPick || new Set(state.follow);
  const groups = [...new Set(PROGRAMS.map(p => p.grp))];
  const ordered = PROGRAMS.map(p => p.id).filter(id => wPick.has(id));
  let h;
  if (wStep === 1) h = `
      <img class="logo" src="icons/icon-192.png" alt="">
      <h2>Your daily learning, all in one place</h2>
      <button class="sharebtn" data-act="share">${SHAREICON} Share Daily Limud with a friend</button>
      <p class="lead">What do you learn? Pick as many as you like. You can change this any time.</p>
      ${groups.map(g => `<h3 class="sec">${esc(g)}</h3>${PROGRAMS.filter(p => p.grp === g).map(p => `<button class="pick" data-pick="${p.id}" aria-pressed="${wPick.has(p.id)}"><span class="badge">${esc(p.b)}</span><span><b>${esc(p.en)}</b><br><span class="d">${esc(p.d)}</span></span><span class="box">${wPick.has(p.id) ? CHECK : ''}</span></button>`).join('')}`).join('')}
      <div class="foot"><button class="primary" id="wNext" ${wPick.size ? '' : 'disabled'}>${wPick.size ? `Next: ${wPick.size} picked` : 'Pick at least one'}</button>
      <button class="skip" id="wOwn">I'd rather make my own schedule</button><p class="copy w">© ${new Date().getFullYear()} Nesanel. All rights reserved. · <a href="privacy.html" style="color:inherit">Privacy</a></p></div>`;
  else if (wStep === 2) h = `
      <h2>How do you like the text?</h2>
      <p class="lead">When you open the text of the day. You can switch any time.</p>
      <button class="pick big" data-txt="he" aria-pressed="${state.mode === 'he'}"><span class="badge">א</span><span><b>Hebrew only</b><br><span class="d">The original text</span></span><span class="box">${state.mode === 'he' ? CHECK : ''}</span></button>
      <button class="pick big" data-txt="both" aria-pressed="${state.mode !== 'he'}"><span class="badge">A א</span><span><b>Hebrew with English</b><br><span class="d">Side by side, from Sefaria</span></span><span class="box">${state.mode !== 'he' ? CHECK : ''}</span></button>
      <div class="foot"><button class="primary" id="wNext">Next</button></div>`;
  else if (wStep === 3) h = `
      <h2>Do you have a maggid shiur?</h2>
      <p class="lead">Pick the shiur you listen to and it will show first every day. Not sure? Skip it: you'll see them all, and can pick one later.</p>
      ${wFavIds().map(id => { const it = itemByKey(id), ch = favChoices(id), f = state.fav[id];
        return `<h3 class="sec">${esc(it.name)}</h3>${ch.map(c => `<button class="pick sm" data-fav="${esc(id)}" data-name="${esc(c.name)}" aria-pressed="${f === c.name}"><span class="lg" style="background:${c.c}">${esc(c.l)}</span><span><b>${esc(c.name)}</b><br><span class="d">${esc(c.sub)}</span></span><span class="box">${f === c.name ? CHECK : ''}</span></button>`).join('')}`; }).join('')}
      <div class="foot"><button class="primary" id="wNext">${ordered.some(id => state.fav[id]) ? 'Next' : 'Skip for now'}</button></div>`;
  else {
    const today = noon(new Date());
    h = `
      <h2>You're all set</h2>
      <p class="lead">Here's your learning for today, <bdi dir="rtl" class="he" style="white-space:nowrap">${esc(new HDate(today).renderGematriya())}</bdi>.</p>
      <div class="plan">${ordered.map(id => { const it = itemByKey(id), r = it.get(today), f = state.fav[id];
        return `<div class="pi"><span class="badge">${esc(it.b)}</span><span><span class="d">${esc(it.name)}</span><br><b>${r && !r.off ? (r.heBrief ? `<span class="he">${esc(r.heBrief)}</span>` : esc(r.brief)) : esc(r?.brief || 'Nothing today')}</b>${f ? `<br><span class="d">⭐ ${esc(f)}</span>` : ''}</span></div>`; }).join('')}</div>
      ${standalone() ? '' : `<div class="tip wtip"><img src="icons/icon-192.png" alt=""><p><b>Use it like an app</b><br><span>Put it on your home screen.</span></p><button class="go" data-act="guide">Show me how</button></div>`}
      <div class="foot"><button class="primary" id="wDone">Start learning</button></div>`;
  }
  $('v-welcome').innerHTML = `<div class="wrap">${wStep === 1 ? '' : wHead()}${h}</div>`;
}
function finishWelcome(goto) {
  state.onboarded = true; save();
  $('v-welcome').hidden = true;
  location.hash = goto || '';
  route();
}


/* ---------- Home screen guide ---------- */

const SHARE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M7.5 7.5 12 3l4.5 4.5"/><path d="M8 10H6a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-9a1 1 0 0 0-1-1h-2"/></svg>';
const PLUS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M12 8v8M8 12h8"/></svg>';
const ICON = '<img src="icons/icon-192.png" alt="" style="width:44px;height:44px;border-radius:10px">';
const GUIDES = {
  safari: { for: 'iPhone or iPad, in Safari', steps: [
    ['Tap the Share button', 'At the bottom of the screen. On newer iPhones, tap ••• first, then Share.', SHARE],
    ['Scroll down and tap “Add to Home Screen”', 'It’s in the list under the row of apps.', PLUS],
    ['Tap “Add”', 'Daily Limud now sits on your home screen. Open it from there.', ICON]] },
  chromeIos: { for: 'iPhone or iPad, in Chrome', steps: [
    ['Tap the Share button', 'At the top left, next to the address bar.', SHARE],
    ['Tap “Add to Home Screen”', 'Scroll down the list if you don’t see it.', PLUS],
    ['Tap “Add”', 'Daily Limud now sits on your home screen. Open it from there.', ICON]] },
  android: { for: 'Android, in Chrome', steps: [
    ['Tap the ⋮ menu', 'The three dots at the top right.', '⋮'],
    ['Tap “Add to home screen”', 'On some phones it says “Install app”.', PLUS],
    ['Tap “Install” or “Add”', 'Daily Limud now sits on your home screen. Open it from there.', ICON]] },
};
const ua = navigator.userAgent;
const ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const myGuide = ios ? (/CriOS/.test(ua) ? 'chromeIos' : 'safari') : (/Android/.test(ua) ? 'android' : 'safari');
let guideKey = myGuide, installPrompt = null;
const ORDER = ['safari', 'chromeIos', 'android'];
const nextGuide = () => { guideKey = ORDER[(ORDER.indexOf(guideKey) + 1) % ORDER.length]; };
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
function guideHtml(k) {
  const g = GUIDES[k];
  return `<p class="for" style="padding-top:10px">Steps for ${esc(g.for)}</p><ol class="how">${g.steps.map(([t, s, ic]) => `<li><div>${esc(t)}<small>${esc(s)}</small></div><span class="ic">${ic}</span></li>`).join('')}</ol>` +
    (k === 'android' && installPrompt ? `<button class="primary" data-act="native">Or install with one tap</button>` : '');
}
function openGuide() {
  guideKey = myGuide;
  $('guideSteps').innerHTML = guideHtml(guideKey);
  const d = $('guide');
  if (d.showModal) d.showModal(); else d.setAttribute('open', '');
}
async function nativeInstall() {
  if (!installPrompt) return;
  installPrompt.prompt();
  await installPrompt.userChoice.catch(() => {});
  installPrompt = null;
  if ($('guide').open) $('guide').close();
}

/* ---------- Sharing ---------- */

const SHARE_TEXT = 'Daily Limud: Daf Yomi, Amud Yomi, Mishnah Yomis, Nach Yomi and more in one app, with shiurim and the text. Free, no sign-up.';
function toast(msg) {
  let t = $('toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
  t.textContent = msg; t.hidden = false;
  clearTimeout(toast.h); toast.h = setTimeout(() => { t.hidden = true; }, 3500);
}
async function sharePlan(pl) {
  const sf = findSefer(pl), url = planLink(pl), text = `My Daily Limud schedule: ${sf ? sf.en : ''}, ${paceName(pl).toLowerCase()}. Tap to add it to yours:`;
  if (navigator.share) {
    try { await navigator.share({ title: 'Daily Limud schedule', text, url }); return; }
    catch (e) { if (e && e.name === 'AbortError') return; }
  }
  try { await navigator.clipboard.writeText(url); toast('Link copied. Paste it in a message to share.'); }
  catch { toast('Share this link: ' + url); }
}

async function shareApp() {
  const url = location.origin + location.pathname;
  if (navigator.share) {
    try { await navigator.share({ title: 'Daily Limud', text: SHARE_TEXT, url }); return; }
    catch (e) { if (e && e.name === 'AbortError') return; }
  }
  try { await navigator.clipboard.writeText(url); toast('Link copied. Paste it in a message to share.'); }
  catch { toast('Share this link: ' + url); }
}

/* ---------- Routing and events ---------- */

// A schedule link: #new?t=gemara&s=Ketubot&p=daf&d=2026-12-27&x=1 opens the form filled in, ready to add.
function planLink(pl) {
  const q = new URLSearchParams({ t: pl.type, s: pl.sefer, p: pl.pace, d: pl.start });
  if (pl.skipShabbos) q.set('x', '1');
  return location.origin + location.pathname + '#new?' + q.toString();
}
function readPlanLink(h) {
  const q = new URLSearchParams(h.slice(4)), t = PLAN_TYPES[q.get('t')];
  if (!t) return null;
  const list = t.list(), s = q.get('s'), p = q.get('p'), d = q.get('d');
  return { type: q.get('t'), sefer: list.find(x => x.s === s) ? s : list[0].s, pace: paceOk(t, p || '') ? p : firstPace(t),
    start: /^\d{4}-\d{2}-\d{2}$/.test(d || '') ? d : dkey(noon(new Date())), skipShabbos: q.get('x') === '1', fromLink: true };
}

function route() {
  let h = location.hash.slice(1);
  if (h.startsWith('new?')) {
    const d = readPlanLink(h);
    if (d) { draft = d; state.onboarded = true; save(); }
    history.replaceState(null, '', '#new'); h = 'new';
  }
  // Nothing picked yet (or the home-screen copy on iPhone, which starts with its own empty storage): show the welcome picker.
  if (!state.onboarded || h === 'welcome' || (!state.follow.length && !state.plans.length && !['explore', 'new'].includes(h))) {
    if (h === 'welcome') { state.onboarded = false; wStep = 1; wPick = null; history.replaceState(null, '', location.pathname); }
    $('v-welcome').hidden = false; drawWelcome(); return;
  }
  $('v-welcome').hidden = true;
  const view = h === 'explore' ? 'explore' : h === 'new' ? 'new' : h === 'cal' ? 'cal' : h.startsWith('p-') ? 'detail' : 'today';
  for (const v of ['today', 'explore', 'new', 'detail', 'cal']) $('v-' + v).hidden = v !== view;
  document.querySelectorAll('#tabbar button').forEach(b => b.toggleAttribute('aria-current', (b.dataset.go || 'today') === (view === 'detail' ? 'today' : view)));
  document.querySelectorAll('#tabbar button[aria-current]').forEach(b => b.setAttribute('aria-current', 'page'));
  if (view === 'today') drawToday();
  else if (view === 'explore') drawExplore();
  else if (view === 'new') drawNew();
  else if (view === 'cal') drawCal();
  else drawDetail(h.slice(2));
  scrollTo(0, 0);
}

{
  const move = n => { day = addDays(day, n); route(); };
  $('prev').onclick = () => move(-1);
  $('next').onclick = () => move(1);
  $('today').onclick = () => { day = noon(new Date()); route(); };
  $('barBack').onclick = () => { location.hash = ''; };
  $('guideDone').onclick = () => $('guide').close();
  $('doneOk').onclick = () => $('done').close();
  $('done').addEventListener('click', e => { const b = e.target.closest('[data-revgo]'); if (!b) return; $('done').close(); state.tab = 'review'; save(); const h = 'p-' + b.dataset.revgo; if (location.hash.slice(1) === h) route(); else location.hash = h; });
  $('done').addEventListener('click', e => { if (e.target === $('done')) $('done').close(); });
  $('guideOther').onclick = () => { nextGuide(); $('guideSteps').innerHTML = guideHtml(guideKey); };
  $('guide').addEventListener('click', e => { if (e.target === $('guide')) $('guide').close(); if (e.target.closest('[data-act=native]')) nativeInstall(); });
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); installPrompt = e; });

  document.body.addEventListener('click', e => {
    const t = e.target.closest('button,[data-go]');
    if (!t) return;
    if (t.closest('#v-welcome')) {
      if (t.dataset.pick) { const id = t.dataset.pick; wPick.has(id) ? wPick.delete(id) : wPick.add(id); const y = $('v-welcome').scrollTop; drawWelcome(); $('v-welcome').scrollTop = y; }
      else if (t.id === 'wNext') { if (wStep === 1) { state.follow = PROGRAMS.map(p => p.id).filter(id => wPick.has(id)); save(); } wGo(1); }
      else if (t.id === 'wBack') wGo(-1);
      else if (t.dataset.txt) { state.mode = t.dataset.txt; save(); drawWelcome(); }
      else if (t.dataset.fav) { const k = t.dataset.fav, n = t.dataset.name; if (state.fav[k] === n) delete state.fav[k]; else state.fav[k] = n; save(); const y = $('v-welcome').scrollTop; drawWelcome(); $('v-welcome').scrollTop = y; }
      else if (t.id === 'wOwn') { state.follow = PROGRAMS.map(p => p.id).filter(id => wPick.has(id)); finishWelcome('new'); }
      else if (t.id === 'wDone') finishWelcome();
      else if (t.dataset.act === 'native') nativeInstall();
      else if (t.dataset.act === 'guide') openGuide();
      else if (t.dataset.act === 'share') shareApp();
      return;
    }
    if (t.dataset.go !== undefined) { if (t.closest('#tabbar') && t.dataset.go === location.hash.slice(1)) scrollTo(0, 0); location.hash = t.dataset.go; return; }
    if (t.dataset.act === 'today') { day = noon(new Date()); route(); return; }
    if (t.dataset.cal) { calMonth = new Date(calMonth.getFullYear(), calMonth.getMonth() + +t.dataset.cal, 1, 12); const tk = dkey(noon(new Date())); calSel = tk.slice(0, 7) === dkey(calMonth).slice(0, 7) ? tk : dkey(calMonth); drawCal(); return; }
    if (t.dataset.day) { calSel = t.dataset.day; const d = fromKey(calSel); if (d.getMonth() !== calMonth.getMonth()) calMonth = new Date(d.getFullYear(), d.getMonth(), 1, 12); drawCal(); document.querySelector('.dayc')?.scrollIntoView({ block: 'nearest' }); return; }
    if (t.dataset.goday) { day = fromKey(t.dataset.goday); location.hash = ''; return; }
    if (t.dataset.ccheck) { const d = fromKey(calSel); setDone(t.dataset.ccheck, d, !isDone(t.dataset.ccheck, d)); drawCal(); return; }
    if (t.dataset.open) { location.hash = 'p-' + t.dataset.open; return; }
    if (t.dataset.check) { const k = t.dataset.check, v = !isDone(k, day); setDone(k, day, v); drawToday(); if (v) doneSheet(itemByKey(k), day); return; }
    if (t.dataset.ask) { const [k, ans] = [t.dataset.ask, t.dataset.ans], lt = state.lastTap; if (lt) { state.asked[lt.key + '|' + lt.name] = 1; if (ans === 'yes') { state.fav[lt.key] = lt.name; toast(`⭐ ${lt.name} is now your shiur for ${itemByKey(lt.key)?.name || ''}`); } state.lastTap = null; save(); } route(); return; }
    if (t.dataset.follow) { const id = t.dataset.follow; state.follow = state.follow.includes(id) ? state.follow.filter(x => x !== id) : PROGRAMS.map(p => p.id).filter(x => x === id || state.follow.includes(x)); save(); drawExplore(); return; }
    if (t.dataset.act === 'guide') { openGuide(); return; }
    if (t.dataset.act === 'share') { shareApp(); return; }
    if (t.dataset.act === 'tipx') { state.tipHidden = true; save(); drawToday(); return; }
    if (t.dataset.act === 'welcome') { location.hash = 'welcome'; return; }
    if (t.dataset.type) { draft.type = t.dataset.type; drawNew(); return; }
    if (t.dataset.pace) { const p = t.dataset.pace; if (p !== 'num') draft.pace = p; else if (draft.pace === 'perek') draft.pace = '2'; drawNew(); return; }
    if (t.id === 'f-save') {
      const pl = { ...draft, id: 'plan' + Date.now().toString(36) }; delete pl.fromLink;
      if (pl.type === 'tehillim' && pl.pace === 'week') pl.skipShabbos = false;
      state.plans.push(pl); save(); draft = null; location.hash = ''; return;
    }
    if (t.id === 'sharePlan') { const k = location.hash.slice(1).replace(/^p-/, ''), pl = state.plans.find(x => x.id === k); if (pl) sharePlan(pl); return; }
    if (t.id === 'delPlan') { const k = location.hash.slice(1).replace(/^p-/, ''); state.plans = state.plans.filter(x => x.id !== k); save(); location.hash = ''; }
  });
  // The number box: refresh only the preview while typing (a full redraw would drop the keyboard, or eat a tap on Add).
  document.body.addEventListener('input', e => {
    if (!draft || e.target.id !== 'f-num') return;
    if (COUNT_OK.test(e.target.value.trim())) { draft.pace = String(+e.target.value); $('f-preview').innerHTML = newPreview(); }
  });
  document.body.addEventListener('focusin', e => { if (e.target.id === 'f-num') e.target.select(); });
  document.body.addEventListener('change', e => {
    if (!draft) return;
    if (e.target.id === 'f-num') { e.target.value = mishPer(draft); return; } // empty or not a number: back to the last good one
    if (e.target.id === 'f-sefer') draft.sefer = e.target.value;
    else if (e.target.id === 'f-start' && e.target.value) draft.start = e.target.value;
    else if (e.target.id === 'f-shabbos') draft.skipShabbos = e.target.checked;
    else return;
    drawNew();
  });
  document.body.addEventListener('click', e => {
    const a = e.target.closest('a.site[data-shiur]');
    if (!a || !a.dataset.shiur) return;
    const k = a.dataset.key, n = a.dataset.shiur;
    if (state.fav[k] === n || state.asked[k + '|' + n]) return;
    state.lastTap = { key: k, name: n }; save();
  }, true);
  addEventListener('hashchange', route);
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
  // Every time the app opens, start on today's page (not wherever it was left).
  if (location.hash && location.hash !== '#welcome' && !location.hash.startsWith('#new?')) history.replaceState(null, '', location.pathname);
  // Coming back to the app after a while (it stays open in the background on phones): jump back to today.
  let hiddenAt = 0;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { hiddenAt = Date.now(); return; }
    if (state.lastTap && $('v-welcome').hidden) route(); // just back from a shiur: show the "your shiur?" question
    if (hiddenAt && Date.now() - hiddenAt > 30 * 60 * 1000) { day = noon(new Date()); calMonth = null; if (location.hash) location.hash = ''; else route(); }
  });
  route();
  splash();
}

// Launch screen: Hebrew date, then today's learning in every program rolling by (yours first, in gold).
function splash() {
  const sp = $('splash');
  if (!sp) return;
  const today = noon(new Date());
  $('spHd').textContent = new HDate(today).renderGematriya();
  const mine = items().map(i => ({ n: i.name, r: i.get(today), mine: true }));
  const rest = PROGRAMS.filter(p => !state.follow.includes(p.id)).map(p => ({ n: p.en, r: yomi(p, today) }));
  const list = [...mine, ...rest].filter(x => x.r && !x.r.off);
  const ul = $('spList'), reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const GAP = reduced ? 0 : 230, START = reduced ? 0 : 700;
  let shown = 0;
  const add = () => {
    if (shown >= list.length || !sp.isConnected) return;
    const x = list[shown++], li = document.createElement('li');
    if (x.mine) li.className = 'mine';
    const what = x.r.heBrief ? `<span class="he">${esc(x.r.heBrief)}</span>` : esc(x.r.brief.startsWith(x.n) ? x.r.brief.slice(x.n.length).trim() : x.r.brief);
    li.innerHTML = `<b>${esc(x.n)}</b>${what}`;
    ul.appendChild(li);
    const over = ul.scrollHeight - ul.parentNode.clientHeight + 30;
    if (over > 0) ul.style.transform = `translateY(${-over}px)`;
    if (GAP) setTimeout(add, GAP); else add();
  };
  setTimeout(add, START);
  let gone = false;
  const hide = () => { if (gone) return; gone = true; sp.classList.add('out'); setTimeout(() => sp.remove(), 500); };
  sp.addEventListener('click', hide);
  // Long enough to watch the list roll by: about 5 to 6 seconds.
  setTimeout(hide, reduced ? 1500 : Math.min(6500, START + list.length * GAP + 1400));
}
