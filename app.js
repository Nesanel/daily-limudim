// Daily limud — static site. Schedules come from Hebcal (bundled in lib/hebcal.js),
// texts from Sefaria's free API, shiurim through search links on each site.
import { DailyLearning, HDate } from './lib/hebcal.js';

// One entry per program. cal = Hebcal schedule name, q = words used to search for shiurim.
const PROGRAMS = [
  { id: 'dafyomi', cal: 'dafyomi', grp: 'Gemara', en: 'Daf Yomi', he: 'דף יומי', q: 'Daf Yomi', daf: true },
  { id: 'amudyomi', cal: 'dirshuamudyomi', grp: 'Gemara', en: 'Amud Yomi (Dirshu)', he: 'עמוד היומי', q: 'Amud Yomi' },
  { id: 'yerushalmi', cal: 'yerushalmi-vilna', grp: 'Gemara', en: 'Yerushalmi Yomi', he: 'ירושלמי יומי', q: 'Yerushalmi Yomi' },
  { id: 'mishnayomis', cal: 'mishnayomi', grp: 'Mishnah', en: 'Mishnah Yomis', he: 'משנה יומית', q: 'Mishnah Yomis' },
  { id: 'perekyomi', cal: 'perekyomi', grp: 'Mishnah', en: 'Perek Yomi', he: 'פרק יומי במשנה', q: 'Mishnah' },
  { id: 'halacha', cal: 'dirshudafhalacha', grp: 'Halacha', en: "Daf HaYomi B'Halacha (Dirshu)", he: 'דף היומי בהלכה', q: 'Mishnah Berurah',
    note: "Dirshu's Mishnah Berurah program. The text below is the Shulchan Aruch se'ifim; open it on Sefaria to see the Mishnah Berurah beside it. Hebcal's copy of the Dirshu luach runs through August 2027." },
  { id: 'kitzur', cal: 'kitzurshulchanaruch', grp: 'Halacha', en: 'Kitzur Shulchan Aruch Yomi', he: 'קיצור שולחן ערוך', q: 'Kitzur Shulchan Aruch' },
  { id: 'aruch', cal: 'arukhhashulchanyomi', grp: 'Halacha', en: 'Aruch HaShulchan Yomi', he: 'ערוך השולחן היומי', q: 'Aruch HaShulchan' },
  { id: 'rambam1', cal: 'rambam1', grp: 'Halacha', en: 'Rambam — 1 perek a day', he: 'רמב״ם פרק אחד', q: 'Rambam', heBrief: true },
  { id: 'rambam3', cal: 'rambam3', grp: 'Halacha', en: 'Rambam — 3 perakim a day', he: 'רמב״ם ג׳ פרקים', q: 'Rambam', heBrief: true },
  { id: 'nachyomi', cal: 'nachyomi', grp: 'Tanach', en: 'Nach Yomi', he: 'נ״ך יומי', q: 'Nach Yomi' },
  { id: 'tehillim', cal: 'psalms', grp: 'Tanach', en: 'Tehillim (monthly)', he: 'תהלים', q: 'Tehillim' },
  { id: 'chofetzchaim', cal: 'chofetzchaim', grp: 'Mussar', en: 'Chofetz Chaim Yomi', he: 'חפץ חיים', q: 'Chofetz Chaim' },
  { id: 'shemiras', cal: 'shemirathalashon', grp: 'Mussar', en: 'Shemiras HaLashon Yomi', he: 'שמירת הלשון', q: 'Shemiras HaLashon' },
  { id: 'tanya', cal: 'tanyayomi', grp: 'Mussar', en: 'Tanya Yomi', he: 'תניא יומי', q: 'Tanya' },
];

// Sites searched for shiurim (a Google search limited to the site), plus YouTube.
const SITES = [
  { name: 'TorahAnytime', host: 'torahanytime.com' },
  { name: 'Kol Halashon', host: 'kolhalashon.com' },
  { name: 'YUTorah', host: 'yutorah.org' },
  { name: 'OU Torah', host: 'outorah.org' },
];

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = {
  get(k, d) { try { return localStorage.getItem(k) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch {} },
};

let day = new Date();
day.setHours(12, 0, 0, 0);

function lookup(p) {
  try {
    const ev = DailyLearning.lookup(p.cal, new HDate(day));
    if (!ev) return null;
    const brief = (ev.renderBrief ? ev.renderBrief('en') : ev.render('en')).replace(/^[^:]*(Yomi|HaYomi|Amud HaYomi):\s*/, '');
    let url = ev.url ? ev.url() : null;
    let ref = null;
    if (url && url.includes('sefaria.org/')) {
      ref = new URL(url).pathname.slice(1);
      if (p.daf) ref = ref.replace(/\.(\d+)a$/, '.$1a-$1b'); // whole daf = both amudim
    }
    const heBrief = p.heBrief ? ev.render('he') : '';
    return { brief, heBrief, url, ref };
  } catch (e) {
    console.warn(p.cal, e);
    return null;
  }
}

function drawHeader() {
  const small = matchMedia('(max-width: 600px)').matches;
  $('gdate').textContent = day.toLocaleDateString('en-US', small ? { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' } : { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  $('hdate').textContent = new HDate(day).renderGematriya();
}

function drawHome() {
  const groups = [...new Set(PROGRAMS.map(p => p.grp))];
  $('home').innerHTML = groups.map(g => `
    <h2 class="grp">${esc(g)}</h2>
    <div class="grid">${PROGRAMS.filter(p => p.grp === g).map(p => {
      const r = lookup(p);
      return `<button class="card" data-id="${p.id}">
        <div class="t"><span class="en">${esc(p.en)}</span><span class="hn he">${esc(p.he)}</span></div>
        <div class="p ${r ? '' : 'none'}">${r ? (r.heBrief ? `<span class="he">${esc(r.heBrief)}</span>` : esc(r.brief)) : 'No learning scheduled'}</div>
      </button>`;
    }).join('')}</div>`).join('');
}

// Sefaria text arrives with light HTML (bold, italics, footnotes). Keep bold/italics, drop the rest.
function clean(html) {
  const doc = new DOMParser().parseFromString(`<div>${html}</div>`, 'text/html');
  doc.querySelectorAll('sup, i.footnote').forEach(n => n.remove());
  const walk = node => [...node.childNodes].map(n => {
    if (n.nodeType === 3) return esc(n.textContent);
    if (n.nodeType !== 1) return '';
    const tag = n.tagName.toLowerCase();
    const inner = walk(n);
    if (tag === 'b' || tag === 'strong') return `<b>${inner}</b>`;
    if (tag === 'i' || tag === 'em') return `<i>${inner}</i>`;
    if (tag === 'br') return '<br>';
    return inner;
  }).join('');
  return walk(doc.body.firstChild);
}
const flat = t => Array.isArray(t) ? t.flatMap(flat) : [t ?? ''];

async function getVersion(ref, which) {
  const res = await fetch(`https://www.sefaria.org/api/v3/texts/${ref}?version=${which}&return_format=text_only`);
  if (!res.ok) throw new Error(res.status);
  const data = await res.json();
  const v = data.versions && data.versions[0];
  if (!v || !v.text) return null;
  return { segs: flat(v.text), title: v.versionTitle, license: v.license };
}

const cache = new Map();
async function getText(ref) {
  if (!cache.has(ref)) {
    cache.set(ref, Promise.all([getVersion(ref, 'source'), getVersion(ref, 'translation').catch(() => null)]));
  }
  return cache.get(ref);
}

async function drawText(p, r) {
  const box = $('textbox');
  const mode = store.get('mode', 'both');
  document.querySelectorAll('.seg button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
  if (!r.ref) { box.innerHTML = `<p class="msg">This text isn't available here yet — use the link above.</p>`; return; }
  box.innerHTML = `<p class="msg">Loading the text…</p>`;
  try {
    const [src, tr] = await getText(r.ref);
    if (!src) throw new Error('no text');
    const showTr = mode === 'both' && tr;
    const rows = src.segs.map((s, i) => `<div class="row">
        <div class="he" lang="he">${clean(s)}</div>
        ${showTr ? `<div class="tr">${clean(tr.segs[i] || '')}</div>` : ''}
      </div>`).join('');
    const credit = [src, showTr ? tr : null].filter(Boolean).map(v => `${esc(v.title)} (${esc(v.license)})`).join(' · ');
    box.className = showTr ? 'both' : '';
    box.innerHTML = `<div class="text">${rows}</div><p class="src">Text from Sefaria: ${credit}</p>`;
    if (mode === 'both' && !tr) box.insertAdjacentHTML('afterbegin', `<p class="note">No English translation on Sefaria for this one.</p>`);
  } catch (e) {
    box.innerHTML = `<p class="msg">Couldn't load the text right now. <a href="${esc(r.url)}">Open it on Sefaria</a> instead.</p>`;
  }
}

function drawDetail(p) {
  const r = lookup(p);
  const q = `${p.q} ${r ? r.brief : ''}`.trim();
  const g = host => `https://www.google.com/search?q=${encodeURIComponent(`site:${host} "${q}"`)}`;
  $('detail').innerHTML = `
    <button class="back" id="back">‹ All programs</button>
    <h2>${esc(p.en)} <span class="he">${esc(p.he)}</span></h2>
    <p class="portion">${r ? esc(r.brief) : 'No learning scheduled for this day.'}${r && r.heBrief ? ` · <span class="he">${esc(r.heBrief)}</span>` : ''}</p>
    ${p.note ? `<p class="note">${esc(p.note)}</p>` : ''}
    ${r ? `
    <p class="step">1. Learn the text</p>
    <div class="seg" role="group" aria-label="Text language">
      <button data-mode="he">Hebrew only</button>
      <button data-mode="both">With English</button>
    </div>
    ${r.url ? `<div class="links" style="margin-top:10px"><a class="btn" href="${esc(r.url)}">Open on Sefaria</a></div>` : ''}
    <div id="textbox" style="margin-top:14px"></div>
    <p class="step">2. Listen to a shiur</p>
    <div class="links">
      <a class="btn main" href="https://www.youtube.com/results?search_query=${encodeURIComponent(q)}">YouTube</a>
      ${SITES.map(s => `<a class="btn" href="${g(s.host)}">${esc(s.name)}</a>`).join('')}
    </div>
    <p class="note">Each button searches that site for “${esc(q)}”.</p>` : ''}`;
  $('back').onclick = () => { location.hash = ''; };
  document.querySelectorAll('.seg button').forEach(b => b.onclick = () => { store.set('mode', b.dataset.mode); drawText(p, r); });
  if (r) drawText(p, r);
}

function route() {
  const p = PROGRAMS.find(x => x.id === location.hash.slice(1));
  $('home').hidden = !!p;
  $('detail').hidden = !p;
  if (p) { drawDetail(p); window.scrollTo(0, 0); } else drawHome();
}

{
  const move = n => { day = new Date(day); day.setDate(day.getDate() + n); drawHeader(); route(); };
  $('prev').onclick = () => move(-1);
  $('next').onclick = () => move(1);
  $('today').onclick = () => { day = new Date(); day.setHours(12, 0, 0, 0); drawHeader(); route(); };
  $('home').addEventListener('click', e => { const c = e.target.closest('.card'); if (c) location.hash = c.dataset.id; });
  addEventListener('hashchange', route);
  drawHeader();
  route();
}

// ---- App on the phone: offline support and "add to home screen" ----
{
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const dismissed = store.get('installDismissed', '') === '1';
  const bar = $('install');
  const close = () => { bar.hidden = true; store.set('installDismissed', '1'); };
  $('installX').onclick = close;
  if (!standalone && !dismissed) {
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (ios) {
      $('installText').textContent = 'To use it like an app: tap the Share button, then “Add to Home Screen”.';
      bar.hidden = false;
    }
    addEventListener('beforeinstallprompt', e => {
      e.preventDefault();
      $('installText').textContent = 'Add Daily Limud to your home screen to open it like an app.';
      $('installGo').hidden = false;
      $('installGo').onclick = async () => { e.prompt(); await e.userChoice.catch(() => {}); close(); };
      bar.hidden = false;
    });
  }
}
