// node_modules/@hebcal/core/dist/esm/pkgVersion.js
/*! @hebcal/core v6.17.1, distributed under GPLv2 or later https://www.gnu.org/licenses/gpl-2.0.txt */

// node_modules/@hebcal/hdate/dist/esm/greg.js
/*! @hebcal/hdate v0.23.3, distributed under GPLv2 or later https://www.gnu.org/licenses/gpl-2.0.txt */
function mod(x, y) {
  return x - y * Math.floor(x / y);
}
function quotient(x, y) {
  return Math.floor(x / y);
}
function yearFromFixed(abs) {
  const l0 = abs - 1;
  const n400 = quotient(l0, 146097);
  const d1 = mod(l0, 146097);
  const n100 = quotient(d1, 36524);
  const d2 = mod(d1, 36524);
  const n4 = quotient(d2, 1461);
  const d3 = mod(d2, 1461);
  const n1 = quotient(d3, 365);
  const year = 400 * n400 + 100 * n100 + 4 * n4 + n1;
  return n100 !== 4 && n1 !== 4 ? year + 1 : year;
}
function isGregLeapYear(year) {
  return !(year % 4) && (!!(year % 100) || !(year % 400));
}
function isDate(obj) {
  return obj instanceof Date;
}
function toFixed(year, month, day) {
  const py = year - 1;
  return 365 * py + quotient(py, 4) - quotient(py, 100) + quotient(py, 400) + quotient(367 * month - 362, 12) + (month <= 2 ? 0 : isGregLeapYear(year) ? -1 : -2) + day;
}
function greg2abs(date) {
  if (!isDate(date)) {
    throw new TypeError(`not a Date: ${date}`);
  } else if (isNaN(date.getTime())) {
    throw new RangeError("Invalid Date");
  }
  const abs = toFixed(date.getFullYear(), date.getMonth() + 1, date.getDate());
  return abs;
}
function abs2greg(abs) {
  if (typeof abs !== "number" || isNaN(abs)) {
    throw new TypeError(`not a Number: ${abs}`);
  }
  abs = Math.trunc(abs);
  const year = yearFromFixed(abs);
  const priorDays = abs - toFixed(year, 1, 1);
  const correction = abs < toFixed(year, 3, 1) ? 0 : isGregLeapYear(year) ? 1 : 2;
  const month = quotient(12 * (priorDays + correction) + 373, 367);
  const day = abs - toFixed(year, month, 1) + 1;
  const dt = new Date(year, month - 1, day);
  if (year < 100 && year >= 0) {
    dt.setFullYear(year);
  }
  return dt;
}

// node_modules/@hebcal/hdate/dist/esm/gregNamespace.js
/*! @hebcal/hdate v0.23.3, distributed under GPLv2 or later https://www.gnu.org/licenses/gpl-2.0.txt */

// node_modules/@hebcal/hdate/dist/esm/hebrewStripNikkud.js
/*! @hebcal/hdate v0.23.3, distributed under GPLv2 or later https://www.gnu.org/licenses/gpl-2.0.txt */
function hebrewStripNikkud(str) {
  if (typeof str !== "string") {
    throw new TypeError(`bad nikkud str: ${str}`);
  }
  const a = str.normalize();
  return a.replace(/[\u0590-\u05bd]/g, "").replace(/[\u05bf-\u05c7]/g, "");
}

// node_modules/@hebcal/hdate/dist/esm/hdateJoffe.js
/*! @hebcal/hdate v0.23.3, distributed under GPLv2 or later https://www.gnu.org/licenses/gpl-2.0.txt */
var EPOCH = -1373428;
var CPDAY = 24 * 1080;
var MFRAC = 12 * 1080 + 793;
var CHREM = Math.floor(MFRAC * 65536 / (CPDAY * 7)) * 7;
var CHREM_CPDAY = CHREM * CPDAY;
var CYCLES = 47 * 9;
var CYCLES_M = 181440 * 19;
var CYCLES_D = 5358031;
var SHIFT_M = 1887378 + CYCLES_M * CYCLES;
var SHIFT_D = 2933804 + CYCLES_D * CYCLES;
var YEARS_PER_DAY = 19 * CPDAY / (235 * (29 * CPDAY + MFRAC));
var EST_SHIFT = 347 - EPOCH;
var MOD7_M = 613566757;
function yearToRd(year) {
  const m = Math.imul(year, 235) + SHIFT_M >>> 0;
  const mon = m / 19 >>> 0;
  const mr = m - mon * 19;
  const mhi = mon >>> 16;
  const d2 = Math.imul(mon, MFRAC) - Math.imul(mhi, CHREM_CPDAY) >>> 0;
  const dd = d2 / CPDAY >>> 0;
  const dr = d2 - dd * CPDAY;
  const weekday = Math.imul(mon + dd, MOD7_M) >>> 29;
  const monBump = (mr - 7 & 23268 - dr) >>> 31;
  const tueBump = (mr - 12 & 16403 - dr) >>> 31 << 1;
  const wkdBump = 1 - (weekday & 1);
  const isMon = weekday - 1 >> 31;
  const late = 1 - weekday >> 31;
  const molBump = monBump & isMon | tueBump & ~isMon;
  const bump = wkdBump & late | molBump & ~late;
  const day = Math.imul(mon, 29) + Math.imul(mhi, CHREM) + dd;
  return day - SHIFT_D + bump | 0;
}
var MAX_YEAR = 5879541;
var MAX_RD = 2146110218;
function rdToHebrew(rd) {
  const estYear = Math.floor((rd + EST_SHIFT) * YEARS_PER_DAY);
  const base = rd - EPOCH;
  const y0 = yearToRd(estYear);
  const y1 = yearToRd(estYear + 1);
  const doy0 = base - y0;
  const len = y1 - y0;
  const under = ~(doy0 - len) >>> 31;
  const yy = estYear + under;
  const doy = doy0 - (len & -under);
  const k = 187 + (52 & doy - 88 >> 31);
  const p = Math.imul(len, k) & 255;
  const n = doy * 2218 + 62048 + p * 32;
  const civ = n >>> 16;
  const dd = ((n & 65535) / 2218 | 0) + 1;
  const leap2 = 355 - len >>> 31;
  const mm = civ + 6 - (12 + leap2 & 6 + leap2 - civ >> 31);
  return { yy, mm, dd };
}
function hebrewToRd(year, month, day) {
  const y = yearToRd(year);
  const len = yearToRd(year + 1) - y;
  const leap2 = 355 - len >>> 31;
  const civ = month + 6 + leap2 - (12 + leap2 & ~(month - 7 >> 31));
  const m = civ * 945 - 926 + leap2 * 8 >> 5;
  const type = len - 354 - 30 * leap2;
  const d2 = day + (type & 5 - 2 * civ - type >> 31);
  return EPOCH - 1 + y + m + d2;
}

// node_modules/@hebcal/hdate/dist/esm/hdateBase.js
/*! @hebcal/hdate v0.23.3, distributed under GPLv2 or later https://www.gnu.org/licenses/gpl-2.0.txt */
var NISAN = 1;
var IYYAR = 2;
var SIVAN = 3;
var TAMUZ = 4;
var AV = 5;
var ELUL = 6;
var TISHREI = 7;
var CHESHVAN = 8;
var KISLEV = 9;
var TEVET = 10;
var SHVAT = 11;
var ADAR_I = 12;
var ADAR_II = 13;
var months = {
  /** Nissan / ניסן */
  NISAN,
  /** Iyyar / אייר */
  IYYAR,
  /** Sivan / סיון */
  SIVAN,
  /** Tamuz (sometimes Tammuz) / תמוז */
  TAMUZ,
  /** Av / אב */
  AV,
  /** Elul / אלול */
  ELUL,
  /** Tishrei / תִּשְׁרֵי */
  TISHREI,
  /** Cheshvan / חשון */
  CHESHVAN,
  /** Kislev / כסלו */
  KISLEV,
  /** Tevet / טבת */
  TEVET,
  /** Sh'vat / שבט */
  SHVAT,
  /** Adar or Adar Rishon / אדר */
  ADAR_I,
  /** Adar Sheini (only on leap years) / אדר ב׳ */
  ADAR_II
};
var NISAN_STR = "Nisan";
var monthNames0 = [
  "",
  NISAN_STR,
  "Iyyar",
  "Sivan",
  "Tamuz",
  "Av",
  "Elul",
  "Tishrei",
  "Cheshvan",
  "Kislev",
  "Tevet",
  "Sh'vat"
];
var monthNames = [
  [...monthNames0, "Adar", NISAN_STR],
  [...monthNames0, "Adar I", "Adar II", NISAN_STR]
];
var ED_CACHE_MIN = 5e3;
var ED_CACHE_MAX = 6999;
var edCache = new Int32Array(ED_CACHE_MAX - ED_CACHE_MIN + 1);
var EPOCH2 = -1373428;
function assertNumber(n, name) {
  if (typeof n !== "number" || isNaN(n)) {
    throw new TypeError(`param '${name}' not a number: ${n}`);
  }
}
function hebrew2abs(year, month, day) {
  assertNumber(year, "year");
  assertNumber(month, "month");
  assertNumber(day, "day");
  if (year < 1 || year > MAX_YEAR) {
    throw new RangeError(`hebrew2abs: invalid year ${year}`);
  }
  return hebrewToRd(year, month, day);
}
function abs2hebrew(abs) {
  assertNumber(abs, "abs");
  abs = Math.trunc(abs);
  if (abs <= EPOCH2) {
    throw new RangeError(`abs2hebrew: ${abs} is before epoch`);
  }
  if (abs > MAX_RD) {
    throw new RangeError(`abs2hebrew: ${abs} is out of range`);
  }
  return rdToHebrew(abs);
}
function isLeapYear(year) {
  return (1 + year * 7) % 19 < 7;
}
function monthsInYear(year) {
  return 12 + +isLeapYear(year);
}
var STATIC_DAYS_IN_MONTH = [
  0,
  30,
  29,
  30,
  29,
  30,
  29,
  30,
  0,
  0,
  29,
  30,
  0,
  29
];
function daysInMonth(month, year) {
  const d2 = STATIC_DAYS_IN_MONTH[month];
  if (d2 !== 0)
    return d2;
  if (month === ADAR_I)
    return isLeapYear(year) ? 30 : 29;
  if (month === CHESHVAN)
    return longCheshvan(year) ? 30 : 29;
  return shortKislev(year) ? 29 : 30;
}
function getMonthName(month, year) {
  assertNumber(month, "month");
  assertNumber(year, "year");
  if (month < 1 || month > 14) {
    throw new TypeError(`bad monthNum: ${month}`);
  }
  return monthNames[+isLeapYear(year)][month];
}
function elapsedDays(year) {
  if (year >= ED_CACHE_MIN && year <= ED_CACHE_MAX) {
    const idx = year - ED_CACHE_MIN;
    const n = edCache[idx];
    if (n !== 0)
      return n;
    const elapsed = elapsedDays0(year);
    edCache[idx] = elapsed;
    return elapsed;
  }
  return elapsedDays0(year);
}
function elapsedDays0(year) {
  const prevYear = year - 1;
  const mElapsed = 235 * Math.floor(prevYear / 19) + // Months in complete 19 year lunar (Metonic) cycles so far
  12 * (prevYear % 19) + // Regular months in this cycle
  Math.floor((prevYear % 19 * 7 + 1) / 19);
  const pElapsed = 204 + 793 * (mElapsed % 1080);
  const hElapsed = 5 + 12 * mElapsed + 793 * Math.floor(mElapsed / 1080) + Math.floor(pElapsed / 1080);
  const parts = pElapsed % 1080 + 1080 * (hElapsed % 24);
  const day = 1 + 29 * mElapsed + Math.floor(hElapsed / 24);
  let altDay = day;
  if (parts >= 19440 || 2 === day % 7 && parts >= 9924 && !isLeapYear(year) || 1 === day % 7 && parts >= 16789 && isLeapYear(prevYear)) {
    altDay++;
  }
  if (altDay % 7 === 0 || altDay % 7 === 3 || altDay % 7 === 5) {
    return altDay + 1;
  } else {
    return altDay;
  }
}
function daysInYear(year) {
  return elapsedDays(year + 1) - elapsedDays(year);
}
function longCheshvan(year) {
  return daysInYear(year) % 10 === 5;
}
function shortKislev(year) {
  return daysInYear(year) % 10 === 3;
}
function adarFromName(c) {
  const suffix = c.replace(/^(adar|אדר)/, "").replace(/[\s.'`\-׳״]/g, "");
  if (suffix === "1" || suffix === "i" || suffix === "a" || suffix === "\u05D0" || suffix.startsWith("alef") || suffix.startsWith("aleph") || suffix.startsWith("alaph") || suffix.startsWith("rish") || suffix.startsWith("\u05E8\u05D0\u05E9") || suffix.startsWith("\u05D0\u05DC")) {
    return ADAR_I;
  }
  return ADAR_II;
}
function monthFromName(monthName) {
  if (typeof monthName === "number") {
    if (isNaN(monthName) || monthName < 1 || monthName > 14) {
      throw new RangeError(`bad monthName: ${monthName}`);
    }
    return monthName;
  }
  if (typeof monthName !== "string") {
    throw new TypeError(`bad monthName: ${monthName}`);
  }
  let c = monthName.trim().toLowerCase();
  c = hebrewStripNikkud(c).replace(/׳$/, "");
  if (c.startsWith("\u05D1")) {
    c = c.substring(1);
  }
  switch (c[0]) {
    case "n":
    case "\u05E0":
      if (c[1] === "o") {
        break;
      }
      return NISAN;
    case "i":
      return IYYAR;
    case "e":
      return ELUL;
    case "c":
    case "\u05D7":
      return CHESHVAN;
    case "k":
    case "\u05DB":
      return KISLEV;
    case "s":
      switch (c[1]) {
        case "i":
          return SIVAN;
        case "h":
          return SHVAT;
        default:
          break;
      }
      break;
    case "t":
      switch (c[1]) {
        case "a":
          return TAMUZ;
        case "i":
          return TISHREI;
        case "e":
          return TEVET;
        default:
          break;
      }
      break;
    case "a":
      switch (c[1]) {
        case "v":
          return AV;
        case "d":
          return adarFromName(c);
        default:
          break;
      }
      break;
    case "\u05E1":
      return SIVAN;
    case "\u05D8":
      return TEVET;
    case "\u05E9":
      return SHVAT;
    case "\u05D0":
      switch (c[1]) {
        case "\u05D1":
          return AV;
        case "\u05D3":
          return adarFromName(c);
        case "\u05D9":
          return IYYAR;
        case "\u05DC":
          return ELUL;
        default:
          break;
      }
      break;
    case "\u05EA":
      switch (c[1]) {
        case "\u05DE":
          return TAMUZ;
        case "\u05E9":
          return TISHREI;
        default:
          break;
      }
      break;
  }
  throw new RangeError(`bad monthName: ${monthName}`);
}

// node_modules/@hebcal/hdate/dist/esm/anniversary.js
/*! @hebcal/hdate v0.23.3, distributed under GPLv2 or later https://www.gnu.org/licenses/gpl-2.0.txt */
var NISAN2 = months.NISAN;
var CHESHVAN2 = months.CHESHVAN;
var KISLEV2 = months.KISLEV;
var TEVET2 = months.TEVET;
var SHVAT2 = months.SHVAT;
var ADAR_I2 = months.ADAR_I;
var ADAR_II2 = months.ADAR_II;

// node_modules/@hebcal/hdate/dist/esm/gematriya.js
/*! @hebcal/hdate v0.23.3, distributed under GPLv2 or later https://www.gnu.org/licenses/gpl-2.0.txt */
var GERESH = "\u05F3";
var GERSHAYIM = "\u05F4";
var heb2num = {
  \u05D0: 1,
  \u05D1: 2,
  \u05D2: 3,
  \u05D3: 4,
  \u05D4: 5,
  \u05D5: 6,
  \u05D6: 7,
  \u05D7: 8,
  \u05D8: 9,
  \u05D9: 10,
  \u05DB: 20,
  \u05DC: 30,
  \u05DE: 40,
  \u05E0: 50,
  \u05E1: 60,
  \u05E2: 70,
  \u05E4: 80,
  \u05E6: 90,
  \u05E7: 100,
  \u05E8: 200,
  \u05E9: 300,
  \u05EA: 400
};
var num2heb = {};
for (const [key, val] of Object.entries(heb2num)) {
  num2heb[val] = key;
}
var sofit2num = {
  \u05DA: 20,
  \u05DD: 40,
  \u05DF: 50,
  \u05E3: 80,
  \u05E5: 90
};
function num2digits(num) {
  const digits = [];
  while (num > 0) {
    if (num === 15 || num === 16) {
      digits.push(9, num - 9);
      break;
    }
    let incr = 100;
    let i;
    for (i = 400; i > num; i -= incr) {
      if (i === incr) {
        incr = incr / 10;
      }
    }
    digits.push(i);
    num -= i;
  }
  return digits;
}
function gematriya(num) {
  const num1 = parseInt(String(num), 10);
  if (!num1 || num1 < 0) {
    throw new TypeError(`invalid number: ${num}`);
  }
  let str = "";
  const thousands = Math.floor(num1 / 1e3);
  if (thousands > 0 && thousands !== 5) {
    const tdigits = num2digits(thousands);
    for (const tdig of tdigits) {
      str += num2heb[tdig];
    }
    str += GERESH;
  }
  const digits = num2digits(num1 % 1e3);
  if (digits.length === 1) {
    return str + num2heb[digits[0]] + GERESH;
  }
  for (let i = 0; i < digits.length; i++) {
    if (i + 1 === digits.length) {
      str += GERSHAYIM;
    }
    str += num2heb[digits[i]];
  }
  return str;
}
function gematriyaStrToNum(str) {
  if (typeof str !== "string") {
    throw new TypeError(`bad gematriya str: ${str}`);
  }
  let num = 0;
  const gereshIdx = str.indexOf(GERESH);
  if (gereshIdx !== -1 && gereshIdx !== str.length - 1) {
    const thousands = str.substring(0, gereshIdx);
    num += gematriyaStrToNum(thousands) * 1e3;
    str = str.substring(gereshIdx);
  }
  for (const ch of str) {
    const n = heb2num[ch] ?? sofit2num[ch];
    if (typeof n === "number") {
      num += n;
    }
  }
  return num;
}

// node_modules/@hebcal/hdate/dist/esm/pad.js
/*! @hebcal/hdate v0.23.3, distributed under GPLv2 or later https://www.gnu.org/licenses/gpl-2.0.txt */

// node_modules/@hebcal/hdate/dist/esm/dateFormat.js
/*! @hebcal/hdate v0.23.3, distributed under GPLv2 or later https://www.gnu.org/licenses/gpl-2.0.txt */

// node_modules/@hebcal/hdate/dist/esm/ashkenazi.po.js
/*! @hebcal/hdate v0.23.3, distributed under GPLv2 or later https://www.gnu.org/licenses/gpl-2.0.txt */
var ashkenazi_po_default = { "headers": { "plural-forms": "nplurals=2; plural=(n > 1);", "language": "und-x-ashkenaz" }, "contexts": { "": { "Tevet": ["Teves"] } } };

// node_modules/@hebcal/hdate/dist/esm/he.po.js
/*! @hebcal/hdate v0.23.3, distributed under GPLv2 or later https://www.gnu.org/licenses/gpl-2.0.txt */
var he_po_default = { "headers": { "plural-forms": "nplurals=2; plural=(n > 1);", "language": "he" }, "contexts": { "": { "Adar": ["\u05D0\u05B2\u05D3\u05B8\u05E8"], "Adar I": ["\u05D0\u05B2\u05D3\u05B8\u05E8 \u05D0\u05F3"], "Adar II": ["\u05D0\u05B2\u05D3\u05B8\u05E8 \u05D1\u05F3"], "Av": ["\u05D0\u05B8\u05D1"], "Cheshvan": ["\u05D7\u05B6\u05E9\u05B0\u05C1\u05D5\u05B8\u05DF"], "Elul": ["\u05D0\u05B1\u05DC\u05D5\u05BC\u05DC"], "Iyyar": ["\u05D0\u05B4\u05D9\u05B8\u05BC\u05D9\u05E8"], "Kislev": ["\u05DB\u05B4\u05BC\u05E1\u05B0\u05DC\u05B5\u05D5"], "Nisan": ["\u05E0\u05B4\u05D9\u05E1\u05B8\u05DF"], "Sh'vat": ["\u05E9\u05B0\u05C1\u05D1\u05B8\u05D8"], "Sivan": ["\u05E1\u05B4\u05D9\u05D5\u05B8\u05DF"], "Tamuz": ["\u05EA\u05B7\u05BC\u05DE\u05BC\u05D5\u05BC\u05D6"], "Tammuz": ["\u05EA\u05B7\u05BC\u05DE\u05BC\u05D5\u05BC\u05D6"], "Tevet": ["\u05D8\u05B5\u05D1\u05B5\u05EA"], "Tishrei": ["\u05EA\u05B4\u05BC\u05E9\u05B0\u05C1\u05E8\u05B5\u05D9"] } } };

// node_modules/@hebcal/hdate/dist/esm/locale.js
/*! @hebcal/hdate v0.23.3, distributed under GPLv2 or later https://www.gnu.org/licenses/gpl-2.0.txt */
var noopLocale = {
  headers: { "plural-forms": "nplurals=2; plural=(n!=1);" },
  contexts: { "": {} }
};
var alias = {
  h: "he",
  a: "ashkenazi",
  s: "en",
  "": "en"
};
var locales = /* @__PURE__ */ new Map();
function getEnOrdinal(n) {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}
function checkLocale(locale) {
  if (typeof locale !== "string") {
    throw new TypeError(`Invalid locale name: ${locale}`);
  }
  locale = alias[locale] || locale;
  return locale.toLowerCase();
}
function getExistingLocale(locale) {
  const locale1 = checkLocale(locale);
  const loc = locales.get(locale1);
  if (!loc) {
    throw new RangeError(`Locale '${locale}' not found`);
  }
  return loc;
}
var Locale = class _Locale {
  /**
   * Returns translation only if `locale` offers a non-empty translation for `id`.
   * Otherwise, returns `undefined`.
   * @param id Message ID to translate
   * @param [locale] Optional locale name (i.e: `'he'`, `'fr'`). Defaults to no-op locale.
   * @example
   * Locale.lookupTranslation('Adar II', 'he-x-NoNikud'); // 'אדר ב׳'
   * Locale.lookupTranslation('Foobar', 'he-x-NoNikud');  // undefined
   */
  static lookupTranslation(id, locale) {
    const loc = typeof locale === "string" && locales.get(checkLocale(locale)) || noopLocale.contexts[""];
    const array = loc[id];
    if (array?.length && array[0].length) {
      return array[0];
    }
    return void 0;
  }
  /**
   * By default, if no translation was found, returns `id`.
   * @param id Message ID to translate
   * @param [locale] Optional locale name (i.e: `'he'`, `'fr'`). Defaults to no-op locale.
   * @example
   * Locale.gettext('Elul', 'he');          // 'אֱלוּל'
   * Locale.gettext('Tevet', 'ashkenazi');  // 'Teves'
   * Locale.gettext('Unknown', 'he');       // 'Unknown' (falls back to id)
   */
  static gettext(id, locale) {
    const text = this.lookupTranslation(id, locale);
    if (text === void 0) {
      return id;
    }
    return text;
  }
  /**
   * Register locale translations, replacing the locale entirely if it
   * was already registered. Use {@link Locale.addTranslations} to merge
   * into an existing locale instead.
   * @param locale Locale name (i.e.: `'he'`, `'fr'`)
   * @param data parsed data from a `.po` file.
   * @throws {TypeError} if `data` is not in the compact `.po` format
   * @example
   * import {Locale} from '@hebcal/hdate';
   * // typically `import poFr from './fr.po'` — inlined here for clarity
   * const poFr = {headers: {}, contexts: {'': {Shabbat: ['Chabbat']}}};
   * Locale.addLocale('fr', poFr);
   * Locale.gettext('Shabbat', 'fr'); // 'Chabbat'
   */
  static addLocale(locale, data) {
    locale = checkLocale(locale);
    const ctx = data.contexts;
    if (typeof ctx !== "object" || typeof ctx[""] !== "object") {
      throw new TypeError(`Locale '${locale}' invalid compact format`);
    }
    locales.set(locale, ctx[""]);
  }
  /**
   * Adds a translation to `locale`, replacing any previous translation.
   * @param locale Locale name (i.e: `'he'`, `'fr'`).
   * @param id Message ID to translate
   * @param translation Translation text
   * @example
   * Locale.addTranslation('ashkenazi', 'Foobar', 'Quux');
   * Locale.gettext('Foobar', 'ashkenazi'); // 'Quux'
   */
  static addTranslation(locale, id, translation) {
    const loc = getExistingLocale(locale);
    if (typeof id !== "string" || id.length === 0) {
      throw new TypeError(`Invalid id string: ${id}`);
    }
    const isArray = Array.isArray(translation);
    if (isArray) {
      const t0 = translation[0];
      if (typeof t0 !== "string" || t0.length === 0) {
        throw new TypeError(`Invalid translation array: ${translation}`);
      }
    } else if (typeof translation !== "string") {
      throw new TypeError(`Invalid translation string: ${translation}`);
    }
    loc[id] = isArray ? translation : [translation];
  }
  /**
   * Adds multiple translations to `locale`, replacing any previous translations.
   *
   * The locale must already be registered (typically via `addLocale`);
   * to register a brand-new locale instead, call `addLocale` directly.
   * Use this method to merge an additional `.po` file (e.g. holiday
   * translations supplied by a separate `@hebcal/*` package) into an
   * existing locale.
   * @param locale Locale name (i.e: `'he'`, `'fr'`).
   * @param data parsed data from a `.po` file.
   * @throws {RangeError} if `locale` has not been registered
   * @throws {TypeError} if `data` is not in the compact `.po` format
   * @example
   * import {Locale} from '@hebcal/hdate';
   * Locale.addTranslations('ashkenazi', {
   *   headers: {},
   *   contexts: {'': {Sukkot: ['Sukkos'], Shavuot: ['Shavuos']}},
   * });
   * Locale.gettext('Sukkot', 'ashkenazi'); // 'Sukkos'
   * Locale.gettext('Tevet', 'ashkenazi');  // 'Teves' (existing translations kept)
   */
  static addTranslations(locale, data) {
    const loc = getExistingLocale(locale);
    const ctx = data.contexts;
    if (typeof ctx !== "object" || typeof ctx[""] !== "object") {
      throw new TypeError(`Locale '${locale}' invalid compact format`);
    }
    Object.assign(loc, ctx[""]);
  }
  /**
   * Returns the names of registered locales
   * @example
   * Locale.getLocaleNames(); // ['ashkenazi', 'en', 'he', 'he-x-nonikud']
   */
  static getLocaleNames() {
    const keys = Array.from(locales.keys());
    return keys.sort((a, b) => a.localeCompare(b));
  }
  /**
   * Checks whether a locale has been registered
   * @param locale Locale name (i.e: `'he'`, `'fr'`).
   * @example
   * Locale.hasLocale('he'); // true
   * Locale.hasLocale('fr'); // false
   */
  static hasLocale(locale) {
    const locale1 = checkLocale(locale);
    return locales.has(locale1);
  }
  /**
   * Renders a number in ordinal, such as 1st, 2nd or 3rd
   * @param [locale] Optional locale name (i.e: `'he'`, `'fr'`). Defaults to no-op locale.
   * @example
   * Locale.ordinal(3, 'en'); // '3rd'
   * Locale.ordinal(3, 'es'); // '3º'
   * Locale.ordinal(3, 'fr'); // '3.'
   * Locale.ordinal(3, 'he'); // '3'
   */
  static ordinal(n, locale) {
    const locale1 = checkLocale(locale || "");
    if (locale1 === "en" || locale1.startsWith("ashkenazi")) {
      return getEnOrdinal(n);
    } else if (_Locale.isHebrewLocale(locale1)) {
      return String(n);
    } else if (locale1 === "es") {
      return n + "\xBA";
    }
    return n + ".";
  }
  /**
   * Removes nekudot from Hebrew string
   * @example
   * Locale.hebrewStripNikkud('אֱלוּל'); // 'אלול'
   */
  static hebrewStripNikkud(str) {
    return hebrewStripNikkud(str);
  }
  /**
   * Returns a new `LocaleData` derived from `data` with niqqud (vowel
   * points) stripped from every translation value. The input is not
   * modified.
   *
   * This is the helper used internally to build the `he-x-NoNikud`
   * locale from `he`; call it when registering a derived "no nikud"
   * variant of a custom Hebrew-script locale.
   * @param data locale data to copy
   * @returns a new `LocaleData` with niqqud removed
   * @see {@link Locale.hebrewStripNikkud}
   * @example
   * import {Locale} from '@hebcal/hdate';
   * const withNikud = {
   *   headers: {},
   *   contexts: {'': {Elul: ['אֱלוּל']}},
   * };
   * const stripped = Locale.copyLocaleNoNikud(withNikud);
   * stripped.contexts[''].Elul[0];   // 'אלול'
   * withNikud.contexts[''].Elul[0];  // 'אֱלוּל' (input unchanged)
   */
  static copyLocaleNoNikud(data) {
    const strs = data.contexts[""];
    const m = {};
    for (const [key, val] of Object.entries(strs)) {
      m[key] = [hebrewStripNikkud(val[0])];
    }
    return {
      headers: data.headers,
      contexts: { "": m }
    };
  }
  /**
   * Returns true if `locale` is a Hebrew locale (i.e. `he` or `he-x-NoNikud`)
   * @example
   * Locale.isHebrewLocale('he');           // true
   * Locale.isHebrewLocale('he-x-NoNikud'); // true
   * Locale.isHebrewLocale('en');           // false
   */
  static isHebrewLocale(locale) {
    if (typeof locale !== "string") {
      return false;
    }
    locale = alias[locale] || locale;
    locale = locale.toLowerCase();
    return locale.startsWith("he");
  }
};
Locale.addLocale("en", noopLocale);
Locale.addLocale("ashkenazi", ashkenazi_po_default);
Locale.addLocale("he", he_po_default);
var poHeNoNikud = Locale.copyLocaleNoNikud(he_po_default);
Locale.addLocale("he-x-NoNikud", poHeNoNikud);

// node_modules/@hebcal/hdate/dist/esm/hdate.js
/*! @hebcal/hdate v0.23.3, distributed under GPLv2 or later https://www.gnu.org/licenses/gpl-2.0.txt */
function mod2(x, y) {
  return x - y * Math.floor(x / y);
}
function isSimpleHebrewDate(obj) {
  return obj.yy !== void 0;
}
var UNITS_DAY = "day";
var UNITS_WEEK = "week";
var UNITS_MONTH = "month";
var UNITS_YEAR = "year";
var HDate = class _HDate {
  /**
   * Hebrew year, 1-9999.
   * Read-only: never assign (`HDate` instances are shared); use
   * {@link HDate.getFullYear} or construct a new `HDate`.
   * @readonly
   */
  yy;
  /**
   * Hebrew month of year (1=NISAN, 7=TISHREI).
   * Read-only: never assign (`HDate` instances are shared); use
   * {@link HDate.getMonth} or construct a new `HDate`.
   * @readonly
   */
  mm;
  /**
   * Hebrew day within the month (1-30).
   * Read-only: never assign (`HDate` instances are shared); use
   * {@link HDate.getDate} or construct a new `HDate`.
   * @readonly
   */
  dd;
  /**
   * Absolute Rata Die (R.D.) days, cached lazily by {@link HDate.abs}.
   * Read-only: never assign; call {@link HDate.abs} instead.
   * @readonly
   */
  rd;
  /**
   * Create a Hebrew date. There are 3 basic forms for the `HDate()` constructor.
   *
   * 1. No parameters - represents the current Hebrew date at time of instantiation
   * 2. One parameter
   *    * `Date` - represents the Hebrew date corresponding to the Gregorian date using
   *       local time. Hours, minutes, seconds and milliseconds are ignored.
   *    * `HDate` - clones a copy of the given Hebrew date
   *    * `number` - Converts absolute R.D. days to Hebrew date.
   *       R.D. 1 == the imaginary date January 1, 1 (Gregorian)
   * 3. Three parameters: Hebrew day, Hebrew month, Hebrew year. Hebrew day should
   *    be a number between 1-30, Hebrew month can be a number or string, and
   *    Hebrew year is always a number.
   * @example
   * import {HDate, months} from '@hebcal/hdate';
   *
   * const hd1 = new HDate();
   * const hd2 = new HDate(new Date(2008, 10, 13));
   * const hd3 = new HDate(15, 'Cheshvan', 5769);
   * const hd4 = new HDate(15, months.CHESHVAN, 5769);
   * const hd5 = new HDate(733359); // ==> 15 Cheshvan 5769
   * const monthName = 'אייר';
   * const hd6 = new HDate(5, monthName, 5773);
   * @param [day] - Day of month (1-30) if a `number`.
   *   If a `Date` is specified, represents the Hebrew date corresponding to the
   *   Gregorian date using local time.
   *   If an `HDate` is specified, clones a copy of the given Hebrew date.
   * @param [month] - Hebrew month of year (1=NISAN, 7=TISHREI)
   * @param [year] - Hebrew year
   */
  constructor(day, month, year) {
    if (arguments.length === 2 || arguments.length > 3) {
      throw new TypeError("HDate constructor requires 0, 1 or 3 arguments");
    }
    if (arguments.length === 3) {
      this.dd = this.mm = 1;
      const yy = typeof year === "string" ? parseInt(year, 10) : year;
      if (isNaN(yy)) {
        throw new TypeError(`HDate called with bad year: ${year}`);
      }
      this.yy = yy;
      setMonth(this, month);
      const dd = typeof day === "string" ? parseInt(day, 10) : day;
      if (isNaN(dd)) {
        throw new TypeError(`HDate called with bad day: ${day}`);
      }
      setDate(this, dd);
    } else {
      if (day === void 0 || day === null) {
        day = /* @__PURE__ */ new Date();
      }
      const abs0 = typeof day === "number" && !isNaN(day) ? day : isDate(day) ? greg2abs(day) : isSimpleHebrewDate(day) ? day : null;
      if (abs0 === null) {
        throw new TypeError(`HDate called with bad arg: ${day}`);
      }
      const isNumber = typeof abs0 === "number";
      const d2 = isNumber ? abs2hebrew(abs0) : abs0;
      this.yy = d2.yy;
      this.mm = d2.mm;
      this.dd = d2.dd;
      if (isNumber) {
        this.rd = abs0;
      }
    }
  }
  /**
   * Returns the Hebrew year of this Hebrew date
   * @returns an integer >= 1
   * @example
   * const hd = new HDate(new Date(2008, 10, 13)); // 15 Cheshvan 5769
   * hd.getFullYear(); // 5769
   */
  getFullYear() {
    return this.yy;
  }
  /**
   * Returns `true` if this Hebrew date occurs during a Hebrew leap year
   * @example
   * const hd = new HDate(new Date(2008, 10, 13)); // 15 Cheshvan 5769
   * hd.isLeapYear(); // false
   */
  isLeapYear() {
    return isLeapYear(this.yy);
  }
  /**
   * Returns the Hebrew month (1=NISAN, 7=TISHREI) of this Hebrew date
   * @returns an integer 1-13
   * @example
   * const hd = new HDate(new Date(2008, 10, 13)); // 15 Cheshvan 5769
   * hd.getMonth(); // 8
   */
  getMonth() {
    return this.mm;
  }
  /**
   * The Tishrei-based month of this Hebrew date. 1 is Tishrei, 7 is Nisan, 13 is Elul in a leap year
   * @returns an integer 1-13
   * @example
   * const hd = new HDate(new Date(2008, 10, 13)); // 15 Cheshvan 5769
   * hd.getTishreiMonth(); // 2
   */
  getTishreiMonth() {
    const nummonths = monthsInYear(this.getFullYear());
    return (this.getMonth() + nummonths - 6) % nummonths || nummonths;
  }
  /**
   * Number of days in the month of this Hebrew date (29 or 30)
   * @returns an integer 29-30
   * @example
   * const hd = new HDate(new Date(2008, 10, 13)); // 15 Cheshvan 5769
   * hd.daysInMonth(); // 29
   */
  daysInMonth() {
    return daysInMonth(this.getMonth(), this.getFullYear());
  }
  /**
   * Gets the day within the month (1-30)
   * @returns an integer 1-30
   * @example
   * const hd = new HDate(new Date(2008, 10, 13)); // 15 Cheshvan 5769
   * hd.getDate(); // 15
   */
  getDate() {
    return this.dd;
  }
  /**
   * Returns the day of the week for this Hebrew date,
   * where 0 represents Sunday, 1 represents Monday, 6 represents Saturday.
   *
   * For the day of the month, see `getDate()`
   * @returns an integer 0-6
   * @example
   * const hd = new HDate(new Date(2008, 10, 13)); // 15 Cheshvan 5769
   * hd.getDay(); // 4 (Thursday)
   */
  getDay() {
    return mod2(this.abs(), 7);
  }
  /**
   * Converts this Hebrew date to the corresponding Gregorian date.
   *
   * The returned `Date` object will be in the local (i.e. host system) time zone.
   * Hours, minutes, seconds and milliseconds will all be zero.
   *
   * Note that this function returns the daytime portion of the date.
   * For example, the 15th of Cheshvan 5769 began at sundown on
   * 12 November 2008 and continues through 13 November 2008. This
   * function would return only the date 13 November 2008.
   * @example
   * const hd = new HDate(15, 'Cheshvan', 5769);
   * const date = hd.greg(); // 13 November 2008
   * const year = date.getFullYear(); // 2008
   * const monthNum = date.getMonth() + 1; // 11
   * const day = date.getDate(); // 13
   */
  greg() {
    return abs2greg(this.abs());
  }
  /**
   * Converts from Hebrew date representation to R.D. (Rata Die) fixed days.
   * R.D. 1 is the imaginary date Monday, January 1, 1 (Gregorian).
   * Note also that R.D. = Julian Date − 1,721,424.5
   * @see {@link https://en.wikipedia.org/wiki/Rata_Die | Rata Die}
   * @example
   * const hd = new HDate(15, 'Cheshvan', 5769);
   * hd.abs(); // 733359
   */
  abs() {
    if (typeof this.rd !== "number") {
      this.rd = hebrew2abs(this.yy, this.mm, this.dd);
    }
    return this.rd;
  }
  /**
   * Converts Hebrew date to R.D. (Rata Die) fixed days.
   * R.D. 1 is the imaginary date Monday, January 1, 1 on the Gregorian
   * Calendar.
   * @param year Hebrew year
   * @param month Hebrew month (1=NISAN, 7=TISHREI)
   * @param day Hebrew date (1-30)
   * @example
   * import {HDate, months} from '@hebcal/hdate';
   * HDate.hebrew2abs(5769, months.CHESHVAN, 15); // 733359
   */
  static hebrew2abs(year, month, day) {
    return hebrew2abs(year, month, day);
  }
  /**
   * Returns a transliterated Hebrew month name, e.g. `'Elul'` or `'Cheshvan'`.
   * @example
   * const hd = new HDate(new Date(2008, 10, 13)); // 15 Cheshvan 5769
   * hd.getMonthName(); // 'Cheshvan'
   */
  getMonthName() {
    return getMonthName(this.getMonth(), this.getFullYear());
  }
  /**
   * Renders this Hebrew date as a translated or transliterated string,
   * including ordinal e.g. `'15th of Cheshvan, 5769'`.
   * @example
   * import {HDate, months} from '@hebcal/hdate';
   *
   * const hd = new HDate(15, months.CHESHVAN, 5769);
   * console.log(hd.render('en')); // '15th of Cheshvan, 5769'
   * console.log(hd.render('he')); // '15 חֶשְׁוָן, 5769'
   * console.log(hd.render('en', false)); // '15th of Cheshvan'
   * console.log(hd.render('he', false)); // '15 חֶשְׁוָן'
   * @param [locale] Optional locale name (defaults to active locale).
   * @param [showYear=true] Display year (defaults to true).
   * @see {@link Locale}
   */
  render(locale, showYear = true) {
    const locale0 = locale || "en";
    const day = this.getDate();
    const monthName0 = Locale.gettext(this.getMonthName(), locale0);
    const monthName = monthName0.replaceAll("'", "\u2019");
    const nth = Locale.ordinal(day, locale0);
    const dayOf = getDayOfTranslation(locale0);
    const dateStr = `${nth}${dayOf} ${monthName}`;
    if (showYear) {
      const fullYear = this.getFullYear();
      return `${dateStr}, ${fullYear}`;
    } else {
      return dateStr;
    }
  }
  /**
   * Renders this Hebrew date in Hebrew gematriya, regardless of locale.
   * @param suppressNikud - suppress nekudot (default false)
   * @param suppressYear - suppress Hebrew year (default false)
   * @example
   * import {HDate, months} from '@hebcal/hdate';
   * const hd = new HDate(15, months.CHESHVAN, 5769);
   * hd.renderGematriya(); // 'ט״ו חֶשְׁוָן תשס״ט'
   * hd.renderGematriya(true); // 'ט״ו חשון תשס״ט'
   * hd.renderGematriya(false, true); // 'ט״ו חֶשְׁוָן'
   */
  renderGematriya(suppressNikud = false, suppressYear = false) {
    const d2 = this.getDate();
    const locale = suppressNikud ? "he-x-NoNikud" : "he";
    const m = Locale.gettext(this.getMonthName(), locale);
    const prefix = gematriya(d2) + " " + m;
    if (suppressYear) {
      return prefix;
    }
    const y = this.getFullYear();
    return prefix + " " + gematriya(y);
  }
  /**
   * Returns an `HDate` corresponding to the specified day of week
   * **before** this Hebrew date.
   *
   * Strictly before: if this date already falls on `dayOfWeek`, the
   * previous occurrence a week earlier is returned.
   * @example
   * const wed = new HDate(new Date('Wednesday February 19, 2014'));
   * wed.before(6).greg().toDateString(); // 'Sat Feb 15 2014'
   * @param dayOfWeek day of week: Sunday=0, Saturday=6
   * @returns a new `HDate`; the original is not modified
   */
  before(dayOfWeek) {
    return onOrBefore(dayOfWeek, this, -1);
  }
  /**
   * Returns an `HDate` corresponding to the specified day of week
   * **on or before** this Hebrew date
   * @example
   * const wed = new HDate(new Date('Wednesday February 19, 2014'));
   * const sat = new HDate(new Date('Saturday February 22, 2014'));
   * const sun = new HDate(new Date('Sunday February 23, 2014'));
   * wed.onOrBefore(6).greg().toDateString(); // 'Sat Feb 15 2014'
   * sat.onOrBefore(6).greg().toDateString(); // 'Sat Feb 22 2014'
   * sun.onOrBefore(6).greg().toDateString(); // 'Sat Feb 22 2014'
   * @param dayOfWeek day of week: Sunday=0, Saturday=6
   * @returns a new `HDate`; the original is not modified
   */
  onOrBefore(dayOfWeek) {
    return onOrBefore(dayOfWeek, this, 0);
  }
  /**
   * Returns an `HDate` corresponding to the specified day of week
   * **nearest** to this Hebrew date.
   *
   * Ties are broken forward: a date exactly 3 days from `dayOfWeek` in
   * both directions resolves to the later one.
   * @example
   * const wed = new HDate(new Date('Wednesday February 19, 2014'));
   * const tue = new HDate(new Date('Tuesday February 18, 2014'));
   * wed.nearest(6).greg().toDateString(); // 'Sat Feb 22 2014'
   * tue.nearest(6).greg().toDateString(); // 'Sat Feb 15 2014'
   * @param dayOfWeek day of week: Sunday=0, Saturday=6
   * @returns a new `HDate`; the original is not modified
   */
  nearest(dayOfWeek) {
    return onOrBefore(dayOfWeek, this, 3);
  }
  /**
   * Returns an `HDate` corresponding to the specified day of week
   * **on or after** this Hebrew date
   * @example
   * const wed = new HDate(new Date('Wednesday February 19, 2014'));
   * const sat = new HDate(new Date('Saturday February 22, 2014'));
   * const sun = new HDate(new Date('Sunday February 23, 2014'));
   * wed.onOrAfter(6).greg().toDateString(); // 'Sat Feb 22 2014'
   * sat.onOrAfter(6).greg().toDateString(); // 'Sat Feb 22 2014'
   * sun.onOrAfter(6).greg().toDateString(); // 'Sat Mar 01 2014'
   * @param dayOfWeek day of week: Sunday=0, Saturday=6
   * @returns a new `HDate`; the original is not modified
   */
  onOrAfter(dayOfWeek) {
    return onOrBefore(dayOfWeek, this, 6);
  }
  /**
   * Returns an `HDate` corresponding to the specified day of week
   * **after** this Hebrew date.
   *
   * Strictly after: if this date already falls on `dayOfWeek`, the next
   * occurrence a week later is returned.
   * @example
   * const wed = new HDate(new Date('Wednesday February 19, 2014'));
   * const sat = new HDate(new Date('Saturday February 22, 2014'));
   * const sun = new HDate(new Date('Sunday February 23, 2014'));
   * wed.after(6).greg().toDateString(); // 'Sat Feb 22 2014'
   * sat.after(6).greg().toDateString(); // 'Sat Mar 01 2014'
   * sun.after(6).greg().toDateString(); // 'Sat Mar 01 2014'
   * @param dayOfWeek day of week: Sunday=0, Saturday=6
   * @returns a new `HDate`; the original is not modified
   */
  after(dayOfWeek) {
    return onOrBefore(dayOfWeek, this, 7);
  }
  /**
   * Returns the next Hebrew date
   * @returns a new `HDate` one day later; the original is not modified
   * @example
   * const hd = new HDate(new Date(2008, 10, 13)); // 15 Cheshvan 5769
   * hd.next().toString(); // '16 Cheshvan 5769'
   */
  next() {
    return new _HDate(this.abs() + 1);
  }
  /**
   * Returns the previous Hebrew date
   * @returns a new `HDate` one day earlier; the original is not modified
   * @example
   * const hd = new HDate(new Date(2008, 10, 13)); // 15 Cheshvan 5769
   * hd.prev().toString(); // '14 Cheshvan 5769'
   */
  prev() {
    return new _HDate(this.abs() - 1);
  }
  /**
   * Returns a cloned `HDate` object with a specified amount of time added
   *
   * Units are case insensitive, and support plural and short forms.
   * Note, short forms are case sensitive.
   *
   * | Unit | Shorthand | Description
   * | --- | --- | --- |
   * | `day` | `d` | days |
   * | `week` | `w` | weeks |
   * | `month` | `M` | months |
   * | `year` | `y` | years |
   * @example
   * import {HDate, months} from '@hebcal/hdate';
   *
   * const hd1 = new HDate(15, months.CHESHVAN, 5769);
   * hd1.add(7, 'd').toString();     // '22 Cheshvan 5769'
   * hd1.add(1, 'weeks').toString(); // '22 Cheshvan 5769'
   * hd1.add(1, 'year').toString();  // '15 Cheshvan 5770'
   * @param amount number of units to add (negative values subtract)
   * @param [units=d] unit of time, defaults to days
   * @returns a new `HDate`; the original is not modified
   * @throws {TypeError} if `units` is not a recognized unit of time
   */
  add(amount, units = "d") {
    amount = typeof amount === "string" ? parseInt(amount, 10) : amount;
    if (!amount) {
      return new _HDate(this);
    }
    units = standardizeUnits(units);
    if (units === UNITS_DAY) {
      return new _HDate(this.abs() + amount);
    } else if (units === UNITS_WEEK) {
      return new _HDate(this.abs() + 7 * amount);
    } else if (units === UNITS_YEAR) {
      return new _HDate(this.getDate(), this.getMonth(), this.getFullYear() + amount);
    } else {
      let hd = new _HDate(this);
      const sign = amount > 0 ? 1 : -1;
      amount = Math.abs(amount);
      for (let i = 0; i < amount; i++) {
        hd = new _HDate(hd.abs() + sign * hd.daysInMonth());
      }
      return hd;
    }
  }
  /**
   * Returns a cloned `HDate` object with a specified amount of time subracted
   *
   * Units are case insensitive, and support plural and short forms.
   * Note, short forms are case sensitive.
   *
   * | Unit | Shorthand | Description
   * | --- | --- | --- |
   * | `day` | `d` | days |
   * | `week` | `w` | weeks |
   * | `month` | `M` | months |
   * | `year` | `y` | years |
   * @example
   * import {HDate, months} from '@hebcal/hdate';
   *
   * const hd1 = new HDate(15, months.CHESHVAN, 5769);
   * hd1.subtract(1, 'weeks').toString(); // '8 Cheshvan 5769'
   * hd1.subtract(3, 'M').toString();     // '16 Av 5768'
   * @param amount number of units to subtract (negative values add)
   * @param [units=d] unit of time, defaults to days
   * @returns a new `HDate`; the original is not modified
   * @throws {TypeError} if `units` is not a recognized unit of time
   */
  subtract(amount, units = "d") {
    return this.add(amount * -1, units);
  }
  /**
   * Returns the difference in days between the two given HDates.
   *
   * The result is positive if `this` date is comes chronologically
   * after the `other` date, and negative
   * if the order of the two dates is reversed.
   *
   * The result is zero if the two dates are identical.
   * @example
   * import {HDate, months} from '@hebcal/hdate';
   *
   * const hd1 = new HDate(25, months.KISLEV, 5770);
   * const hd2 = new HDate(15, months.CHESHVAN, 5769);
   * const days = hd1.deltaDays(hd2); // 394
   * @param other Hebrew date to compare
   */
  deltaDays(other) {
    return this.abs() - other.abs();
  }
  /**
   * Compares this Hebrew date to another date, returning `true` if the dates match.
   * @param other Hebrew date to compare
   * @example
   * const hd1 = new HDate(new Date(2008, 10, 13));
   * const hd2 = new HDate(15, 'Cheshvan', 5769);
   * hd1.isSameDate(hd2); // true
   */
  isSameDate(other) {
    return this.yy === other.yy && this.mm === other.mm && this.dd === other.dd;
  }
  /**
   * Returns a string representation of this Hebrew date using English transliterations
   * @example
   * const hd = new HDate(new Date(2008, 10, 13)); // 15 Cheshvan 5769
   * hd.toString(); // '15 Cheshvan 5769'
   */
  toString() {
    const day = this.getDate();
    const fullYear = this.getFullYear();
    const monthName = this.getMonthName();
    return `${day} ${monthName} ${fullYear}`;
  }
  /**
   * Returns true if Hebrew year is a leap year
   * @param year Hebrew year
   * @example
   * HDate.isLeapYear(5783); // false
   * HDate.isLeapYear(5784); // true
   */
  static isLeapYear(year) {
    return isLeapYear(year);
  }
  /**
   * Number of months in this Hebrew year (either 12 or 13 depending on leap year)
   * @param year Hebrew year
   * @example
   * HDate.monthsInYear(5783); // 12
   * HDate.monthsInYear(5784); // 13
   */
  static monthsInYear(year) {
    return monthsInYear(year);
  }
  /**
   * Number of days in Hebrew month in a given year (29 or 30)
   * @param month Hebrew month (e.g. months.TISHREI)
   * @param year Hebrew year
   * @example
   * import {HDate, months} from '@hebcal/hdate';
   * HDate.daysInMonth(months.CHESHVAN, 5769); // 29
   */
  static daysInMonth(month, year) {
    return daysInMonth(month, year);
  }
  /**
   * Returns a transliterated string name of Hebrew month in year,
   * for example 'Elul' or 'Cheshvan'.
   * @param month Hebrew month (e.g. months.TISHREI)
   * @param year Hebrew year
   * @example
   * import {HDate, months} from '@hebcal/hdate';
   * HDate.getMonthName(months.CHESHVAN, 5769); // 'Cheshvan'
   */
  static getMonthName(month, year) {
    return getMonthName(month, year);
  }
  /**
   * Returns the Hebrew month number (NISAN=1, TISHREI=7)
   * @param month A number, or Hebrew month name string
   * @example
   * import {HDate, months} from '@hebcal/hdate';
   * HDate.monthNum(months.CHESHVAN); // 8
   * HDate.monthNum('Cheshvan'); // 8
   * HDate.monthNum('חשון'); // 8
   */
  static monthNum(month) {
    if (typeof month === "number") {
      if (isNaN(month) || month > 14) {
        throw new RangeError(`bad monthNum: ${month}`);
      }
      return month;
    }
    if (typeof month !== "string") {
      throw new TypeError(`bad monthNum: ${month}`);
    }
    return month.charCodeAt(0) >= 48 && month.charCodeAt(0) <= 57 ? parseInt(month, 10) : monthFromName(month);
  }
  /**
   * Number of days in the Hebrew year.
   * Regular years can have 353, 354, or 355 days.
   * Leap years can have 383, 384, or 385 days.
   * @param year Hebrew year
   * @example
   * HDate.daysInYear(5783); // 355
   * HDate.daysInYear(5784); // 383
   */
  static daysInYear(year) {
    return daysInYear(year);
  }
  /**
   * true if Cheshvan is long in Hebrew year
   * @param year Hebrew year
   * @example
   * HDate.longCheshvan(5783); // true
   * HDate.longCheshvan(5784); // false
   */
  static longCheshvan(year) {
    return longCheshvan(year);
  }
  /**
   * true if Kislev is short in Hebrew year
   * @param year Hebrew year
   * @example
   * HDate.shortKislev(5783); // false
   * HDate.shortKislev(5784); // true
   */
  static shortKislev(year) {
    return shortKislev(year);
  }
  /**
   * Converts Hebrew month string name to numeric
   * @example
   * import {HDate, months} from '@hebcal/hdate';
   * HDate.monthFromName(months.CHESHVAN); // 8
   * HDate.monthFromName('Cheshvan'); // 8
   * HDate.monthFromName('חשון'); // 8
   */
  static monthFromName(monthName) {
    return monthFromName(monthName);
  }
  /**
   * Convenience function for determining the R.D. date
   * near a specified R.D. date, corresponding to the specified day of week.
   *
   * Note: Applying this function to d+6 gives us the `dayOfWeek` on or after an
   * absolute day d. Similarly, applying it to d+3 gives the `dayOfWeek` nearest to
   * absolute date d, applying it to d-1 gives the `dayOfWeek` previous to absolute
   * date d, and applying it to d+7 gives the `dayOfWeek` following absolute date d.
   *
   * The instance methods {@link HDate.before}, {@link HDate.onOrBefore},
   * {@link HDate.nearest}, {@link HDate.onOrAfter} and {@link HDate.after}
   * wrap this with those offsets already applied.
   * @param dayOfWeek day of week: Sunday=0, Saturday=6
   * @param absdate R.D. number of days
   * @returns R.D. number of days
   * @example
   * import {HDate} from '@hebcal/hdate';
   * // 733359 is Thursday 13 November 2008
   * HDate.dayOnOrBefore(6, 733359); // 733354 (Saturday 8 November 2008)
   * HDate.dayOnOrBefore(6, 733359 + 6); // 733361 (Saturday 15 November 2008)
   */
  static dayOnOrBefore(dayOfWeek, absdate) {
    return absdate - mod2(absdate - dayOfWeek, 7);
  }
  /**
   * Tests if the object is an instance of `HDate`
   * @example
   * HDate.isHDate(new HDate()); // true
   * HDate.isHDate(new Date()); // false
   * HDate.isHDate(null); // false
   * HDate.isHDate(12345); // false
   * HDate.isHDate('15 Cheshvan 5769'); // false
   */
  static isHDate(obj) {
    if (typeof obj !== "object" || obj === null) {
      return false;
    }
    const hd = obj;
    return typeof hd.yy === "number" && typeof hd.mm === "number" && typeof hd.dd === "number" && typeof hd.greg === "function" && typeof hd.abs === "function";
  }
  /**
   * Construct a new instance of `HDate` from a Gematriya-formatted string.
   *
   * The string must have the form day-month-year, with the month name
   * written in Hebrew script (nikud optional, an optional bet prefix
   * allowed). A year below 1000 is assumed to omit the thousands and has
   * `currentThousands` added to it.
   * @param str Hebrew date in gematriya, e.g. `'כ״ז בְּתַמּוּז תשפ״ג'`
   * @param [currentThousands=5000] added to a year below 1000
   * @returns the parsed Hebrew date
   * @throws {TypeError} if `str` is not a string
   * @throws {RangeError} if `str` is not 3 or 4 space-separated parts,
   *   or the month name is not recognized
   * @example
   * HDate.fromGematriyaString('כ״ז בְּתַמּוּז תשפ״ג').toString(); // '27 Tamuz 5783'
   * HDate.fromGematriyaString('כ׳ סיון תש״ד').toString(); // '20 Sivan 5704'
   * HDate.fromGematriyaString('ה׳ אִיָיר תש״ח').toString(); // '5 Iyyar 5708'
   */
  static fromGematriyaString(str, currentThousands = 5e3) {
    if (typeof str !== "string") {
      throw new TypeError(`bad gematriya str: ${str}`);
    }
    const parts = str.split(" ").filter((x) => x.length !== 0);
    const numParts = parts.length;
    if (numParts !== 3 && numParts !== 4) {
      throw new RangeError(`cannot parse gematriya str: "${str}"`);
    }
    const day = gematriyaStrToNum(parts[0]);
    const monthStr = numParts === 3 ? parts[1] : parts[1] + " " + parts[2];
    const month = monthFromName(monthStr);
    const yearStr = numParts === 3 ? parts[2] : parts[3];
    let year = gematriyaStrToNum(yearStr);
    if (year < 1e3) {
      year += currentThousands;
    }
    return new _HDate(day, month, year);
  }
};
function standardizeUnits(units) {
  switch (units) {
    case "d":
      return UNITS_DAY;
    case "w":
      return UNITS_WEEK;
    case "M":
      return UNITS_MONTH;
    case "y":
      return UNITS_YEAR;
  }
  const str = String(units || "").toLowerCase().replace(/s$/, "");
  switch (str) {
    case UNITS_DAY:
    case UNITS_WEEK:
    case UNITS_MONTH:
    case UNITS_YEAR:
      return str;
  }
  throw new TypeError(`Invalid units '${units}'`);
}
function getDayOfTranslation(locale) {
  switch (locale) {
    case "en":
    case "s":
    case "a":
    case "ashkenazi":
      return " of";
    default:
      break;
  }
  const ofStr = Locale.lookupTranslation("of", locale);
  if (ofStr) {
    return " " + ofStr;
  }
  if (locale.startsWith("ashkenazi")) {
    return " of";
  }
  return "";
}
function setMonth(hd, month) {
  hd.mm = HDate.monthNum(month);
  fix(hd);
  return hd;
}
function setDate(hd, date) {
  hd.dd = date;
  fix(hd);
  return hd;
}
function fix(hd) {
  fixMonth(hd);
  fixDate(hd);
}
function fixDate(hd) {
  if (hd.dd < 1) {
    if (hd.mm === months.TISHREI) {
      hd.yy -= 1;
    }
    hd.dd += daysInMonth(hd.mm, hd.yy);
    hd.mm -= 1;
    fix(hd);
  }
  if (hd.dd > daysInMonth(hd.mm, hd.yy)) {
    if (hd.mm === months.ELUL) {
      hd.yy += 1;
    }
    hd.dd -= daysInMonth(hd.mm, hd.yy);
    if (hd.mm === monthsInYear(hd.yy)) {
      hd.mm = 1;
    } else {
      hd.mm += 1;
    }
    fix(hd);
  }
  fixMonth(hd);
}
function fixMonth(hd) {
  if (hd.mm === months.ADAR_II && !hd.isLeapYear()) {
    hd.mm -= 1;
    fix(hd);
  } else if (hd.mm < 1) {
    hd.mm += monthsInYear(hd.yy);
    hd.yy -= 1;
    fix(hd);
  } else if (hd.mm > monthsInYear(hd.yy)) {
    hd.mm -= monthsInYear(hd.yy);
    hd.yy += 1;
    fix(hd);
  }
  delete hd.rd;
}
function onOrBefore(day, t, offset) {
  return new HDate(HDate.dayOnOrBefore(day, t.abs() + offset));
}

// node_modules/@hebcal/hdate/dist/esm/anniversaryHDate.js
/*! @hebcal/hdate v0.23.3, distributed under GPLv2 or later https://www.gnu.org/licenses/gpl-2.0.txt */

// node_modules/@hebcal/hdate/dist/esm/index.js
/*! @hebcal/hdate v0.23.3, distributed under GPLv2 or later https://www.gnu.org/licenses/gpl-2.0.txt */

// node_modules/@hebcal/core/dist/esm/ashkenazi.po.js
/*! @hebcal/core v6.17.1, distributed under GPLv2 or later https://www.gnu.org/licenses/gpl-2.0.txt */
var poAshkenazi = { "headers": { "plural-forms": "nplurals=2; plural=(n > 1);", "language": "und-x-ashkenaz" }, "contexts": { "": { "Shabbat": ["Shabbos"], "Achrei Mot": ["Achrei Mos"], "Bechukotai": ["Bechukosai"], "Beha'alotcha": ["Beha\u2019aloscha"], "Bereshit": ["Bereshis"], "Chukat": ["Chukas"], "Erev Shavuot": ["Erev Shavuos"], "Erev Sukkot": ["Erev Sukkos"], "Ki Tavo": ["Ki Savo"], "Ki Teitzei": ["Ki Seitzei"], "Ki Tisa": ["Ki Sisa"], "Matot": ["Matos"], "Pesach Shabbat Chol ha-Moed": ["Pesach Shabbos Chol ha-Moed"], "Purim Katan": ["Purim Koton"], "Rosh Hashana LaBehemot": ["Rosh Hashana LaBeheimos"], "Shabbat Chazon": ["Shabbos Chazon"], "Shabbat HaChodesh": ["Shabbos HaChodesh"], "Shabbat HaGadol": ["Shabbos HaGadol"], "Shabbat Nachamu": ["Shabbos Nachamu"], "Shabbat Parah": ["Shabbos Parah"], "Shabbat Shekalim": ["Shabbos Shekalim"], "Shabbat Shuva": ["Shabbos Shuvah"], "Shabbat Zachor": ["Shabbos Zachor"], "Shavuot": ["Shavuos"], "Shavuot I": ["Shavuos I"], "Shavuot II": ["Shavuos II"], "Shemot": ["Shemos"], "Shmini Atzeret": ["Shmini Atzeres"], "Simchat Torah": ["Simchas Torah"], "Sukkot": ["Sukkos"], "Sukkot I": ["Sukkos I"], "Sukkot II": ["Sukkos II"], "Sukkot II (CH''M)": ["Sukkos II (CH\u2019\u2019M)"], "Sukkot III (CH''M)": ["Sukkos III (CH\u2019\u2019M)"], "Sukkot IV (CH''M)": ["Sukkos IV (CH\u2019\u2019M)"], "Sukkot V (CH''M)": ["Sukkos V (CH\u2019\u2019M)"], "Sukkot VI (CH''M)": ["Sukkos VI (CH\u2019\u2019M)"], "Sukkot VII (Hoshana Raba)": ["Sukkos VII (Hoshana Raba)"], "Sukkot Shabbat Chol ha-Moed": ["Sukkos Shabbos Chol ha-Moed"], "Ta'anit Bechorot": ["Ta\u2019anis Bechoros"], "Ta'anit BeHaB": ["Ta\u2019anis BeHaB"], "Ta'anit Esther": ["Ta\u2019anis Esther"], "Toldot": ["Toldos"], "Vaetchanan": ["Vaeschanan"], "Yitro": ["Yisro"], "Vezot Haberakhah": ["Vezos Haberakhah"], "Parashat": ["Parshas"], "Leil Selichot": ["Leil Selichos"], "Shabbat Mevarchim Chodesh": ["Shabbos Mevorchim Chodesh"], "Shabbat Shirah": ["Shabbos Shirah"], "Asara B'Tevet": ["Asara B\u2019Teves"], "Birkat Hachamah": ["Birkas HaChamah"], "Birkat HaChamah": ["Birkas HaChamah"], "Shushan Purim Katan": ["Shushan Purim Koton"], "Alot HaShachar": ["Alos HaShachar"], "Misheyakir": ["Misheyakir"], "Misheyakir Machmir": ["Misheyakir Machmir"], "Sunrise": ["Sunrise"], "Kriat Shema, sof zeman": ["Krias Shema, sof zman"], "Tefilah, sof zeman": ["Tefilah, sof zman"], "Kriat Shema, sof zeman (MGA)": ["Krias Shema, sof zman (MGA)"], "Kriat Shema, sof zeman (GRA)": ["Krias Shema, sof zman (GRA)"], "Tefilah, sof zeman (MGA)": ["Tefilah, sof zman (MGA)"], "Tefilah, sof zeman (GRA)": ["Tefilah, sof zman (GRA)"], "Chatzot HaLailah": ["Chatzos HaLailah"], "Chatzot HaYom": ["Chatzos"], "Chatzot hayom": ["Chatzos"], "Mincha Gedolah": ["Mincha Gedolah"], "Mincha Ketanah": ["Mincha Ketanah"], "Plag HaMincha": ["Plag HaMincha"], "Sunset": ["Sunset"], "Bein HaShemashot": ["Bein HaShemashos"], "Tzeit HaKochavim": ["Tzeis HaKochavim"], "Latest Kiddush Levana": ["Latest Kiddush Levanah"] } } };

// node_modules/@hebcal/core/dist/esm/he.po.js
/*! @hebcal/core v6.17.1, distributed under GPLv2 or later https://www.gnu.org/licenses/gpl-2.0.txt */
var poHe = { "headers": { "plural-forms": "nplurals=2; plural=(n > 1);", "language": "he_IL" }, "contexts": { "": { "Shabbat": ["\u05E9\u05B7\u05C1\u05D1\u05B8\u05BC\u05EA"], "Parashat": ["\u05E4\u05B8\u05BC\u05E8\u05B8\u05E9\u05B7\u05C1\u05EA"], "Achrei Mot": ["\u05D0\u05B7\u05D7\u05B2\u05E8\u05B5\u05D9 \u05DE\u05D5\u05B9\u05EA"], "Balak": ["\u05D1\u05B8\u05BC\u05DC\u05B8\u05E7"], "Bamidbar": ["\u05D1\u05B0\u05BC\u05DE\u05B4\u05D3\u05B0\u05D1\u05B7\u05BC\u05E8"], "Bechukotai": ["\u05D1\u05B0\u05BC\u05D7\u05BB\u05E7\u05B9\u05BC\u05EA\u05B7\u05D9"], "Beha'alotcha": ["\u05D1\u05B0\u05BC\u05D4\u05B7\u05E2\u05B2\u05DC\u05B9\u05EA\u05B0\u05DA\u05B8"], "Behar": ["\u05D1\u05B0\u05BC\u05D4\u05B7\u05E8"], "Bereshit": ["\u05D1\u05B0\u05BC\u05E8\u05B5\u05D0\u05E9\u05B4\u05C1\u05D9\u05EA"], "Beshalach": ["\u05D1\u05B0\u05BC\u05E9\u05B7\u05C1\u05DC\u05B7\u05BC\u05D7"], "Bo": ["\u05D1\u05B9\u05BC\u05D0"], "Chayei Sara": ["\u05D7\u05B7\u05D9\u05B5\u05BC\u05D9 \u05E9\u05B8\u05B9\u05E8\u05B8\u05D4"], "Chukat": ["\u05D7\u05BB\u05E7\u05B7\u05BC\u05EA"], "Devarim": ["\u05D3\u05B0\u05BC\u05D1\u05B8\u05E8\u05B4\u05D9\u05DD"], "Eikev": ["\u05E2\u05B5\u05E7\u05B6\u05D1"], "Emor": ["\u05D0\u05B1\u05DE\u05D5\u05B9\u05E8"], "Ha'azinu": ["\u05D4\u05B7\u05D0\u05B2\u05D6\u05B4\u05D9\u05E0\u05D5\u05BC"], "Kedoshim": ["\u05E7\u05B0\u05D3\u05B9\u05E9\u05B4\u05C1\u05D9\u05DD"], "Ki Tavo": ["\u05DB\u05B4\u05BC\u05D9\u05BE\u05EA\u05B8\u05D1\u05D5\u05B9\u05D0"], "Ki Teitzei": ["\u05DB\u05B4\u05BC\u05D9\u05BE\u05EA\u05B5\u05E6\u05B5\u05D0"], "Ki Tisa": ["\u05DB\u05B4\u05BC\u05D9 \u05EA\u05B4\u05E9\u05B8\u05BC\u05C2\u05D0"], "Korach": ["\u05E7\u05B9\u05E8\u05B7\u05D7"], "Lech-Lecha": ["\u05DC\u05B6\u05DA\u05B0\u05BE\u05DC\u05B0\u05DA\u05B8"], "Masei": ["\u05DE\u05B7\u05E1\u05B0\u05E2\u05B5\u05D9"], "Matot": ["\u05DE\u05B7\u05D8\u05BC\u05D5\u05B9\u05EA"], "Metzora": ["\u05DE\u05B0\u05E6\u05B9\u05E8\u05B8\u05E2"], "Miketz": ["\u05DE\u05B4\u05E7\u05B5\u05BC\u05E5"], "Mishpatim": ["\u05DE\u05B4\u05E9\u05B0\u05C1\u05E4\u05B8\u05BC\u05D8\u05B4\u05D9\u05DD"], "Nasso": ["\u05E0\u05B8\u05E9\u05C2\u05D0"], "Nitzavim": ["\u05E0\u05B4\u05E6\u05B8\u05BC\u05D1\u05B4\u05D9\u05DD"], "Noach": ["\u05E0\u05B9\u05D7\u05B7"], "Pekudei": ["\u05E4\u05B0\u05E7\u05D5\u05BC\u05D3\u05B5\u05D9"], "Pinchas": ["\u05E4\u05B4\u05BC\u05D9\u05E0\u05B0\u05D7\u05B8\u05E1"], "Re'eh": ["\u05E8\u05B0\u05D0\u05B5\u05D4"], "Sh'lach": ["\u05E9\u05B0\u05C1\u05DC\u05B7\u05D7\u05BE\u05DC\u05B0\u05DA\u05B8"], "Shemot": ["\u05E9\u05B0\u05C1\u05DE\u05D5\u05B9\u05EA"], "Shmini": ["\u05E9\u05B0\u05BC\u05C1\u05DE\u05B4\u05D9\u05E0\u05B4\u05D9"], "Shoftim": ["\u05E9\u05C1\u05D5\u05B9\u05E4\u05B0\u05D8\u05B4\u05D9\u05DD"], "Tazria": ["\u05EA\u05B7\u05D6\u05B0\u05E8\u05B4\u05D9\u05E2\u05B7"], "Terumah": ["\u05EA\u05B0\u05BC\u05E8\u05D5\u05BC\u05DE\u05B8\u05D4"], "Tetzaveh": ["\u05EA\u05B0\u05BC\u05E6\u05B7\u05D5\u05B6\u05BC\u05D4"], "Toldot": ["\u05EA\u05BC\u05D5\u05B9\u05DC\u05B0\u05D3\u05D5\u05B9\u05EA"], "Tzav": ["\u05E6\u05B7\u05D5"], "Vaera": ["\u05D5\u05B8\u05D0\u05B5\u05E8\u05B8\u05D0"], "Vaetchanan": ["\u05D5\u05B8\u05D0\u05B6\u05EA\u05B0\u05D7\u05B7\u05E0\u05B7\u05BC\u05DF"], "Vayakhel": ["\u05D5\u05B7\u05D9\u05B7\u05BC\u05E7\u05B0\u05D4\u05B5\u05DC"], "Vayechi": ["\u05D5\u05B7\u05D9\u05B0\u05D7\u05B4\u05D9"], "Vayeilech": ["\u05D5\u05B7\u05D9\u05B5\u05BC\u05DC\u05B6\u05DA\u05B0"], "Vayera": ["\u05D5\u05B7\u05D9\u05B5\u05BC\u05E8\u05B8\u05D0"], "Vayeshev": ["\u05D5\u05B7\u05D9\u05B5\u05BC\u05E9\u05B6\u05C1\u05D1"], "Vayetzei": ["\u05D5\u05B7\u05D9\u05B5\u05BC\u05E6\u05B5\u05D0"], "Vayigash": ["\u05D5\u05B7\u05D9\u05B4\u05BC\u05D2\u05B7\u05BC\u05E9\u05C1"], "Vayikra": ["\u05D5\u05B7\u05D9\u05B4\u05BC\u05E7\u05B0\u05E8\u05B8\u05D0"], "Vayishlach": ["\u05D5\u05B7\u05D9\u05B4\u05BC\u05E9\u05B0\u05C1\u05DC\u05B7\u05D7"], "Vezot Haberakhah": ["\u05D5\u05B0\u05D6\u05B9\u05D0\u05EA \u05D4\u05B7\u05D1\u05B0\u05BC\u05E8\u05B8\u05DB\u05B8\u05D4"], "Yitro": ["\u05D9\u05B4\u05EA\u05B0\u05E8\u05D5\u05B9"], "Asara B'Tevet": ["\u05E2\u05B2\u05E9\u05B8\u05C2\u05E8\u05B8\u05D4 \u05D1\u05B0\u05BC\u05D8\u05B5\u05D1\u05B5\u05EA"], "Candle lighting": ["\u05D4\u05B7\u05D3\u05B0\u05DC\u05B8\u05E7\u05B7\u05EA \u05E0\u05B5\u05E8\u05D5\u05B9\u05EA"], "Chanukah": ["\u05D7\u05B2\u05E0\u05D5\u05BC\u05DB\u05B8\u05BC\u05D4"], "Chanukah: 1 Candle": ["\u05D7\u05B2\u05E0\u05D5\u05BC\u05DB\u05B8\u05BC\u05D4: \u05D0\u05F3 \u05E0\u05B5\u05E8"], "Chanukah: 2 Candles": ["\u05D7\u05B2\u05E0\u05D5\u05BC\u05DB\u05B8\u05BC\u05D4: \u05D1\u05F3 \u05E0\u05B5\u05E8\u05D5\u05B9\u05EA"], "Chanukah: 3 Candles": ["\u05D7\u05B2\u05E0\u05D5\u05BC\u05DB\u05B8\u05BC\u05D4: \u05D2\u05F3 \u05E0\u05B5\u05E8\u05D5\u05B9\u05EA"], "Chanukah: 4 Candles": ["\u05D7\u05B2\u05E0\u05D5\u05BC\u05DB\u05B8\u05BC\u05D4: \u05D3\u05F3 \u05E0\u05B5\u05E8\u05D5\u05B9\u05EA"], "Chanukah: 5 Candles": ["\u05D7\u05B2\u05E0\u05D5\u05BC\u05DB\u05B8\u05BC\u05D4: \u05D4\u05F3 \u05E0\u05B5\u05E8\u05D5\u05B9\u05EA"], "Chanukah: 6 Candles": ["\u05D7\u05B2\u05E0\u05D5\u05BC\u05DB\u05B8\u05BC\u05D4: \u05D5\u05F3 \u05E0\u05B5\u05E8\u05D5\u05B9\u05EA"], "Chanukah: 7 Candles": ["\u05D7\u05B2\u05E0\u05D5\u05BC\u05DB\u05B8\u05BC\u05D4: \u05D6\u05F3 \u05E0\u05B5\u05E8\u05D5\u05B9\u05EA"], "Chanukah: 8 Candles": ["\u05D7\u05B2\u05E0\u05D5\u05BC\u05DB\u05B8\u05BC\u05D4: \u05D7\u05F3 \u05E0\u05B5\u05E8\u05D5\u05B9\u05EA"], "Chanukah: 8th Day": ["\u05D7\u05B2\u05E0\u05D5\u05BC\u05DB\u05B8\u05BC\u05D4: \u05D9\u05D5\u05B9\u05DD \u05D7\u05F3"], "Days of the Omer": ["\u05E1\u05B0\u05E4\u05B4\u05D9\u05E8\u05B7\u05EA \u05D4\u05B8\u05E2\u05D5\u05B9\u05DE\u05B6\u05E8"], "Omer": ["\u05E2\u05D5\u05B9\u05DE\u05B6\u05E8"], "day of the Omer": ["\u05D1\u05B8\u05BC\u05E2\u05D5\u05B9\u05DE\u05B6\u05E8"], "Erev Pesach": ["\u05E2\u05B6\u05E8\u05B6\u05D1 \u05E4\u05B6\u05BC\u05E1\u05B7\u05D7"], "Erev Purim": ["\u05E2\u05B6\u05E8\u05B6\u05D1 \u05E4\u05BC\u05D5\u05BC\u05E8\u05B4\u05D9\u05DD"], "Erev Rosh Hashana": ["\u05E2\u05B6\u05E8\u05B6\u05D1 \u05E8\u05B9\u05D0\u05E9\u05C1 \u05D4\u05B7\u05E9\u05B8\u05BC\u05C1\u05E0\u05B8\u05D4"], "Erev Shavuot": ["\u05E2\u05B6\u05E8\u05B6\u05D1 \u05E9\u05B8\u05C1\u05D1\u05D5\u05BC\u05E2\u05D5\u05B9\u05EA"], "Erev Simchat Torah": ["\u05E2\u05B6\u05E8\u05B6\u05D1 \u05E9\u05B4\u05C2\u05DE\u05B0\u05D7\u05B7\u05EA \u05EA\u05BC\u05D5\u05B9\u05E8\u05B8\u05D4"], "Erev Sukkot": ["\u05E2\u05B6\u05E8\u05B6\u05D1 \u05E1\u05BB\u05DB\u05BC\u05D5\u05B9\u05EA"], "Erev Tish'a B'Av": ["\u05E2\u05B6\u05E8\u05B6\u05D1 \u05EA\u05B4\u05BC\u05E9\u05B0\u05C1\u05E2\u05B8\u05D4 \u05D1\u05B0\u05BC\u05D0\u05B8\u05D1"], "Erev Yom Kippur": ["\u05E2\u05B6\u05E8\u05B6\u05D1 \u05D9\u05D5\u05B9\u05DD \u05DB\u05B4\u05BC\u05E4\u05BC\u05D5\u05BC\u05E8"], "Havdalah": ["\u05D4\u05B7\u05D1\u05B0\u05D3\u05B8\u05BC\u05DC\u05B8\u05D4"], "Lag BaOmer": ["\u05DC\u05F4\u05D2 \u05D1\u05B8\u05BC\u05E2\u05D5\u05B9\u05DE\u05B6\u05E8"], "Leil Selichot": ["\u05E1\u05B0\u05DC\u05B4\u05D9\u05D7\u05D5\u05B9\u05EA"], "Pesach": ["\u05E4\u05B6\u05BC\u05E1\u05B7\u05D7"], "Pesach I": ["\u05E4\u05B6\u05BC\u05E1\u05B7\u05D7 \u05D0\u05F3"], "Pesach II": ["\u05E4\u05B6\u05BC\u05E1\u05B7\u05D7 \u05D1\u05F3"], "Pesach II (CH''M)": ["\u05E4\u05B6\u05BC\u05E1\u05B7\u05D7 \u05D1\u05F3 (\u05D7\u05D5\u05D4\u05F4\u05DE)"], "Pesach III (CH''M)": ["\u05E4\u05B6\u05BC\u05E1\u05B7\u05D7 \u05D2\u05F3 (\u05D7\u05D5\u05D4\u05F4\u05DE)"], "Pesach IV (CH''M)": ["\u05E4\u05B6\u05BC\u05E1\u05B7\u05D7 \u05D3\u05F3 (\u05D7\u05D5\u05D4\u05F4\u05DE)"], "Pesach Sheni": ["\u05E4\u05B6\u05BC\u05E1\u05B7\u05D7 \u05E9\u05B5\u05C1\u05E0\u05B4\u05D9"], "Pesach V (CH''M)": ["\u05E4\u05B6\u05BC\u05E1\u05B7\u05D7 \u05D4\u05F3 (\u05D7\u05D5\u05D4\u05F4\u05DE)"], "Pesach VI (CH''M)": ["\u05E4\u05B6\u05BC\u05E1\u05B7\u05D7 \u05D5\u05F3 (\u05D7\u05D5\u05D4\u05F4\u05DE)"], "Pesach VII": ["\u05E4\u05B6\u05BC\u05E1\u05B7\u05D7 \u05D6\u05F3"], "Pesach VIII": ["\u05E4\u05B6\u05BC\u05E1\u05B7\u05D7 \u05D7\u05F3"], "Pesach Shabbat Chol ha-Moed": ["\u05E9\u05B7\u05C1\u05D1\u05B7\u05BC\u05EA \u05D7\u05B9\u05DC \u05D4\u05B7\u05DE\u05BC\u05D5\u05B9\u05E2\u05B5\u05D3 \u05E4\u05B6\u05BC\u05E1\u05B7\u05D7"], "Purim": ["\u05E4\u05BC\u05D5\u05BC\u05E8\u05B4\u05D9\u05DD"], "Purim Katan": ["\u05E4\u05BC\u05D5\u05BC\u05E8\u05B4\u05D9\u05DD \u05E7\u05B8\u05D8\u05B8\u05DF"], "Rosh Chodesh": ["\u05E8\u05B9\u05D0\u05E9\u05C1 \u05D7\u05D5\u05B9\u05D3\u05B6\u05E9\u05C1"], "Rosh Hashana": ["\u05E8\u05B9\u05D0\u05E9\u05C1 \u05D4\u05B7\u05E9\u05B8\u05BC\u05C1\u05E0\u05B8\u05D4"], "Rosh Hashana I": ["\u05E8\u05B9\u05D0\u05E9\u05C1 \u05D4\u05B7\u05E9\u05B8\u05BC\u05C1\u05E0\u05B8\u05D4 \u05D0\u05F3"], "Rosh Hashana II": ["\u05E8\u05B9\u05D0\u05E9\u05C1 \u05D4\u05B7\u05E9\u05B8\u05BC\u05C1\u05E0\u05B8\u05D4 \u05D1\u05F3"], "Shabbat Chazon": ["\u05E9\u05B7\u05C1\u05D1\u05B7\u05BC\u05EA \u05D7\u05B2\u05D6\u05D5\u05B9\u05DF"], "Shabbat HaChodesh": ["\u05E9\u05B7\u05C1\u05D1\u05B7\u05BC\u05EA \u05D4\u05B7\u05D7\u05B9\u05D3\u05B6\u05E9\u05C1"], "Shabbat HaGadol": ["\u05E9\u05B7\u05C1\u05D1\u05B7\u05BC\u05EA \u05D4\u05B7\u05D2\u05B8\u05BC\u05D3\u05D5\u05B9\u05DC"], "Shabbat Nachamu": ["\u05E9\u05B7\u05C1\u05D1\u05B7\u05BC\u05EA \u05E0\u05B7\u05D7\u05B2\u05DE\u05D5\u05BC"], "Shabbat Parah": ["\u05E9\u05B7\u05C1\u05D1\u05B7\u05BC\u05EA \u05E4\u05B8\u05BC\u05E8\u05B8\u05D4"], "Shabbat Shekalim": ["\u05E9\u05B7\u05C1\u05D1\u05B7\u05BC\u05EA \u05E9\u05B0\u05C1\u05E7\u05B8\u05DC\u05B4\u05D9\u05DD"], "Shabbat Shuva": ["\u05E9\u05B7\u05C1\u05D1\u05B7\u05BC\u05EA \u05E9\u05C1\u05D5\u05BC\u05D1\u05B8\u05D4"], "Shabbat Zachor": ["\u05E9\u05B7\u05C1\u05D1\u05B7\u05BC\u05EA \u05D6\u05B8\u05DB\u05D5\u05B9\u05E8"], "Shavuot": ["\u05E9\u05B8\u05C1\u05D1\u05D5\u05BC\u05E2\u05D5\u05B9\u05EA"], "Shavuot I": ["\u05E9\u05B8\u05C1\u05D1\u05D5\u05BC\u05E2\u05D5\u05B9\u05EA \u05D0\u05F3"], "Shavuot II": ["\u05E9\u05B8\u05C1\u05D1\u05D5\u05BC\u05E2\u05D5\u05B9\u05EA \u05D1\u05F3"], "Shmini Atzeret": ["\u05E9\u05B0\u05C1\u05DE\u05B4\u05D9\u05E0\u05B4\u05D9 \u05E2\u05B2\u05E6\u05B6\u05E8\u05B6\u05EA"], "Shushan Purim": ["\u05E9\u05C1\u05D5\u05BC\u05E9\u05B8\u05C1\u05DF \u05E4\u05BC\u05D5\u05BC\u05E8\u05B4\u05D9\u05DD"], "Sigd": ["\u05D7\u05B7\u05D2 \u05D4\u05B7\u05E1\u05B4\u05BC\u05D9\u05D2\u05B0\u05D3"], "Simchat Torah": ["\u05E9\u05B4\u05C2\u05DE\u05B0\u05D7\u05B7\u05EA \u05EA\u05BC\u05D5\u05B9\u05E8\u05B8\u05D4"], "Sukkot": ["\u05E1\u05BB\u05DB\u05BC\u05D5\u05B9\u05EA"], "Sukkot I": ["\u05E1\u05BB\u05DB\u05BC\u05D5\u05B9\u05EA \u05D0\u05F3"], "Sukkot II": ["\u05E1\u05BB\u05DB\u05BC\u05D5\u05B9\u05EA \u05D1\u05F3"], "Sukkot II (CH''M)": ["\u05E1\u05BB\u05DB\u05BC\u05D5\u05B9\u05EA \u05D1\u05F3 (\u05D7\u05D5\u05D4\u05F4\u05DE)"], "Sukkot III (CH''M)": ["\u05E1\u05BB\u05DB\u05BC\u05D5\u05B9\u05EA \u05D2\u05F3 (\u05D7\u05D5\u05D4\u05F4\u05DE)"], "Sukkot IV (CH''M)": ["\u05E1\u05BB\u05DB\u05BC\u05D5\u05B9\u05EA \u05D3\u05F3 (\u05D7\u05D5\u05D4\u05F4\u05DE)"], "Sukkot V (CH''M)": ["\u05E1\u05BB\u05DB\u05BC\u05D5\u05B9\u05EA \u05D4\u05F3 (\u05D7\u05D5\u05D4\u05F4\u05DE)"], "Sukkot VI (CH''M)": ["\u05E1\u05BB\u05DB\u05BC\u05D5\u05B9\u05EA \u05D5\u05F3 (\u05D7\u05D5\u05D4\u05F4\u05DE)"], "Sukkot VII (Hoshana Raba)": ["\u05E1\u05BB\u05DB\u05BC\u05D5\u05B9\u05EA \u05D6\u05F3 (\u05D4\u05D5\u05B9\u05E9\u05B7\u05C1\u05E2\u05B0\u05E0\u05B8\u05D0 \u05E8\u05B7\u05D1\u05B8\u05BC\u05D4)"], "Sukkot Shabbat Chol ha-Moed": ["\u05E9\u05B7\u05C1\u05D1\u05B7\u05BC\u05EA \u05D7\u05B9\u05DC \u05D4\u05B7\u05DE\u05BC\u05D5\u05B9\u05E2\u05B5\u05D3 \u05E1\u05BB\u05DB\u05BC\u05D5\u05B9\u05EA"], "Ta'anit Bechorot": ["\u05EA\u05B7\u05BC\u05E2\u05B2\u05E0\u05B4\u05D9\u05EA \u05D1\u05B0\u05BC\u05DB\u05D5\u05B9\u05E8\u05D5\u05B9\u05EA"], "Ta'anit BeHaB": ["\u05EA\u05B7\u05BC\u05E2\u05B2\u05E0\u05B4\u05D9\u05EA \u05D1\u05D4\u05F4\u05D1"], "Ta'anit Esther": ["\u05EA\u05B7\u05BC\u05E2\u05B2\u05E0\u05B4\u05D9\u05EA \u05D0\u05B6\u05E1\u05B0\u05EA\u05B5\u05BC\u05E8"], "Tish'a B'Av": ["\u05EA\u05B4\u05BC\u05E9\u05B0\u05C1\u05E2\u05B8\u05D4 \u05D1\u05B0\u05BC\u05D0\u05B8\u05D1"], "Tu B'Av": ["\u05D8\u05F4\u05D5\u05BC \u05D1\u05B0\u05BC\u05D0\u05B8\u05D1"], "Tu BiShvat": ["\u05D8\u05F4\u05D5\u05BC \u05D1\u05B4\u05BC\u05E9\u05B0\u05C1\u05D1\u05B8\u05D8"], "Tu B'Shvat": ["\u05D8\u05F4\u05D5\u05BC \u05D1\u05B4\u05BC\u05E9\u05B0\u05C1\u05D1\u05B8\u05D8"], "Tzom Gedaliah": ["\u05E6\u05D5\u05B9\u05DD \u05D2\u05B0\u05BC\u05D3\u05B7\u05DC\u05B0\u05D9\u05B8\u05D4"], "Tzom Tammuz": ["\u05E6\u05D5\u05B9\u05DD \u05D9\u05F4\u05D6 \u05D1\u05B0\u05BC\u05EA\u05B7\u05DE\u05BC\u05D5\u05BC\u05D6"], "Yom HaAtzma'ut": ["\u05D9\u05D5\u05B9\u05DD \u05D4\u05B8\u05E2\u05B7\u05E6\u05B0\u05DE\u05B8\u05D0\u05D5\u05BC\u05EA"], "Yom HaShoah": ["\u05D9\u05D5\u05B9\u05DD \u05D4\u05B7\u05E9\u05BC\u05C1\u05D5\u05B9\u05D0\u05B8\u05D4"], "Yom HaZikaron": ["\u05D9\u05D5\u05B9\u05DD \u05D4\u05B7\u05D6\u05B4\u05BC\u05DB\u05B8\u05BC\u05E8\u05D5\u05B9\u05DF"], "Yom Kippur": ["\u05D9\u05D5\u05B9\u05DD \u05DB\u05B4\u05BC\u05E4\u05BC\u05D5\u05BC\u05E8"], "Yom Yerushalayim": ["\u05D9\u05D5\u05B9\u05DD \u05D9\u05B0\u05E8\u05D5\u05BC\u05E9\u05B8\u05C1\u05DC\u05B7\u05D9\u05B4\u05DD"], "Yom HaAliyah": ["\u05D9\u05D5\u05B9\u05DD \u05D4\u05B7\u05E2\u05B2\u05DC\u05B4\u05D9\u05B8\u05BC\u05D4"], "Yom HaAliyah School Observance": ["\u05E9\u05B0\u05C1\u05DE\u05B4\u05D9\u05E8\u05B8\u05EA \u05D1\u05B5\u05BC\u05D9\u05EA \u05D4\u05B7\u05E1\u05B5\u05E4\u05B6\u05E8 \u05DC\u05B0\u05D9\u05D5\u05B9\u05DD \u05D4\u05B7\u05E2\u05B2\u05DC\u05B4\u05D9\u05B8\u05BC\u05D4"], "Rosh Chodesh Adar": ["\u05E8\u05B9\u05D0\u05E9\u05C1 \u05D7\u05D5\u05B9\u05D3\u05B6\u05E9\u05C1 \u05D0\u05B2\u05D3\u05B8\u05E8"], "Rosh Chodesh Adar I": ["\u05E8\u05B9\u05D0\u05E9\u05C1 \u05D7\u05D5\u05B9\u05D3\u05B6\u05E9\u05C1 \u05D0\u05B2\u05D3\u05B8\u05E8 \u05D0\u05F3"], "Rosh Chodesh Adar II": ["\u05E8\u05B9\u05D0\u05E9\u05C1 \u05D7\u05D5\u05B9\u05D3\u05B6\u05E9\u05C1 \u05D0\u05B2\u05D3\u05B8\u05E8 \u05D1\u05F3"], "Rosh Chodesh Av": ["\u05E8\u05B9\u05D0\u05E9\u05C1 \u05D7\u05D5\u05B9\u05D3\u05B6\u05E9\u05C1 \u05D0\u05B8\u05D1"], "Rosh Chodesh Cheshvan": ["\u05E8\u05B9\u05D0\u05E9\u05C1 \u05D7\u05D5\u05B9\u05D3\u05B6\u05E9\u05C1 \u05D7\u05B6\u05E9\u05B0\u05C1\u05D5\u05B8\u05DF"], "Rosh Chodesh Elul": ["\u05E8\u05B9\u05D0\u05E9\u05C1 \u05D7\u05D5\u05B9\u05D3\u05B6\u05E9\u05C1 \u05D0\u05B1\u05DC\u05D5\u05BC\u05DC"], "Rosh Chodesh Iyyar": ["\u05E8\u05B9\u05D0\u05E9\u05C1 \u05D7\u05D5\u05B9\u05D3\u05B6\u05E9\u05C1 \u05D0\u05B4\u05D9\u05B8\u05BC\u05D9\u05E8"], "Rosh Chodesh Kislev": ["\u05E8\u05B9\u05D0\u05E9\u05C1 \u05D7\u05D5\u05B9\u05D3\u05B6\u05E9\u05C1 \u05DB\u05B4\u05BC\u05E1\u05B0\u05DC\u05B5\u05D5"], "Rosh Chodesh Nisan": ["\u05E8\u05B9\u05D0\u05E9\u05C1 \u05D7\u05D5\u05B9\u05D3\u05B6\u05E9\u05C1 \u05E0\u05B4\u05D9\u05E1\u05B8\u05DF"], "Rosh Chodesh Sh'vat": ["\u05E8\u05B9\u05D0\u05E9\u05C1 \u05D7\u05D5\u05B9\u05D3\u05B6\u05E9\u05C1 \u05E9\u05B0\u05C1\u05D1\u05B8\u05D8"], "Rosh Chodesh Sivan": ["\u05E8\u05B9\u05D0\u05E9\u05C1 \u05D7\u05D5\u05B9\u05D3\u05B6\u05E9\u05C1 \u05E1\u05B4\u05D9\u05D5\u05B8\u05DF"], "Rosh Chodesh Tamuz": ["\u05E8\u05B9\u05D0\u05E9\u05C1 \u05D7\u05D5\u05B9\u05D3\u05B6\u05E9\u05C1 \u05EA\u05B7\u05BC\u05DE\u05BC\u05D5\u05BC\u05D6"], "Rosh Chodesh Tammuz": ["\u05E8\u05B9\u05D0\u05E9\u05C1 \u05D7\u05D5\u05B9\u05D3\u05B6\u05E9\u05C1 \u05EA\u05B7\u05BC\u05DE\u05BC\u05D5\u05BC\u05D6"], "Rosh Chodesh Tevet": ["\u05E8\u05B9\u05D0\u05E9\u05C1 \u05D7\u05D5\u05B9\u05D3\u05B6\u05E9\u05C1 \u05D8\u05B5\u05D1\u05B5\u05EA"], "min": ["\u05D3\u05B7\u05BC\u05E7\u05BC\u05D5\u05B9\u05EA"], "Fast begins": ["\u05EA\u05B0\u05BC\u05D7\u05B4\u05D9\u05DC\u05B7\u05BC\u05EA \u05D4\u05B7\u05E6\u05D5\u05B9\u05DD"], "Fast ends": ["\u05E1\u05B4\u05D9\u05BC\u05D5\u05BC\u05DD \u05D4\u05B7\u05E6\u05D5\u05B9\u05DD"], "Rosh Hashana LaBehemot": ["\u05E8\u05B9\u05D0\u05E9\u05C1 \u05D4\u05B7\u05E9\u05B8\u05BC\u05C1\u05E0\u05B8\u05D4 \u05DC\u05B0\u05DE\u05B7\u05E2\u05B0\u05E9\u05B7\u05C2\u05E8 \u05D1\u05B0\u05BC\u05D4\u05B5\u05DE\u05B8\u05D4"], "Tish'a B'Av (observed)": ["(\u05EA\u05B4\u05BC\u05E9\u05B0\u05C1\u05E2\u05B8\u05D4 \u05D1\u05B0\u05BC\u05D0\u05B8\u05D1 (\u05E0\u05B4\u05D3\u05B0\u05D7\u05B8\u05D4"], "Shabbat Mevarchim Chodesh": ["\u05E9\u05B7\u05C1\u05D1\u05B7\u05BC\u05EA \u05DE\u05B0\u05D1\u05B8\u05E8\u05B0\u05DB\u05B4\u05D9\u05DD \u05D7\u05D5\u05B9\u05D3\u05B6\u05E9\u05C1"], "Shabbat Shirah": ["\u05E9\u05B7\u05C1\u05D1\u05B7\u05BC\u05EA \u05E9\u05B4\u05C1\u05D9\u05E8\u05B8\u05D4"], "Lovingkindness": ["\u05D7\u05B6\u05E1\u05B6\u05D3"], "Might": ["\u05D2\u05B0\u05BC\u05D1\u05D5\u05BC\u05E8\u05B8\u05D4"], "Beauty": ["\u05EA\u05B4\u05BC\u05E4\u05B0\u05D0\u05B6\u05E8\u05B6\u05EA"], "Eternity": ["\u05E0\u05B6\u05BC\u05E6\u05B7\u05D7"], "Splendor": ["\u05D4\u05D5\u05B9\u05D3"], "Foundation": ["\u05D9\u05B0\u05BC\u05E1\u05D5\u05B9\u05D3"], "Majesty": ["\u05DE\u05B7\u05BC\u05DC\u05B0\u05DB\u05D5\u05BC\u05EA"], "day": ["\u05D9\u05D5\u05B9\u05DD"], "Yom Kippur Katan": ["\u05D9\u05D5\u05B9\u05DD \u05DB\u05B4\u05BC\u05E4\u05BC\u05D5\u05BC\u05E8 \u05E7\u05B8\u05D8\u05B8\u05DF"], "Yizkor": ["\u05D9\u05B4\u05D6\u05B0\u05DB\u05BC\u05D5\u05B9\u05E8"], "Family Day": ["\u05D9\u05D5\u05B9\u05DD \u05D4\u05B7\u05DE\u05B4\u05BC\u05E9\u05C1\u05E4\u05B8\u05BC\u05D7\u05B8\u05D4"], "Yitzhak Rabin Memorial Day": ["\u05D9\u05D5\u05B9\u05DD \u05D4\u05B7\u05D6\u05B4\u05BC\u05DB\u05B8\u05BC\u05E8\u05D5\u05B9\u05DF \u05DC\u05B0\u05D9\u05B4\u05E6\u05B0\u05D7\u05B8\u05E7 \u05E8\u05B7\u05D1\u05B4\u05BC\u05D9\u05DF"], "Jabotinsky Day": ["\u05D9\u05D5\u05B9\u05DD \u05D6\u05B7\u05F3\u05D1\u05BC\u05D5\u05B9\u05D8\u05B4\u05D9\u05E0\u05B0\u05E1\u05B0\u05E7\u05B4\u05D9"], "Herzl Day": ["\u05D9\u05D5\u05B9\u05DD \u05D4\u05B6\u05E8\u05B0\u05E6\u05B0\u05DC"], "Ben-Gurion Day": ["\u05D9\u05D5\u05B9\u05DD \u05D1\u05B6\u05BC\u05DF\u05BE\u05D2\u05BC\u05D5\u05BC\u05E8\u05B4\u05D9\u05BC\u05D5\u05B9\u05DF"], "Hebrew Language Day": ["\u05D9\u05D5\u05B9\u05DD \u05D4\u05B7\u05E9\u05B8\u05C2\u05E4\u05B8\u05D4 \u05D4\u05B7\u05E2\u05B4\u05D1\u05E8\u05B4\u05D9\u05EA"], "Birkat Hachamah": ["\u05D1\u05B4\u05BC\u05E8\u05B0\u05DB\u05B7\u05BC\u05EA \u05D4\u05B7\u05D7\u05B7\u05DE\u05B8\u05BC\u05D4"], "Birkat HaChamah": ["\u05D1\u05B4\u05BC\u05E8\u05B0\u05DB\u05B7\u05BC\u05EA \u05D4\u05B7\u05D7\u05B7\u05DE\u05B8\u05BC\u05D4"], "Shushan Purim Katan": ["\u05E9\u05C1\u05D5\u05BC\u05E9\u05B8\u05C1\u05DF \u05E4\u05BC\u05D5\u05BC\u05E8\u05B4\u05D9\u05DD \u05E7\u05B8\u05D8\u05B8\u05DF"], "Purim Meshulash": ["\u05E4\u05BC\u05D5\u05BC\u05E8\u05B4\u05D9\u05DD \u05DE\u05B0\u05E9\u05C1\u05D5\u05BC\u05DC\u05B8\u05BC\u05E9\u05C1"], "Chag HaBanot": ["\u05D7\u05B7\u05D2 \u05D4\u05B7\u05D1\u05B8\u05BC\u05E0\u05D5\u05B9\u05EA"], "Molad": ["\u05DE\u05D5\u05B9\u05DC\u05B8\u05D3 \u05D4\u05B8\u05DC\u05B0\u05BC\u05D1\u05B8\u05E0\u05B8\u05D4"], "chalakim": ["\u05D7\u05B2\u05DC\u05B8\u05E7\u05B4\u05D9\u05DD"], "Alot HaShachar": ["\u05E2\u05B2\u05DC\u05D5\u05B9\u05EA \u05D4\u05B7\u05E9\u05B7\u05BC\u05C1\u05D7\u05B7\u05E8"], "Misheyakir": ["\u05DE\u05B4\u05E9\u05B6\u05BC\u05C1\u05D9\u05B7\u05BC\u05DB\u05B4\u05BC\u05D9\u05E8"], "Misheyakir Machmir": ["\u05DE\u05B4\u05E9\u05B6\u05BC\u05C1\u05D9\u05B7\u05BC\u05DB\u05B4\u05BC\u05D9\u05E8 \u05DE\u05B7\u05D7\u05B0\u05DE\u05B4\u05D9\u05E8"], "Sunrise": ["\u05E0\u05B5\u05E5 \u05D4\u05B7\u05D7\u05B7\u05DE\u05B8\u05BC\u05D4"], "Kriat Shema, sof zeman": ["\u05E1\u05D5\u05B9\u05E3 \u05D6\u05B0\u05DE\u05B7\u05DF \u05E7\u05B0\u05E8\u05B4\u05D9\u05D0\u05B7\u05EA \u05E9\u05B0\u05C1\u05DE\u05B7\u05E2"], "Tefilah, sof zeman": ["\u05E1\u05D5\u05B9\u05E3 \u05D6\u05B0\u05DE\u05B7\u05DF \u05EA\u05B0\u05BC\u05E4\u05B4\u05DC\u05B8\u05BC\u05D4"], "Kriat Shema, sof zeman (MGA)": ["\u05E1\u05D5\u05B9\u05E3 \u05D6\u05B0\u05DE\u05B7\u05DF \u05E7\u05B0\u05E8\u05B4\u05D9\u05D0\u05B7\u05EA \u05E9\u05B0\u05C1\u05DE\u05B7\u05E2 (\u05DE\u05D2\u05F4\u05D0)"], "Kriat Shema, sof zeman (GRA)": ["\u05E1\u05D5\u05B9\u05E3 \u05D6\u05B0\u05DE\u05B7\u05DF \u05E7\u05B0\u05E8\u05B4\u05D9\u05D0\u05B7\u05EA \u05E9\u05B0\u05C1\u05DE\u05B7\u05E2 (\u05D2\u05B0\u05BC\u05E8\u05B8\u05F4\u05D0)"], "Tefilah, sof zeman (MGA)": ["\u05E1\u05D5\u05B9\u05E3 \u05D6\u05B0\u05DE\u05B7\u05DF \u05EA\u05B0\u05BC\u05E4\u05B4\u05DC\u05B8\u05BC\u05D4 (\u05DE\u05D2\u05F4\u05D0)"], "Tefilah, sof zeman (GRA)": ["\u05E1\u05D5\u05B9\u05E3 \u05D6\u05B0\u05DE\u05B7\u05DF \u05EA\u05B0\u05BC\u05E4\u05B4\u05DC\u05B8\u05BC\u05D4 (\u05D2\u05B0\u05BC\u05E8\u05B8\u05F4\u05D0)"], "Chatzot HaLailah": ["\u05D7\u05B2\u05E6\u05D5\u05B9\u05EA \u05D4\u05B7\u05DC\u05B7\u05BC\u05D9\u05B0\u05DC\u05B8\u05D4"], "Chatzot HaYom": ["\u05D7\u05B2\u05E6\u05D5\u05B9\u05EA \u05D4\u05B7\u05D9\u05BC\u05D5\u05B9\u05DD"], "Chatzot hayom": ["\u05D7\u05B2\u05E6\u05D5\u05B9\u05EA \u05D4\u05B7\u05D9\u05BC\u05D5\u05B9\u05DD"], "Mincha Gedolah": ["\u05DE\u05B4\u05E0\u05B0\u05D7\u05B8\u05D4 \u05D2\u05B0\u05BC\u05D3\u05D5\u05B9\u05DC\u05B8\u05D4"], "Mincha Ketanah": ["\u05DE\u05B4\u05E0\u05B0\u05D7\u05B8\u05D4 \u05E7\u05B0\u05D8\u05B7\u05E0\u05B8\u05BC\u05D4"], "Plag HaMincha": ["\u05E4\u05B0\u05BC\u05DC\u05B7\u05D2 \u05D4\u05B7\u05DE\u05B4\u05BC\u05E0\u05B0\u05D7\u05B8\u05D4"], "Sunset": ["\u05E9\u05B0\u05C1\u05E7\u05B4\u05D9\u05E2\u05B7\u05EA \u05D4\u05B7\u05D7\u05B7\u05DE\u05B8\u05BC\u05D4"], "Bein HaShemashot": ["\u05D1\u05B5\u05BC\u05D9\u05DF \u05D4\u05B7\u05E9\u05B0\u05BC\u05C1\u05DE\u05B8\u05E9\u05C1\u05D5\u05B9\u05EA"], "Tzeit HaKochavim": ["\u05E6\u05B5\u05D0\u05EA \u05D4\u05B7\u05DB\u05BC\u05D5\u05B9\u05DB\u05B8\u05D1\u05B4\u05D9\u05DD"], "Biur Chametz": ["\u05D1\u05B4\u05BC\u05E2\u05D5\u05BC\u05E8 \u05D7\u05B8\u05DE\u05B5\u05E5"], "Finish eating chametz": ["\u05E1\u05D5\u05B9\u05E3 \u05D6\u05B0\u05DE\u05B7\u05DF \u05D0\u05B2\u05DB\u05B4\u05D9\u05DC\u05B7\u05EA \u05D7\u05B8\u05DE\u05B5\u05E5"], "Swords of Iron War Memorial Day": ["\u05D9\u05D5\u05B9\u05DD \u05D4\u05B7\u05D6\u05B4\u05BC\u05DB\u05B8\u05BC\u05E8\u05D5\u05B9\u05DF \u05DC\u05B0\u05D7\u05B7\u05DC\u05B0\u05DC\u05B5\u05D9 \u05DE\u05B4\u05DC\u05B0\u05D7\u05B6\u05DE\u05B6\u05EA \u05D7\u05B7\u05E8\u05B0\u05D1\u05D5\u05B9\u05EA \u05D1\u05B7\u05BC\u05E8\u05B0\u05D6\u05B6\u05DC"], "Latest Kiddush Levana": ["\u05E1\u05D5\u05B9\u05E3 \u05D6\u05B0\u05DE\u05B7\u05DF \u05E7\u05B4\u05D3\u05BC\u05D5\u05BC\u05E9\u05C1 \u05DC\u05B0\u05D1\u05B8\u05E0\u05B8\u05D4"] } } };

// node_modules/@hebcal/core/dist/esm/he-x-NoNikud.po.js
/*! @hebcal/core v6.17.1, distributed under GPLv2 or later https://www.gnu.org/licenses/gpl-2.0.txt */
var noNikudOverride = { "headers": { "plural-forms": "nplurals=2; plural=(n != 1);", "language": "he-x-NoNikud" }, "contexts": { "": { "Korach": ["\u05E7\u05D5\u05E8\u05D7"], "Chukat": ["\u05D7\u05D5\u05E7\u05EA"], "Erev Yom Kippur": ["\u05E2\u05E8\u05D1 \u05D9\u05D5\u05DD \u05DB\u05D9\u05E4\u05D5\u05E8"], "Yom Kippur": ["\u05D9\u05D5\u05DD \u05DB\u05D9\u05E4\u05D5\u05E8"], "Yom Kippur Katan": ["\u05D9\u05D5\u05DD \u05DB\u05D9\u05E4\u05D5\u05E8 \u05E7\u05D8\u05DF"], "Pesach Shabbat Chol ha-Moed": ["\u05E9\u05D1\u05EA \u05D7\u05D5\u05DC \u05D4\u05DE\u05D5\u05E2\u05D3 \u05E4\u05E1\u05D7"], "Sukkot Shabbat Chol ha-Moed": ["\u05E9\u05D1\u05EA \u05D7\u05D5\u05DC \u05D4\u05DE\u05D5\u05E2\u05D3 \u05E1\u05D5\u05DB\u05D5\u05EA"], "Erev Sukkot": ["\u05E2\u05E8\u05D1 \u05E1\u05D5\u05DB\u05D5\u05EA"], "Sukkot": ["\u05E1\u05D5\u05DB\u05D5\u05EA"], "Sukkot I": ["\u05E1\u05D5\u05DB\u05D5\u05EA \u05D0\u05F3"], "Sukkot II": ["\u05E1\u05D5\u05DB\u05D5\u05EA \u05D1\u05F3"], "Sukkot II (CH''M)": ["\u05E1\u05D5\u05DB\u05D5\u05EA \u05D1\u05F3 (\u05D7\u05D5\u05D4\u05F4\u05DE)"], "Sukkot III (CH''M)": ["\u05E1\u05D5\u05DB\u05D5\u05EA \u05D2\u05F3 (\u05D7\u05D5\u05D4\u05F4\u05DE)"], "Sukkot IV (CH''M)": ["\u05E1\u05D5\u05DB\u05D5\u05EA \u05D3\u05F3 (\u05D7\u05D5\u05D4\u05F4\u05DE)"], "Sukkot V (CH''M)": ["\u05E1\u05D5\u05DB\u05D5\u05EA \u05D4\u05F3 (\u05D7\u05D5\u05D4\u05F4\u05DE)"], "Sukkot VI (CH''M)": ["\u05E1\u05D5\u05DB\u05D5\u05EA \u05D5\u05F3 (\u05D7\u05D5\u05D4\u05F4\u05DE)"], "Sukkot VII (Hoshana Raba)": ["\u05E1\u05D5\u05DB\u05D5\u05EA \u05D6\u05F3 (\u05D4\u05D5\u05E9\u05E2\u05E0\u05D0 \u05E8\u05D1\u05D4)"], "Swords of Iron War Memorial Day": ["\u05D9\u05D5\u05DD \u05D4\u05D6\u05D9\u05DB\u05E8\u05D5\u05DF \u05DC\u05D7\u05DC\u05DC\u05D9 \u05DE\u05DC\u05D7\u05DE\u05EA \u05D7\u05E8\u05D1\u05D5\u05EA \u05D1\u05E8\u05D6\u05DC"], "Latest Kiddush Levana": ["\u05E1\u05D5\u05E3 \u05D6\u05DE\u05DF \u05E7\u05D9\u05D3\u05D5\u05E9 \u05DC\u05D1\u05E0\u05D4"] } } };

// node_modules/@hebcal/core/dist/esm/locale.js
/*! @hebcal/core v6.17.1, distributed under GPLv2 or later https://www.gnu.org/licenses/gpl-2.0.txt */
Locale.addTranslations("he", poHe);
Locale.addTranslations("ashkenazi", poAshkenazi);
var poHeNoNikud2 = Locale.copyLocaleNoNikud(poHe);
Locale.addTranslations("he-x-NoNikud", poHeNoNikud2);
Locale.addTranslations("he-x-NoNikud", noNikudOverride);

// node_modules/@hebcal/core/dist/esm/event.js
/*! @hebcal/core v6.17.1, distributed under GPLv2 or later https://www.gnu.org/licenses/gpl-2.0.txt */
var flags = {
  /** Chag, yontiff, yom tov */
  CHAG: 1,
  /** Light candles before sundown */
  LIGHT_CANDLES: 2,
  /** End of holiday (end of Yom Tov)  */
  YOM_TOV_ENDS: 4,
  /** Observed only in the Diaspora (chutz l'aretz)  */
  CHUL_ONLY: 8,
  /** Observed only in Israel */
  IL_ONLY: 16,
  /** Light candles in the evening at Tzeit time (3 small stars) */
  LIGHT_CANDLES_TZEIS: 32,
  /** Candle-lighting for Chanukah */
  CHANUKAH_CANDLES: 64,
  /** Rosh Chodesh, beginning of a new Hebrew month */
  ROSH_CHODESH: 128,
  /** Minor fasts like Tzom Tammuz, Ta'anit Esther, ... */
  MINOR_FAST: 256,
  /** Shabbat Shekalim, Zachor, ... */
  SPECIAL_SHABBAT: 512,
  /** Weekly sedrot on Saturdays */
  PARSHA_HASHAVUA: 1024,
  /** Daily page of Talmud (Bavli) */
  DAF_YOMI: 2048,
  /** Days of the Omer */
  OMER_COUNT: 4096,
  /** Yom HaShoah, Yom HaAtzma'ut, ... */
  MODERN_HOLIDAY: 8192,
  /** Yom Kippur and Tish'a B'Av */
  MAJOR_FAST: 16384,
  /** On the Saturday before Rosh Chodesh */
  SHABBAT_MEVARCHIM: 32768,
  /** Molad */
  MOLAD: 65536,
  /** Yahrzeit or Hebrew Anniversary */
  USER_EVENT: 131072,
  /** Daily Hebrew date ("11th of Sivan, 5780") */
  HEBREW_DATE: 262144,
  /** A holiday that's not major, modern, rosh chodesh, or a fast day */
  MINOR_HOLIDAY: 524288,
  /** Evening before a major or minor holiday */
  EREV: 1048576,
  /** Chol haMoed, intermediate days of Pesach or Sukkot */
  CHOL_HAMOED: 2097152,
  /** Mishna Yomi */
  MISHNA_YOMI: 4194304,
  /** Yom Kippur Katan, minor day of atonement on the day preceeding each Rosh Chodesh */
  YOM_KIPPUR_KATAN: 8388608,
  /** Daily page of Jerusalem Talmud (Yerushalmi) */
  YERUSHALMI_YOMI: 16777216,
  /** Nach Yomi */
  NACH_YOMI: 33554432,
  /** Daily Learning */
  DAILY_LEARNING: 67108864,
  /** Yizkor */
  YIZKOR: 134217728,
  /** BeHaB fast days on Monday, Thursday and Monday after Pesach and Sukkot */
  BEHAB: 268435456,
  /** Latest time for Kiddush Levana (Sanctification of the Moon) */
  KIDDUSH_LEVANA: 536870912
};
var flagEntries = Object.entries(flags);
function flagBit(name) {
  const bit = flags[name];
  if (typeof bit !== "number") {
    throw new RangeError(`Unknown flag name: ${String(name)}`);
  }
  return bit;
}
var flagToCategory = [
  [flags.MAJOR_FAST, "holiday", "major", "fast"],
  [flags.CHANUKAH_CANDLES, "holiday", "minor"],
  [flags.HEBREW_DATE, "hebdate"],
  [flags.MINOR_FAST, "holiday", "fast"],
  [flags.MINOR_HOLIDAY, "holiday", "minor"],
  [flags.MODERN_HOLIDAY, "holiday", "modern"],
  [flags.MOLAD, "molad"],
  [flags.OMER_COUNT, "omer"],
  [flags.PARSHA_HASHAVUA, "parashat"],
  // backwards-compat
  [flags.ROSH_CHODESH, "roshchodesh"],
  [flags.SHABBAT_MEVARCHIM, "mevarchim"],
  [flags.SPECIAL_SHABBAT, "holiday", "shabbat"],
  [flags.USER_EVENT, "user"],
  [flags.YIZKOR, "yizkor"]
];
var Event = class {
  /** Hebrew date of this event */
  date;
  /**
   * Untranslated title of this event. Note that these description
   * strings are always in English and will remain stable across releases.
   * To get the title of the event in another language, use the
   * `render()` method.
   */
  desc;
  /** Bitmask of optional event flags. See {@link flags} */
  mask;
  /** Optional emoji character such as ✡️, 🕯️, 🕎, 🕍, 🌒 */
  emoji;
  /** Optional longer description or memo text */
  memo;
  /** Alarms are used by iCalendar feeds */
  alarm;
  /**
   * Constructs Event
   * @param date Hebrew date event occurs
   * @param desc Description (not translated)
   * @param [mask=0] optional bitmask of holiday flags (see {@link flags})
   * @param [attrs={}] optional additional attributes (e.g. `eventTimeStr`, `cholHaMoedDay`)
   */
  constructor(date, desc, mask = 0, attrs) {
    if (!HDate.isHDate(date)) {
      throw new TypeError(`Invalid Event date: ${date}`);
    }
    if (typeof desc !== "string") {
      throw new TypeError(`Invalid Event description: ${desc}`);
    }
    this.date = date;
    this.desc = desc;
    this.mask = +mask;
    if (typeof attrs === "object" && attrs !== null) {
      Object.assign(this, attrs);
    }
  }
  /**
   * Hebrew date of this event
   */
  getDate() {
    return this.date;
  }
  /**
   * Gregorian date of this event
   */
  greg() {
    return this.date.greg();
  }
  /**
   * Untranslated title of this event. Note that these description
   * strings are always in English and will remain stable across releases.
   * To get the title of the event in another language, use the
   * `render()` method.
   */
  getDesc() {
    return this.desc;
  }
  /**
   * Bitmask of optional event flags. See {@link flags}
   * @deprecated Use {@link Event.hasFlag} to test for a flag, or
   * {@link Event.flagNames} to list them. Code that genuinely needs the
   * raw bitmask can read {@link Event.mask}.
   */
  getFlags() {
    return this.mask;
  }
  /**
   * Does this event have the given flag?
   *
   * A readable alternative to testing the bitmask with `&`.
   * @example
   * import {Event, HDate, flags} from '@hebcal/core';
   * const ev = new Event(new HDate(7, 'Sivan', 5749), 'Shavuot II',
   *   flags.CHAG | flags.CHUL_ONLY);
   * ev.hasFlag('CHAG');        // true
   * ev.hasFlag('CHUL_ONLY');   // true
   * ev.hasFlag('MINOR_FAST');  // false
   * @param name flag name, one of the keys of {@link flags}
   * @throws {RangeError} if `name` is not a key of {@link flags}
   */
  hasFlag(name) {
    return (this.mask & flagBit(name)) !== 0;
  }
  /**
   * Does this event have at least one of the given flags?
   *
   * Returns `false` when called with no arguments.
   * @example
   * import {Event, HDate, flags} from '@hebcal/core';
   * const ev = new Event(new HDate(10, 'Tishrei', 5784), 'Yom Kippur',
   *   flags.CHAG | flags.MAJOR_FAST);
   * ev.hasAnyFlag('MAJOR_FAST', 'MINOR_FAST');  // true
   * ev.hasAnyFlag('ROSH_CHODESH', 'MINOR_FAST'); // false
   * @param names flag names, each one of the keys of {@link flags}
   * @throws {RangeError} if any name is not a key of {@link flags}
   */
  hasAnyFlag(...names) {
    let bits = 0;
    for (const name of names) {
      bits |= flagBit(name);
    }
    return (this.mask & bits) !== 0;
  }
  /**
   * Names of all {@link flags} set on this event, in ascending bit order.
   * Returns an empty array for an event with no flags.
   * @example
   * import {Event, HDate, flags} from '@hebcal/core';
   * const ev = new Event(new HDate(7, 'Sivan', 5749), 'Shavuot II',
   *   flags.CHAG | flags.CHUL_ONLY);
   * ev.flagNames(); // ['CHAG', 'CHUL_ONLY']
   */
  flagNames() {
    return flagEntries.filter(([, bit]) => this.mask & bit).map(([name]) => name);
  }
  /**
   * Returns (translated) description of this event
   * @example
   * const ev = new Event(new HDate(6, 'Sivan', 5749), 'Shavuot', flags.CHAG);
   * ev.render('en'); // 'Shavuot'
   * ev.render('he'); // 'שָׁבוּעוֹת'
   * ev.render('ashkenazi'); // 'Shavuos'
   * @param [locale] Optional locale name (defaults to empty locale)
   */
  render(locale) {
    return Locale.gettext(this.desc, locale);
  }
  /**
   * Returns a brief (translated) description of this event.
   *
   * For most events this is the same as {@link render}. Some subclasses
   * (e.g. {@link CandleLightingEvent}, {@link HavdalahEvent},
   * {@link OmerEvent}) produce shorter text without an attached time or
   * extra qualifier — useful for compact UI display.
   * @example
   * import {CandleLightingEvent} from '@hebcal/core';
   * // For a regular Event, renderBrief() == render():
   * const ev = new Event(new HDate(6, 'Sivan', 5749), 'Shavuot', flags.CHAG);
   * ev.renderBrief('en'); // 'Shavuot'
   * @param [locale] Optional locale name (defaults to empty locale)
   */
  renderBrief(locale) {
    return this.render(locale);
  }
  /**
   * Returns the event's emoji character (e.g. `🕯️`, `🕎`, `🇮🇱`, `🍏🍯`),
   * or `null` if no emoji is associated with this event.
   * Subclasses override this to provide holiday-specific emoji.
   */
  getEmoji() {
    return this.emoji || null;
  }
  /**
   * Returns a simplified (untranslated) description for this event, suitable
   * for grouping related events under a single name.
   *
   * For example, {@link HolidayEvent} strips qualifiers so that
   * `"Erev Pesach"` → `"Pesach"` and `"Sukkot III (CH''M)"` → `"Sukkot"`.
   * For many events the basename and the event description are identical.
   * @example
   * import {HolidayEvent, HDate, months, flags} from '@hebcal/core';
   * const ev = new HolidayEvent(
   *   new HDate(14, months.NISAN, 5784), 'Erev Pesach', flags.EREV);
   * ev.getDesc();    // 'Erev Pesach'
   * ev.basename();   // 'Pesach'
   */
  basename() {
    return this.getDesc();
  }
  /**
   * Returns a URL to hebcal.com or sefaria.org for more detail on the event,
   * or `undefined` for events with no detail page.
   *
   * Subclasses such as {@link HolidayEvent}, {@link ChanukahEvent},
   * {@link AsaraBTevetEvent}, {@link ParshaEvent}, and {@link OmerEvent}
   * override this with their own URL patterns.
   */
  url() {
    return void 0;
  }
  /**
   * Is this event observed in Israel?
   * @example
   * const ev1 = new Event(new HDate(7, 'Sivan', 5749), 'Shavuot II', flags.CHAG | flags.CHUL_ONLY);
   * ev1.observedInIsrael(); // false
   * const ev2 = new Event(new HDate(26, 'Kislev', 5749), 'Chanukah: 3 Candles', 0);
   * ev2.observedInIsrael(); // true
   */
  observedInIsrael() {
    return !this.hasFlag("CHUL_ONLY");
  }
  /**
   * Is this event observed in the Diaspora?
   * @example
   * const ev1 = new Event(new HDate(7, 'Sivan', 5749), 'Shavuot II', flags.CHAG | flags.CHUL_ONLY);
   * ev1.observedInDiaspora(); // true
   * const ev2 = new Event(new HDate(26, 'Kislev', 5749), 'Chanukah: 3 Candles', 0);
   * ev2.observedInDiaspora(); // true
   */
  observedInDiaspora() {
    return !this.hasFlag("IL_ONLY");
  }
  /**
   * Is this event observed in Israel/Diaspora?
   * @example
   * const ev1 = new Event(new HDate(7, 'Sivan', 5749), 'Shavuot II', flags.CHAG | flags.CHUL_ONLY);
   * ev1.observedIn(false); // true
   * ev1.observedIn(true); // false
   * const ev2 = new Event(new HDate(26, 'Kislev', 5749), 'Chanukah: 3 Candles', 0);
   * ev2.observedIn(false); // true
   * ev2.observedIn(true); // true
   * @param il
   */
  observedIn(il) {
    return il ? this.observedInIsrael() : this.observedInDiaspora();
  }
  /**
   * Returns an array of category strings classifying this event, derived
   * from its {@link flags} bitmask. The first element is the broad category
   * (e.g. `'holiday'`, `'roshchodesh'`, `'parashat'`, `'omer'`), followed
   * by zero or more refinements (e.g. `'major'`, `'minor'`, `'fast'`).
   *
   * Returns `['unknown']` if no flag maps to a known category.
   * @example
   * import {Event, HDate, flags} from '@hebcal/core';
   * new Event(new HDate(10, 'Tishrei', 5784), 'Yom Kippur', flags.MAJOR_FAST)
   *   .getCategories(); // ['holiday', 'major', 'fast']
   * new Event(new HDate(1, 'Shvat', 5784), 'Rosh Chodesh Sh\'vat', flags.ROSH_CHODESH)
   *   .getCategories(); // ['roshchodesh']
   */
  getCategories() {
    for (const [bit, ...categories] of flagToCategory) {
      if (this.mask & bit) {
        return categories;
      }
    }
    return ["unknown"];
  }
};

// node_modules/@hebcal/core/dist/esm/HebrewDateEvent.js
/*! @hebcal/core v6.17.1, distributed under GPLv2 or later https://www.gnu.org/licenses/gpl-2.0.txt */

// node_modules/temporal-utils/dist/errorMessages.js
var expectedPositive = (entityName, num) => `Non-positive ${entityName}: ${num}`;
var expectedFinite = (entityName, num) => `Non-finite ${entityName}: ${num}`;
var forbiddenBigIntToNumber = (entityName) => `Cannot convert bigint to ${entityName}`;
var invalidObject = "Invalid object";
var numberOutOfRange = (entityName, val, min, max) => invalidEntity(entityName, val) + `; must be between ${min}-${max}`;
var invalidEntity = (fieldName, val) => `Invalid ${fieldName}: ${val}`;

// node_modules/temporal-utils/dist/utils.js
var nanoInMicro = 1e3;
var nanoInMilli = 1e6;
var nanoInSec = 1e9;
var nanoInMinute = 6e10;
var nanoInHour = 36e11;
function normalizeOptions(options) {
  if (options === void 0) {
    return /* @__PURE__ */ Object.create(null);
  }
  return requireObjectLike(options);
}
function toFiniteNumber(arg, entityName = "number") {
  if (typeof arg === "bigint") {
    throw new TypeError(forbiddenBigIntToNumber(entityName));
  }
  arg = Number(arg);
  if (!Number.isFinite(arg)) {
    throw new RangeError(expectedFinite(entityName, arg));
  }
  return arg;
}
function toIntegerWithTrunc(arg, entityName) {
  return Math.trunc(toFiniteNumber(arg, entityName)) || 0;
}
function toPositiveIntegerWithTruncation(arg, entityName) {
  return requireNumberIsPositive(toIntegerWithTrunc(arg, entityName), entityName);
}
function requireNumberIsPositive(num, entityName = "number") {
  if (num <= 0) {
    throw new RangeError(expectedPositive(entityName, num));
  }
  return num;
}
function constrainToRange(num, min, max) {
  return Math.min(Math.max(num, min), max);
}
function isObjectLike(arg) {
  return arg !== null && (typeof arg === "object" || typeof arg === "function");
}
function requireObjectLike(arg) {
  if (!isObjectLike(arg)) {
    throw new TypeError(invalidObject);
  }
  return arg;
}

// node_modules/temporal-polyfill/chunks/internal.js
var invalidEntity2 = invalidEntity;
var missingField = (fieldName) => `Missing ${fieldName}`;
var invalidBag = "Invalid bag";
var invalidChoice = (fieldName, val, choiceMap) => invalidEntity(fieldName, val) + "; must be " + Object.keys(choiceMap).join();
var forbiddenValueOf = "Cannot use valueOf";
var invalidCallingContext = "Invalid calling context";
var missingYear = (allowEra) => "Missing year" + (allowEra ? "/era/eraYear" : "");
var invalidLeapMonth = "Invalid leap month";
var invalidCalendar = (calendarId) => invalidEntity("Calendar", calendarId);
var exoticCalendarRequired = (calendarId, remedy) => `Unknown calendar ${calendarId}; might need ${remedy}`;
var invalidTimeZone = (calendarId) => invalidEntity("TimeZone", calendarId);
var outOfBoundsDate = "Out-of-bounds date";
var failedParse = (s) => `Cannot parse: ${s}`;
var invalidFormatType = (branding) => `Cannot format ${branding}`;
var mismatchingFormatTypes = "Mismatching types for formatting";
var constrainToRange2 = constrainToRange;
var isObjectLike2 = isObjectLike;
function throwRangeError(message) {
  throw new RangeError(message);
}
function throwTypeError(message) {
  throw new TypeError(message);
}
function clampProp(props, propName, min, max, overflow) {
  return clampEntity(propName, ((props2, propName2) => {
    const propVal = props2[propName2];
    return void 0 === propVal && throwTypeError(missingField(propName2)), propVal;
  })(props, propName), min, max, overflow);
}
function clampEntity(entityName, num, min, max, overflow, choices) {
  const clamped = constrainToRange2(num, min, max);
  return overflow && num !== clamped && throwRangeError(((entityName2, val, min2, max2, choices2) => choices2 ? numberOutOfRange(entityName2, choices2[val], choices2[min2], choices2[max2]) : numberOutOfRange(entityName2, val, min2, max2))(entityName, num, min, max, choices)), clamped;
}
function memoize(generator, MapClass = Map, maxSize = 1e4) {
  const map = new MapClass();
  return (key, ...otherArgs) => {
    if (map.has(key)) {
      return map.get(key);
    }
    map.size >= maxSize && map.clear();
    const val = generator(key, ...otherArgs);
    return map.set(key, val), val;
  };
}
var createNameDescriptors = (name) => createPropDescriptors({
  name
}, 1);
var createPropDescriptors = (propVals, readonly) => mapProps((value) => ({
  value,
  configurable: 1,
  writable: !readonly
}), propVals);
var createStringTagDescriptors = (value) => ({
  [Symbol.toStringTag]: {
    value,
    configurable: 1
  }
});
function mapProps(transformer, props) {
  const res = {};
  for (const propName in props) {
    res[propName] = transformer(props[propName], propName);
  }
  return res;
}
function zipPropsConst(propNames, propVal) {
  const res = {};
  for (const propName of propNames) {
    res[propName] = propVal;
  }
  return res;
}
function createPropGetters(propNames) {
  const getters = {};
  for (const propName of propNames) {
    getters[propName] = (slots) => slots[propName];
  }
  return getters;
}
function pluckProps(propNames, props, dest = /* @__PURE__ */ Object.create(null)) {
  for (const propName of propNames) {
    dest[propName] = props[propName];
  }
  return dest;
}
function allPropsEqual(propNames, props0, props1) {
  for (const propName of propNames) {
    if (props0[propName] !== props1[propName]) {
      return 0;
    }
  }
  return 1;
}
function zeroOutProps(propNames, clearUntilI, props) {
  const copy = {
    ...props
  };
  for (let i = 0; i < clearUntilI; i++) {
    copy[propNames[i]] = 0;
  }
  return copy;
}
function bindArgs(f, ...boundArgs) {
  return (...dynamicArgs) => f(...boundArgs, ...dynamicArgs);
}
function identity(arg) {
  return arg;
}
function noop() {
}
function capitalize(s) {
  return s[0].toUpperCase() + s.substring(1);
}
function sortStrings(...strss) {
  return [].concat(...strss).sort();
}
function createRegExp(meat) {
  return new RegExp(`^${meat}$`);
}
function parseSubsecNano(fracStr) {
  return parseInt(fracStr.padEnd(9, "0"));
}
function parseInt0(s) {
  return void 0 === s ? 0 : parseInt(s);
}
function padNumber(digits, num) {
  return String(num).padStart(digits, "0");
}
var padNumber2 = /* @__PURE__ */ bindArgs(padNumber, 2);
function compareNumbers(a, b) {
  return Math.sign(a - b);
}
function compareBigInts(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}
function divFloorBigInt(num, denom) {
  const whole = num / denom;
  return num % denom < 0n ? whole - 1n : whole;
}
function divModFloorBigInt(num, divisor) {
  const quotient2 = divFloorBigInt(num, divisor);
  return [quotient2, num - quotient2 * divisor];
}
function divModFloor(num, divisor) {
  return [Math.floor(num / divisor), modFloor(num, divisor)];
}
function modFloor(num, divisor) {
  return (num % divisor + divisor) % divisor;
}
function divTrunc(num, divisor) {
  return Math.trunc(num / divisor) || 0;
}
function modTrunc(num, divisor) {
  return num % divisor || 0;
}
function fabricateNearHalfFraction(halfCompare, sign = 1) {
  return sign * (0.5 + halfCompare / 5);
}
function hasHalf(num) {
  return 0.5 === Math.abs(num % 1);
}
var isoCalendarId = "iso8601";
var gregoryCalendarId = "gregory";
var gregoryEraOrigins = {
  "bce": -1,
  "ce": 0
};
function normalizeEraName(era) {
  const normalized = era.normalize("NFD").toLowerCase().replace(/[^a-z0-9]/g, "");
  return "bc" === normalized || "b" === normalized ? "bce" : "ad" === normalized || "a" === normalized ? "ce" : normalized;
}
var isoCalendarImpl = void 0;
var gregoryCalendarImpl = 0;
function getCalendarSlotId(calendar2) {
  return calendar2 === isoCalendarImpl ? "iso8601" : 0 === calendar2 ? "gregory" : calendar2.id;
}
var monthCodeRegExp = /^M(\d{2})(L?)$/;
function parseMonthCode(monthCode) {
  const m = monthCodeRegExp.exec(monthCode);
  return m || throwRangeError(((monthCode2) => `Invalid monthCode: ${monthCode2}`)(monthCode)), [parseInt(m[1]), Boolean(m[2])];
}
function formatMonthCode(monthCodeNumber, isLeapMonth) {
  return "M" + padNumber2(monthCodeNumber) + (isLeapMonth ? "L" : "");
}
function monthCodeNumberToMonth(monthCodeNumber, isLeapMonth, leapMonth) {
  return monthCodeNumber + (isLeapMonth || leapMonth && monthCodeNumber >= leapMonth ? 1 : 0);
}
var unitNameMap = {
  nanosecond: 0,
  microsecond: 1,
  millisecond: 2,
  second: 3,
  minute: 4,
  hour: 5,
  day: 6,
  week: 7,
  month: 8,
  year: 9
};
var unitNamesAsc = /* @__PURE__ */ Object.keys(unitNameMap);
var nanoInMicro2 = nanoInMicro;
var nanoInMilli2 = nanoInMilli;
var nanoInSec2 = nanoInSec;
var nanoInMinute2 = nanoInMinute;
var nanoInHour2 = nanoInHour;
var nanoInUtcDay = 864e11;
var unitNanoMap = [1, nanoInMicro2, nanoInMilli2, nanoInSec2, nanoInMinute2, nanoInHour2, nanoInUtcDay];
var bigNanoInMicro = /* @__PURE__ */ BigInt(nanoInMicro2);
var bigNanoInMilli = /* @__PURE__ */ BigInt(nanoInMilli2);
var bigNanoInSec = /* @__PURE__ */ BigInt(nanoInSec2);
var bigNanoInMinute = /* @__PURE__ */ BigInt(nanoInMinute2);
var bigNanoInHour = /* @__PURE__ */ BigInt(nanoInHour2);
var bigNanoInUtcDay = /* @__PURE__ */ BigInt(nanoInUtcDay);
function divideNanoToNumber(numerator, denominator) {
  return Number((numerator << 256n) / denominator) / 2 ** 256;
}
var timeFieldNamesAsc = /* @__PURE__ */ unitNamesAsc.slice(0, 6);
var timeGetters = /* @__PURE__ */ createPropGetters(timeFieldNamesAsc);
var yearFieldNamesAsc = ["year"];
var dayFieldNamesAsc = ["day"];
var calendarDateFieldNamesAsc = ["day", "month", "year"];
var offsetFieldNames = ["offset"];
var timeZoneFieldNames = ["timeZone"];
var eraYearFieldNames = ["era", "eraYear"];
var allYearFieldNames = ["era", "eraYear", "year"];
var monthFieldNames = ["month", "monthCode"];
var monthDayFieldNames = ["day", "month", "monthCode"];
var timeFieldNamesAlpha = /* @__PURE__ */ sortStrings(timeFieldNamesAsc);
var yearFieldNamesWithEraAlpha = /* @__PURE__ */ sortStrings(eraYearFieldNames, yearFieldNamesAsc);
var yearMonthFieldNamesAlpha = /* @__PURE__ */ sortStrings(monthFieldNames, yearFieldNamesAsc);
var yearMonthFieldNamesWithEraAlpha = /* @__PURE__ */ sortStrings(eraYearFieldNames, yearMonthFieldNamesAlpha);
var yearMonthCodeFieldNamesAlpha = /* @__PURE__ */ sortStrings(["monthCode"], yearFieldNamesAsc);
var yearMonthCodeFieldNamesWithEraAlpha = /* @__PURE__ */ sortStrings(eraYearFieldNames, yearMonthCodeFieldNamesAlpha);
var monthCodeDayFieldNamesAlpha = /* @__PURE__ */ sortStrings(dayFieldNamesAsc, ["monthCode"]);
var dateFieldNamesAlpha = /* @__PURE__ */ sortStrings(dayFieldNamesAsc, yearMonthFieldNamesAlpha);
var dateFieldNamesWithEraAlpha = /* @__PURE__ */ sortStrings(dayFieldNamesAsc, eraYearFieldNames, yearMonthFieldNamesAlpha);
var dateTimeFieldNamesAlpha = /* @__PURE__ */ sortStrings(dateFieldNamesAlpha, timeFieldNamesAsc);
var dateTimeFieldNamesWithEraAlpha = /* @__PURE__ */ sortStrings(dateFieldNamesWithEraAlpha, timeFieldNamesAsc);
var dateTimeAndOffsetFieldNamesAlpha = /* @__PURE__ */ sortStrings(dateFieldNamesAlpha, timeFieldNamesAsc, offsetFieldNames);
var dateTimeAndOffsetFieldNamesWithEraAlpha = /* @__PURE__ */ sortStrings(dateFieldNamesWithEraAlpha, timeFieldNamesAsc, offsetFieldNames);
var dateTimeAndZoneFieldNamesAlpha = /* @__PURE__ */ sortStrings(dateFieldNamesAlpha, timeFieldNamesAsc, offsetFieldNames, timeZoneFieldNames);
var dateTimeAndZoneFieldNamesWithEraAlpha = /* @__PURE__ */ sortStrings(dateFieldNamesWithEraAlpha, timeFieldNamesAsc, offsetFieldNames, timeZoneFieldNames);
var yearMonthCodeDayFieldNamesAlpha = /* @__PURE__ */ sortStrings(dayFieldNamesAsc, yearMonthCodeFieldNamesAlpha);
var yearMonthCodeDayFieldNamesWithEraAlpha = /* @__PURE__ */ sortStrings(dayFieldNamesAsc, eraYearFieldNames, yearMonthCodeFieldNamesAlpha);
var timeFieldDefaults = /* @__PURE__ */ zipPropsConst(timeFieldNamesAsc, 0);
function validateTimeFields(timeFields) {
  return constrainTimeFields(timeFields, 1), timeFields;
}
var maxValues = {
  hour: 23,
  minute: 59,
  second: 59
};
function constrainTimeFields(timeFields, overflow) {
  const constrainedFields = {};
  for (const fieldName of timeFieldNamesAsc) {
    constrainedFields[fieldName] = clampEntity(fieldName, timeFields[fieldName], 0, maxValues[fieldName] || 999, overflow);
  }
  return constrainedFields;
}
function timeFieldsToNano(timeFields) {
  return timeFieldsToSec(timeFields) * nanoInSec2 + timeFieldsToSubsecNano(timeFields);
}
function timeFieldsToMilli(timeFields) {
  return 1e3 * timeFieldsToSec(timeFields) + timeFields.millisecond;
}
function timeFieldsToSec(timeFields) {
  return 3600 * timeFields.hour + 60 * timeFields.minute + timeFields.second;
}
function timeFieldsToSubsecNano(timeFields) {
  return timeFields.millisecond * nanoInMilli2 + timeFields.microsecond * nanoInMicro2 + timeFields.nanosecond;
}
function nanoToTimeAndDay(nano) {
  const [dayDelta, timeNano] = divModFloor(nano, nanoInUtcDay);
  return [nanoToTimeFields(timeNano), dayDelta];
}
function nanoToTimeFields(timeNano) {
  const [timeMilli, nanoAfterMilli] = divModFloor(timeNano, nanoInMilli2);
  const [microsecond, nanosecond] = divModFloor(nanoAfterMilli, nanoInMicro2);
  return milliToTimeFields(timeMilli, microsecond, nanosecond);
}
function milliToTimeFields(timeMilli, microsecond = 0, nanosecond = 0) {
  const [hour, milliAfterHour] = divModFloor(timeMilli, 36e5);
  const [minute, milliAfterMinute] = divModFloor(milliAfterHour, 6e4);
  const [second, millisecond] = divModFloor(milliAfterMinute, 1e3);
  return {
    hour,
    minute,
    second,
    millisecond,
    microsecond,
    nanosecond
  };
}
function epochNanoToSecMod(epochNano) {
  const [epochSec, nano] = divModFloorBigInt(epochNano, bigNanoInSec);
  return [Number(epochSec), Number(nano)];
}
function epochNanoToMilli(epochNano) {
  return Number(divFloorBigInt(epochNano, bigNanoInMilli));
}
function isoDateTimeToEpochNano(isoDateTime) {
  return isoDateToEpochNano(isoDateTime) + BigInt(timeFieldsToNano(isoDateTime));
}
function isoDateTimeToEpochMilli(isoDateTime) {
  return isoDateToEpochMilli(isoDateTime) + timeFieldsToMilli(isoDateTime);
}
function isoDateToEpochNano(isoDate) {
  return BigInt(isoDateToEpochDays(isoDate)) * bigNanoInUtcDay;
}
function isoDateToEpochMilli(isoDate) {
  return 864e5 * isoDateToEpochDays(isoDate);
}
function isoDateToEpochDays(isoDate) {
  return isoPartsToEpochDays(isoDate.year, isoDate.month, isoDate.day);
}
function isoPartsToEpochDays(isoYear, isoMonth = 1, isoDay = 1) {
  const monthIndex = isoMonth - 1;
  return isoYear += Math.floor(monthIndex / 12), isoMonth = modFloor(monthIndex, 12), Date.UTC(isoYear % 400 - 400, isoMonth, 0) / 864e5 + 146097 * (divTrunc(isoYear, 400) + 1) + isoDay;
}
function epochNanoToIsoDateTime(epochNano) {
  const [epochDays, nanoAfterDay] = divModFloorBigInt(epochNano, bigNanoInUtcDay);
  return {
    ...epochDaysToIsoDate(Number(epochDays)),
    ...nanoToTimeFields(Number(nanoAfterDay))
  };
}
function epochDaysToIsoDate(epochDays) {
  const legacyDate = new Date(864e5 * modFloor(epochDays, 146097));
  return {
    year: legacyDate.getUTCFullYear() + 400 * Math.floor(epochDays / 146097),
    month: legacyDate.getUTCMonth() + 1,
    day: legacyDate.getUTCDate()
  };
}
var isoEpochFirstLeapYear = 1972;
function computeIsoMonthCodeParts(month) {
  return [month, 0];
}
function computeIsoYearMonthFieldsForMonthDay(monthCodeNumber, isLeapMonth) {
  if (!isLeapMonth) {
    return {
      year: 1972,
      month: monthCodeNumber
    };
  }
}
function computeIsoFieldsFromParts(year, month, day) {
  return {
    year,
    month,
    day
  };
}
function computeIsoDaysInMonth(year, month) {
  switch (month) {
    case 2:
      return computeIsoInLeapYear(year) ? 29 : 28;
    case 4:
    case 6:
    case 9:
    case 11:
      return 30;
  }
  return 31;
}
function computeIsoDaysInYear(year) {
  return computeIsoInLeapYear(year) ? 366 : 365;
}
function computeIsoInLeapYear(year) {
  return year % 4 == 0 && (year % 100 != 0 || year % 400 == 0);
}
function addIsoMonths(year, month, monthDelta) {
  return year += divTrunc(monthDelta, 12), (month += modTrunc(monthDelta, 12)) < 1 ? (year--, month += 12) : month > 12 && (year++, month -= 12), {
    year,
    month
  };
}
function diffIsoMonthSlots(year0, month0, year1, month1) {
  return 12 * (year1 - year0) + month1 - month0;
}
function computeIsoDayOfWeek(isoDate) {
  return modFloor(isoPartsToEpochDays(isoDate.year, isoDate.month, isoDate.day) + 4, 7) || 7;
}
function computeIsoDayOfYear(isoDate) {
  return isoPartsToEpochDays(isoDate.year, isoDate.month, isoDate.day) - isoPartsToEpochDays(isoDate.year) + 1;
}
function computeIsoWeekFields(isoDate) {
  let yearOfWeek = isoDate.year;
  let weekOfYear = Math.floor((computeIsoDayOfYear(isoDate) - computeIsoDayOfWeek(isoDate) + 10) / 7);
  let weeksInYear = computeIsoWeeksInYear(yearOfWeek);
  return weekOfYear < 1 ? weekOfYear = weeksInYear = computeIsoWeeksInYear(--yearOfWeek) : weekOfYear > weeksInYear && (weekOfYear = 1, weeksInYear = computeIsoWeeksInYear(++yearOfWeek)), {
    weekOfYear,
    yearOfWeek,
    De: weeksInYear
  };
}
function computeIsoWeeksInYear(year) {
  const y0DayOfWeek = computeIsoDayOfWeek({
    year,
    month: 1,
    day: 1
  });
  return 4 === y0DayOfWeek || 3 === y0DayOfWeek && computeIsoInLeapYear(year) ? 53 : 52;
}
function computeGregoryEraFields({ year }) {
  return year < 1 ? {
    era: "bce",
    eraYear: 1 - year
  } : {
    era: "ce",
    eraYear: year
  };
}
function validateIsoDateTimeFields(isoDateTime) {
  return validateIsoDateFields(isoDateTime), validateTimeFields(isoDateTime);
}
function validateIsoDateFields(isoInternals) {
  return constrainIsoDateFields(isoInternals, 1), isoInternals;
}
function constrainIsoDateFields(isoDate, overflow) {
  const { year } = isoDate;
  const month = clampProp(isoDate, "month", 1, 12, overflow);
  return {
    year,
    month,
    day: clampProp(isoDate, "day", 1, computeIsoDaysInMonth(year, month), overflow)
  };
}
function computeCalendarDateFields(calendar2, isoDate) {
  return calendar2 ? calendar2.ae(isoDate) : isoDate;
}
function computeCalendarMonthCodeParts(calendar2, year, month) {
  return calendar2 ? calendar2.L(year, month) : computeIsoMonthCodeParts(month);
}
function computeCalendarEraFields(calendar2, isoDate) {
  return 0 === calendar2 ? computeGregoryEraFields(isoDate) : calendar2 && calendar2.h?.(isoDate) || {};
}
function computeCalendarIsoFieldsFromParts(calendar2, year, month, day) {
  return calendar2 ? calendar2.de(year, month, day) : computeIsoFieldsFromParts(year, month, day);
}
function computeCalendarMonthsInYearForYear(calendar2, year) {
  return calendar2 ? calendar2.j(year) : 12;
}
function computeCalendarDaysInMonthForYearMonth(calendar2, year, month) {
  return calendar2 ? calendar2.o(year, month) : computeIsoDaysInMonth(year, month);
}
function computeCalendarMonthCode(calendar2, isoDate) {
  const { year, month } = computeCalendarDateFields(calendar2, isoDate);
  const [monthCodeNumber, isLeapMonth] = computeCalendarMonthCodeParts(calendar2, year, month);
  return formatMonthCode(monthCodeNumber, isLeapMonth);
}
function computeCalendarInLeapYear(calendar2, isoDate) {
  const { year } = computeCalendarDateFields(calendar2, isoDate);
  return calendar2 ? calendar2.p(year) : computeIsoInLeapYear(year);
}
function computeCalendarMonthsInYear(calendar2, isoDate) {
  const { year } = computeCalendarDateFields(calendar2, isoDate);
  return computeCalendarMonthsInYearForYear(calendar2, year);
}
function computeCalendarDaysInMonth(calendar2, isoDate) {
  const { year, month } = computeCalendarDateFields(calendar2, isoDate);
  return computeCalendarDaysInMonthForYearMonth(calendar2, year, month);
}
function computeCalendarDaysInYear(calendar2, isoDate) {
  const { year } = computeCalendarDateFields(calendar2, isoDate);
  return calendar2 ? calendar2.i(year) : computeIsoDaysInYear(year);
}
function computeCalendarDayOfYear(calendar2, isoDate) {
  if (!calendar2) {
    return computeIsoDayOfYear(isoDate);
  }
  const { year } = computeCalendarDateFields(calendar2, isoDate);
  const yearStartIsoDate = computeCalendarIsoFieldsFromParts(calendar2, year, 1, 1);
  return isoDateToEpochDays(isoDate) - isoDateToEpochDays(yearStartIsoDate) + 1;
}
function computeCalendarWeekOfYear(calendar2, isoDate) {
  return calendar2 === isoCalendarImpl ? computeIsoWeekFields(isoDate).weekOfYear : void 0;
}
function computeCalendarYearOfWeek(calendar2, isoDate) {
  return calendar2 === isoCalendarImpl ? computeIsoWeekFields(isoDate).yearOfWeek : void 0;
}
var durationFieldNamesAsc = /* @__PURE__ */ unitNamesAsc.map((unitName) => unitName + "s");
var durationGetters = /* @__PURE__ */ createPropGetters(durationFieldNamesAsc);
var durationFieldNamesAlpha = /* @__PURE__ */ sortStrings(durationFieldNamesAsc);
var durationTimeFieldNamesAsc = /* @__PURE__ */ durationFieldNamesAsc.slice(0, 6);
var durationDateFieldNamesAsc = /* @__PURE__ */ durationFieldNamesAsc.slice(6);
var durationCalendarFieldNamesAsc = /* @__PURE__ */ durationDateFieldNamesAsc.slice(1);
var durationFieldDefaults = /* @__PURE__ */ zipPropsConst(durationFieldNamesAsc, 0);
var durationTimeFieldDefaults = /* @__PURE__ */ zipPropsConst(durationTimeFieldNamesAsc, 0);
var clearDurationFields = /* @__PURE__ */ bindArgs(zeroOutProps, durationFieldNamesAsc);
function requirePropDefined(optionName, optionVal) {
  return null == optionVal && throwRangeError(missingField(optionName)), optionVal;
}
var requireString = /* @__PURE__ */ bindArgs(requireType, "string");
function requireType(typeName, arg, entityName = typeName) {
  return typeof arg !== typeName && throwTypeError(invalidEntity2(entityName, arg)), arg;
}
function requireNumberIsInteger(num, entityName = "number") {
  return Number.isInteger(num) || throwRangeError(((entityName2, num2) => `Non-integer ${entityName2}: ${num2}`)(entityName, num)), num || 0;
}
function toString(arg) {
  return "symbol" == typeof arg && throwTypeError("Cannot convert Symbol to string"), String(arg);
}
function toPrimitiveWithStringHint(arg) {
  if (!isObjectLike(arg)) {
    return arg;
  }
  const exoticToPrimitive = arg[Symbol.toPrimitive];
  if (null != exoticToPrimitive) {
    "function" != typeof exoticToPrimitive && throwTypeError();
    const primitive = Reflect.apply(exoticToPrimitive, arg, ["string"]);
    return isObjectLike(primitive) && throwTypeError(), primitive;
  }
  return Date.prototype[Symbol.toPrimitive].call(arg, "string");
}
function toBigInt(bi) {
  return "boolean" == typeof bi ? BigInt(bi ? 1 : 0) : "string" == typeof bi ? BigInt(bi) : ("bigint" != typeof bi && throwTypeError(`Invalid bigint: ${bi}`), bi);
}
function toStrictInteger(arg, entityName) {
  return requireNumberIsInteger(toFiniteNumber(arg, entityName), entityName);
}
var smallestUnitStr = "smallestUnit";
var overflowMap = {
  constrain: 0,
  reject: 1
};
var epochDisambigMap = {
  compatible: 0,
  reject: 1,
  earlier: 2,
  later: 3
};
var offsetDisambigMap = {
  reject: 0,
  use: 1,
  prefer: 2,
  ignore: 3
};
var calendarDisplayMap = {
  auto: 0,
  never: 1,
  critical: 2,
  always: 3
};
var timeZoneDisplayMap = {
  auto: 0,
  never: 1,
  critical: 2
};
var offsetDisplayMap = {
  auto: 0,
  never: 1
};
var roundingModeMap = {
  floor: 0,
  halfFloor: 1,
  ceil: 2,
  halfCeil: 3,
  trunc: 4,
  halfTrunc: 5,
  expand: 6,
  halfExpand: 7,
  halfEven: 8
};
var roundingModeFuncs = [Math.floor, (num) => hasHalf(num) ? Math.floor(num) : Math.round(num), Math.ceil, (num) => hasHalf(num) ? Math.ceil(num) : Math.round(num), Math.trunc, (num) => hasHalf(num) ? Math.trunc(num) || 0 : Math.round(num), (num) => num < 0 ? Math.floor(num) : Math.ceil(num), (num) => Math.sign(num) * Math.round(Math.abs(num)) || 0, (num) => hasHalf(num) ? (num = Math.trunc(num) || 0) + num % 2 : Math.round(num)];
var directionMap = {
  previous: -1,
  next: 1
};
function coerceRoundingIncInteger(options) {
  const roundingInc = options.roundingIncrement;
  if (void 0 === roundingInc) {
    return 1;
  }
  const integer = toIntegerWithTrunc(roundingInc, "roundingIncrement");
  return (integer < 1 || integer > 10 ** 9) && throwRangeError(invalidEntity2("roundingIncrement", integer)), integer;
}
function coerceFractionalSecondDigits(options) {
  let subsecDigits = options.fractionalSecondDigits;
  if (void 0 !== subsecDigits) {
    if ("number" != typeof subsecDigits) {
      if ("auto" === toString(subsecDigits)) {
        return;
      }
      throwRangeError(invalidEntity2("fractionalSecondDigits", subsecDigits));
    }
    subsecDigits = clampEntity("fractionalSecondDigits", Math.floor(subsecDigits), 0, 9, 1);
  }
  return subsecDigits;
}
function coerceUnitOption(optionName, options, minUnit = 0, ensureDefined) {
  let unitStr = options[optionName];
  if (void 0 === unitStr) {
    return ensureDefined ? minUnit : void 0;
  }
  if (unitStr = toString(unitStr), "auto" === unitStr) {
    return ensureDefined ? minUnit : null;
  }
  let unit = unitNameMap[unitStr];
  return void 0 === unit && (unit = durationFieldNamesAsc.indexOf(unitStr)), unit < 0 && throwRangeError(invalidChoice(optionName, unitStr, unitNameMap)), unit;
}
function coerceChoiceOption(optionName, enumNameMap, options, defaultChoice = 0) {
  const enumArg = options[optionName];
  if (void 0 === enumArg) {
    return defaultChoice;
  }
  const enumStr = toString(enumArg);
  const enumNum = enumNameMap[enumStr];
  return void 0 === enumNum && throwRangeError(invalidChoice(optionName, enumStr, enumNameMap)), enumNum;
}
var coerceSmallestUnit = /* @__PURE__ */ bindArgs(coerceUnitOption, smallestUnitStr);
var coerceLargestUnit = /* @__PURE__ */ bindArgs(coerceUnitOption, "largestUnit");
var coerceTotalUnit = /* @__PURE__ */ bindArgs(coerceUnitOption, "unit");
var coerceOverflow = /* @__PURE__ */ bindArgs(coerceChoiceOption, "overflow", overflowMap);
var coerceEpochDisambig = /* @__PURE__ */ bindArgs(coerceChoiceOption, "disambiguation", epochDisambigMap);
var coerceOffsetDisambig = /* @__PURE__ */ bindArgs(coerceChoiceOption, "offset", offsetDisambigMap);
var coerceCalendarDisplay = /* @__PURE__ */ bindArgs(coerceChoiceOption, "calendarName", calendarDisplayMap);
var coerceTimeZoneDisplay = /* @__PURE__ */ bindArgs(coerceChoiceOption, "timeZoneName", timeZoneDisplayMap);
var coerceOffsetDisplay = /* @__PURE__ */ bindArgs(coerceChoiceOption, "offset", offsetDisplayMap);
var coerceRoundingMode = /* @__PURE__ */ bindArgs(coerceChoiceOption, "roundingMode", roundingModeMap);
var coerceDirection = /* @__PURE__ */ bindArgs(coerceChoiceOption, "direction", directionMap);
function normalizeOptionsOrString(options, optionName) {
  return "string" == typeof options ? ((optionName2, optionVal) => {
    const res = /* @__PURE__ */ Object.create(null);
    return res[optionName2] = optionVal, res;
  })(optionName, options) : requireObjectLike(options);
}
function validateRoundingInc(roundingInc, smallestUnit, allowManyLargeUnits, solarMode) {
  const upUnitNano = solarMode ? nanoInUtcDay : unitNanoMap[smallestUnit + 1];
  if (upUnitNano) {
    const incNano = roundingInc * unitNanoMap[smallestUnit];
    (upUnitNano % incNano || !solarMode && incNano === upUnitNano) && throwRangeError(invalidEntity2("roundingIncrement", roundingInc));
  } else {
    !allowManyLargeUnits && roundingInc > 1 && throwRangeError(invalidEntity2("roundingIncrement", roundingInc));
  }
  return roundingInc;
}
function validateUnitRange(optionName, unit, minUnit, maxUnit) {
  return null != unit && clampEntity(optionName, unit, minUnit, maxUnit, 1, unitNamesAsc), unit;
}
function checkLargestSmallestUnit(largestUnit, smallestUnit) {
  smallestUnit > largestUnit && throwRangeError("smallestUnit > largestUnit");
}
function refineDiffOptions(roundingModeInvert, options, defaultLargestUnit, maxUnit = 9, minUnit = 0, defaultRoundingMode = 4) {
  options = normalizeOptions(options);
  let largestUnit = coerceLargestUnit(options, minUnit);
  let roundingInc = coerceRoundingIncInteger(options);
  let roundingMode = coerceRoundingMode(options, defaultRoundingMode);
  let smallestUnit = coerceSmallestUnit(options, minUnit, 1);
  return largestUnit = validateUnitRange("largestUnit", largestUnit, minUnit, maxUnit), smallestUnit = validateUnitRange(smallestUnitStr, smallestUnit, minUnit, maxUnit), null == largestUnit ? largestUnit = Math.max(defaultLargestUnit, smallestUnit) : checkLargestSmallestUnit(largestUnit, smallestUnit), roundingInc = validateRoundingInc(roundingInc, smallestUnit, 1), roundingModeInvert && (roundingMode = ((roundingMode2) => roundingMode2 < 4 ? (roundingMode2 + 2) % 4 : roundingMode2)(roundingMode)), [largestUnit, smallestUnit, roundingInc, roundingMode];
}
function refineRoundingOptions(options, maxUnit = 6, solarMode) {
  let roundingInc = coerceRoundingIncInteger(options = normalizeOptionsOrString(options, smallestUnitStr));
  const roundingMode = coerceRoundingMode(options, 7);
  let smallestUnit = coerceSmallestUnit(options);
  return smallestUnit = requirePropDefined(smallestUnitStr, smallestUnit), smallestUnit = validateUnitRange(smallestUnitStr, smallestUnit, 0, maxUnit), roundingInc = validateRoundingInc(roundingInc, smallestUnit, void 0, solarMode), [smallestUnit, roundingInc, roundingMode];
}
function combineDateAndTime(isoDate, time) {
  return pluckProps(calendarDateFieldNamesAsc, isoDate, pluckProps(timeFieldNamesAsc, time));
}
var epochNanoMax = /* @__PURE__ */ BigInt(1e8) * bigNanoInUtcDay;
var epochNanoMin = /* @__PURE__ */ BigInt(-1e8) * bigNanoInUtcDay;
var plainDateEpochNanoMin = epochNanoMin - bigNanoInUtcDay;
function checkIsoYearMonthInBounds(isoDate) {
  const isoYearMonthIndex = 12 * isoDate.year + isoDate.month;
  return (isoYearMonthIndex < -3261848 || isoYearMonthIndex > 3309129) && throwRangeError(outOfBoundsDate), isoDate;
}
function checkIsoDateInBounds(isoDate, allowPlainDateLowerEdge = 1) {
  const epochNano = isoDateToEpochNano(isoDate);
  return (epochNano < (allowPlainDateLowerEdge ? plainDateEpochNanoMin : epochNanoMin) || epochNano > epochNanoMax) && throwRangeError(outOfBoundsDate), isoDate;
}
function checkIsoDateTimeInBounds(isoDateTime) {
  return checkIsoDateTimeEpochNanoInBounds(isoDateTimeToEpochNano(isoDateTime)), isoDateTime;
}
function checkIsoDateTimeEpochNanoInBounds(epochNano) {
  return (epochNano <= plainDateEpochNanoMin || epochNano >= epochNanoMax + bigNanoInUtcDay) && throwRangeError(outOfBoundsDate), epochNano;
}
function checkEpochNanoInBounds(epochNano) {
  return (epochNano < epochNanoMin || epochNano > epochNanoMax) && throwRangeError(outOfBoundsDate), epochNano;
}
function isoDateTimeAndOffsetToEpochNano(isoDateTime, offsetNano) {
  return checkEpochNanoInBounds(isoDateToEpochNano(isoDateTime) + BigInt(timeFieldsToNano(isoDateTime) - offsetNano));
}
function roundNumberToInc(num, roundingInc, roundingMode) {
  return roundWithMode(num / roundingInc, roundingMode) * roundingInc || 0;
}
function roundWithMode(num, roundingMode) {
  return roundingModeFuncs[roundingMode](num);
}
function totalRelativeUnit(wholeValue, sign, endEpochNano, moveValueToEpochNano) {
  const { me: startValue, _: epochNano0, ee: epochNano1 } = clampRelativeUnitValue(wholeValue, sign, moveValueToEpochNano, endEpochNano);
  const windowNano = epochNano1 - epochNano0;
  return windowNano ? divideNanoToNumber(BigInt(startValue) * windowNano + BigInt(sign) * (endEpochNano - epochNano0), windowNano) : startValue;
}
function roundRelativeUnitWindow(unitWindow, endEpochNano, roundingInc, roundingMode) {
  const fraction = computeEpochNanoFrac(endEpochNano, unitWindow._, unitWindow.ee);
  return roundNumberToInc(unitWindow.me + fraction * (unitWindow.qe - unitWindow.me), roundingInc, roundingMode);
}
function clampRelativeUnitValue(startValue, valueDelta, moveValueToEpochNano, epochNanoProgress) {
  let unitWindow = computeRelativeUnitWindow(startValue, valueDelta, moveValueToEpochNano);
  return ((epochNanoProgress2, epochNano0, epochNano1, sign) => sign > 0 ? epochNano0 <= epochNanoProgress2 && epochNanoProgress2 <= epochNano1 : epochNano1 <= epochNanoProgress2 && epochNanoProgress2 <= epochNano0)(epochNanoProgress, unitWindow._, unitWindow.ee, Math.sign(valueDelta)) || (unitWindow = computeRelativeUnitWindow(startValue + valueDelta, valueDelta, moveValueToEpochNano)), unitWindow;
}
function computeRelativeUnitWindow(startValue, valueDelta, moveValueToEpochNano) {
  const endValue = startValue + valueDelta;
  return {
    me: startValue,
    qe: endValue,
    _: moveValueToEpochNano(startValue),
    ee: moveValueToEpochNano(endValue)
  };
}
function computeEpochNanoFrac(epochNanoProgress, epochNano0, epochNano1) {
  const denomBig = epochNano1 - epochNano0;
  const numeratorBig = epochNanoProgress - epochNano0;
  if (!numeratorBig) {
    return 0;
  }
  const absNumerator = numeratorBig < 0n ? -numeratorBig : numeratorBig;
  const absDenom = denomBig < 0n ? -denomBig : denomBig;
  const fracSign = compareBigInts(numeratorBig, 0n) === compareBigInts(denomBig, 0n) ? 1 : -1;
  return compareBigInts(absNumerator, absDenom) <= 0 ? absNumerator === absDenom ? fracSign : fabricateNearHalfFraction(compareBigInts(2n * absNumerator, absDenom), fracSign) : Number(numeratorBig) / Number(denomBig);
}
function createEpochNanoSlots(epochNano) {
  return {
    epochNanoseconds: epochNano
  };
}
function createZonedEpochNanoSlots(epochNano, timeZone, calendar2) {
  return {
    calendar: calendar2,
    timeZone,
    epochNanoseconds: epochNano
  };
}
function createDateTimeSlots(isoDateTime, calendar2) {
  return pluckProps(timeFieldNamesAsc, isoDateTime, createDateSlots(isoDateTime, calendar2));
}
function createDateSlots(isoDate, calendar2) {
  return pluckProps(calendarDateFieldNamesAsc, isoDate, {
    calendar: calendar2
  });
}
function createTimeSlots(time) {
  return pluckProps(timeFieldNamesAsc, time);
}
function createDurationSlots(durationFields) {
  return pluckProps(durationFieldNamesAsc, durationFields, {
    sign: computeDurationSign(durationFields)
  });
}
function roundZonedEpochSlotsToUnit(slots, smallestUnit, roundingInc, roundingMode) {
  return createZonedEpochNanoSlots(6 === smallestUnit ? roundZonedEpochToDay(slots, roundingMode) : roundZonedEpochToTime(slots, smallestUnit, roundingInc, roundingMode), slots.timeZone, slots.calendar);
}
function computeZonedHoursInDay(slots) {
  const [epochNano0, epochNano1] = computeZonedDayEpochInterval(slots);
  return Number(epochNano1 - epochNano0) / nanoInHour2;
}
function computeZonedStartOfDay(slots) {
  const { timeZone, calendar: calendar2 } = slots;
  return createZonedEpochNanoSlots(getStartOfDayInstantFor(timeZone, combineDateAndTime(zonedEpochSlotsToIso(slots), timeFieldDefaults)), timeZone, calendar2);
}
function roundRelativeDuration(durationFields, endEpochNano, largestUnit, smallestUnit, roundingInc, roundingMode, relativeOps, isZoned) {
  if (0 === smallestUnit && 1 === roundingInc) {
    return durationFields;
  }
  const sign = computeDurationSign(durationFields) || 1;
  const nudgeFunc = isUniformUnit(smallestUnit, isZoned) ? isZoned && smallestUnit < 6 && largestUnit >= 6 ? nudgeZonedTimeDuration : nudgeDayTimeDuration : nudgeRelativeDuration;
  let [roundedDurationFields, roundedEpochNano, grewBigUnit] = nudgeFunc(sign, durationFields, endEpochNano, largestUnit, smallestUnit, roundingInc, roundingMode, relativeOps);
  return grewBigUnit && 7 !== smallestUnit && (roundedDurationFields = ((durationFields2, endEpochNano2, largestUnit2, smallestUnit2, sign2, relativeOps2) => {
    for (let currentUnit = smallestUnit2 + 1; currentUnit <= largestUnit2; currentUnit++) {
      if (7 === currentUnit && 7 !== largestUnit2) {
        continue;
      }
      const baseDurationFields = clearDurationFields(currentUnit, durationFields2);
      baseDurationFields[durationFieldNamesAsc[currentUnit]] += sign2;
      const thresholdCompare = compareBigInts(endEpochNano2, moveRelativeMarkerToEpochNano(relativeOps2, baseDurationFields));
      if (thresholdCompare && thresholdCompare !== sign2) {
        break;
      }
      durationFields2 = baseDurationFields;
    }
    return durationFields2;
  })(roundedDurationFields, roundedEpochNano, largestUnit, Math.max(6, smallestUnit), sign, relativeOps)), roundedDurationFields;
}
function roundDayTimeDuration(durationFields, largestUnit, smallestUnit, roundingInc, roundingMode) {
  const roundedBigNano = roundBigNanoToInc(durationDayTimeToBigNano(durationFields), computeBigNanoInc(smallestUnit, roundingInc), roundingMode);
  return {
    ...durationFieldDefaults,
    ...nanoToDurationDayTimeFields(roundedBigNano, largestUnit)
  };
}
function roundDayTimeDurationByInc(durationFields, nanoInc, roundingMode) {
  const maxUnit = Math.max(Math.min(getMaxDurationUnit(durationFields), 6), 3);
  return nanoToDurationDayTimeFields(roundBigNanoToInc(durationDayTimeToBigNano(durationFields), BigInt(nanoInc), roundingMode), maxUnit);
}
function roundZonedEpochToDay(slots, roundingMode) {
  const [epochNano0, epochNano1] = computeZonedDayEpochInterval(slots);
  return roundZonedEpochToBounds(slots.epochNanoseconds, epochNano0, epochNano1, roundingMode);
}
function roundZonedEpochToTime(slots, smallestUnit, roundingInc, roundingMode) {
  if (0 === smallestUnit && 1 === roundingInc) {
    return slots.epochNanoseconds;
  }
  const isoDateTime = zonedEpochSlotsToIso(slots);
  return getInstantPreferringOffset(slots.timeZone, roundDateTimeToUnit(isoDateTime, smallestUnit, roundingInc, roundingMode), isoDateTime.offsetNanoseconds);
}
function roundDateTimeToUnit(isoDateTime, smallestUnit, roundingInc, roundingMode) {
  return roundDateTimeToInc(isoDateTime, computeNanoInc(smallestUnit, roundingInc), roundingMode, unitNanoMap[smallestUnit + 1]);
}
function roundTimeToUnit(timeFields, smallestUnit, roundingInc, roundingMode) {
  return roundTimeToInc(timeFields, computeNanoInc(smallestUnit, roundingInc), roundingMode, unitNanoMap[smallestUnit + 1]);
}
function roundDateTimeToInc(isoDateTime, nanoInc, roundingMode, spanNano) {
  const [roundedTimeFields, dayDelta] = roundTimeToInc(isoDateTime, nanoInc, roundingMode, spanNano);
  const roundedIsoDateTime = combineDateAndTime(moveDateByDays(isoDateTime, dayDelta), roundedTimeFields);
  return checkIsoDateTimeInBounds(roundedIsoDateTime), roundedIsoDateTime;
}
function roundTimeToInc(timeFields, nanoInc, roundingMode, spanNano = nanoInUtcDay) {
  const timeNano = timeFieldsToNano(timeFields);
  const remainderNano = timeNano % spanNano;
  return nanoToTimeAndDay(timeNano - remainderNano + roundNumberToInc(remainderNano, nanoInc, roundingMode));
}
function nudgeRelativeDuration(sign, durationFields, endEpochNano, _largestUnit, smallestUnit, roundingInc, roundingMode, relativeOps) {
  const smallestUnitFieldName = durationFieldNamesAsc[smallestUnit];
  const baseDurationFields = clearDurationFields(smallestUnit, durationFields);
  7 === smallestUnit && (durationFields = {
    ...durationFields,
    weeks: durationFields.weeks + Math.trunc(durationFields.days / 7)
  });
  const truncedVal = divTrunc(durationFields[smallestUnitFieldName], roundingInc) * roundingInc;
  const nudgeWindow = clampRelativeUnitValue(truncedVal, roundingInc * sign, (value) => (baseDurationFields[smallestUnitFieldName] = value, moveRelativeMarkerToEpochNano(relativeOps, baseDurationFields)), endEpochNano);
  const roundedVal = roundRelativeUnitWindow(nudgeWindow, endEpochNano, roundingInc, roundingMode);
  return baseDurationFields[smallestUnitFieldName] = roundedVal, [baseDurationFields, roundedVal === nudgeWindow.qe ? nudgeWindow.ee : nudgeWindow._, roundedVal !== truncedVal];
}
function nudgeZonedTimeDuration(sign, durationFields, _endEpochNano, _largestUnit, smallestUnit, roundingInc, roundingMode, relativeOps) {
  const timeNano = Number(durationTimeToBigNano(durationFields));
  const nanoInc = computeNanoInc(smallestUnit, roundingInc);
  let roundedTimeNano = roundNumberToInc(timeNano, nanoInc, roundingMode);
  const dateDurationFields = {
    ...durationFields,
    ...durationTimeFieldDefaults
  };
  const dayEpochNano0 = relativeOps.V(dateDurationFields);
  const dayEpochNano1 = relativeOps.V({
    ...dateDurationFields,
    days: dateDurationFields.days + sign
  });
  const daySpanNano = Number(dayEpochNano1 - dayEpochNano0);
  Math.sign(daySpanNano) !== sign && throwRangeError("Out-of-bounds TimeZone gap");
  const beyondDayNano = roundedTimeNano - daySpanNano;
  let dayDelta = 0;
  let nudgedEpochNano;
  beyondDayNano && Math.sign(beyondDayNano) !== sign ? nudgedEpochNano = dayEpochNano0 + BigInt(roundedTimeNano) : (dayDelta += sign, roundedTimeNano = roundNumberToInc(beyondDayNano, nanoInc, roundingMode), nudgedEpochNano = dayEpochNano1 + BigInt(roundedTimeNano));
  const durationTimeFields = nanoToDurationTimeFields(roundedTimeNano);
  return [{
    ...durationFields,
    ...durationTimeFields,
    days: durationFields.days + dayDelta
  }, nudgedEpochNano, Boolean(dayDelta)];
}
function nudgeDayTimeDuration(sign, durationFields, endEpochNano, largestUnit, smallestUnit, roundingInc, roundingMode) {
  const bigNano = durationDayTimeToBigNano(durationFields);
  const roundedBigNano = roundBigNanoToInc(bigNano, computeBigNanoInc(smallestUnit, roundingInc), roundingMode);
  const nanoDiff = roundedBigNano - bigNano;
  const expandedBigUnit = Math.sign(Number(roundedBigNano / bigNanoInUtcDay) - Number(bigNano / bigNanoInUtcDay)) === sign;
  const roundedDayTimeFields = nanoToDurationDayTimeFields(roundedBigNano, Math.min(largestUnit, 6));
  return [{
    ...durationFields,
    ...roundedDayTimeFields
  }, endEpochNano + nanoDiff, expandedBigUnit];
}
function computeZonedDayEpochInterval(slots) {
  const { timeZone } = slots;
  const isoDateTime0 = combineDateAndTime(zonedEpochSlotsToIso(slots), timeFieldDefaults);
  const isoDateTime1 = combineDateAndTime(moveDateByDays(isoDateTime0, 1), timeFieldDefaults);
  return [getStartOfDayInstantFor(timeZone, isoDateTime0), getStartOfDayInstantFor(timeZone, isoDateTime1)];
}
function roundZonedEpochToBounds(epochNano, epochNano0, epochNano1, roundingMode) {
  return roundWithMode(computeEpochNanoFrac(epochNano < epochNano1 ? epochNano : epochNano1 - 1n, epochNano0, epochNano1), roundingMode) ? epochNano1 : epochNano0;
}
function roundToMinute(offsetNano) {
  return roundNumberToInc(offsetNano, nanoInMinute2, 7);
}
function roundBigNanoToInc(bigNano, bigNanoInc, roundingMode) {
  return roundBigNanoToIncWithTail(bigNano, bigNanoInc, roundingMode, bigNano / bigNanoInc % 2n);
}
function roundBigNanoToDayOriginInc(bigNano, bigNanoInc, roundingMode) {
  const [day, timeNano] = divModFloorBigInt(bigNano, bigNanoInUtcDay);
  const dayOriginNano = day * bigNanoInUtcDay;
  return dayOriginNano + roundBigNanoToIncWithTail(timeNano, bigNanoInc, roundingMode, dayOriginNano / bigNanoInc + timeNano / bigNanoInc & 1n);
}
function roundBigNanoToIncWithTail(bigNano, bigNanoInc, roundingMode, quotientTail) {
  const quotient2 = bigNano / bigNanoInc;
  const remainder = bigNano % bigNanoInc;
  let fraction = 0;
  remainder && (fraction = fabricateNearHalfFraction(compareBigInts(2n * (remainder < 0n ? -remainder : remainder), bigNanoInc), Math.sign(Number(remainder))));
  const roundedTail = roundWithMode(Number(quotientTail) + fraction, roundingMode);
  return (quotient2 - quotientTail + BigInt(roundedTail)) * bigNanoInc;
}
function computeNanoInc(smallestUnit, roundingInc) {
  return unitNanoMap[smallestUnit] * roundingInc;
}
function computeBigNanoInc(smallestUnit, roundingInc) {
  return BigInt(unitNanoMap[smallestUnit]) * BigInt(roundingInc);
}
var zonedEpochSlotsToIso = /* @__PURE__ */ memoize(_zonedEpochSlotsToIso, WeakMap);
function _zonedEpochSlotsToIso(slots) {
  const { epochNanoseconds, timeZone } = slots;
  const offsetNanoseconds = timeZone.B(epochNanoseconds);
  return {
    ...epochNanoToIsoDateTime(epochNanoseconds + BigInt(offsetNanoseconds)),
    offsetNanoseconds
  };
}
function getInstantPreferringOffset(timeZone, isoDateTime, offsetNano) {
  return getMatchingInstantFor(timeZone, isoDateTime, offsetNano, 2, 0);
}
function getMatchingInstantFor(timeZone, isoDateTime, offsetNano, offsetDisambig = 0, epochDisambig = 0, epochFuzzy, hasZ) {
  if (hasZ || void 0 !== offsetNano && 1 === offsetDisambig) {
    return isoDateTimeAndOffsetToEpochNano(isoDateTime, offsetNano || 0);
  }
  const possibleEpochNanos = timeZone.N(isoDateTime);
  if (void 0 !== offsetNano && 3 !== offsetDisambig) {
    checkIsoDateInBounds(isoDateTime, 0);
    const matchingEpochNano = ((possibleEpochNanos2, isoDateTime2, offsetNano2, fuzzy) => {
      const zonedEpochNano = isoDateTimeToEpochNano(isoDateTime2);
      fuzzy && (offsetNano2 = roundToMinute(offsetNano2));
      for (const possibleEpochNano of possibleEpochNanos2) {
        let possibleOffsetNano = Number(zonedEpochNano - possibleEpochNano);
        if (fuzzy && (possibleOffsetNano = roundToMinute(possibleOffsetNano)), possibleOffsetNano === offsetNano2) {
          return possibleEpochNano;
        }
      }
    })(possibleEpochNanos, isoDateTime, offsetNano, epochFuzzy);
    if (void 0 !== matchingEpochNano) {
      return matchingEpochNano;
    }
    0 === offsetDisambig && throwRangeError("Invalid TimeZone offset");
  }
  return getSingleInstantFor(timeZone, isoDateTime, epochDisambig, possibleEpochNanos);
}
function getSingleInstantFor(timeZone, isoDateTime, disambig = 0, possibleEpochNanos = timeZone.N(isoDateTime)) {
  if (1 === possibleEpochNanos.length) {
    return possibleEpochNanos[0];
  }
  if (1 === disambig && throwRangeError("Ambiguous offset"), possibleEpochNanos.length) {
    return possibleEpochNanos[3 === disambig ? 1 : 0];
  }
  const zonedEpochNano = isoDateTimeToEpochNano(isoDateTime);
  const gapNano = ((timeZone2, zonedEpochNano2) => {
    const startOffsetNano = timeZone2.B(zonedEpochNano2 - bigNanoInUtcDay);
    return ((gapNano2) => (gapNano2 > nanoInUtcDay && throwRangeError("Out-of-bounds TimeZone gap"), gapNano2))(timeZone2.B(zonedEpochNano2 + bigNanoInUtcDay) - startOffsetNano);
  })(timeZone, zonedEpochNano);
  const shiftedIsoDateTime = epochNanoToIsoDateTime(zonedEpochNano + BigInt(gapNano * (2 === disambig ? -1 : 1)));
  return (possibleEpochNanos = timeZone.N(shiftedIsoDateTime))[2 === disambig ? 0 : possibleEpochNanos.length - 1];
}
function getStartOfDayInstantFor(timeZone, isoDateTime) {
  const possibleEpochNanos = timeZone.N(isoDateTime);
  if (possibleEpochNanos.length) {
    return possibleEpochNanos[0];
  }
  const zonedEpochNanoDayBefore = isoDateTimeToEpochNano(isoDateTime) - bigNanoInUtcDay;
  return timeZone.C(zonedEpochNanoDayBefore, 1);
}
function moveYearMonth(calendar2, isoDate, durationSlots, overflow = 0) {
  const subMonthUnit = getMaxDurationUnit(durationSlots, 7);
  durationSlots[durationFieldNamesAsc[subMonthUnit]] && clampEntity("unit", subMonthUnit, 8, 9, 1, durationFieldNamesAsc);
  const first = checkIsoDateInBounds(moveToStartOfMonth(calendar2, isoDate));
  return moveToStartOfMonth(calendar2, moveDate(calendar2, first, durationSlots, overflow));
}
function moveZonedEpochSlots(slots, durationFields, overflow = 0) {
  const { calendar: calendar2, epochNanoseconds: epochNano, timeZone } = slots;
  const timeOnlyNano = durationTimeToBigNano(durationFields);
  let movedEpochNano = epochNano;
  if (durationHasDateParts(durationFields)) {
    const isoDateTime = zonedEpochSlotsToIso(slots);
    movedEpochNano = getSingleInstantFor(timeZone, combineDateAndTime(moveDate(calendar2, isoDateTime, {
      ...durationFields,
      ...durationTimeFieldDefaults
    }, overflow), isoDateTime)) + timeOnlyNano;
  } else {
    movedEpochNano += timeOnlyNano;
  }
  return {
    ...slots,
    epochNanoseconds: checkEpochNanoInBounds(movedEpochNano)
  };
}
function moveDateTime(calendar2, isoDateTime, durationFields, overflow = 0) {
  const [movedTimeFields, dayDelta] = moveTime(isoDateTime, durationFields);
  return checkIsoDateTimeInBounds(combineDateAndTime(moveDate(calendar2, isoDateTime, {
    ...durationFields,
    ...durationTimeFieldDefaults,
    days: durationFields.days + dayDelta
  }, overflow), movedTimeFields));
}
function moveTime(timeFields, durationFields) {
  return moveTimeByNano(timeFields, durationTimeToBigNano(durationFields));
}
function moveEpochNano(epochNano, durationFields) {
  return moveEpochNanoByNano(epochNano, (clampEntity("unit", getMaxDurationUnit(fields = durationFields), 0, 5, 1, durationFieldNamesAsc), durationTimeToBigNano(fields)));
  var fields;
}
function moveDate(calendar2, isoDate, durationFields, overflow = 0) {
  let { years, months: months2, weeks, days } = durationFields;
  let movedIsoDate;
  if (days += Number(durationTimeToBigNano(durationFields) / bigNanoInUtcDay), years || months2) {
    movedIsoDate = moveDateByCalendarUnits(calendar2, isoDate, years, months2, overflow);
  } else {
    if (!weeks && !days) {
      return isoDate;
    }
    movedIsoDate = isoDate;
  }
  return (weeks || days) && (movedIsoDate = moveDateByDays(movedIsoDate, 7 * weeks + days)), checkIsoDateInBounds(movedIsoDate);
}
function moveToStartOfMonth(calendar2, isoDate) {
  return moveDateByDays(isoDate, 1 - computeCalendarDateFields(calendar2, isoDate).day);
}
function moveDateByCalendarUnits(calendar2, isoDate, years, months2, overflow) {
  const dateParts = computeCalendarDateFields(calendar2, isoDate);
  let { year, month, day } = dateParts;
  if (years) {
    const [monthCodeNumber, isLeapMonth] = computeCalendarMonthCodeParts(calendar2, year, month);
    year += years, month = clampEntity("month", resolveMonthInMovedYear(calendar2, year, monthCodeNumber, isLeapMonth, overflow), 1, computeCalendarMonthsInYearForYear(calendar2, year), overflow);
  }
  if (months2) {
    const yearMonthParts = addCalendarMonths(calendar2, year, month, months2);
    ({ year, month } = yearMonthParts);
  }
  return day = clampEntity("day", day, 1, computeCalendarDaysInMonthForYearMonth(calendar2, year, month), overflow), computeCalendarIsoFieldsFromParts(calendar2, year, month, day);
}
function addCalendarMonths(calendar2, year, month, monthDelta) {
  return calendar2 ? calendar2.ne(year, month, monthDelta) : addIsoMonths(year, month, monthDelta);
}
function resolveMonthInMovedYear(calendar2, year, monthCodeNumber, isLeapMonth, overflow) {
  const targetLeapMonth = calendar2 ? calendar2.q(year) : void 0;
  if (isLeapMonth) {
    const leapMonthMeta = calendar2 ? calendar2.l : void 0;
    if (void 0 !== targetLeapMonth && (leapMonthMeta < 0 || targetLeapMonth === monthCodeNumber + 1)) {
      return targetLeapMonth;
    }
    if (1 === overflow && throwRangeError(invalidLeapMonth), leapMonthMeta < 0) {
      return -leapMonthMeta;
    }
  }
  return monthCodeNumberToMonth(monthCodeNumber, 0, targetLeapMonth);
}
function moveTimeByNano(timeFields, durationBigNano) {
  const durDays = Number(durationBigNano / bigNanoInUtcDay);
  const durTimeNano = Number(durationBigNano % bigNanoInUtcDay);
  const [newTimeFields, overflowDays] = nanoToTimeAndDay(timeFieldsToNano(timeFields) + durTimeNano);
  return [newTimeFields, durDays + overflowDays];
}
function moveEpochNanoByNano(epochNano, deltaNano) {
  return checkEpochNanoInBounds(epochNano + deltaNano);
}
function moveDateByDays(isoDate, days) {
  return days ? epochDaysToIsoDate(isoDateToEpochDays(isoDate) + days) : isoDate;
}
function getCommonCalendar(a, b) {
  return checkCalendarIdsMatch(getCalendarSlotId(a), getCalendarSlotId(b)), a;
}
function checkCalendarIdsMatch(calendarId0, calendarId1) {
  calendarId0 !== calendarId1 && throwRangeError(((calendarId02, calendarId12) => `Mismatching calendars: ${calendarId02} and ${calendarId12}`)(calendarId0, calendarId1));
}
function getCommonTimeZone(a, b) {
  return a.m !== b.m && throwRangeError(`Mismatching time zones: ${a.id} and ${b.id}`), a;
}
function getZonedTimeZoneId(slots) {
  return slots.timeZone.id;
}
function diffZonedDateTimesRounded(calendar2, startZoned, endZoned, largestUnit, smallestUnit, roundingInc, roundingMode) {
  return largestUnit < 6 ? diffEpochNanosRounded(startZoned.epochNanoseconds, endZoned.epochNanoseconds, largestUnit, smallestUnit, roundingInc, roundingMode) : ((calendar3, startZoned2, endZoned2, largestUnit2, smallestUnit2, roundingInc2, roundingMode2) => {
    const timeZone = getCommonTimeZone(startZoned2.timeZone, endZoned2.timeZone);
    const endEpochNano = endZoned2.epochNanoseconds;
    if (endEpochNano === startZoned2.epochNanoseconds) {
      return durationFieldDefaults;
    }
    let durationFields;
    return durationFields = diffZonedEpochsExact(timeZone, calendar3, startZoned2, endZoned2, largestUnit2), durationFields = roundRelativeDuration(durationFields, endEpochNano, largestUnit2, smallestUnit2, roundingInc2, roundingMode2, createZonedRelativeOps(calendar3, timeZone, startZoned2), 1), durationFields;
  })(calendar2, startZoned, endZoned, largestUnit, smallestUnit, roundingInc, roundingMode);
}
function diffDateTimesRounded(calendar2, startIsoDateTime, endIsoDateTime, largestUnit, smallestUnit, roundingInc, roundingMode) {
  return largestUnit <= 6 ? diffEpochNanosRounded(isoDateTimeToEpochNano(startIsoDateTime), isoDateTimeToEpochNano(endIsoDateTime), largestUnit, smallestUnit, roundingInc, roundingMode) : ((calendar3, startIsoDateTime2, endIsoDateTime2, largestUnit2, smallestUnit2, roundingInc2, roundingMode2) => {
    const endEpochNano = isoDateTimeToEpochNano(endIsoDateTime2);
    const sign = compareBigInts(endEpochNano, isoDateTimeToEpochNano(startIsoDateTime2));
    if (!sign) {
      return durationFieldDefaults;
    }
    let durationFields;
    return durationFields = diffDateTimesBig(calendar3, startIsoDateTime2, endIsoDateTime2, sign, largestUnit2), durationFields = roundRelativeDuration(durationFields, endEpochNano, largestUnit2, smallestUnit2, roundingInc2, roundingMode2, ((calendar4, origin) => ({
      re: isoDateTimeToEpochNano(origin),
      V: (duration) => isoDateTimeToEpochNano(combineDateAndTime(moveDate(calendar4, origin, duration), origin))
    }))(calendar3, startIsoDateTime2)), durationFields;
  })(calendar2, startIsoDateTime, endIsoDateTime, largestUnit, smallestUnit, roundingInc, roundingMode);
}
function diffYearMonthsRounded(calendar2, startIsoDate, endIsoDate, largestUnit, smallestUnit, roundingInc, roundingMode) {
  const firstOfMonth0 = moveToStartOfMonth(calendar2, startIsoDate);
  const firstOfMonth1 = moveToStartOfMonth(calendar2, endIsoDate);
  return compareIsoDates(firstOfMonth0, firstOfMonth1) ? diffDateCalendarUnitsRounded(calendar2, checkIsoDateInBounds(firstOfMonth0), checkIsoDateInBounds(firstOfMonth1), largestUnit, smallestUnit, roundingInc, roundingMode, 8) : durationFieldDefaults;
}
function diffDatesRounded(calendar2, startIsoDate, endIsoDate, largestUnit, smallestUnit, roundingInc, roundingMode, smallestPrecision = 6) {
  return 6 === largestUnit ? diffEpochNanosRounded(isoDateToEpochNano(startIsoDate), isoDateToEpochNano(endIsoDate), largestUnit, smallestUnit, roundingInc, roundingMode) : diffDateCalendarUnitsRounded(calendar2, startIsoDate, endIsoDate, largestUnit, smallestUnit, roundingInc, roundingMode, smallestPrecision);
}
function diffTimesRounded(plainTimeSlots0, plainTimeSlots1, largestUnit, smallestUnit, roundingInc, roundingMode) {
  const timeDiffNano = roundNumberToInc(timeFieldsToNano(plainTimeSlots1) - timeFieldsToNano(plainTimeSlots0), computeNanoInc(smallestUnit, roundingInc), roundingMode);
  return {
    ...durationFieldDefaults,
    ...nanoToDurationTimeFields(timeDiffNano, largestUnit)
  };
}
function diffDateCalendarUnitsRounded(calendar2, startIsoDate, endIsoDate, largestUnit, smallestUnit, roundingInc, roundingMode, smallestPrecision = 6) {
  const endEpochNano = isoDateToEpochNano(endIsoDate);
  if (!compareIsoDates(startIsoDate, endIsoDate)) {
    return durationFieldDefaults;
  }
  let durationFields;
  return durationFields = diffCalendarDates(calendar2, startIsoDate, endIsoDate, largestUnit), smallestUnit === smallestPrecision && 1 === roundingInc || (durationFields = roundRelativeDuration(durationFields, endEpochNano, largestUnit, smallestUnit, roundingInc, roundingMode, createDateRelativeOps(calendar2, startIsoDate))), durationFields;
}
function diffEpochNanosRounded(startEpochNano, endEpochNano, largestUnit, smallestUnit, roundingInc, roundingMode) {
  return {
    ...durationFieldDefaults,
    ...nanoToDurationDayTimeFields(roundBigNanoToInc(endEpochNano - startEpochNano, computeBigNanoInc(smallestUnit, roundingInc), roundingMode), largestUnit)
  };
}
function diffZonedEpochsExact(timeZone, calendar2, startZoned, endZoned, largestUnit) {
  return largestUnit < 6 ? {
    ...durationFieldDefaults,
    ...nanoToDurationDayTimeFields(endZoned.epochNanoseconds - startZoned.epochNanoseconds, largestUnit)
  } : ((timeZone2, startZoned2, endZoned2) => {
    const sign = compareBigInts(endZoned2.epochNanoseconds, startZoned2.epochNanoseconds);
    if (!sign) {
      return durationFieldDefaults;
    }
    if (!compareIsoDates(zonedEpochSlotsToIso(startZoned2), zonedEpochSlotsToIso(endZoned2))) {
      return {
        ...durationFieldDefaults,
        ...nanoToDurationDayTimeFields(endZoned2.epochNanoseconds - startZoned2.epochNanoseconds, 5)
      };
    }
    const [startIsoDateTime, endIsoDate, remainderNano] = prepareZonedEpochDiff(timeZone2, startZoned2, endZoned2, sign);
    return {
      ...(start = startIsoDateTime, end = endIsoDate, diffCalendarDates(calendar2, start, end, largestUnit)),
      ...nanoToDurationTimeFields(remainderNano)
    };
    var start, end;
  })(timeZone, startZoned, endZoned);
}
function diffDateTimesExact(calendar2, startIsoDateTime, endIsoDateTime, largestUnit) {
  const startEpochNano = isoDateTimeToEpochNano(startIsoDateTime);
  const endEpochNano = isoDateTimeToEpochNano(endIsoDateTime);
  const sign = compareBigInts(endEpochNano, startEpochNano);
  return sign ? largestUnit <= 6 ? {
    ...durationFieldDefaults,
    ...nanoToDurationDayTimeFields(endEpochNano - startEpochNano, largestUnit)
  } : diffDateTimesBig(calendar2, startIsoDateTime, endIsoDateTime, sign, largestUnit) : durationFieldDefaults;
}
function diffDateTimesBig(calendar2, startIsoDateTime, endIsoDateTime, sign, largestUnit) {
  let diffEndDate = endIsoDateTime;
  let timeNano = timeFieldsToNano(endIsoDateTime) - timeFieldsToNano(startIsoDateTime);
  return Math.sign(timeNano) === -sign && (diffEndDate = moveDateByDays(endIsoDateTime, -sign), timeNano += nanoInUtcDay * sign), {
    ...diffCalendarDates(calendar2, startIsoDateTime, diffEndDate, largestUnit),
    ...nanoToDurationTimeFields(timeNano)
  };
}
function prepareZonedEpochDiff(timeZone, startZoned, endZoned, sign) {
  const startIsoDate = zonedEpochSlotsToIso(startZoned);
  const endIsoDate = zonedEpochSlotsToIso(endZoned);
  const endEpochNano = endZoned.epochNanoseconds;
  let dayCorrection = 0;
  const timeDiffNano = timeFieldsToNano(endIsoDate) - timeFieldsToNano(startIsoDate);
  Math.sign(timeDiffNano) === -sign && dayCorrection++;
  const maxDayCorrection = sign > 0 ? 2 : 1;
  for (; ; dayCorrection++) {
    const midIsoDate = moveDateByDays(endIsoDate, dayCorrection * -sign);
    const midEpochNano = getSingleInstantFor(timeZone, combineDateAndTime(midIsoDate, startIsoDate));
    if (dayCorrection === maxDayCorrection || compareBigInts(endEpochNano, midEpochNano) !== -sign) {
      return [startIsoDate, midIsoDate, Number(endEpochNano - midEpochNano)];
    }
  }
}
function diffCalendarDates(calendar2, startIsoDate, endIsoDate, largestUnit) {
  if (largestUnit <= 7) {
    return ((asWeeks, start, end) => {
      const days2 = countIsoDays(start, end);
      return asWeeks ? {
        ...durationFieldDefaults,
        weeks: divTrunc(days2, 7),
        days: modTrunc(days2, 7)
      } : {
        ...durationFieldDefaults,
        days: days2
      };
    })(7 === largestUnit, startIsoDate, endIsoDate);
  }
  const sign = compareIsoDates(endIsoDate, startIsoDate);
  let years = 0;
  let months2 = 0;
  let days = 0;
  if (sign) {
    const { year: year0, month: month0, day: day0 } = computeCalendarDateFields(calendar2, startIsoDate);
    const { year: year1, month: month1, day: day1 } = computeCalendarDateFields(calendar2, endIsoDate);
    const dayOrder = compareNumbers(day0, day1);
    let movedMonth = month0;
    if (9 === largestUnit && (years = year1 - year0)) {
      const [monthCodeNumber0, isLeapMonth0] = computeCalendarMonthCodeParts(calendar2, year0, month0);
      const [monthCodeNumber1, isLeapMonth1] = computeCalendarMonthCodeParts(calendar2, year1, month1);
      movedMonth = resolveMonthInMovedYear(calendar2, year1, monthCodeNumber0, isLeapMonth0, 0), (sign * (compareNumbers(2 * monthCodeNumber0 + Number(isLeapMonth0), 2 * monthCodeNumber1 + Number(isLeapMonth1)) || dayOrder) > 0 || sign * (compareNumbers(movedMonth, month1) || dayOrder) > 0) && (years -= sign, movedMonth = resolveMonthInMovedYear(calendar2, year0 + years, monthCodeNumber0, isLeapMonth0, 0));
    }
    months2 = (calendar2 ? calendar2.he(year0 + years, movedMonth, year1, month1) : diffIsoMonthSlots(year0 + years, movedMonth, year1, month1)) - (sign * dayOrder > 0 ? sign : 0), days = countIsoDays(years || months2 ? moveDateByCalendarUnits(calendar2, startIsoDate, years, months2, 0) : startIsoDate, endIsoDate);
  }
  return {
    ...durationFieldDefaults,
    years,
    months: months2,
    days
  };
}
function compareIsoDates(isoDate0, isoDate1) {
  return compareNumbers(isoDate0.year, isoDate1.year) || compareNumbers(isoDate0.month, isoDate1.month) || compareNumbers(isoDate0.day, isoDate1.day);
}
function countIsoDays(startIsoDate, endIsoDate) {
  return isoDateToEpochDays(endIsoDate) - isoDateToEpochDays(startIsoDate);
}
function spanRelativeDuration(relativeToSlots, durationFields, largestUnit) {
  return isZonedEpochSlots(relativeToSlots) ? ((relativeToSlots2, durationFields2, largestUnit2) => {
    const { calendar: calendar2, timeZone } = relativeToSlots2;
    const endSlots = moveZonedEpochSlots(relativeToSlots2, durationFields2);
    return [diffZonedEpochsExact(timeZone, calendar2, relativeToSlots2, endSlots, largestUnit2), endSlots.epochNanoseconds, createZonedRelativeOps(calendar2, timeZone, relativeToSlots2)];
  })(relativeToSlots, durationFields, largestUnit) : ((relativeToSlots2, durationFields2, largestUnit2) => {
    const { calendar: calendar2 } = relativeToSlots2;
    const origin = checkIsoDateTimeInBounds(combineDateAndTime(relativeToSlots2, timeFieldDefaults));
    const end = moveDateTime(calendar2, origin, durationFields2);
    return [diffDateTimesExact(calendar2, origin, end, largestUnit2), isoDateTimeToEpochNano(end), createDateRelativeOps(calendar2, relativeToSlots2)];
  })(relativeToSlots, durationFields, largestUnit);
}
function countDateDurationDays(relativeToSlots, durationFields) {
  return durationFields.days + isoDateToEpochDays(moveDate(relativeToSlots.calendar, relativeToSlots, {
    ...durationFields,
    ...durationTimeFieldDefaults,
    days: 0
  })) - isoDateToEpochDays(relativeToSlots);
}
function moveRelativeMarkerToEpochNano(relativeOps, dateDuration) {
  return durationHasDateParts(dateDuration) ? relativeOps.V(dateDuration) : relativeOps.re;
}
function createZonedRelativeOps(calendar2, timeZone, slots) {
  const origin = zonedEpochSlotsToIso(slots);
  return {
    re: slots.epochNanoseconds,
    V: (duration) => getSingleInstantFor(timeZone, combineDateAndTime(moveDate(calendar2, origin, duration), origin))
  };
}
function createDateRelativeOps(calendar2, origin) {
  return {
    re: isoDateToEpochNano(origin),
    V: (duration) => isoDateToEpochNano(moveDate(calendar2, origin, duration))
  };
}
function isZonedEpochSlots(slots) {
  return "timeZone" in slots;
}
function isUniformUnit(unit, isZoned) {
  return unit <= 6 - (isZoned ? 1 : 0);
}
function nanoToGivenFields(nano, largestUnit, fieldNames) {
  const fields = {};
  for (let unit = largestUnit; unit >= 0; unit--) {
    const divisor = unitNanoMap[unit];
    fields[fieldNames[unit]] = divTrunc(nano, divisor), nano = modTrunc(nano, divisor);
  }
  return fields;
}
var maxDurationSeconds = 2 ** 53;
function addDurationsWithoutRelativeTo(doSubtract, slots, otherSlots) {
  const maxUnit = Math.max(getMaxDurationUnit(slots), getMaxDurationUnit(otherSlots));
  return clampEntity("unit", maxUnit, 0, 6, 1, durationFieldNamesAsc), ((doSubtract2, slots2, otherSlots2, maxUnit2) => createDurationSlots(validateDurationFields(((a, b, largestUnit, doSubtract3) => {
    const combined = durationDayTimeToBigNano(a) + durationDayTimeToBigNano(b) * BigInt(doSubtract3 ? -1 : 1);
    return Number.isFinite(Number(combined / bigNanoInUtcDay)) || throwRangeError(outOfBoundsDate), {
      ...durationFieldDefaults,
      ...nanoToDurationDayTimeFields(combined, largestUnit)
    };
  })(slots2, otherSlots2, maxUnit2, doSubtract2))))(doSubtract, slots, otherSlots, maxUnit);
}
function roundDuration(refineRelativeTo, slots, options) {
  const durationLargestUnit = getMaxDurationUnit(slots);
  const [largestUnit, smallestUnit, roundingInc, roundingMode, relativeToSlots] = ((options2, defaultLargestUnit, refineRelativeTo2) => {
    options2 = normalizeOptionsOrString(options2, smallestUnitStr);
    let largestUnit2 = coerceLargestUnit(options2);
    const relativeToInternals = refineRelativeTo2(options2.relativeTo);
    let roundingInc2 = coerceRoundingIncInteger(options2);
    const roundingMode2 = coerceRoundingMode(options2, 7);
    let smallestUnit2 = coerceSmallestUnit(options2);
    return void 0 === largestUnit2 && void 0 === smallestUnit2 && throwRangeError("Required smallestUnit or largestUnit"), null == smallestUnit2 && (smallestUnit2 = 0), null == largestUnit2 && (largestUnit2 = Math.max(smallestUnit2, defaultLargestUnit)), checkLargestSmallestUnit(largestUnit2, smallestUnit2), roundingInc2 = validateRoundingInc(roundingInc2, smallestUnit2, 1), roundingInc2 > 1 && smallestUnit2 > 5 && largestUnit2 !== smallestUnit2 && throwRangeError("For calendar units with roundingIncrement > 1, use largestUnit = smallestUnit"), [largestUnit2, smallestUnit2, roundingInc2, roundingMode2, relativeToInternals];
  })(options, durationLargestUnit, refineRelativeTo);
  if (!relativeToSlots && Math.max(durationLargestUnit, largestUnit) <= 6) {
    return createDurationSlots(validateDurationFields(roundDayTimeDuration(slots, largestUnit, smallestUnit, roundingInc, roundingMode)));
  }
  relativeToSlots || throwRangeError("Missing relativeTo");
  const isZoned = isZonedEpochSlots(relativeToSlots);
  if (!slots.sign && (!isZoned || largestUnit < 6)) {
    return slots;
  }
  const [balancedDuration, endEpochNano, relativeOps] = spanRelativeDuration(relativeToSlots, slots, Math.max(largestUnit, 3));
  return createDurationSlots(largestUnit < 3 ? roundDayTimeDuration(balancedDuration, largestUnit, smallestUnit, roundingInc, roundingMode) : roundRelativeDuration(balancedDuration, endEpochNano, largestUnit, smallestUnit, roundingInc, roundingMode, relativeOps, isZoned));
}
function absDuration(slots) {
  return -1 === slots.sign ? negateDuration(slots) : slots;
}
function negateDuration(slots) {
  return createDurationSlots(negateDurationFields(slots));
}
function negateDurationFields(fields) {
  const res = {};
  for (const fieldName of durationFieldNamesAsc) {
    res[fieldName] = -1 * fields[fieldName] || 0;
  }
  return res;
}
function computeDurationSign(fields, fieldNames = durationFieldNamesAsc) {
  let sign = 0;
  for (const fieldName of fieldNames) {
    const fieldSign = Math.sign(fields[fieldName]);
    fieldSign && (sign && sign !== fieldSign && throwRangeError("Cannot mix duration signs"), sign = fieldSign);
  }
  return sign;
}
function validateDurationFields(fields) {
  for (const calendarUnit of durationCalendarFieldNamesAsc) {
    validateDurationCalendarUnit(calendarUnit, fields[calendarUnit]);
  }
  return validateDurationDayTime(fields), fields;
}
function validateDurationDayTime(fields) {
  const bigNano = durationDayTimeToBigNano(fields);
  return validateDurationTimeUnit(Number(bigNano / bigNanoInSec)), bigNano;
}
function validateDurationCalendarUnit(unit, value) {
  return clampEntity(unit, value, -4294967295, 4294967295, 1);
}
function validateDurationTimeUnit(n) {
  Number.isSafeInteger(n) || throwRangeError("Out-of-bounds duration");
}
function durationDayTimeToBigNano(fields) {
  return BigInt(fields.days) * bigNanoInUtcDay + durationTimeToBigNano(fields);
}
function durationTimeToBigNano(fields) {
  return BigInt(fields.hours) * bigNanoInHour + BigInt(fields.minutes) * bigNanoInMinute + durationSubMinuteToBigNano(fields);
}
function durationSubMinuteToBigNano(fields) {
  return BigInt(fields.seconds) * bigNanoInSec + BigInt(fields.milliseconds) * bigNanoInMilli + BigInt(fields.microseconds) * bigNanoInMicro + BigInt(fields.nanoseconds);
}
function nanoToDurationDayTimeFields(bigNano, largestUnit = 6) {
  const days = Number(bigNano / bigNanoInUtcDay);
  const timeNano = Number(bigNano % bigNanoInUtcDay);
  const unitNano = unitNanoMap[largestUnit];
  const largestUnitVal = largestUnit <= 3 ? Number(bigNano / BigInt(unitNano)) : days * (nanoInUtcDay / unitNano) + divTrunc(timeNano, unitNano);
  Number.isFinite(largestUnitVal) || throwRangeError(outOfBoundsDate), largestUnit <= 3 && Math.abs(largestUnitVal) / (nanoInSec2 / unitNanoMap[largestUnit]) >= maxDurationSeconds && throwRangeError(outOfBoundsDate);
  const dayTimeFields = nanoToGivenFields(timeNano, largestUnit, durationFieldNamesAsc);
  return dayTimeFields[durationFieldNamesAsc[largestUnit]] = largestUnitVal, dayTimeFields;
}
function nanoToDurationTimeFields(nano, largestUnit = 5) {
  return nanoToGivenFields(nano, largestUnit, durationFieldNamesAsc);
}
function durationHasDateParts(fields) {
  return Boolean(computeDurationSign(fields, durationDateFieldNamesAsc));
}
function getMaxDurationUnit(fields, unit = 9) {
  for (; unit > 0 && !fields[durationFieldNamesAsc[unit]]; unit--) {
  }
  return unit;
}
function compareZonedEpochSlots(zonedEpochSlots0, zonedEpochSlots1) {
  return compareBigInts(zonedEpochSlots0.epochNanoseconds, zonedEpochSlots1.epochNanoseconds);
}
function compareDurations(refineRelativeTo, durationSlots0, durationSlots1, options) {
  const relativeToSlots = refineRelativeTo(normalizeOptions(options).relativeTo);
  const maxUnit = Math.max(getMaxDurationUnit(durationSlots0), getMaxDurationUnit(durationSlots1));
  if (allPropsEqual(durationFieldNamesAsc, durationSlots0, durationSlots1)) {
    return 0;
  }
  if (isUniformUnit(maxUnit, relativeToSlots && isZonedEpochSlots(relativeToSlots))) {
    return compareBigInts(durationDayTimeToBigNano(durationSlots0), durationDayTimeToBigNano(durationSlots1));
  }
  if (relativeToSlots || throwRangeError("Missing relativeTo"), isZonedEpochSlots(relativeToSlots)) {
    return compareBigInts(moveZonedEpochSlots(relativeToSlots, durationSlots0).epochNanoseconds, moveZonedEpochSlots(relativeToSlots, durationSlots1).epochNanoseconds);
  }
  const days0 = countDateDurationDays(relativeToSlots, durationSlots0);
  const days1 = countDateDurationDays(relativeToSlots, durationSlots1);
  return compareBigInts(validateDurationDayTime({
    ...durationSlots0,
    days: days0
  }), validateDurationDayTime({
    ...durationSlots1,
    days: days1
  }));
}
function compareIsoDateTimeFields(isoDateTime0, isoDateTime1) {
  return compareIsoDateFields(isoDateTime0, isoDateTime1) || compareTimeFields(isoDateTime0, isoDateTime1);
}
function compareIsoDateFields(isoDate0, isoDate1) {
  return compareNumbers(isoDateToEpochDays(isoDate0), isoDateToEpochDays(isoDate1));
}
function compareTimeFields(timeFields0, timeFields1) {
  return compareNumbers(timeFieldsToNano(timeFields0), timeFieldsToNano(timeFields1));
}
function instantsEqual(instantSlots0, instantSlots1) {
  return !compareZonedEpochSlots(instantSlots0, instantSlots1);
}
function zonedDateTimesEqual(zonedDateTimeSlots0, zonedDateTimeSlots1) {
  return !compareZonedEpochSlots(zonedDateTimeSlots0, zonedDateTimeSlots1) && zonedDateTimeSlots0.timeZone.m === zonedDateTimeSlots1.timeZone.m && zonedDateTimeSlots0.calendar === zonedDateTimeSlots1.calendar;
}
function plainDateTimesEqual(plainDateTimeSlots0, plainDateTimeSlots1) {
  return !compareIsoDateTimeFields(plainDateTimeSlots0, plainDateTimeSlots1) && plainDateTimeSlots0.calendar === plainDateTimeSlots1.calendar;
}
function plainDatesEqual(plainDateSlots0, plainDateSlots1) {
  return !compareIsoDateFields(plainDateSlots0, plainDateSlots1) && plainDateSlots0.calendar === plainDateSlots1.calendar;
}
function plainYearMonthsEqual(plainYearMonthSlots0, plainYearMonthSlots1) {
  return !compareIsoDateFields(plainYearMonthSlots0, plainYearMonthSlots1) && plainYearMonthSlots0.calendar === plainYearMonthSlots1.calendar;
}
function plainMonthDaysEqual(plainMonthDaySlots0, plainMonthDaySlots1) {
  return !compareIsoDateFields(plainMonthDaySlots0, plainMonthDaySlots1) && plainMonthDaySlots0.calendar === plainMonthDaySlots1.calendar;
}
function plainTimesEqual(plainTimeSlots0, plainTimeSlots1) {
  return !compareTimeFields(plainTimeSlots0, plainTimeSlots1);
}
function getCalendarEraOrigins(calendar2) {
  return 0 === calendar2 ? gregoryEraOrigins : calendar2 ? calendar2.k : void 0;
}
function getCalendarFieldNames(calendar2, fieldNames, fieldNamesWithEra = fieldNames) {
  return getCalendarEraOrigins(calendar2) ? fieldNamesWithEra : fieldNames;
}
function resolveCalendarYear(fields, calendar2) {
  const exoticCalendar = calendar2 || void 0;
  const eraOrigins = getCalendarEraOrigins(calendar2);
  let { era, eraYear, year } = fields;
  if (void 0 !== year && (year = toIntegerWithTrunc(year, "year")), void 0 !== eraYear && (eraYear = toIntegerWithTrunc(eraYear, "eraYear")), void 0 !== era || void 0 !== eraYear) {
    void 0 !== era && void 0 !== eraYear || throwTypeError("Mismatching era/eraYear"), eraOrigins || throwRangeError("Forbidden era/eraYear");
    const normalizedEra = normalizeEraName(era);
    const eraOrigin = eraOrigins[normalizedEra];
    void 0 === eraOrigin && throwRangeError(((era2) => `Invalid era: ${era2}`)(era));
    const yearByEra = exoticCalendar?.$ ? exoticCalendar.$(eraYear, normalizedEra, eraOrigin) : eraYearToYear(eraYear, eraOrigin);
    void 0 !== year && year !== yearByEra && throwRangeError("Mismatching year/eraYear"), year = yearByEra;
  } else {
    void 0 === year && throwTypeError(missingYear(eraOrigins));
  }
  return year;
}
function resolveCalendarMonth(fields, calendar2, year, monthCodeParts, overflow) {
  let { month, monthCode } = fields;
  if (void 0 !== monthCode) {
    const monthByCode = ((calendar3, monthCode2, year2, overflow2, monthCodeParts2 = parseMonthCode(monthCode2)) => {
      const leapMonth = calendar3 ? calendar3.q(year2) : void 0;
      const [monthCodeNumber, wantsLeapMonth] = monthCodeParts2;
      let month2 = monthCodeNumberToMonth(monthCodeNumber, wantsLeapMonth, leapMonth);
      if (wantsLeapMonth) {
        const leapMonthMeta = calendar3 ? calendar3.l : void 0;
        void 0 === leapMonthMeta && throwRangeError(invalidLeapMonth), leapMonthMeta > 0 ? (month2 > leapMonthMeta && throwRangeError(invalidLeapMonth), leapMonth !== month2 && (1 === overflow2 && throwRangeError(invalidLeapMonth), month2 = monthCodeNumberToMonth(monthCodeNumber, 0, leapMonth))) : (month2 !== -leapMonthMeta && throwRangeError(invalidLeapMonth), void 0 === leapMonth && 1 === overflow2 && throwRangeError(invalidLeapMonth));
      }
      return month2;
    })(calendar2, monthCode, year, overflow, monthCodeParts);
    void 0 !== month && month !== monthByCode && throwRangeError("Mismatching month/monthCode"), month = monthByCode, overflow = 1;
  } else {
    void 0 === month && throwTypeError("Missing month/monthCode");
  }
  return clampEntity("month", month, 1, computeCalendarMonthsInYearForYear(calendar2, year), overflow);
}
function resolveCalendarDay(fields, calendar2, year, month, overflow) {
  return clampProp(fields, "day", 1, computeCalendarDaysInMonthForYearMonth(calendar2, year, month), overflow);
}
function eraYearToYear(eraYear, eraOrigin) {
  return (eraOrigin + eraYear) * (Math.sign(eraOrigin) || 1) || 0;
}
function resolveTimeFields(fields, overflow) {
  return constrainTimeFields(pluckProps(timeFieldNamesAsc, {
    ...timeFieldDefaults,
    ...fields
  }), overflow);
}
var offsetRegExp = /^([+-])([01]\d|2[0-3])(?:(:?)([0-5]\d)(?:\3([0-5]\d)(?:[.,](\d{1,9}))?)?)?$/;
function parseOffsetNano(s) {
  const offsetNano = parseOffsetNanoMaybe(s);
  return void 0 === offsetNano && throwRangeError(failedParse(s)), offsetNano;
}
function parseOffsetNanoMaybe(s, onlyHourMinute) {
  const parts = offsetRegExp.exec(s);
  if (parts) {
    return onlyHourMinute && parts[5] && throwRangeError(failedParse(s)), /* @__PURE__ */ ((s2) => s2 && "+" !== s2 ? -1 : 1)(parts[1]) * (parseInt(parts[2]) * nanoInHour2 + parseInt0(parts[4]) * nanoInMinute2 + parseInt0(parts[5]) * nanoInSec2 + parseSubsecNano(parts[6] || ""));
  }
}
var dateFieldRefiners = {
  era: toString,
  month: toPositiveIntegerWithTruncation,
  monthCode(monthCode, fieldName) {
    return requireString(toPrimitiveWithStringHint(monthCode), fieldName);
  },
  day: toPositiveIntegerWithTruncation
};
var timeFieldRefiners = /* @__PURE__ */ zipPropsConst(timeFieldNamesAsc, toIntegerWithTrunc);
var durationFieldRefiners = /* @__PURE__ */ zipPropsConst(durationFieldNamesAsc, toStrictInteger);
var dateTimeFieldRefiners = /* @__PURE__ */ Object.assign({}, dateFieldRefiners, timeFieldRefiners);
var zonedDateTimeFieldRefiners = {
  offset(offsetString) {
    return parseOffsetNano(requireString(toPrimitiveWithStringHint(offsetString)));
  },
  ...dateTimeFieldRefiners
};
function readAndRefineBagFields(bag, validFieldNames, fieldRefiners, requiredFieldNames, disallowEmpty = !requiredFieldNames) {
  const res = {};
  let anyMatching = 0;
  for (const fieldName of validFieldNames) {
    let fieldVal = bag[fieldName];
    if (void 0 !== fieldVal) {
      anyMatching = 1;
      const refiner = fieldRefiners[fieldName];
      refiner && (fieldVal = refiner(fieldVal, fieldName)), res[fieldName] = fieldVal;
    } else {
      requiredFieldNames && requiredFieldNames.includes(fieldName) && throwTypeError(missingField(fieldName));
    }
  }
  return disallowEmpty && !anyMatching && throwTypeError("No valid fields: " + validFieldNames.join()), res;
}
function refineOverflowOptions(options) {
  return void 0 === options ? 0 : coerceOverflow(requireObjectLike(options));
}
function refineZonedFieldOptions(options, defaultOffsetDisambig = 0) {
  options = normalizeOptions(options);
  const epochDisambig = coerceEpochDisambig(options);
  const offsetDisambig = coerceOffsetDisambig(options, defaultOffsetDisambig);
  return [coerceOverflow(options), offsetDisambig, epochDisambig];
}
function refineEpochDisambigOptions(options) {
  return coerceEpochDisambig(normalizeOptions(options));
}
function refineCalendarDateFields(fields, calendar2, allowMissingDay) {
  const eraOrigins = getCalendarEraOrigins(calendar2);
  void 0 !== fields.year || void 0 !== fields.era && void 0 !== fields.eraYear || throwTypeError(missingYear(eraOrigins)), void 0 === fields.monthCode && void 0 === fields.month && throwTypeError("Missing month/monthCode"), allowMissingDay || void 0 !== fields.day || throwTypeError(missingField("day"));
  const monthCodeParts = parseMonthCodeField(fields);
  return [resolveCalendarYear(fields, calendar2), monthCodeParts];
}
function refineMonthDayFields(fields, calendar2) {
  const isIso = calendar2 === isoCalendarImpl;
  const eraOrigins = getCalendarEraOrigins(calendar2);
  void 0 === fields.day && throwTypeError(missingField("day")), isIso || void 0 === fields.month || void 0 !== fields.year || void 0 !== fields.era && void 0 !== fields.eraYear || throwTypeError(missingYear(eraOrigins));
  const monthCodeParts = parseMonthCodeField(fields);
  return [void 0 !== fields.eraYear || void 0 !== fields.year ? resolveCalendarYear(fields, calendar2) : void 0, monthCodeParts];
}
function createDateTimeFromRefinedFields(isoDate, timeFields = timeFieldDefaults, calendar2) {
  const isoDateTime = combineDateAndTime(isoDate, timeFields);
  return checkIsoDateTimeInBounds(isoDateTime), createDateTimeSlots(isoDateTime, calendar2);
}
function createDateFromRefinedFields(fields, calendar2, year, monthCodeParts, overflow) {
  const month = resolveCalendarMonth(fields, calendar2, year, monthCodeParts, overflow);
  return createDateSlots(checkIsoDateInBounds(computeCalendarIsoFieldsFromParts(calendar2, year, month, resolveCalendarDay(fields, calendar2, year, month, overflow))), calendar2);
}
function createYearMonthFromRefinedFields(fields, calendar2, year, monthCodeParts, overflow) {
  return createYearMonthFromCalendarParts(calendar2, year, resolveCalendarMonth(fields, calendar2, year, monthCodeParts, overflow));
}
function createMonthDayFromRefinedFields(fields, calendar2, year, monthCodeParts, overflow) {
  const isIso = calendar2 === isoCalendarImpl;
  let yearMaybe = year;
  let day;
  let monthCodeNumber;
  let isLeapMonth;
  if (void 0 === yearMaybe && isIso && (yearMaybe = 1972), void 0 !== yearMaybe) {
    isIso || checkIsoDateInBounds(computeCalendarIsoFieldsFromParts(calendar2, yearMaybe, 1, 1));
    const month = resolveCalendarMonth(fields, calendar2, yearMaybe, monthCodeParts, overflow);
    day = resolveCalendarDay(fields, calendar2, yearMaybe, month, overflow), [monthCodeNumber, isLeapMonth] = computeCalendarMonthCodeParts(calendar2, yearMaybe, month);
  } else {
    void 0 === fields.monthCode && throwTypeError("Missing month/monthCode"), [monthCodeNumber, isLeapMonth] = monthCodeParts;
    const referenceYear = calendar2 ? calendar2.te : 1972;
    if (void 0 !== referenceYear) {
      day = resolveCalendarDay(fields, calendar2, referenceYear, resolveCalendarMonth(fields, calendar2, referenceYear, monthCodeParts, overflow), overflow);
    } else {
      const constrainedDay = 0 === overflow && calendar2 ? calendar2.fe?.(monthCodeNumber, isLeapMonth, fields.day) : void 0;
      day = void 0 !== constrainedDay ? constrainedDay : fields.day;
    }
  }
  return createMonthDayFromMonthCodeParts(calendar2, monthCodeNumber, isLeapMonth, day, fields.day, overflow);
}
function createYearMonthFromCalendarParts(calendar2, year, month) {
  return createDateSlots(checkIsoYearMonthInBounds(computeCalendarIsoFieldsFromParts(calendar2, year, month, 1)), calendar2);
}
function createMonthDayFromMonthCodeParts(calendar2, monthCodeNumber, isLeapMonthArg, day, requestedDay, overflow) {
  let isLeapMonth = isLeapMonthArg;
  isLeapMonth && ((calendar2 && calendar2.R?.[monthCodeNumber]) ?? 1 / 0) < requestedDay && (1 === overflow && throwRangeError(invalidLeapMonth), isLeapMonth = 0, day = constrainToRange2(requestedDay, 1, (calendar2 && calendar2.O) ?? 1 / 0));
  let res = calendar2 ? calendar2.u(monthCodeNumber, Boolean(isLeapMonth), day) : computeIsoYearMonthFieldsForMonthDay(monthCodeNumber, Boolean(isLeapMonth));
  for (; !res && 0 === overflow && day > 1; ) {
    day--, res = calendar2 ? calendar2.u(monthCodeNumber, Boolean(isLeapMonth), day) : computeIsoYearMonthFieldsForMonthDay(monthCodeNumber, Boolean(isLeapMonth));
  }
  res || throwRangeError("Cannot guess year");
  const { year: finalYear, month: finalMonth } = res;
  return createDateSlots(checkIsoDateInBounds(computeCalendarIsoFieldsFromParts(calendar2, finalYear, finalMonth, day)), calendar2);
}
function parseMonthCodeField(fields) {
  if (void 0 !== fields.monthCode) {
    return parseMonthCode(fields.monthCode);
  }
}
var RawDateTimeFormat = Intl.DateTimeFormat;
function formatEpochMilliToPartsRecord(intlFormat, epochMilli) {
  epochMilli < -864e13 && throwRangeError(outOfBoundsDate);
  const parts = intlFormat.formatToParts(epochMilli);
  const hash = {};
  for (const part of parts) {
    hash[part.type] = part.value;
  }
  return hash;
}
var timeZonePeriodDaysByName = {
  "El_Aaiun": 16,
  "Tucuman": 12,
  "Tirane": 11,
  "Riga": 10,
  "Simferopol": 9,
  "Vienna": 9,
  "Tunis": 8,
  "Boa_Vista": 6,
  "Fortaleza": 6,
  "Maceio": 6,
  "Noronha": 6,
  "Recife": 6,
  "Gaza": 6,
  "Hebron": 6,
  "DeNoronha": 6
};
var minPossibleTransitionSec = -4e9;
function refineTimeDisplayTuple(options, maxSmallestUnit = 4) {
  const subsecDigits = coerceFractionalSecondDigits(options);
  const roundingMode = coerceRoundingMode(options, 4);
  const smallestUnit = coerceSmallestUnit(options);
  return [roundingMode, ...resolveSmallestUnitAndSubsecDigits(validateUnitRange(smallestUnitStr, smallestUnit, 0, maxSmallestUnit), subsecDigits)];
}
function refineDateDisplayOptions(options) {
  return coerceCalendarDisplay(normalizeOptions(options));
}
function refineTimeDisplayOptions(options, maxSmallestUnit) {
  return refineTimeDisplayTuple(normalizeOptions(options), maxSmallestUnit);
}
function resolveSmallestUnitAndSubsecDigits(smallestUnit, subsecDigits) {
  return null != smallestUnit ? [unitNanoMap[smallestUnit], smallestUnit < 4 ? 9 - 3 * smallestUnit : -1] : [void 0 === subsecDigits ? 1 : 10 ** (9 - subsecDigits), subsecDigits];
}
function formatInstantIso(refineTimeZoneString, instantSlots, options) {
  const [timeZoneArg, roundingMode, nanoInc, subsecDigits] = ((options2) => {
    const subsecDigits2 = coerceFractionalSecondDigits(options2 = normalizeOptions(options2));
    const roundingMode2 = coerceRoundingMode(options2, 4);
    const smallestUnit = coerceSmallestUnit(options2);
    return [options2.timeZone, roundingMode2, ...resolveSmallestUnitAndSubsecDigits(validateUnitRange(smallestUnitStr, smallestUnit, 0, 4), subsecDigits2)];
  })(options);
  const providedTimeZone = void 0 !== timeZoneArg;
  return ((providedTimeZone2, timeZone, epochNano, roundingMode2, nanoInc2, subsecDigits2) => {
    epochNano = roundBigNanoToDayOriginInc(epochNano, BigInt(nanoInc2), roundingMode2);
    const offsetNano = timeZone.B(epochNano);
    return formatIsoDateTimeFields(epochNanoToIsoDateTime(epochNano + BigInt(offsetNano)), subsecDigits2) + (providedTimeZone2 ? formatOffsetNano(roundToMinute(offsetNano)) : "Z");
  })(providedTimeZone, queryTimeZone(providedTimeZone ? refineTimeZoneString(timeZoneArg) : "UTC"), instantSlots.epochNanoseconds, roundingMode, nanoInc, subsecDigits);
}
function formatZonedDateTimeIso(zonedDateTimeSlots0, options) {
  const displayOptions = ((options2) => {
    options2 = normalizeOptions(options2);
    const calendarDisplay = coerceCalendarDisplay(options2);
    const subsecDigits = coerceFractionalSecondDigits(options2);
    const offsetDisplay = coerceOffsetDisplay(options2);
    const roundingMode = coerceRoundingMode(options2, 4);
    const smallestUnit = coerceSmallestUnit(options2);
    return [calendarDisplay, coerceTimeZoneDisplay(options2), offsetDisplay, roundingMode, ...resolveSmallestUnitAndSubsecDigits(validateUnitRange(smallestUnitStr, smallestUnit, 0, 4), subsecDigits)];
  })(options);
  return ((calendar2, timeZoneId, timeZone, epochNano, calendarDisplay, timeZoneDisplay, offsetDisplay, roundingMode, nanoInc, subsecDigits) => {
    epochNano = roundBigNanoToDayOriginInc(epochNano, BigInt(nanoInc), roundingMode);
    const offsetNano = timeZone.B(epochNano);
    return formatIsoDateTimeFields(epochNanoToIsoDateTime(epochNano + BigInt(offsetNano)), subsecDigits) + formatOffsetNano(roundToMinute(offsetNano), offsetDisplay) + formatTimeZone(timeZoneId, timeZoneDisplay) + formatCalendar(calendar2, calendarDisplay);
  })(zonedDateTimeSlots0.calendar, zonedDateTimeSlots0.timeZone.id, zonedDateTimeSlots0.timeZone, zonedDateTimeSlots0.epochNanoseconds, ...displayOptions);
}
function formatPlainDateTimeIso(plainDateTimeSlots0, options) {
  const displayOptions = ((options2) => (options2 = normalizeOptions(options2), [coerceCalendarDisplay(options2), ...refineTimeDisplayTuple(options2)]))(options);
  return ((calendar2, isoDateTime, calendarDisplay, roundingMode, nanoInc, subsecDigits) => formatIsoDateTimeFields(roundDateTimeToInc(isoDateTime, nanoInc, roundingMode), subsecDigits) + formatCalendar(calendar2, calendarDisplay))(plainDateTimeSlots0.calendar, plainDateTimeSlots0, ...displayOptions);
}
function formatPlainDateIso(plainDateSlots, options) {
  return calendar2 = plainDateSlots.calendar, isoDate = plainDateSlots, calendarDisplay = refineDateDisplayOptions(options), formatIsoDateFields(isoDate) + formatCalendar(calendar2, calendarDisplay);
  var calendar2, isoDate, calendarDisplay;
}
function formatPlainYearMonthIso(plainYearMonthSlots, options) {
  return formatDateLikeIso(plainYearMonthSlots.calendar, formatIsoYearMonthFields, plainYearMonthSlots, refineDateDisplayOptions(options));
}
function formatPlainMonthDayIso(plainMonthDaySlots, options) {
  return formatDateLikeIso(plainMonthDaySlots.calendar, formatIsoMonthDayFields, plainMonthDaySlots, refineDateDisplayOptions(options));
}
function formatDateLikeIso(calendar2, formatSimple, isoDate, calendarDisplay) {
  const showCalendar = calendarDisplay > 1 || 0 === calendarDisplay && calendar2 !== isoCalendarImpl;
  return 1 === calendarDisplay ? calendar2 === isoCalendarImpl ? formatSimple(isoDate) : formatIsoDateFields(isoDate) : showCalendar ? formatIsoDateFields(isoDate) + formatCalendarId(getCalendarSlotId(calendar2), 2 === calendarDisplay) : formatSimple(isoDate);
}
function formatPlainTimeIso(slots, options) {
  return ((fields, roundingMode, nanoInc, subsecDigits) => formatTimeFields(roundTimeToInc(fields, nanoInc, roundingMode)[0], subsecDigits))(slots, ...refineTimeDisplayOptions(options));
}
function formatDurationIso(slots, options) {
  const [roundingMode, nanoInc, subsecDigits] = refineTimeDisplayOptions(options, 3);
  return nanoInc > 1 && ((slots = {
    ...slots,
    ...roundDayTimeDurationByInc(slots, nanoInc, roundingMode)
  }).sign = computeDurationSign(slots), validateDurationFields(slots)), formatDurationSlots(slots, subsecDigits);
}
function formatDurationSlots(durationSlots, subsecDigits) {
  const { sign } = durationSlots;
  const abs = -1 === sign ? negateDurationFields(durationSlots) : durationSlots;
  const { hours, minutes } = abs;
  const bigNano = durationSubMinuteToBigNano(abs);
  const wholeSec = Number(bigNano / bigNanoInSec);
  const subsecNano = Number(bigNano % bigNanoInSec);
  validateDurationTimeUnit(wholeSec);
  const subsecNanoString = formatSubsecNano(subsecNano, subsecDigits);
  const forceSec = subsecDigits >= 0 || !sign || subsecNanoString;
  return (sign < 0 ? "-" : "") + "P" + formatDurationFragments({
    "Y": formatDurationNumber(abs.years),
    "M": formatDurationNumber(abs.months),
    "W": formatDurationNumber(abs.weeks),
    "D": formatDurationNumber(abs.days)
  }) + (hours || minutes || wholeSec || forceSec ? "T" + formatDurationFragments({
    "H": formatDurationNumber(hours),
    "M": formatDurationNumber(minutes),
    "S": formatDurationNumber(wholeSec, forceSec) + subsecNanoString
  }) : "");
}
function formatDurationFragments(fragObj) {
  const parts = [];
  for (const fragName in fragObj) {
    const fragVal = fragObj[fragName];
    fragVal && parts.push(fragVal, fragName);
  }
  return parts.join("");
}
function formatDurationNumber(n, force) {
  if (!n && !force) {
    return "";
  }
  const options = /* @__PURE__ */ Object.create(null);
  return options.useGrouping = 0, n.toLocaleString("fullwide", options);
}
function formatIsoDateTimeFields(isoDateTime, subsecDigits) {
  return formatIsoDateFields(isoDateTime) + "T" + formatTimeFields(isoDateTime, subsecDigits);
}
function formatIsoDateFields(isoDate) {
  return formatIsoYearMonthFields(isoDate) + "-" + padNumber2(isoDate.day);
}
function formatIsoYearMonthFields(isoDate) {
  const { year } = isoDate;
  return (year < 0 || year > 9999 ? getSignStr(year) + padNumber(6, Math.abs(year)) : padNumber(4, year)) + "-" + padNumber2(isoDate.month);
}
function formatIsoMonthDayFields(isoDate) {
  return padNumber2(isoDate.month) + "-" + padNumber2(isoDate.day);
}
function formatTimeFields(timeFields, subsecDigits) {
  const parts = [padNumber2(timeFields.hour), padNumber2(timeFields.minute)];
  return -1 !== subsecDigits && parts.push(padNumber2(timeFields.second) + ((millisecond, microsecond, nanosecond, subsecDigits2) => formatSubsecNano(millisecond * nanoInMilli2 + microsecond * nanoInMicro2 + nanosecond, subsecDigits2))(timeFields.millisecond, timeFields.microsecond, timeFields.nanosecond, subsecDigits)), parts.join(":");
}
function formatOffsetNano(offsetNano, offsetDisplay = 0) {
  if (1 === offsetDisplay) {
    return "";
  }
  const [hour, nanoRemainder0] = divModFloor(Math.abs(offsetNano), nanoInHour2);
  const [minute, nanoRemainder1] = divModFloor(nanoRemainder0, nanoInMinute2);
  const [second, nanoRemainder2] = divModFloor(nanoRemainder1, nanoInSec2);
  return getSignStr(offsetNano) + padNumber2(hour) + ":" + padNumber2(minute) + (second || nanoRemainder2 ? ":" + padNumber2(second) + formatSubsecNano(nanoRemainder2) : "");
}
function formatTimeZone(timeZoneId, timeZoneDisplay) {
  return 1 !== timeZoneDisplay ? "[" + (2 === timeZoneDisplay ? "!" : "") + timeZoneId + "]" : "";
}
function formatCalendar(calendar2, calendarDisplay) {
  return calendarDisplay > 1 || 0 === calendarDisplay && calendar2 !== isoCalendarImpl ? formatCalendarId(getCalendarSlotId(calendar2), 2 === calendarDisplay) : "";
}
function formatCalendarId(calendarId, isCritical) {
  return "[" + (isCritical ? "!" : "") + "u-ca=" + calendarId + "]";
}
var trailingZerosRE = /0+$/;
function formatSubsecNano(totalNano, subsecDigits) {
  let s = padNumber(9, totalNano);
  return s = void 0 === subsecDigits ? s.replace(trailingZerosRE, "") : s.slice(0, subsecDigits), s ? "." + s : "";
}
function getSignStr(num) {
  return num < 0 ? "-" : "+";
}
var icuRegExp = /^(AC|AE|AG|AR|AS|BE|BS|CA|CN|CS|CT|EA|EC|IE|IS|JS|MI|NE|NS|PL|PN|PR|PS|SS|VS)T$/;
var badCharactersRegExp = /[^\w\/:+-]+/;
function refineTimeZoneId(rawId) {
  return resolveTimeZoneId(requireString(rawId));
}
function resolveTimeZoneId(rawId) {
  return resolveTimeZoneRecord(rawId).id;
}
var resolveTimeZoneRecord = /* @__PURE__ */ memoize((rawId) => {
  const upperRawId = rawId.toUpperCase();
  const offsetRecord = ((upperRawId2) => {
    const offsetNano = parseOffsetNanoMaybe(upperRawId2, 1);
    if (void 0 !== offsetNano) {
      return {
        id: formatOffsetNano(offsetNano),
        X: offsetNano,
        m: offsetNano
      };
    }
  })(upperRawId);
  if (offsetRecord) {
    return {
      kind: "fixed",
      ...offsetRecord
    };
  }
  const normId = "UTC" === upperRawId ? "UTC" : ((rawId2) => (badCharactersRegExp.test(rawId2) && throwRangeError(invalidTimeZone(rawId2)), icuRegExp.test(rawId2) && throwRangeError("Forbidden ICU TimeZone"), rawId2.toLowerCase().split("/").map((part, partI) => (part.length <= 3 || /\d/.test(part)) && !/etc|yap/.test(part) ? part.toUpperCase() : part.replace(/baja|dumont|[a-z]+/g, (a, i) => a.length <= 2 && !partI || "in" === a || "chat" === a ? a.toUpperCase() : a.length > 2 || !i ? capitalize(a).replace(/island|noronha|murdo|rivadavia|urville/, capitalize) : a)).join("/")))(rawId);
  return queryNamedTimeZoneRecord(normId);
});
var queryNamedTimeZoneRecord = /* @__PURE__ */ memoize((normId) => {
  if ("UTC" === normId) {
    return {
      kind: "utc",
      id: normId,
      m: normId
    };
  }
  const format = ((normId2) => new RawDateTimeFormat("en-u-hc-h23", {
    calendar: "iso8601",
    timeZone: normId2,
    era: "short",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    second: "numeric"
  }))(normId);
  return {
    kind: "named",
    id: normId,
    format,
    m: format.resolvedOptions().timeZone
  };
});
function queryTimeZone(rawTimeZoneId) {
  const record = resolveTimeZoneRecord(rawTimeZoneId);
  return queryTimeZoneRecord(record.id, record);
}
var queryTimeZoneRecord = /* @__PURE__ */ memoize((normTimeZoneId, record) => "named" === record.kind ? new IntlTimeZone(normTimeZoneId, record.m, record.format) : new FixedTimeZone(normTimeZoneId, record.m, "fixed" === record.kind ? record.X : 0));
var FixedTimeZone = class {
  constructor(id, compareKey, offsetNano) {
    this.id = id, this.m = compareKey, this.X = offsetNano;
  }
  B() {
    return this.X;
  }
  N(isoDateTime) {
    return [isoDateTimeAndOffsetToEpochNano(isoDateTime, this.X)];
  }
  C() {
  }
};
var IntlTimeZone = class {
  constructor(id, compareKey, format) {
    this.id = id, this.m = compareKey, this.oe = ((computeOffsetSec, periodDays) => {
      const getSample = memoize(computeOffsetSec);
      const getSplit = memoize(createSplitTuple);
      const periodSec = 86400 * periodDays;
      function getOffsetSec(epochSec) {
        const [startEpochSec, endEpochSec] = computePeriod(epochSec, periodSec);
        const clampedStartEpochSec = clampIntlSampleEpochSec(startEpochSec);
        const clampedEndEpochSec = clampIntlSampleEpochSec(endEpochSec);
        const startOffsetSec = getSample(clampedStartEpochSec);
        const endOffsetSec = getSample(clampedEndEpochSec);
        return startOffsetSec === endOffsetSec ? startOffsetSec : pinch(getSplit(clampedStartEpochSec, clampedEndEpochSec), startOffsetSec, endOffsetSec, epochSec);
      }
      function searchTransition(searchEpochSec, direction, searchLimit, epochSec = searchEpochSec) {
        let [startEpochSec, endEpochSec] = computePeriod(searchEpochSec, periodSec);
        const inc = periodSec * direction;
        const inBounds = () => direction < 0 ? endEpochSec > searchLimit : startEpochSec < searchLimit;
        for (; inBounds(); ) {
          const clampedStartEpochSec = clampIntlSampleEpochSec(startEpochSec);
          const clampedEndEpochSec = clampIntlSampleEpochSec(endEpochSec);
          const startOffsetSec = getSample(clampedStartEpochSec);
          const endOffsetSec = getSample(clampedEndEpochSec);
          if (startOffsetSec !== endOffsetSec) {
            const split = getSplit(clampedStartEpochSec, clampedEndEpochSec);
            pinch(split, startOffsetSec, endOffsetSec);
            const transitionEpochSec = split[0];
            if ((compareNumbers(transitionEpochSec, epochSec) || 1) === direction) {
              return transitionEpochSec;
            }
          }
          startEpochSec += inc, endEpochSec += inc;
        }
      }
      function pinch(split, startOffsetSec, endOffsetSec, forEpochSec) {
        let offsetSec;
        let splitDurSec;
        for (; (void 0 === forEpochSec || void 0 === (offsetSec = forEpochSec < split[0] ? startOffsetSec : forEpochSec >= split[1] ? endOffsetSec : void 0)) && (splitDurSec = split[1] - split[0]); ) {
          const middleEpochSec = split[0] + Math.floor(splitDurSec / 2);
          computeOffsetSec(middleEpochSec) === endOffsetSec ? split[1] = middleEpochSec : split[0] = middleEpochSec + 1;
        }
        return offsetSec;
      }
      return {
        Ae(zonedEpochSec) {
          const wideOffsetSec0 = getOffsetSec(zonedEpochSec - 86400);
          const wideOffsetSec1 = getOffsetSec(zonedEpochSec + 86400);
          const wideUtcEpochSec0 = zonedEpochSec - wideOffsetSec0;
          const wideUtcEpochSec1 = zonedEpochSec - wideOffsetSec1;
          if (wideOffsetSec0 === wideOffsetSec1) {
            return [wideUtcEpochSec0];
          }
          const narrowOffsetSec0 = getOffsetSec(wideUtcEpochSec0);
          return narrowOffsetSec0 === getOffsetSec(wideUtcEpochSec1) ? [zonedEpochSec - narrowOffsetSec0] : wideOffsetSec0 > wideOffsetSec1 ? [wideUtcEpochSec0, wideUtcEpochSec1] : [];
        },
        ze: getOffsetSec,
        C(epochSec, direction) {
          if (!(direction > 0 && epochSec >= 864e10)) {
            if (direction < 0) {
              if (epochSec <= minPossibleTransitionSec) {
                return;
              }
              return epochSec > 4e9 ? searchTransition(epochSec, -1, epochSec - 94867200) ?? searchTransition(4e9, -1, minPossibleTransitionSec) : searchTransition(epochSec, -1, minPossibleTransitionSec);
            }
            return searchTransition(Math.max(epochSec, minPossibleTransitionSec) - 1, 1, Math.max(epochSec, Math.floor(Date.now() / 1e3)) + 94867200, epochSec);
          }
        }
      };
    })(/* @__PURE__ */ ((format2) => (epochSec) => {
      const intlParts = formatEpochMilliToPartsRecord(format2, 1e3 * epochSec);
      return 86400 * isoPartsToEpochDays(((intlParts2) => {
        const relatedYear = intlParts2.relatedYear;
        if (void 0 !== relatedYear) {
          return parseInt(relatedYear);
        }
        const year = parseInt(intlParts2.year);
        return void 0 !== intlParts2.era && "bce" === normalizeEraName(intlParts2.era) ? 1 - year : year;
      })(intlParts), parseInt(intlParts.month), parseInt(intlParts.day)) + 3600 * parseInt(intlParts.hour) + 60 * parseInt(intlParts.minute) + parseInt(intlParts.second) - epochSec;
    })(format), ((timeZoneId) => {
      const timeZoneName = timeZoneId.split("/").pop();
      return timeZonePeriodDaysByName[timeZoneName] || 19;
    })(id));
  }
  B(epochNano) {
    return this.oe.ze(((epochNano2) => epochNanoToSecMod(epochNano2)[0])(epochNano)) * nanoInSec2;
  }
  N(isoDateTime) {
    const zonedEpochSec = 86400 * isoDateToEpochDays(isoDateTime) + timeFieldsToSec(isoDateTime);
    const subsecNano = timeFieldsToSubsecNano(isoDateTime);
    return this.oe.Ae(zonedEpochSec).map((epochSec) => checkEpochNanoInBounds(BigInt(epochSec) * bigNanoInSec + BigInt(subsecNano)));
  }
  C(epochNano, direction) {
    const [epochSec, subsecNano] = epochNanoToSecMod(epochNano);
    const resEpochSec = this.oe.C(epochSec + (direction > 0 || subsecNano ? 1 : 0), direction);
    if (void 0 !== resEpochSec) {
      return BigInt(resEpochSec) * bigNanoInSec;
    }
  }
};
function createSplitTuple(startEpochSec, endEpochSec) {
  return [startEpochSec, endEpochSec];
}
function computePeriod(epochSec, periodSec) {
  const startEpochSec = Math.floor(epochSec / periodSec) * periodSec;
  return [startEpochSec, startEpochSec + periodSec];
}
function clampIntlSampleEpochSec(epochSec) {
  return constrainToRange2(epochSec, -1e10, 864e10);
}
function refineMaybeZonedDateTimeObjectLike(refineTimeZoneString, calendar2, bag) {
  const fields = readAndRefineBagFields(bag, getCalendarFieldNames(calendar2, dateTimeAndZoneFieldNamesAlpha, dateTimeAndZoneFieldNamesWithEraAlpha), zonedDateTimeFieldRefiners, [], 0);
  const isZoned = void 0 !== fields.timeZone;
  const [year, monthCodeParts] = refineCalendarDateFields(fields, calendar2);
  const isoDate = createDateFromRefinedFields(fields, calendar2, year, monthCodeParts, 0);
  if (isZoned) {
    const timeFields = resolveTimeFields(fields);
    const timeZone = queryTimeZone(refineTimeZoneString(fields.timeZone));
    return {
      epochNanoseconds: getMatchingInstantFor(timeZone, combineDateAndTime(isoDate, timeFields), fields.offset),
      timeZone,
      calendar: calendar2
    };
  }
  return isoDate;
}
function refineZonedDateTimeObjectLike(refineTimeZoneString, calendar2, bag, options) {
  const fields = readAndRefineBagFields(bag, getCalendarFieldNames(calendar2, dateTimeAndZoneFieldNamesAlpha, dateTimeAndZoneFieldNamesWithEraAlpha), zonedDateTimeFieldRefiners, timeZoneFieldNames, 0);
  const timeZoneId = refineTimeZoneString(fields.timeZone);
  const [year, monthCodeParts] = refineCalendarDateFields(fields, calendar2);
  const [overflow, offsetDisambig, epochDisambig] = refineZonedFieldOptions(options);
  const isoDate = createDateFromRefinedFields(fields, calendar2, year, monthCodeParts, overflow);
  const timeFields = resolveTimeFields(fields, overflow);
  const timeZone = queryTimeZone(timeZoneId);
  return createZonedEpochNanoSlots(getMatchingInstantFor(timeZone, combineDateAndTime(isoDate, timeFields), fields.offset, offsetDisambig, epochDisambig), timeZone, calendar2);
}
function refinePlainDateTimeObjectLike(calendar2, bag, options) {
  const fields = readAndRefineBagFields(bag, getCalendarFieldNames(calendar2, dateTimeFieldNamesAlpha, dateTimeFieldNamesWithEraAlpha), dateTimeFieldRefiners, [], 0);
  const [year, monthCodeParts] = refineCalendarDateFields(fields, calendar2);
  const overflow = refineOverflowOptions(options);
  return createDateTimeFromRefinedFields(createDateFromRefinedFields(fields, calendar2, year, monthCodeParts, overflow), resolveTimeFields(fields, overflow), calendar2);
}
function refinePlainDateObjectLike(calendar2, bag, options, requireFields = []) {
  const fields = readAndRefineBagFields(bag, getCalendarFieldNames(calendar2, dateFieldNamesAlpha, dateFieldNamesWithEraAlpha), dateFieldRefiners, requireFields);
  const [year, monthCodeParts] = refineCalendarDateFields(fields, calendar2);
  return createDateFromRefinedFields(fields, calendar2, year, monthCodeParts, refineOverflowOptions(options));
}
function refinePlainYearMonthObjectLike(calendar2, bag, options, requireFields) {
  const fields = readAndRefineBagFields(bag, getCalendarFieldNames(calendar2, yearMonthFieldNamesAlpha, yearMonthFieldNamesWithEraAlpha), dateFieldRefiners, requireFields);
  const [year, monthCodeParts] = refineCalendarDateFields(fields, calendar2, 1);
  return createYearMonthFromRefinedFields(fields, calendar2, year, monthCodeParts, refineOverflowOptions(options));
}
function refinePlainMonthDayObjectLike(calendar2, calendarAbsent, bag, options) {
  const fields = readAndRefineBagFields(bag, getCalendarFieldNames(calendar2, dateFieldNamesAlpha, dateFieldNamesWithEraAlpha), dateFieldRefiners, dayFieldNamesAsc, 0);
  calendarAbsent && void 0 !== fields.month && void 0 === fields.monthCode && void 0 === fields.year && (fields.year = 1972);
  const [year, monthCodeParts] = refineMonthDayFields(fields, calendar2);
  return createMonthDayFromRefinedFields(fields, calendar2, year, monthCodeParts, refineOverflowOptions(options));
}
function refinePlainTimeObjectLike(bag, options) {
  return resolveTimeFields(readAndRefineBagFields(bag, timeFieldNamesAlpha, timeFieldRefiners, [], 1), refineOverflowOptions(options));
}
function refineDurationObjectLike(bag) {
  const durationFields = readAndRefineBagFields(bag, durationFieldNamesAlpha, durationFieldRefiners);
  return createDurationSlots(validateDurationFields({
    ...durationFieldDefaults,
    ...durationFields
  }));
}
function throwFailedParse(s) {
  throwRangeError(failedParse(s));
}
function parseInstant(s) {
  const organized = parseDateTimeLike(s = requireString(toPrimitiveWithStringHint(s)));
  let offsetNano;
  return organized || throwFailedParse(s), organized.I ? offsetNano = 0 : organized.offset ? offsetNano = parseOffsetNano(organized.offset) : throwFailedParse(s), createEpochNanoSlots(isoDateTimeAndOffsetToEpochNano(organized, offsetNano));
}
function parseRelativeToSlots(s, resolveCalendar) {
  const organized = parseDateTimeLike(requireString(s));
  return organized && organized.timeZoneId ? finalizeZonedDateTime(organized, resolveCalendar, void 0) : finalizeDate(parsePlainDateLike(s), resolveCalendar);
}
function parseZonedDateTime(s, resolveCalendar, options) {
  const organized = parseDateTimeLike(requireString(s));
  return organized && organized.timeZoneId || throwFailedParse(s), finalizeZonedDateTime(organized, resolveCalendar, options);
}
function parsePlainDateTime(s, resolveCalendar) {
  const organized = parsePlainDateLike(s);
  return checkIsoDateTimeInBounds(organized), {
    ...combineDateAndTime(organized, organized),
    calendar: resolveCalendar(organized.calendarId)
  };
}
function parsePlainDate(s, resolveCalendar) {
  return finalizeDate(parsePlainDateLike(s), resolveCalendar);
}
function parsePlainYearMonth(s, resolveCalendar) {
  const organized = parseYearMonthOnly(requireString(s)) || parsePlainDateLike(s);
  const calendar2 = resolveCalendar(organized.calendarId);
  return createDateSlots(checkIsoYearMonthInBounds(moveToStartOfMonth(calendar2, checkIsoYearMonthInBounds(organized))), calendar2);
}
function parsePlainMonthDay(s, resolveCalendar) {
  const organized = parseMonthDayOnly(requireString(s)) || parsePlainDateLike(s);
  if ("iso8601" === organized.calendarId) {
    return createDateSlots({
      ...organized,
      year: 1972
    }, resolveCalendar("iso8601"));
  }
  const { calendar: calendar2 } = finalizeDate(organized, resolveCalendar);
  const { year: origYear, month: origMonth, day } = computeCalendarDateFields(calendar2, organized);
  const [monthCodeNumber, isLeapMonth] = computeCalendarMonthCodeParts(calendar2, origYear, origMonth);
  const yearMonthFields = calendar2 ? calendar2.u(monthCodeNumber, isLeapMonth, day) : computeIsoYearMonthFieldsForMonthDay(monthCodeNumber, isLeapMonth);
  return yearMonthFields || throwRangeError("Cannot guess year"), createDateSlots(checkIsoDateInBounds(computeCalendarIsoFieldsFromParts(calendar2, yearMonthFields.year, yearMonthFields.month, day)), calendar2);
}
function parsePlainTime(s) {
  const organized = parseDateTimeLike(s = requireString(s)) || parseTimeOnly(s);
  return (!organized || !organized.se || organized.I || parseYearMonthOnly(s) || parseMonthDayOnly(s)) && throwFailedParse(s), createTimeSlots(organized);
}
function parseDuration(s) {
  const parts = durationRegExp.exec(requireString(s));
  parts && !invalidDurationRegExp.test(s) || throwFailedParse(s);
  const fraction = nanoToGivenFields(3600 * parseSubsecNano(parts[7] || "") + 60 * parseSubsecNano(parts[9] || "") + parseSubsecNano(parts[11] || ""), 4, durationFieldNamesAsc);
  const durationFields = {
    ...fraction,
    years: parseInt0(parts[2]),
    months: parseInt0(parts[3]),
    weeks: parseInt0(parts[4]),
    days: parseInt0(parts[5]),
    hours: parseInt0(parts[6]),
    minutes: parseInt0(parts[8]) + fraction.minutes,
    seconds: parseInt0(parts[10]) + fraction.seconds
  };
  return createDurationSlots(validateDurationFields("-" === parts[1] ? negateDurationFields(durationFields) : durationFields));
}
function parseCalendarId(s) {
  const organized = parseDateTimeLike(s) || parseYearMonthOnly(s) || parseMonthDayOnly(s) || parseTimeOnly(s);
  return organized ? organized.calendarId : s;
}
function parseTimeZoneId(s) {
  const parsed = parseDateTimeLike(s);
  return parsed && (parsed.timeZoneId || parsed.I && "UTC" || parsed.offset) || s;
}
function parsePlainDateLike(s) {
  const organized = parseDateTimeLike(requireString(s));
  return organized && !organized.I || throwFailedParse(s), organized;
}
function finalizeZonedDateTime(organized, resolveCalendar, options) {
  const timeZone = queryTimeZone(resolveTimeZoneId(organized.timeZoneId));
  let epochNano;
  if (organized.se) {
    const offsetNano = organized.offset ? parseOffsetNano(organized.offset) : void 0;
    const [, offsetDisambig, epochDisambig] = refineZonedFieldOptions(options);
    epochNano = getMatchingInstantFor(timeZone, organized, offsetNano, offsetDisambig, epochDisambig, !(timeZone.X || void 0 === organized.offset || (offset = organized.offset, offset.length > 6)), organized.I);
  } else {
    refineZonedFieldOptions(options), epochNano = getStartOfDayInstantFor(timeZone, organized);
  }
  var offset;
  return checkEpochNanoInBounds(epochNano), createZonedEpochNanoSlots(epochNano, timeZone, resolveCalendar(organized.calendarId));
}
function finalizeDate(organized, resolveCalendar) {
  return createDateSlots(checkIsoDateInBounds(organized), resolveCalendar(organized.calendarId));
}
function timeRegExpStr(separatorIndex, leapSecondStr = "") {
  return `([01]\\d|2[0-3])(?:(:?)([0-5]\\d)(?:\\${separatorIndex}([0-5]\\d${leapSecondStr})(?:[.,](\\d{1,9}))?)?)?`;
}
var dateTimeRegExpStr = "((?!-0{6})[+-]\\d{6}|\\d{4})(-?)(0[1-9]|1[0-2])\\2(0[1-9]|[12]\\d|3[01])(?:[Tt ]" + timeRegExpStr(6, "|60") + "(?:([Zz])|(([+-])" + timeRegExpStr(14) + "))?)?";
var yearMonthRegExp = /* @__PURE__ */ createRegExp("((?!-0{6})[+-]\\d{6}|\\d{4})-?(0[1-9]|1[0-2])(?:\\[!?([+-](?:[01]\\d|2[0-3])(?::?[0-5]\\d)?|[a-zA-Z._][\\w.+-]*(?:/[a-zA-Z._][\\w.+-]*)*)\\])?((?:\\[!?[a-z_][a-z\\d_-]*=[a-zA-Z\\d]+(?:-[a-zA-Z\\d]+)*\\])*)");
var monthDayRegExp = /* @__PURE__ */ createRegExp("(?:--)?(0[1-9]|1[0-2])-?(0[1-9]|[12]\\d|3[01])(?:\\[!?([+-](?:[01]\\d|2[0-3])(?::?[0-5]\\d)?|[a-zA-Z._][\\w.+-]*(?:/[a-zA-Z._][\\w.+-]*)*)\\])?((?:\\[!?[a-z_][a-z\\d_-]*=[a-zA-Z\\d]+(?:-[a-zA-Z\\d]+)*\\])*)");
var dateTimeRegExp = /* @__PURE__ */ createRegExp(dateTimeRegExpStr + "(?:\\[!?([+-](?:[01]\\d|2[0-3])(?::?[0-5]\\d)?|[a-zA-Z._][\\w.+-]*(?:/[a-zA-Z._][\\w.+-]*)*)\\])?((?:\\[!?[a-z_][a-z\\d_-]*=[a-zA-Z\\d]+(?:-[a-zA-Z\\d]+)*\\])*)");
var annotationRegExp = /\[(!?)([^=]+)=([^\]]+)/g;
var durationRegExp = /^([+-])?P(\d+Y)?(\d+M)?(\d+W)?(\d+D)?(?:T(?:(\d+)(?:[.,](\d{1,9}))?H)?(?:(\d+)(?:[.,](\d{1,9}))?M)?(?:(\d+)(?:[.,](\d{1,9}))?S)?)?$/i;
var invalidDurationRegExp = /[PT]$|[.,]\d+[HMS]./i;
function parseDateTimeLike(s) {
  const parts = dateTimeRegExp.exec(s);
  if (!parts) {
    return;
  }
  const organized = ((parts2) => ({
    year: parseInt(parts2[1]),
    month: parseInt(parts2[3]),
    day: parseInt(parts2[4]),
    ...nanoToTimeAndDay(parseSubsecNano(parts2[9] || ""))[0],
    hour: parseInt0(parts2[5]),
    minute: parseInt0(parts2[7]),
    second: Math.min(parseInt0(parts2[8]), 59),
    ...organizeAnnotationParts(parts2[18], parts2[19]),
    se: !!parts2[5],
    I: !!parts2[10],
    offset: parts2[11]
  }))(parts);
  return validateIsoDateFields(organized);
}
function parseYearMonthOnly(s) {
  const parts = yearMonthRegExp.exec(s);
  return parts ? requireIsoCalendar(((parts2) => ({
    year: parseInt(parts2[1]),
    month: parseInt(parts2[2]),
    day: 1,
    ...organizeAnnotationParts(parts2[3], parts2[4])
  }))(parts)) : void 0;
}
function parseMonthDayOnly(s) {
  const parts = monthDayRegExp.exec(s);
  if (parts) {
    const organized = ((parts2) => ({
      year: 1972,
      month: parseInt(parts2[1]),
      day: parseInt(parts2[2]),
      ...organizeAnnotationParts(parts2[3], parts2[4])
    }))(parts);
    if (allPropsEqual(calendarDateFieldNamesAsc, isoDate = organized, constrainIsoDateFields(isoDate))) {
      return requireIsoCalendar(organized);
    }
  }
  var isoDate;
}
function requireIsoCalendar(organized) {
  return "iso8601" !== organized.calendarId && throwFailedParse(organized.calendarId), organized;
}
function parseTimeOnly(s) {
  const organized = parseDateTimeLike(s.replace(/^t?/i, "0000-01-01T"));
  return organized && !organized.I ? organized : void 0;
}
function organizeAnnotationParts(timeZoneId, s) {
  let calendarIsCritical;
  const calendarIds = [];
  return s.replace(annotationRegExp, (whole, criticalStr, key, value) => ("u-ca" === key ? (calendarIds.push(value.toLowerCase()), calendarIsCritical || (calendarIsCritical = criticalStr)) : criticalStr && throwFailedParse(whole), "")), calendarIds.length > 1 && calendarIsCritical && throwFailedParse(s), {
    timeZoneId,
    calendarId: calendarIds[0] || "iso8601"
  };
}
function mergeCalendarFields(calendar2, baseFields, additionalFields) {
  const merged = Object.assign(/* @__PURE__ */ Object.create(null), baseFields);
  return spliceFields(merged, additionalFields, monthFieldNames), getCalendarEraOrigins(calendar2) && (spliceFields(merged, additionalFields, allYearFieldNames), calendar2 && calendar2.je && spliceFields(merged, additionalFields, monthDayFieldNames, eraYearFieldNames)), merged;
}
function spliceFields(dest, additional, allPropNames, deletablePropNames) {
  let anyMatching = 0;
  const nonMatchingPropNames = [];
  for (const propName of allPropNames) {
    void 0 !== additional[propName] ? anyMatching = 1 : nonMatchingPropNames.push(propName);
  }
  if (Object.assign(dest, additional), anyMatching) {
    for (const deletablePropName of deletablePropNames || nonMatchingPropNames) {
      delete dest[deletablePropName];
    }
  }
}
function mergeZonedDateTimeFields(calendar2, zonedDateTimeSlots, modFields) {
  const validFieldNames = getCalendarFieldNames(calendar2, dateTimeAndOffsetFieldNamesAlpha, dateTimeAndOffsetFieldNamesWithEraAlpha);
  const zonedSlots = zonedEpochSlotsToIso(zonedDateTimeSlots);
  const { year, month, day } = computeCalendarDateFields(calendar2, zonedSlots);
  const origFields = {
    year,
    monthCode: computeMonthCode(calendar2, year, month),
    day,
    hour: zonedSlots.hour,
    minute: zonedSlots.minute,
    second: zonedSlots.second,
    millisecond: zonedSlots.millisecond,
    microsecond: zonedSlots.microsecond,
    nanosecond: zonedSlots.nanosecond,
    offset: zonedSlots.offsetNanoseconds
  };
  const partialFields = readAndRefineBagFields(modFields, validFieldNames, zonedDateTimeFieldRefiners);
  const mergedCalendarFields = mergeCalendarFields(calendar2, origFields, partialFields);
  return [{
    ...origFields,
    ...partialFields
  }, mergedCalendarFields];
}
function mergeDateTimeFields(calendar2, plainDateTimeSlots, modFields) {
  const validFieldNames = getCalendarFieldNames(calendar2, dateTimeFieldNamesAlpha, dateTimeFieldNamesWithEraAlpha);
  const { year, month, day } = computeCalendarDateFields(calendar2, plainDateTimeSlots);
  const origFields = {
    year,
    monthCode: computeMonthCode(calendar2, year, month),
    day,
    hour: plainDateTimeSlots.hour,
    minute: plainDateTimeSlots.minute,
    second: plainDateTimeSlots.second,
    millisecond: plainDateTimeSlots.millisecond,
    microsecond: plainDateTimeSlots.microsecond,
    nanosecond: plainDateTimeSlots.nanosecond
  };
  const partialFields = readAndRefineBagFields(modFields, validFieldNames, dateTimeFieldRefiners);
  const mergedCalendarFields = mergeCalendarFields(calendar2, origFields, partialFields);
  return [{
    ...origFields,
    ...partialFields
  }, mergedCalendarFields];
}
function mergeDateFields(calendar2, plainDateSlots, modFields) {
  const validFieldNames = getCalendarFieldNames(calendar2, dateFieldNamesAlpha, dateFieldNamesWithEraAlpha);
  const { year, month, day } = computeCalendarDateFields(calendar2, plainDateSlots);
  return mergeCalendarFields(calendar2, {
    year,
    monthCode: computeMonthCode(calendar2, year, month),
    day
  }, readAndRefineBagFields(modFields, validFieldNames, dateFieldRefiners));
}
function mergeYearMonthFields(calendar2, plainYearMonthSlots, modFields) {
  const validFieldNames = getCalendarFieldNames(calendar2, yearMonthFieldNamesAlpha, yearMonthFieldNamesWithEraAlpha);
  const { year, month } = computeCalendarDateFields(calendar2, plainYearMonthSlots);
  return mergeCalendarFields(calendar2, {
    year,
    monthCode: computeMonthCode(calendar2, year, month)
  }, readAndRefineBagFields(modFields, validFieldNames, dateFieldRefiners));
}
function mergeMonthDayFields(calendar2, plainMonthDaySlots, modFields) {
  const validFieldNames = getCalendarFieldNames(calendar2, dateFieldNamesAlpha, dateFieldNamesWithEraAlpha);
  const { year, month, day } = computeCalendarDateFields(calendar2, plainMonthDaySlots);
  return mergeCalendarFields(calendar2, {
    monthCode: computeMonthCode(calendar2, year, month),
    day
  }, readAndRefineBagFields(modFields, validFieldNames, dateFieldRefiners));
}
function createZonedDateTimeFromMergedFields(zonedDateTimeSlots, mergedAllFields, calendarFields, year, monthCodeParts, overflow, offsetDisambig, epochDisambig) {
  const { calendar: calendar2, timeZone } = zonedDateTimeSlots;
  return createZonedEpochNanoSlots(getMatchingInstantFor(timeZone, combineDateAndTime(createDateFromRefinedFields(calendarFields, calendar2, year, monthCodeParts, overflow), constrainTimeFields(mergedAllFields, overflow)), mergedAllFields.offset, offsetDisambig, epochDisambig), timeZone, calendar2);
}
function createDateTimeFromMergedFields(mergedAllFields, calendarFields, calendar2, year, monthCodeParts, overflow) {
  return createDateTimeFromRefinedFields(createDateFromRefinedFields(calendarFields, calendar2, year, monthCodeParts, overflow), constrainTimeFields(mergedAllFields, overflow), calendar2);
}
function mergeTimeFields(initialFields, modFields) {
  return {
    ...pluckProps(timeFieldNamesAlpha, initialFields),
    ...readAndRefineBagFields(modFields, timeFieldNamesAlpha, timeFieldRefiners)
  };
}
function mergeDurationFields(slots, fields) {
  return createDurationSlots((initialFields = slots, modFields = fields, validateDurationFields({
    ...initialFields,
    ...readAndRefineBagFields(modFields, durationFieldNamesAlpha, durationFieldRefiners)
  })));
  var initialFields, modFields;
}
function computeMonthCode(calendar2, year, month) {
  const [monthCodeNumber, isLeapMonth] = computeCalendarMonthCodeParts(calendar2, year, month);
  return formatMonthCode(monthCodeNumber, isLeapMonth);
}
function totalDuration(refineRelativeTo, slots, options) {
  const [totalUnit, relativeToSlots] = ((options2, refineRelativeTo2) => {
    const relativeToInternals = refineRelativeTo2((options2 = normalizeOptionsOrString(options2, "unit")).relativeTo);
    let totalUnit2 = coerceTotalUnit(options2);
    return totalUnit2 = requirePropDefined("unit", totalUnit2), [totalUnit2, relativeToInternals];
  })(options, refineRelativeTo);
  const maxDurationUnit = getMaxDurationUnit(slots);
  const maxUnit = Math.max(totalUnit, maxDurationUnit);
  const isZoned = relativeToSlots && isZonedEpochSlots(relativeToSlots);
  if (!relativeToSlots && isUniformUnit(maxUnit, isZoned)) {
    return totalDayTimeDuration(slots, totalUnit);
  }
  if (relativeToSlots || throwRangeError("Missing relativeTo"), !slots.sign && (!isZoned || totalUnit < 6)) {
    return 0;
  }
  const [balancedDuration, endEpochNano, relativeOps] = spanRelativeDuration(relativeToSlots, slots, Math.max(totalUnit, 3));
  return isUniformUnit(totalUnit, isZoned) ? totalDayTimeDuration(balancedDuration, totalUnit) : ((durationFields, endEpochNano2, totalUnit2, relativeOps2) => {
    const fieldName = durationFieldNamesAsc[totalUnit2];
    const baseDurationFields = clearDurationFields(totalUnit2, durationFields);
    return totalRelativeUnit(durationFields[fieldName], computeDurationSign(durationFields) || 1, endEpochNano2, (value) => (baseDurationFields[fieldName] = value, moveRelativeMarkerToEpochNano(relativeOps2, baseDurationFields)));
  })(balancedDuration, endEpochNano, totalUnit, relativeOps);
}
function totalDayTimeDuration(durationFields, totalUnit) {
  return divideNanoToNumber(durationDayTimeToBigNano(durationFields), BigInt(unitNanoMap[totalUnit]));
}
function instantToZonedDateTime(instantSlots, timeZone, calendar2) {
  return createZonedEpochNanoSlots(instantSlots.epochNanoseconds, timeZone, calendar2);
}
function zonedDateTimeToInstant(zonedDateTimeSlots0) {
  return createEpochNanoSlots(zonedDateTimeSlots0.epochNanoseconds);
}
function zonedDateTimeToDateTime(zonedDateTimeSlots0) {
  return createDateTimeSlots(zonedEpochSlotsToIso(zonedDateTimeSlots0), zonedDateTimeSlots0.calendar);
}
function zonedDateTimeToDate(zonedDateTimeSlots0) {
  return createDateSlots(zonedEpochSlotsToIso(zonedDateTimeSlots0), zonedDateTimeSlots0.calendar);
}
function zonedDateTimeToTime(zonedDateTimeSlots0) {
  return createTimeSlots(zonedEpochSlotsToIso(zonedDateTimeSlots0));
}
function dateTimeToZonedDateTime(plainDateTimeSlots, timeZone, epochDisambig) {
  return createZonedEpochNanoSlots(checkEpochNanoInBounds(getSingleInstantFor(timeZone, plainDateTimeSlots, epochDisambig)), timeZone, plainDateTimeSlots.calendar);
}
function dateToZonedDateTime(plainDateSlots, timeZone, timeFields) {
  let epochNano;
  return epochNano = timeFields ? getSingleInstantFor(timeZone, combineDateAndTime(plainDateSlots, timeFields)) : getStartOfDayInstantFor(timeZone, combineDateAndTime(plainDateSlots, timeFieldDefaults)), createZonedEpochNanoSlots(epochNano, timeZone, plainDateSlots.calendar);
}
function yearMonthToDate(calendar2, input, bag) {
  return mergeFieldsIntoDate(calendar2, pluckProps(getCalendarFieldNames(calendar2, yearMonthCodeFieldNamesAlpha, yearMonthCodeFieldNamesWithEraAlpha), input), readAndRefineBagFields(requireObjectLike(bag), dayFieldNamesAsc, dateFieldRefiners, []));
}
function monthDayToDate(calendar2, input, bag) {
  const extraFieldNames = getCalendarFieldNames(calendar2, yearFieldNamesAsc, yearFieldNamesWithEraAlpha);
  return mergeFieldsIntoDate(calendar2, pluckProps(monthCodeDayFieldNamesAlpha, input), readAndRefineBagFields(requireObjectLike(bag), extraFieldNames, dateFieldRefiners, []));
}
function fieldsToMonthDay(calendar2, input) {
  const refinedFields = readAndRefineBagFields(input, monthCodeDayFieldNamesAlpha, dateFieldRefiners);
  const [year, monthCodeParts] = refineMonthDayFields(refinedFields, calendar2);
  return createMonthDayFromRefinedFields(refinedFields, calendar2, year, monthCodeParts, 0);
}
function fieldsToYearMonth(calendar2, input) {
  const refinedFields = readAndRefineBagFields(input, getCalendarFieldNames(calendar2, yearMonthCodeFieldNamesAlpha, yearMonthCodeFieldNamesWithEraAlpha), dateFieldRefiners);
  const [year, monthCodeParts] = refineCalendarDateFields(refinedFields, calendar2, 1);
  return createYearMonthFromRefinedFields(refinedFields, calendar2, year, monthCodeParts, 0);
}
function mergeFieldsIntoDate(calendar2, inputFields, extraFields) {
  const mergedFieldNames = getCalendarFieldNames(calendar2, yearMonthCodeDayFieldNamesAlpha, yearMonthCodeDayFieldNamesWithEraAlpha);
  let mergedFields = mergeCalendarFields(calendar2, inputFields, extraFields);
  mergedFields = readAndRefineBagFields(mergedFields, mergedFieldNames, dateFieldRefiners, []);
  const [year, monthCodeParts] = refineCalendarDateFields(mergedFields, calendar2);
  return createDateFromRefinedFields(mergedFields, calendar2, year, monthCodeParts, 0);
}
function epochMilliToInstant(epochMilli) {
  return createEpochNanoSlots(checkEpochNanoInBounds(BigInt(toStrictInteger(epochMilli)) * bigNanoInMilli));
}
function epochNanoToInstant(epochNano) {
  return createEpochNanoSlots(checkEpochNanoInBounds(toBigInt(epochNano)));
}
function applyPlainFormatTimeZone(options) {
  return options.timeZone = "UTC", ["full", "long"].includes(options.timeStyle) && (options.timeStyle = "medium"), options;
}
function applyZonedFormatTimeZone(options, timeZoneId) {
  return void 0 !== options.timeZone && throwTypeError("Cannot specify TimeZone"), options.timeZone = timeZoneId, options;
}
function checkResolvedCalendarCompatible(format, slots, strictCalendarCheck) {
  (strictCalendarCheck || slots.calendar !== isoCalendarImpl) && checkCalendarIdsMatch(getCalendarSlotId(slots.calendar), format.resolvedOptions().calendar);
}
function createOptionsTransformer(shapeFieldNames, invalidShapeFieldNames, ignoredFieldNames, defaultShapeFields, dateStyleReplacementFields) {
  const shapeFieldNameSet = new Set(shapeFieldNames);
  const invalidShapeFieldNameSet = new Set(invalidShapeFieldNames);
  const ignoredFieldNameSet = new Set(ignoredFieldNames);
  return (options, allowPartialOverlap) => {
    let dateStyle;
    let timeStyle;
    const granularShapeFields = {};
    const modifierFields = {};
    const otherFields = {};
    let hasInvalidGranularShapeFields = 0;
    let hasInvalidStyleFields = 0;
    for (const name of Object.keys(options)) {
      const value = options[name];
      void 0 === value || ignoredFieldNameSet.has(name) || (shapeFieldNameSet.has(name) ? "dateStyle" === name ? dateStyle = value : "timeStyle" === name ? timeStyle = value : granularShapeFields[name] = value : "era" === name ? modifierFields[name] = value : invalidShapeFieldNameSet.has(name) ? "dateStyle" === name || "timeStyle" === name ? hasInvalidStyleFields = 1 : hasInvalidGranularShapeFields = 1 : otherFields[name] = value);
    }
    const hasDateStyle = void 0 !== dateStyle;
    const hasTimeStyle = void 0 !== timeStyle;
    const hasAnyStyle = hasDateStyle || hasTimeStyle;
    const hasGranularShapeFields = Object.keys(granularShapeFields).length > 0;
    const hasInvalids = hasInvalidGranularShapeFields || hasInvalidStyleFields;
    const hasShapeFields = hasGranularShapeFields || hasDateStyle || hasTimeStyle;
    const hasModifierFields = Object.keys(modifierFields).length > 0;
    (!allowPartialOverlap && hasInvalids || allowPartialOverlap && hasInvalids && !hasShapeFields || hasAnyStyle && (hasGranularShapeFields || hasModifierFields || hasInvalidGranularShapeFields)) && throwTypeError("Invalid formatting options");
    const transformedOptions = {};
    return hasAnyStyle || hasShapeFields || Object.assign(transformedOptions, defaultShapeFields), Object.assign(transformedOptions, granularShapeFields, modifierFields, otherFields), hasDateStyle && (dateStyleReplacementFields ? Object.assign(transformedOptions, dateStyleReplacementFields[dateStyle]) : transformedOptions.dateStyle = dateStyle), hasTimeStyle && (transformedOptions.timeStyle = timeStyle), transformedOptions;
  };
}
var dateDefaultShapeFields = {
  year: "numeric",
  month: "numeric",
  day: "numeric"
};
var timeDefaultShapeFields = {
  hour: "numeric",
  minute: "numeric",
  second: "numeric"
};
var dateTimeDefaultShapeFields = /* @__PURE__ */ Object.assign({}, dateDefaultShapeFields, timeDefaultShapeFields);
var dateShapeFieldNames = ["weekday", "year", "month", "day", "dateStyle"];
var timeShapeFieldNames = ["dayPeriod", "hour", "minute", "second", "fractionalSecondDigits", "timeStyle"];
var dateTimeShapeFieldNames = /* @__PURE__ */ dateShapeFieldNames.concat(timeShapeFieldNames);
var yearMonthIgnoredFieldNames = /* @__PURE__ */ ["weekday", "day"].concat(timeShapeFieldNames);
var monthDayIgnoredFieldNames = /* @__PURE__ */ ["weekday", "year"].concat(timeShapeFieldNames);
var transformInstantOptions = /* @__PURE__ */ createOptionsTransformer(dateTimeShapeFieldNames, [], [], dateTimeDefaultShapeFields);
var transformZonedOptions = /* @__PURE__ */ createOptionsTransformer(dateTimeShapeFieldNames, [], [], {
  ...dateTimeDefaultShapeFields,
  timeZoneName: "short"
});
var transformDateTimeOptions = /* @__PURE__ */ createOptionsTransformer(dateTimeShapeFieldNames, [], ["timeZoneName"], dateTimeDefaultShapeFields);
var transformDateOptions = /* @__PURE__ */ createOptionsTransformer(dateShapeFieldNames, timeShapeFieldNames, ["timeZoneName"], dateDefaultShapeFields);
var transformTimeOptions = /* @__PURE__ */ createOptionsTransformer(timeShapeFieldNames, dateShapeFieldNames, ["timeZoneName", "era"], timeDefaultShapeFields);
var transformYearMonthOptions = /* @__PURE__ */ createOptionsTransformer(["year", "month", "dateStyle"], yearMonthIgnoredFieldNames, ["timeZoneName"], {
  year: "numeric",
  month: "numeric"
}, {
  full: {
    year: "numeric",
    month: "long"
  },
  long: {
    year: "numeric",
    month: "long"
  },
  medium: {
    year: "numeric",
    month: "short"
  },
  short: {
    year: "2-digit",
    month: "numeric"
  }
});
var transformMonthDayOptions = /* @__PURE__ */ createOptionsTransformer(["month", "day", "dateStyle"], monthDayIgnoredFieldNames, ["timeZoneName", "era"], {
  month: "numeric",
  day: "numeric"
}, {
  full: {
    month: "long",
    day: "numeric"
  },
  long: {
    month: "long",
    day: "numeric"
  },
  medium: {
    month: "short",
    day: "numeric"
  },
  short: {
    month: "numeric",
    day: "numeric"
  }
});
function zonedDateTimeWithPlainTime(zonedDateTimeSlots, plainTimeFields) {
  const { timeZone } = zonedDateTimeSlots;
  const newIsoDateTime = combineDateAndTime(zonedEpochSlotsToIso(zonedDateTimeSlots), plainTimeFields || timeFieldDefaults);
  return createZonedEpochNanoSlots(plainTimeFields ? getSingleInstantFor(timeZone, newIsoDateTime) : getStartOfDayInstantFor(timeZone, newIsoDateTime), timeZone, zonedDateTimeSlots.calendar);
}
function refineDirectionOptions(options) {
  const normalizedOptions = normalizeOptionsOrString(options, "direction");
  const res = coerceDirection(normalizedOptions, 0);
  return res || throwRangeError(invalidEntity2("direction", res)), res;
}
function getCurrentIsoDateTime(timeZone) {
  const epochNano = getCurrentEpochNano();
  const offsetNano = timeZone.B(epochNano);
  return epochNanoToIsoDateTime(epochNano + BigInt(offsetNano));
}
function getCurrentEpochNano() {
  return BigInt(Date.now()) * bigNanoInMilli;
}
function getCurrentTimeZoneId() {
  return new RawDateTimeFormat().resolvedOptions().timeZone || "UTC";
}
function createDateTimeFormatShell(createArgsProvider, transformOptions = identity) {
  const internalsMap = /* @__PURE__ */ new WeakMap();
  function getInternals(format) {
    const internals = internalsMap.get(format);
    return internals || throwTypeError("Invalid calling context"), internals;
  }
  class ShimDateTimeFormat {
    constructor(locales2, options = /* @__PURE__ */ Object.create(null)) {
      const transformedOptions = transformOptions(options);
      const observedOptionNames = [];
      const trackedOptions = new Proxy(/* @__PURE__ */ Object.create(null), {
        get(_target, name) {
          const value = transformedOptions[name];
          return void 0 !== value && observedOptionNames.push(name), value;
        }
      });
      const baseFormat = new RawDateTimeFormat(locales2, trackedOptions);
      const resolvedOptions = baseFormat.resolvedOptions();
      const copiedOptions = pluckProps(observedOptionNames, resolvedOptions);
      internalsMap.set(this, {
        Z: createArgsProvider({
          t: baseFormat,
          Ce: resolvedOptions.locale,
          F: copiedOptions,
          Ee: transformedOptions
        }),
        t: baseFormat
      });
    }
    get format() {
      const internals = getInternals(this);
      return internals.we || (internals.we = (record) => {
        const [format, ...rest] = internals.Z.A(record);
        return format.format(...rest);
      });
    }
    formatToParts(record) {
      const { Z: argsProvider } = getInternals(this);
      const [format, ...rest] = argsProvider.A(record);
      return format.formatToParts(...rest);
    }
    resolvedOptions() {
      return getInternals(this).t.resolvedOptions();
    }
  }
  const { prototype } = ShimDateTimeFormat;
  function DateTimeFormat2(locales2, options) {
    return new ShimDateTimeFormat(locales2, options);
  }
  RawDateTimeFormat.prototype.formatRange && Object.defineProperties(prototype, createPropDescriptors({
    formatRange(record0, record1) {
      const { Z: argsProvider } = getInternals(this);
      const [format, epochMilli0, epochMilli1] = argsProvider.v(record0, record1);
      return format.formatRange(epochMilli0, epochMilli1);
    },
    formatRangeToParts(record0, record1) {
      const { Z: argsProvider } = getInternals(this);
      const [format, epochMilli0, epochMilli1] = argsProvider.v(record0, record1);
      return format.formatRangeToParts(epochMilli0, epochMilli1);
    }
  }));
  const rawStaticDescriptors = Object.getOwnPropertyDescriptors(RawDateTimeFormat);
  return rawStaticDescriptors.prototype.value = prototype, Object.defineProperties(DateTimeFormat2, rawStaticDescriptors), prototype.constructor = DateTimeFormat2, Object.defineProperties(prototype, createStringTagDescriptors("Intl.DateTimeFormat")), DateTimeFormat2;
}

// node_modules/temporal-polyfill/chunks/root.js
var NativeTemporal = globalThis.Temporal;

// node_modules/temporal-polyfill/chunks/apiHelpers.js
var PlainYearMonthBranding = "PlainYearMonth";
var PlainMonthDayBranding = "PlainMonthDay";
var PlainDateBranding = "PlainDate";
var PlainDateTimeBranding = "PlainDateTime";
var PlainTimeBranding = "PlainTime";
var ZonedDateTimeBranding = "ZonedDateTime";
var InstantBranding = "Instant";
var DurationBranding = "Duration";
function defineTemporalClass(branding, cls, getSlots, ...getterMaps) {
  return Object.defineProperties(cls, createNameDescriptors(branding)), Object.defineProperties(cls.prototype, createStringTagDescriptors("Temporal." + branding)), Object.defineProperties(cls.prototype, mapProps((getter) => ({
    get() {
      return getter(getSlots(this));
    },
    configurable: 1
  }), Object.assign({}, ...getterMaps))), cls;
}
var attachDebugString = "noop" !== noop.name || globalThis.process ? noop : (instance) => {
  Object.defineProperty(instance, "_str_", {
    value: instance.toJSON()
  });
};
function invalidRecordType() {
  throwTypeError(invalidCallingContext);
}
function forbiddenValueOf2() {
  throwTypeError(forbiddenValueOf);
}
var yearMonthFieldGetters$1 = {
  era(slots) {
    return computeCalendarEraFields(slots.calendar, slots).era;
  },
  eraYear(slots) {
    return computeCalendarEraFields(slots.calendar, slots).eraYear;
  },
  year(slots) {
    return computeCalendarDateFields(slots.calendar, slots).year;
  },
  month(slots) {
    return computeCalendarDateFields(slots.calendar, slots).month;
  },
  monthCode(slots) {
    return computeCalendarMonthCode(slots.calendar, slots);
  }
};
var dateFieldGetters$1 = {
  era(slots) {
    return computeCalendarEraFields(slots.calendar, slots).era;
  },
  eraYear(slots) {
    return computeCalendarEraFields(slots.calendar, slots).eraYear;
  },
  year(slots) {
    return computeCalendarDateFields(slots.calendar, slots).year;
  },
  month(slots) {
    return computeCalendarDateFields(slots.calendar, slots).month;
  },
  monthCode(slots) {
    return computeCalendarMonthCode(slots.calendar, slots);
  },
  day(slots) {
    return computeCalendarDateFields(slots.calendar, slots).day;
  }
};
var monthDayFieldGetters$1 = {
  monthCode(slots) {
    return computeCalendarMonthCode(slots.calendar, slots);
  },
  day(slots) {
    return computeCalendarDateFields(slots.calendar, slots).day;
  }
};
var yearMonthDerivedGetters = {
  daysInMonth(slots) {
    return computeCalendarDaysInMonth(slots.calendar, slots);
  },
  daysInYear(slots) {
    return computeCalendarDaysInYear(slots.calendar, slots);
  },
  monthsInYear(slots) {
    return computeCalendarMonthsInYear(slots.calendar, slots);
  },
  inLeapYear(slots) {
    return computeCalendarInLeapYear(slots.calendar, slots);
  }
};
var dateDerivedGetters = {
  dayOfWeek(slots) {
    return computeIsoDayOfWeek(slots);
  },
  dayOfYear(slots) {
    return computeCalendarDayOfYear(slots.calendar, slots);
  },
  weekOfYear(slots) {
    return computeCalendarWeekOfYear(slots.calendar, slots);
  },
  yearOfWeek(slots) {
    return computeCalendarYearOfWeek(slots.calendar, slots);
  },
  daysInWeek() {
    return 7;
  },
  daysInMonth(slots) {
    return computeCalendarDaysInMonth(slots.calendar, slots);
  },
  daysInYear(slots) {
    return computeCalendarDaysInYear(slots.calendar, slots);
  },
  monthsInYear(slots) {
    return computeCalendarMonthsInYear(slots.calendar, slots);
  },
  inLeapYear(slots) {
    return computeCalendarInLeapYear(slots.calendar, slots);
  }
};
function diffInstants(invert, instantSlots0, instantSlots1, options) {
  const [largestUnit, smallestUnit, roundingInc, roundingMode] = refineDiffOptions(invert, options, 3, 5);
  return createDiffDurationSlots(invert, diffEpochNanosRounded(instantSlots0.epochNanoseconds, instantSlots1.epochNanoseconds, largestUnit, smallestUnit, roundingInc, roundingMode));
}
function diffZonedDateTimes(invert, slots0, slots1, options) {
  const calendar2 = getCommonCalendar(slots0.calendar, slots1.calendar);
  const [largestUnit, smallestUnit, roundingInc, roundingMode] = refineDiffOptions(invert, options, 5);
  return createDiffDurationSlots(invert, diffZonedDateTimesRounded(calendar2, slots0, slots1, largestUnit, smallestUnit, roundingInc, roundingMode));
}
function diffDateTimes(invert, plainDateTimeSlots0, plainDateTimeSlots1, options) {
  const calendar2 = getCommonCalendar(plainDateTimeSlots0.calendar, plainDateTimeSlots1.calendar);
  const [largestUnit, smallestUnit, roundingInc, roundingMode] = refineDiffOptions(invert, options, 6);
  return createDiffDurationSlots(invert, diffDateTimesRounded(calendar2, plainDateTimeSlots0, plainDateTimeSlots1, largestUnit, smallestUnit, roundingInc, roundingMode));
}
function diffDates(invert, plainDateSlots0, plainDateSlots1, options) {
  const calendar2 = getCommonCalendar(plainDateSlots0.calendar, plainDateSlots1.calendar);
  const [largestUnit, smallestUnit, roundingInc, roundingMode] = refineDiffOptions(invert, options, 6, 9, 6);
  return createDiffDurationSlots(invert, diffDatesRounded(calendar2, plainDateSlots0, plainDateSlots1, largestUnit, smallestUnit, roundingInc, roundingMode));
}
function diffYearMonths(invert, plainYearMonthSlots0, plainYearMonthSlots1, options) {
  const calendar2 = getCommonCalendar(plainYearMonthSlots0.calendar, plainYearMonthSlots1.calendar);
  const [largestUnit, smallestUnit, roundingInc, roundingMode] = refineDiffOptions(invert, options, 9, 9, 8);
  return createDiffDurationSlots(invert, diffYearMonthsRounded(calendar2, plainYearMonthSlots0, plainYearMonthSlots1, largestUnit, smallestUnit, roundingInc, roundingMode));
}
function diffTimes(invert, plainTimeSlots0, plainTimeSlots1, options) {
  const [largestUnit, smallestUnit, roundingInc, roundingMode] = refineDiffOptions(invert, options, 5, 5);
  return createDiffDurationSlots(invert, diffTimesRounded(plainTimeSlots0, plainTimeSlots1, largestUnit, smallestUnit, roundingInc, roundingMode));
}
function createDiffDurationSlots(invert, durationFields) {
  return createDurationSlots(invert ? negateDurationFields(durationFields) : durationFields);
}
function withDateFields(slots, modFields, options) {
  const { calendar: calendar2 } = slots;
  const fields = mergeDateFields(calendar2, slots, modFields);
  const [year, monthCodeParts] = refineCalendarDateFields(fields, calendar2);
  const overflow = refineOverflowOptions(options);
  return createDateFromRefinedFields(fields, calendar2, year, monthCodeParts, overflow);
}
function withDateTimeFields(slots, modFields, options) {
  const { calendar: calendar2 } = slots;
  const [mergedFields, calendarFields] = mergeDateTimeFields(calendar2, slots, modFields);
  const [year, monthCodeParts] = refineCalendarDateFields(calendarFields, calendar2);
  const overflow = refineOverflowOptions(options);
  return createDateTimeFromMergedFields(mergedFields, calendarFields, calendar2, year, monthCodeParts, overflow);
}
function withYearMonthFields(slots, modFields, options) {
  const { calendar: calendar2 } = slots;
  const fields = mergeYearMonthFields(calendar2, slots, modFields);
  const [year, monthCodeParts] = refineCalendarDateFields(fields, calendar2, 1);
  const overflow = refineOverflowOptions(options);
  return createYearMonthFromRefinedFields(fields, calendar2, year, monthCodeParts, overflow);
}
function withMonthDayFields(slots, modFields, options) {
  const { calendar: calendar2 } = slots;
  const fields = mergeMonthDayFields(calendar2, slots, modFields);
  const [year, monthCodeParts] = refineMonthDayFields(fields, calendar2);
  const overflow = refineOverflowOptions(options);
  return createMonthDayFromRefinedFields(fields, calendar2, year, monthCodeParts, overflow);
}
function withTimeFields(slots, modFields, options) {
  const refinedFields = mergeTimeFields(slots, modFields);
  const overflow = refineOverflowOptions(options);
  return resolveTimeFields(refinedFields, overflow);
}
function withZonedDateTimeFields(slots, modFields, options) {
  const { calendar: calendar2 } = slots;
  const [mergedFields, calendarFields] = mergeZonedDateTimeFields(calendar2, slots, modFields);
  const [year, monthCodeParts] = refineCalendarDateFields(calendarFields, calendar2);
  const [overflow, offsetDisambig, epochDisambig] = refineZonedFieldOptions(options, 2);
  return createZonedDateTimeFromMergedFields(slots, mergedFields, calendarFields, year, monthCodeParts, overflow, offsetDisambig, epochDisambig);
}

// node_modules/temporal-polyfill/chunks/classApi.js
function createDateTimeFormatClass(getTemporalBrandingAndSlots2) {
  return createDateTimeFormatShell((internals) => {
    const getTemporalFormat = memoize((branding) => {
      let options;
      switch (branding) {
        case InstantBranding:
          options = transformInstantOptions(internals.F, 1);
          break;
        case PlainDateTimeBranding:
          options = applyPlainFormatTimeZone(transformDateTimeOptions(internals.F, 1));
          break;
        case PlainDateBranding:
          options = applyPlainFormatTimeZone(transformDateOptions(internals.F, 1));
          break;
        case PlainTimeBranding:
          options = applyPlainFormatTimeZone(transformTimeOptions(internals.F, 1));
          break;
        case PlainYearMonthBranding:
          options = applyPlainFormatTimeZone(transformYearMonthOptions(internals.F, 1));
          break;
        case PlainMonthDayBranding:
          options = applyPlainFormatTimeZone(transformMonthDayOptions(internals.F, 1));
          break;
        default:
          throwTypeError(invalidFormatType(branding));
      }
      return new RawDateTimeFormat(internals.Ce, options);
    });
    return {
      A(formattable) {
        if (void 0 === formattable) {
          return [internals.t];
        }
        const brandingAndSlots = getTemporalBrandingAndSlots2(formattable);
        if (!brandingAndSlots) {
          return [internals.t, Number(formattable)];
        }
        const [branding, slots] = brandingAndSlots;
        const format = getTemporalFormat(branding);
        return checkTemporalDateTimeFormatCompatible(format, branding, slots), [format, temporalDateTimeToEpochMilli(branding, slots)];
      },
      v(start, end) {
        void 0 !== start && void 0 !== end || throwTypeError(mismatchingFormatTypes);
        const startBrandingAndSlots = getTemporalBrandingAndSlots2(start);
        const startEpochMilli = startBrandingAndSlots ? void 0 : Number(start);
        const endBrandingAndSlots = getTemporalBrandingAndSlots2(end);
        const endEpochMilli = endBrandingAndSlots ? void 0 : Number(end);
        if (!startBrandingAndSlots && !endBrandingAndSlots) {
          return [internals.t, startEpochMilli, endEpochMilli];
        }
        startBrandingAndSlots && endBrandingAndSlots || throwTypeError(mismatchingFormatTypes);
        const [startBranding, startSlots] = startBrandingAndSlots;
        const [endBranding, endSlots] = endBrandingAndSlots;
        startBranding !== endBranding && throwTypeError(mismatchingFormatTypes);
        const format = getTemporalFormat(startBranding);
        return checkTemporalDateTimeFormatCompatible(format, startBranding, startSlots), checkTemporalDateTimeFormatCompatible(format, startBranding, endSlots), [format, temporalDateTimeToEpochMilli(startBranding, startSlots), temporalDateTimeToEpochMilli(startBranding, endSlots)];
      }
    };
  });
}
function checkTemporalDateTimeFormatCompatible(format, branding, slots) {
  switch (branding) {
    case InstantBranding:
    case PlainTimeBranding:
      return;
    case PlainDateTimeBranding:
    case PlainDateBranding:
      return void checkResolvedCalendarCompatible(format, slots);
    case PlainYearMonthBranding:
    case PlainMonthDayBranding:
      return void checkResolvedCalendarCompatible(format, slots, 1);
    default:
      throwTypeError(invalidFormatType(branding));
  }
}
function temporalDateTimeToEpochMilli(branding, slots) {
  switch (branding) {
    case InstantBranding:
      return epochNanoToMilli(slots.epochNanoseconds);
    case PlainDateTimeBranding:
      return isoDateTimeToEpochMilli(slots);
    case PlainDateBranding:
    case PlainYearMonthBranding:
    case PlainMonthDayBranding:
      return isoDateToEpochMilli(slots);
    case PlainTimeBranding:
      return timeFieldsToMilli(slots);
    default:
      throwTypeError(invalidFormatType(branding));
  }
}

// node_modules/temporal-polyfill/chunks/classApi-basic.js
function resolveBasicCalendarId(rawCalendarId) {
  const lowerRawCalendarId = requireString(rawCalendarId).toLowerCase();
  return lowerRawCalendarId === isoCalendarId ? isoCalendarImpl : lowerRawCalendarId === gregoryCalendarId ? gregoryCalendarImpl : void throwRangeError(exoticCalendarRequired(rawCalendarId, "temporal-polyfill/full"));
}
function resolveBasicCalendarArg(rawCalendarId = isoCalendarId) {
  return resolveBasicCalendarId(rawCalendarId);
}
var zonedDateTimeSlotsMap = /* @__PURE__ */ new WeakMap();
var ZonedDateTime = /* @__PURE__ */ defineTemporalClass(ZonedDateTimeBranding, class {
  constructor(epochNanoseconds, timeZoneId, calendar2 = void 0) {
    const epochNano = checkEpochNanoInBounds(toBigInt(epochNanoseconds));
    const timeZone = queryTimeZone(refineTimeZoneId(timeZoneId));
    const calendarImpl = resolveBasicCalendarArg(calendar2);
    initZonedDateTime(this, createZonedEpochNanoSlots(epochNano, timeZone, calendarImpl));
  }
  static from(arg, options = void 0) {
    return createZonedDateTime(toZonedDateTimeSlots(arg, options));
  }
  static compare(arg0, arg1) {
    return compareZonedEpochSlots(toZonedDateTimeSlots(arg0), toZonedDateTimeSlots(arg1));
  }
  get calendarId() {
    return getCalendarSlotId(getZonedDateTimeSlots(this).calendar);
  }
  get timeZoneId() {
    return getZonedDateTimeSlots(this).timeZone.id;
  }
  get epochMilliseconds() {
    return epochNanoToMilli(getZonedDateTimeSlots(this).epochNanoseconds);
  }
  get epochNanoseconds() {
    return getZonedDateTimeSlots(this).epochNanoseconds;
  }
  get offset() {
    return formatOffsetNano(zonedEpochSlotsToIso(getZonedDateTimeSlots(this)).offsetNanoseconds);
  }
  get offsetNanoseconds() {
    return zonedEpochSlotsToIso(getZonedDateTimeSlots(this)).offsetNanoseconds;
  }
  get hoursInDay() {
    return computeZonedHoursInDay(getZonedDateTimeSlots(this));
  }
  with(mod3, options = void 0) {
    return createZonedDateTime(withZonedDateTimeFields(getZonedDateTimeSlots(this), validateBag(mod3), options));
  }
  withCalendar(calendarArg) {
    return createZonedDateTime({
      ...getZonedDateTimeSlots(this),
      calendar: refineCalendarArg(calendarArg)
    });
  }
  withTimeZone(timeZoneArg) {
    return createZonedDateTime({
      ...getZonedDateTimeSlots(this),
      timeZone: queryTimeZone(refineTimeZoneArg(timeZoneArg))
    });
  }
  withPlainTime(plainTimeArg = void 0) {
    return createZonedDateTime(zonedDateTimeWithPlainTime(getZonedDateTimeSlots(this), optionalToPlainTimeFields(plainTimeArg)));
  }
  add(durationArg, options = void 0) {
    const slots = getZonedDateTimeSlots(this);
    return createZonedDateTime(moveZonedEpochSlots(slots, toDurationSlots(durationArg), refineOverflowOptions(options)));
  }
  subtract(durationArg, options = void 0) {
    const slots = getZonedDateTimeSlots(this);
    return createZonedDateTime(moveZonedEpochSlots(slots, negateDurationFields(toDurationSlots(durationArg)), refineOverflowOptions(options)));
  }
  until(otherArg, options = void 0) {
    const slots = getZonedDateTimeSlots(this);
    const other = toZonedDateTimeSlots(otherArg);
    return createDuration(diffZonedDateTimes(0, slots, other, options));
  }
  since(otherArg, options = void 0) {
    const slots = getZonedDateTimeSlots(this);
    const other = toZonedDateTimeSlots(otherArg);
    return createDuration(diffZonedDateTimes(1, slots, other, options));
  }
  round(options) {
    const slots = getZonedDateTimeSlots(this);
    const [smallestUnit, roundingInc, roundingMode] = refineRoundingOptions(options);
    return createZonedDateTime(roundZonedEpochSlotsToUnit(slots, smallestUnit, roundingInc, roundingMode));
  }
  startOfDay() {
    return createZonedDateTime(computeZonedStartOfDay(getZonedDateTimeSlots(this)));
  }
  equals(otherArg) {
    return zonedDateTimesEqual(getZonedDateTimeSlots(this), toZonedDateTimeSlots(otherArg));
  }
  toInstant() {
    return createInstant(zonedDateTimeToInstant(getZonedDateTimeSlots(this)));
  }
  toPlainDateTime() {
    return createPlainDateTime(zonedDateTimeToDateTime(getZonedDateTimeSlots(this)));
  }
  toPlainDate() {
    return createPlainDate(zonedDateTimeToDate(getZonedDateTimeSlots(this)));
  }
  toPlainTime() {
    return createPlainTime(zonedDateTimeToTime(getZonedDateTimeSlots(this)));
  }
  toLocaleString(locales2 = void 0, options = {}) {
    const slots = getZonedDateTimeSlots(this);
    const format = new RawDateTimeFormat(locales2, applyZonedFormatTimeZone(transformZonedOptions(options), getZonedTimeZoneId(slots)));
    return checkResolvedCalendarCompatible(format, slots), format.format(epochNanoToMilli(slots.epochNanoseconds));
  }
  toString(options = void 0) {
    return formatZonedDateTimeIso(getZonedDateTimeSlots(this), options);
  }
  toJSON() {
    return formatZonedDateTimeIso(getZonedDateTimeSlots(this));
  }
  getTimeZoneTransition(options) {
    const slots = getZonedDateTimeSlots(this);
    const newEpochNano = slots.timeZone.C(slots.epochNanoseconds, refineDirectionOptions(options));
    return void 0 !== newEpochNano ? createZonedDateTime({
      ...slots,
      epochNanoseconds: newEpochNano
    }) : null;
  }
  valueOf() {
    return forbiddenValueOf2();
  }
}, getZonedDateTimeIsoSlots, dateFieldGetters$1, dateDerivedGetters, timeGetters);
function createZonedDateTime(slots) {
  return initZonedDateTime(Object.create(ZonedDateTime.prototype), slots);
}
function getZonedDateTimeSlots(obj) {
  return getZonedDateTimeSlotsIfPresent(obj) || invalidRecordType();
}
function getZonedDateTimeIsoSlots(obj) {
  const slots = getZonedDateTimeSlots(obj);
  return {
    ...zonedEpochSlotsToIso(slots),
    calendar: slots.calendar
  };
}
function getZonedDateTimeSlotsIfPresent(obj) {
  return zonedDateTimeSlotsMap.get(obj);
}
function toZonedDateTimeSlots(arg, options) {
  if (isObjectLike2(arg)) {
    const ownSlots = getZonedDateTimeSlotsIfPresent(arg);
    if (ownSlots) {
      return refineZonedFieldOptions(options), ownSlots;
    }
    const calendar2 = getCalendarFromBag(arg);
    return refineZonedDateTimeObjectLike(refineTimeZoneArg, calendar2, arg, options);
  }
  return parseZonedDateTime(arg, resolveBasicCalendarId, options);
}
function initZonedDateTime(instance, slots) {
  return zonedDateTimeSlotsMap.set(instance, slots), attachDebugString(instance), instance;
}
function refineTimeZoneArg(arg) {
  if (isObjectLike2(arg)) {
    const slots = getZonedDateTimeSlotsIfPresent(arg);
    return slots || throwTypeError(invalidTimeZone(arg)), slots.timeZone.id;
  }
  return ((arg2) => resolveTimeZoneId(parseTimeZoneId(requireString(arg2))))(arg);
}
var instantSlotsMap = /* @__PURE__ */ new WeakMap();
var Instant = /* @__PURE__ */ defineTemporalClass(InstantBranding, class {
  constructor(epochNanoseconds) {
    const epochNano = checkEpochNanoInBounds(toBigInt(epochNanoseconds));
    initInstant(this, createEpochNanoSlots(epochNano));
  }
  static from(arg) {
    return createInstant(toInstantSlots(arg));
  }
  static fromEpochMilliseconds(epochMilli) {
    return createInstant(epochMilliToInstant(epochMilli));
  }
  static fromEpochNanoseconds(epochNano) {
    return createInstant(epochNanoToInstant(epochNano));
  }
  static compare(a, b) {
    return compareZonedEpochSlots(toInstantSlots(a), toInstantSlots(b));
  }
  get epochMilliseconds() {
    return epochNanoToMilli(getInstantSlots(this).epochNanoseconds);
  }
  get epochNanoseconds() {
    return getInstantSlots(this).epochNanoseconds;
  }
  add(durationArg) {
    const slots = getInstantSlots(this);
    return createInstant(createEpochNanoSlots(moveEpochNano(slots.epochNanoseconds, toDurationSlots(durationArg))));
  }
  subtract(durationArg) {
    const slots = getInstantSlots(this);
    return createInstant(createEpochNanoSlots(moveEpochNano(slots.epochNanoseconds, negateDurationFields(toDurationSlots(durationArg)))));
  }
  until(otherArg, options = void 0) {
    return createDuration(diffInstants(0, getInstantSlots(this), toInstantSlots(otherArg), options));
  }
  since(otherArg, options = void 0) {
    return createDuration(diffInstants(1, getInstantSlots(this), toInstantSlots(otherArg), options));
  }
  round(options) {
    const slots = getInstantSlots(this);
    const [smallestUnit, roundingInc, roundingMode] = refineRoundingOptions(options, 5, 1);
    return createInstant(createEpochNanoSlots(roundBigNanoToDayOriginInc(slots.epochNanoseconds, computeBigNanoInc(smallestUnit, roundingInc), roundingMode)));
  }
  equals(otherArg) {
    return instantsEqual(getInstantSlots(this), toInstantSlots(otherArg));
  }
  toZonedDateTimeISO(timeZoneArg) {
    return createZonedDateTime(instantToZonedDateTime(getInstantSlots(this), queryTimeZone(refineTimeZoneArg(timeZoneArg))));
  }
  toLocaleString(locales2 = void 0, options = {}) {
    const slots = getInstantSlots(this);
    return new RawDateTimeFormat(locales2, transformInstantOptions(options)).format(epochNanoToMilli(slots.epochNanoseconds));
  }
  toString(options = void 0) {
    return formatInstantIso(refineTimeZoneArg, getInstantSlots(this), options);
  }
  toJSON() {
    return formatInstantIso(refineTimeZoneArg, getInstantSlots(this));
  }
  valueOf() {
    return forbiddenValueOf2();
  }
});
function createInstant(slots) {
  return initInstant(Object.create(Instant.prototype), slots);
}
function getInstantSlots(obj) {
  return getInstantSlotsIfPresent(obj) || invalidRecordType();
}
function getInstantSlotsIfPresent(obj) {
  return instantSlotsMap.get(obj);
}
function toInstantSlots(arg) {
  if (isObjectLike2(arg)) {
    const ownSlots = getInstantSlotsIfPresent(arg);
    if (ownSlots) {
      return ownSlots;
    }
    const zonedDateTimeSlots = getZonedDateTimeSlotsIfPresent(arg);
    if (zonedDateTimeSlots) {
      return createEpochNanoSlots(zonedDateTimeSlots.epochNanoseconds);
    }
  }
  return parseInstant(arg);
}
var { toTemporalInstant } = {
  toTemporalInstant() {
    const epochMilli = Date.prototype.valueOf.call(this);
    return createInstant(createEpochNanoSlots(BigInt(requireNumberIsInteger(epochMilli)) * bigNanoInMilli));
  }
};
function initInstant(instance, slots) {
  return instantSlotsMap.set(instance, slots), attachDebugString(instance), instance;
}
var plainMonthDaySlotsMap = /* @__PURE__ */ new WeakMap();
var PlainMonthDay = /* @__PURE__ */ defineTemporalClass(PlainMonthDayBranding, class {
  constructor(isoMonth, isoDay, calendar2 = void 0, referenceIsoYear) {
    const isoMonthInt = toIntegerWithTrunc(isoMonth);
    const isoDayInt = toIntegerWithTrunc(isoDay);
    const calendarImpl = resolveBasicCalendarArg(calendar2);
    const isoYearInt = toIntegerWithTrunc(referenceIsoYear ?? isoEpochFirstLeapYear);
    const fields = checkIsoDateInBounds(validateIsoDateFields({
      year: isoYearInt,
      month: isoMonthInt,
      day: isoDayInt
    }));
    initPlainMonthDay(this, createDateSlots(fields, calendarImpl));
  }
  static from(arg, options = void 0) {
    return createPlainMonthDay(toPlainMonthDaySlots(arg, options));
  }
  get calendarId() {
    return getCalendarSlotId(getPlainMonthDaySlots(this).calendar);
  }
  with(mod3, options = void 0) {
    return createPlainMonthDay(withMonthDayFields(getPlainMonthDaySlots(this), validateBag(mod3), options));
  }
  equals(otherArg) {
    return plainMonthDaysEqual(getPlainMonthDaySlots(this), toPlainMonthDaySlots(otherArg));
  }
  toPlainDate(bag) {
    const slots = getPlainMonthDaySlots(this);
    return createPlainDate(monthDayToDate(slots.calendar, this, bag));
  }
  toLocaleString(locales2 = void 0, options = {}) {
    const slots = getPlainMonthDaySlots(this);
    const format = new RawDateTimeFormat(locales2, applyPlainFormatTimeZone(transformMonthDayOptions(options)));
    return checkResolvedCalendarCompatible(format, slots, 1), format.format(isoDateToEpochMilli(slots));
  }
  toString(options = void 0) {
    return formatPlainMonthDayIso(getPlainMonthDaySlots(this), options);
  }
  toJSON() {
    return formatPlainMonthDayIso(getPlainMonthDaySlots(this));
  }
  valueOf() {
    return forbiddenValueOf2();
  }
}, getPlainMonthDaySlots, monthDayFieldGetters$1);
function createPlainMonthDay(slots) {
  return initPlainMonthDay(Object.create(PlainMonthDay.prototype), slots);
}
function getPlainMonthDaySlots(obj) {
  return getPlainMonthDaySlotsIfPresent(obj) || invalidRecordType();
}
function getPlainMonthDaySlotsIfPresent(obj) {
  return plainMonthDaySlotsMap.get(obj);
}
function toPlainMonthDaySlots(arg, options) {
  if (isObjectLike2(arg)) {
    const ownSlots = getPlainMonthDaySlotsIfPresent(arg);
    if (ownSlots) {
      return refineOverflowOptions(options), ownSlots;
    }
    const calendarMaybe = extractCalendarFromBag(arg);
    return refinePlainMonthDayObjectLike(void 0 === calendarMaybe ? isoCalendarImpl : calendarMaybe, void 0 === calendarMaybe, arg, options);
  }
  const res = parsePlainMonthDay(arg, resolveBasicCalendarId);
  return refineOverflowOptions(options), res;
}
function initPlainMonthDay(instance, slots) {
  return plainMonthDaySlotsMap.set(instance, slots), attachDebugString(instance), instance;
}
var plainYearMonthSlotsMap = /* @__PURE__ */ new WeakMap();
var PlainYearMonth = /* @__PURE__ */ defineTemporalClass(PlainYearMonthBranding, class {
  constructor(isoYear, isoMonth, calendar2 = void 0, referenceIsoDay) {
    const isoYearInt = toIntegerWithTrunc(isoYear);
    const isoMonthInt = toIntegerWithTrunc(isoMonth);
    const calendarImpl = resolveBasicCalendarArg(calendar2);
    const isoDayInt = toIntegerWithTrunc(referenceIsoDay ?? 1);
    const fields = checkIsoYearMonthInBounds(validateIsoDateFields({
      year: isoYearInt,
      month: isoMonthInt,
      day: isoDayInt
    }));
    initPlainYearMonth(this, createDateSlots(fields, calendarImpl));
  }
  static from(arg, options = void 0) {
    return createPlainYearMonth(toPlainYearMonthSlots(arg, options));
  }
  static compare(arg0, arg1) {
    return compareIsoDateFields(toPlainYearMonthSlots(arg0), toPlainYearMonthSlots(arg1));
  }
  get calendarId() {
    return getCalendarSlotId(getPlainYearMonthSlots(this).calendar);
  }
  with(mod3, options = void 0) {
    return createPlainYearMonth(withYearMonthFields(getPlainYearMonthSlots(this), validateBag(mod3), options));
  }
  add(durationArg, options = void 0) {
    const slots = getPlainYearMonthSlots(this);
    return createPlainYearMonth(createDateSlots(moveYearMonth(slots.calendar, slots, toDurationSlots(durationArg), refineOverflowOptions(options)), slots.calendar));
  }
  subtract(durationArg, options = void 0) {
    const slots = getPlainYearMonthSlots(this);
    return createPlainYearMonth(createDateSlots(moveYearMonth(slots.calendar, slots, negateDurationFields(toDurationSlots(durationArg)), refineOverflowOptions(options)), slots.calendar));
  }
  until(otherArg, options = void 0) {
    const slots = getPlainYearMonthSlots(this);
    const other = toPlainYearMonthSlots(otherArg);
    return createDuration(diffYearMonths(0, slots, other, options));
  }
  since(otherArg, options = void 0) {
    const slots = getPlainYearMonthSlots(this);
    const other = toPlainYearMonthSlots(otherArg);
    return createDuration(diffYearMonths(1, slots, other, options));
  }
  equals(otherArg) {
    return plainYearMonthsEqual(getPlainYearMonthSlots(this), toPlainYearMonthSlots(otherArg));
  }
  toPlainDate(bag) {
    const slots = getPlainYearMonthSlots(this);
    return createPlainDate(yearMonthToDate(slots.calendar, this, bag));
  }
  toLocaleString(locales2 = void 0, options = {}) {
    const slots = getPlainYearMonthSlots(this);
    const format = new RawDateTimeFormat(locales2, applyPlainFormatTimeZone(transformYearMonthOptions(options)));
    return checkResolvedCalendarCompatible(format, slots, 1), format.format(isoDateToEpochMilli(slots));
  }
  toString(options = void 0) {
    return formatPlainYearMonthIso(getPlainYearMonthSlots(this), options);
  }
  toJSON() {
    return formatPlainYearMonthIso(getPlainYearMonthSlots(this));
  }
  valueOf() {
    return forbiddenValueOf2();
  }
}, getPlainYearMonthSlots, yearMonthFieldGetters$1, yearMonthDerivedGetters);
function createPlainYearMonth(slots) {
  return initPlainYearMonth(Object.create(PlainYearMonth.prototype), slots);
}
function getPlainYearMonthSlots(obj) {
  return getPlainYearMonthSlotsIfPresent(obj) || invalidRecordType();
}
function getPlainYearMonthSlotsIfPresent(obj) {
  return plainYearMonthSlotsMap.get(obj);
}
function toPlainYearMonthSlots(arg, options) {
  if (isObjectLike2(arg)) {
    const ownSlots = getPlainYearMonthSlotsIfPresent(arg);
    if (ownSlots) {
      return refineOverflowOptions(options), ownSlots;
    }
    const calendar2 = getCalendarFromBag(arg);
    return refinePlainYearMonthObjectLike(calendar2, arg, options);
  }
  const res = parsePlainYearMonth(arg, resolveBasicCalendarId);
  return refineOverflowOptions(options), res;
}
function initPlainYearMonth(instance, slots) {
  return plainYearMonthSlotsMap.set(instance, slots), attachDebugString(instance), instance;
}
function getTemporalBrandingAndSlots(obj) {
  if (!isObjectLike2(obj)) {
    return;
  }
  let slots = getInstantSlotsIfPresent(obj);
  return slots ? [InstantBranding, slots] : (slots = getZonedDateTimeSlotsIfPresent(obj), slots ? [ZonedDateTimeBranding, slots] : (slots = getPlainDateTimeSlotsIfPresent(obj), slots ? [PlainDateTimeBranding, slots] : (slots = getPlainDateSlotsIfPresent(obj), slots ? [PlainDateBranding, slots] : (slots = getPlainTimeSlotsIfPresent(obj), slots ? [PlainTimeBranding, slots] : (slots = getPlainYearMonthSlotsIfPresent(obj), slots ? [PlainYearMonthBranding, slots] : (slots = getPlainMonthDaySlotsIfPresent(obj), slots ? [PlainMonthDayBranding, slots] : (slots = getDurationSlotsIfPresent(obj), slots ? [DurationBranding, slots] : void 0)))))));
}
function validateBag(bag) {
  return (getTemporalBrandingAndSlots(bag) || void 0 !== bag.calendar || void 0 !== bag.timeZone) && throwTypeError(invalidBag), bag;
}
var plainTimeSlotsMap = /* @__PURE__ */ new WeakMap();
var PlainTime = /* @__PURE__ */ defineTemporalClass(PlainTimeBranding, class {
  constructor(hour = 0, minute = 0, second = 0, millisecond = 0, microsecond = 0, nanosecond = 0) {
    const fields = validateTimeFields(mapProps(toIntegerWithTrunc, {
      hour,
      minute,
      second,
      millisecond,
      microsecond,
      nanosecond
    }));
    initPlainTime(this, createTimeSlots(fields));
  }
  static from(arg, options = void 0) {
    return createPlainTime(toPlainTimeSlots(arg, options));
  }
  static compare(arg0, arg1) {
    return compareTimeFields(toPlainTimeSlots(arg0), toPlainTimeSlots(arg1));
  }
  with(mod3, options = void 0) {
    return createPlainTime(withTimeFields(getPlainTimeSlots(this), validateBag(mod3), options));
  }
  add(durationArg) {
    const slots = getPlainTimeSlots(this);
    return createPlainTime(moveTime(slots, toDurationSlots(durationArg))[0]);
  }
  subtract(durationArg) {
    const slots = getPlainTimeSlots(this);
    return createPlainTime(moveTime(slots, negateDurationFields(toDurationSlots(durationArg)))[0]);
  }
  until(otherArg, options = void 0) {
    return createDuration(diffTimes(0, getPlainTimeSlots(this), toPlainTimeSlots(otherArg), options));
  }
  since(otherArg, options = void 0) {
    return createDuration(diffTimes(1, getPlainTimeSlots(this), toPlainTimeSlots(otherArg), options));
  }
  round(options) {
    const slots = getPlainTimeSlots(this);
    const [smallestUnit, roundingInc, roundingMode] = refineRoundingOptions(options, 5);
    return createPlainTime(roundTimeToUnit(slots, smallestUnit, roundingInc, roundingMode)[0]);
  }
  equals(other) {
    return plainTimesEqual(getPlainTimeSlots(this), toPlainTimeSlots(other));
  }
  toLocaleString(locales2 = void 0, options = {}) {
    const slots = getPlainTimeSlots(this);
    return new RawDateTimeFormat(locales2, applyPlainFormatTimeZone(transformTimeOptions(options))).format(timeFieldsToMilli(slots));
  }
  toString(options = void 0) {
    return formatPlainTimeIso(getPlainTimeSlots(this), options);
  }
  toJSON() {
    return formatPlainTimeIso(getPlainTimeSlots(this));
  }
  valueOf() {
    return forbiddenValueOf2();
  }
}, getPlainTimeSlots, timeGetters);
function createPlainTime(slots) {
  return initPlainTime(Object.create(PlainTime.prototype), slots);
}
function getPlainTimeSlots(obj) {
  return getPlainTimeSlotsIfPresent(obj) || invalidRecordType();
}
function getPlainTimeSlotsIfPresent(obj) {
  return plainTimeSlotsMap.get(obj);
}
function toPlainTimeSlots(arg, options) {
  if (isObjectLike2(arg)) {
    const ownSlots = getPlainTimeSlotsIfPresent(arg);
    if (ownSlots) {
      return refineOverflowOptions(options), ownSlots;
    }
    const dateTimeSlots = getPlainDateTimeSlotsIfPresent(arg);
    if (dateTimeSlots) {
      return refineOverflowOptions(options), createTimeSlots(dateTimeSlots);
    }
    const zonedDateTimeSlots = getZonedDateTimeSlotsIfPresent(arg);
    return zonedDateTimeSlots ? (refineOverflowOptions(options), zonedDateTimeToTime(zonedDateTimeSlots)) : refinePlainTimeObjectLike(arg, options);
  }
  const timeSlots = parsePlainTime(arg);
  return refineOverflowOptions(options), timeSlots;
}
function optionalToPlainTimeFields(timeArg) {
  return void 0 === timeArg ? void 0 : toPlainTimeSlots(timeArg);
}
function initPlainTime(instance, slots) {
  return plainTimeSlotsMap.set(instance, slots), attachDebugString(instance), instance;
}
var plainDateTimeSlotsMap = /* @__PURE__ */ new WeakMap();
var PlainDateTime = /* @__PURE__ */ defineTemporalClass(PlainDateTimeBranding, class {
  constructor(isoYear, isoMonth, isoDay, hour = 0, minute = 0, second = 0, millisecond = 0, microsecond = 0, nanosecond = 0, calendar2 = void 0) {
    const fields = checkIsoDateTimeInBounds(validateIsoDateTimeFields(mapProps(toIntegerWithTrunc, {
      year: isoYear,
      month: isoMonth,
      day: isoDay,
      hour,
      minute,
      second,
      millisecond,
      microsecond,
      nanosecond
    })));
    const calendarImpl = resolveBasicCalendarArg(calendar2);
    initPlainDateTime(this, createDateTimeSlots(fields, calendarImpl));
  }
  static from(arg, options = void 0) {
    return createPlainDateTime(toPlainDateTimeSlots(arg, options));
  }
  static compare(arg0, arg1) {
    const slots0 = toPlainDateTimeSlots(arg0);
    const slots1 = toPlainDateTimeSlots(arg1);
    return compareIsoDateTimeFields(slots0, slots1);
  }
  get calendarId() {
    return getCalendarSlotId(getPlainDateTimeSlots(this).calendar);
  }
  with(mod3, options = void 0) {
    return createPlainDateTime(withDateTimeFields(getPlainDateTimeSlots(this), validateBag(mod3), options));
  }
  withCalendar(calendarArg) {
    const slots = getPlainDateTimeSlots(this);
    return createPlainDateTime(createDateTimeSlots(slots, refineCalendarArg(calendarArg)));
  }
  withPlainTime(plainTimeArg = void 0) {
    const slots = getPlainDateTimeSlots(this);
    return createPlainDateTime(createDateTimeFromRefinedFields(slots, optionalToPlainTimeFields(plainTimeArg), slots.calendar));
  }
  add(durationArg, options = void 0) {
    const slots = getPlainDateTimeSlots(this);
    return createPlainDateTime(createDateTimeSlots(moveDateTime(slots.calendar, slots, toDurationSlots(durationArg), refineOverflowOptions(options)), slots.calendar));
  }
  subtract(durationArg, options = void 0) {
    const slots = getPlainDateTimeSlots(this);
    return createPlainDateTime(createDateTimeSlots(moveDateTime(slots.calendar, slots, negateDurationFields(toDurationSlots(durationArg)), refineOverflowOptions(options)), slots.calendar));
  }
  until(otherArg, options = void 0) {
    const slots = getPlainDateTimeSlots(this);
    const other = toPlainDateTimeSlots(otherArg);
    return createDuration(diffDateTimes(0, slots, other, options));
  }
  since(otherArg, options = void 0) {
    const slots = getPlainDateTimeSlots(this);
    const other = toPlainDateTimeSlots(otherArg);
    return createDuration(diffDateTimes(1, slots, other, options));
  }
  round(options) {
    const slots = getPlainDateTimeSlots(this);
    const [smallestUnit, roundingInc, roundingMode] = refineRoundingOptions(options);
    return createPlainDateTime(createDateTimeSlots(roundDateTimeToUnit(slots, smallestUnit, roundingInc, roundingMode), slots.calendar));
  }
  equals(otherArg) {
    return plainDateTimesEqual(getPlainDateTimeSlots(this), toPlainDateTimeSlots(otherArg));
  }
  toZonedDateTime(timeZoneArg, options = void 0) {
    return createZonedDateTime(dateTimeToZonedDateTime(getPlainDateTimeSlots(this), queryTimeZone(refineTimeZoneArg(timeZoneArg)), refineEpochDisambigOptions(options)));
  }
  toPlainDate() {
    const slots = getPlainDateTimeSlots(this);
    return createPlainDate(createDateSlots(slots, slots.calendar));
  }
  toPlainTime() {
    return createPlainTime(createTimeSlots(getPlainDateTimeSlots(this)));
  }
  toLocaleString(locales2 = void 0, options = {}) {
    const slots = getPlainDateTimeSlots(this);
    const format = new RawDateTimeFormat(locales2, applyPlainFormatTimeZone(transformDateTimeOptions(options)));
    return checkResolvedCalendarCompatible(format, slots), format.format(isoDateTimeToEpochMilli(slots));
  }
  toString(options = void 0) {
    return formatPlainDateTimeIso(getPlainDateTimeSlots(this), options);
  }
  toJSON() {
    return formatPlainDateTimeIso(getPlainDateTimeSlots(this));
  }
  valueOf() {
    return forbiddenValueOf2();
  }
}, getPlainDateTimeSlots, dateFieldGetters$1, dateDerivedGetters, timeGetters);
function createPlainDateTime(slots) {
  return initPlainDateTime(Object.create(PlainDateTime.prototype), slots);
}
function getPlainDateTimeSlots(obj) {
  return getPlainDateTimeSlotsIfPresent(obj) || invalidRecordType();
}
function getPlainDateTimeSlotsIfPresent(obj) {
  return plainDateTimeSlotsMap.get(obj);
}
function toPlainDateTimeSlots(arg, options) {
  if (isObjectLike2(arg)) {
    const ownSlots = getPlainDateTimeSlotsIfPresent(arg);
    if (ownSlots) {
      return refineOverflowOptions(options), ownSlots;
    }
    const dateSlots = getPlainDateSlotsIfPresent(arg);
    if (dateSlots) {
      return refineOverflowOptions(options), createDateTimeSlots(combineDateAndTime(dateSlots, timeFieldDefaults), dateSlots.calendar);
    }
    const zonedDateTimeSlots = getZonedDateTimeSlotsIfPresent(arg);
    if (zonedDateTimeSlots) {
      return refineOverflowOptions(options), zonedDateTimeToDateTime(zonedDateTimeSlots);
    }
    const calendar2 = getCalendarFromBag(arg);
    return refinePlainDateTimeObjectLike(calendar2, arg, options);
  }
  const res = parsePlainDateTime(arg, resolveBasicCalendarId);
  return refineOverflowOptions(options), res;
}
function initPlainDateTime(instance, slots) {
  return plainDateTimeSlotsMap.set(instance, slots), attachDebugString(instance), instance;
}
var plainDateSlotsMap = /* @__PURE__ */ new WeakMap();
var PlainDate = /* @__PURE__ */ defineTemporalClass(PlainDateBranding, class {
  constructor(isoYear, isoMonth, isoDay, calendar2 = void 0) {
    const fields = checkIsoDateInBounds(validateIsoDateFields(mapProps(toIntegerWithTrunc, {
      year: isoYear,
      month: isoMonth,
      day: isoDay
    })));
    const calendarImpl = resolveBasicCalendarArg(calendar2);
    initPlainDate(this, createDateSlots(fields, calendarImpl));
  }
  static from(arg, options = void 0) {
    return createPlainDate(toPlainDateSlots(arg, options));
  }
  static compare(arg0, arg1) {
    return compareIsoDateFields(toPlainDateSlots(arg0), toPlainDateSlots(arg1));
  }
  get calendarId() {
    return getCalendarSlotId(getPlainDateSlots(this).calendar);
  }
  with(mod3, options = void 0) {
    return createPlainDate(withDateFields(getPlainDateSlots(this), validateBag(mod3), options));
  }
  withCalendar(calendarArg) {
    const slots = getPlainDateSlots(this);
    return createPlainDate(createDateSlots(slots, refineCalendarArg(calendarArg)));
  }
  add(durationArg, options = void 0) {
    const slots = getPlainDateSlots(this);
    return createPlainDate(createDateSlots(moveDate(slots.calendar, slots, toDurationSlots(durationArg), refineOverflowOptions(options)), slots.calendar));
  }
  subtract(durationArg, options = void 0) {
    const slots = getPlainDateSlots(this);
    return createPlainDate(createDateSlots(moveDate(slots.calendar, slots, negateDurationFields(toDurationSlots(durationArg)), refineOverflowOptions(options)), slots.calendar));
  }
  until(otherArg, options = void 0) {
    const slots = getPlainDateSlots(this);
    const other = toPlainDateSlots(otherArg);
    return createDuration(diffDates(0, slots, other, options));
  }
  since(otherArg, options = void 0) {
    const slots = getPlainDateSlots(this);
    const other = toPlainDateSlots(otherArg);
    return createDuration(diffDates(1, slots, other, options));
  }
  equals(otherArg) {
    return plainDatesEqual(getPlainDateSlots(this), toPlainDateSlots(otherArg));
  }
  toZonedDateTime(options) {
    const optionsObj = isObjectLike2(options) ? {
      timeZone: options.timeZone,
      plainTime: options.plainTime
    } : {
      timeZone: options
    };
    const slots = getPlainDateSlots(this);
    const timeZoneId = refineTimeZoneArg(optionsObj.timeZone);
    const plainTimeArg = optionsObj.plainTime;
    const timeFields = void 0 !== plainTimeArg ? toPlainTimeSlots(plainTimeArg) : void 0;
    return createZonedDateTime(dateToZonedDateTime(slots, queryTimeZone(timeZoneId), timeFields));
  }
  toPlainDateTime(plainTimeArg = void 0) {
    const slots = getPlainDateSlots(this);
    return createPlainDateTime(createDateTimeFromRefinedFields(slots, optionalToPlainTimeFields(plainTimeArg), slots.calendar));
  }
  toPlainYearMonth() {
    const slots = getPlainDateSlots(this);
    return createPlainYearMonth(fieldsToYearMonth(slots.calendar, this));
  }
  toPlainMonthDay() {
    const slots = getPlainDateSlots(this);
    return createPlainMonthDay(fieldsToMonthDay(slots.calendar, this));
  }
  toLocaleString(locales2 = void 0, options = {}) {
    const slots = getPlainDateSlots(this);
    const format = new RawDateTimeFormat(locales2, applyPlainFormatTimeZone(transformDateOptions(options)));
    return checkResolvedCalendarCompatible(format, slots), format.format(isoDateToEpochMilli(slots));
  }
  toString(options = void 0) {
    return formatPlainDateIso(getPlainDateSlots(this), options);
  }
  toJSON() {
    return formatPlainDateIso(getPlainDateSlots(this));
  }
  valueOf() {
    return forbiddenValueOf2();
  }
}, getPlainDateSlots, dateFieldGetters$1, dateDerivedGetters);
function createPlainDate(slots) {
  return initPlainDate(Object.create(PlainDate.prototype), slots);
}
function getPlainDateSlots(obj) {
  return getPlainDateSlotsIfPresent(obj) || invalidRecordType();
}
function getPlainDateSlotsIfPresent(obj) {
  return plainDateSlotsMap.get(obj);
}
function toPlainDateSlots(arg, options) {
  if (isObjectLike2(arg)) {
    const ownSlots = getPlainDateSlotsIfPresent(arg);
    if (ownSlots) {
      return refineOverflowOptions(options), ownSlots;
    }
    const dateTimeSlots = getPlainDateTimeSlotsIfPresent(arg);
    if (dateTimeSlots) {
      return refineOverflowOptions(options), createDateSlots(dateTimeSlots, dateTimeSlots.calendar);
    }
    const zonedDateTimeSlots = getZonedDateTimeSlotsIfPresent(arg);
    if (zonedDateTimeSlots) {
      return refineOverflowOptions(options), zonedDateTimeToDate(zonedDateTimeSlots);
    }
    const calendar2 = getCalendarFromBag(arg);
    return refinePlainDateObjectLike(calendar2, arg, options);
  }
  const res = parsePlainDate(arg, resolveBasicCalendarId);
  return refineOverflowOptions(options), res;
}
function initPlainDate(instance, slots) {
  return plainDateSlotsMap.set(instance, slots), attachDebugString(instance), instance;
}
function getCalendarFromBag(bag) {
  const calendar2 = extractCalendarFromBag(bag);
  return void 0 === calendar2 ? isoCalendarImpl : calendar2;
}
function extractCalendarFromBag(bag) {
  const { calendar: calendarArg } = bag;
  if (void 0 !== calendarArg) {
    return refineCalendarArg(calendarArg);
  }
}
function refineCalendarArg(arg) {
  if (isObjectLike2(arg)) {
    const slots = getPlainDateSlotsIfPresent(arg) || getPlainDateTimeSlotsIfPresent(arg) || getZonedDateTimeSlotsIfPresent(arg) || getPlainMonthDaySlotsIfPresent(arg) || getPlainYearMonthSlotsIfPresent(arg);
    return slots || throwTypeError(invalidCalendar(arg)), slots.calendar;
  }
  return ((arg2) => resolveBasicCalendarId(parseCalendarId(requireString(arg2))))(arg);
}
var durationSlotsMap = /* @__PURE__ */ new WeakMap();
var Duration = /* @__PURE__ */ defineTemporalClass(DurationBranding, class {
  constructor(years = 0, months2 = 0, weeks = 0, days = 0, hours = 0, minutes = 0, seconds = 0, milliseconds = 0, microseconds = 0, nanoseconds = 0) {
    const fields = validateDurationFields(mapProps(toStrictInteger, {
      years,
      months: months2,
      weeks,
      days,
      hours,
      minutes,
      seconds,
      milliseconds,
      microseconds,
      nanoseconds
    }));
    initDuration(this, createDurationSlots(fields));
  }
  static from(arg) {
    return createDuration(toDurationSlots(arg));
  }
  static compare(durationArg0, durationArg1, options = void 0) {
    return compareDurations(refinePublicRelativeTo, toDurationSlots(durationArg0), toDurationSlots(durationArg1), options);
  }
  get sign() {
    return getDurationSlots(this).sign;
  }
  get blank() {
    return !getDurationSlots(this).sign;
  }
  with(mod3) {
    return createDuration(mergeDurationFields(getDurationSlots(this), mod3));
  }
  negated() {
    return createDuration(negateDuration(getDurationSlots(this)));
  }
  abs() {
    return createDuration(absDuration(getDurationSlots(this)));
  }
  add(otherArg) {
    return createDuration(addDurationsWithoutRelativeTo(0, getDurationSlots(this), toDurationSlots(otherArg)));
  }
  subtract(otherArg) {
    return createDuration(addDurationsWithoutRelativeTo(1, getDurationSlots(this), toDurationSlots(otherArg)));
  }
  round(roundTo) {
    return createDuration(roundDuration(refinePublicRelativeTo, getDurationSlots(this), roundTo));
  }
  total(totalOf) {
    return totalDuration(refinePublicRelativeTo, getDurationSlots(this), totalOf);
  }
  toLocaleString(locales2 = void 0, options) {
    const slots = getDurationSlots(this);
    return Intl.DurationFormat ? new Intl.DurationFormat(locales2, options).format(slots) : formatDurationIso(slots, options);
  }
  toString(options = void 0) {
    return formatDurationIso(getDurationSlots(this), options);
  }
  toJSON() {
    return formatDurationIso(getDurationSlots(this));
  }
  valueOf() {
    return forbiddenValueOf2();
  }
}, getDurationSlots, durationGetters);
function createDuration(slots) {
  return initDuration(Object.create(Duration.prototype), slots);
}
function getDurationSlots(obj) {
  return getDurationSlotsIfPresent(obj) || invalidRecordType();
}
function getDurationSlotsIfPresent(obj) {
  return durationSlotsMap.get(obj);
}
function toDurationSlots(arg) {
  if (isObjectLike2(arg)) {
    return getDurationSlotsIfPresent(arg) || refineDurationObjectLike(arg);
  }
  return parseDuration(arg);
}
function refinePublicRelativeTo(relativeTo) {
  if (void 0 !== relativeTo) {
    if (isObjectLike2(relativeTo)) {
      const zonedDateTimeSlots = getZonedDateTimeSlotsIfPresent(relativeTo);
      if (zonedDateTimeSlots) {
        return zonedDateTimeSlots;
      }
      const dateSlots = getPlainDateSlotsIfPresent(relativeTo);
      if (dateSlots) {
        return dateSlots;
      }
      const dateTimeSlots = getPlainDateTimeSlotsIfPresent(relativeTo);
      if (dateTimeSlots) {
        return createDateSlots(dateTimeSlots, dateTimeSlots.calendar);
      }
      const calendar2 = getCalendarFromBag(relativeTo);
      return refineMaybeZonedDateTimeObjectLike(refineTimeZoneArg, calendar2, relativeTo);
    }
    return parseRelativeToSlots(relativeTo, resolveBasicCalendarId);
  }
}
function initDuration(instance, slots) {
  return durationSlotsMap.set(instance, slots), attachDebugString(instance), instance;
}
var Now = /* @__PURE__ */ Object.defineProperties({}, {
  ...createStringTagDescriptors("Temporal.Now"),
  ...createPropDescriptors({
    timeZoneId() {
      return getCurrentTimeZoneId();
    },
    instant() {
      return createInstant(createEpochNanoSlots(getCurrentEpochNano()));
    },
    zonedDateTimeISO(timeZoneArg = getCurrentTimeZoneId()) {
      const timeZone = queryTimeZone(refineTimeZoneArg(timeZoneArg));
      return createZonedDateTime(createZonedEpochNanoSlots(getCurrentEpochNano(), timeZone));
    },
    plainDateTimeISO(timeZoneArg = getCurrentTimeZoneId()) {
      const isoDateTime = getCurrentIsoDateTime(queryTimeZone(refineTimeZoneArg(timeZoneArg)));
      return createPlainDateTime(createDateTimeSlots(isoDateTime));
    },
    plainDateISO(timeZoneArg = getCurrentTimeZoneId()) {
      const isoDateTime = getCurrentIsoDateTime(queryTimeZone(refineTimeZoneArg(timeZoneArg)));
      return createPlainDate(createDateSlots(isoDateTime));
    },
    plainTimeISO(timeZoneArg = getCurrentTimeZoneId()) {
      const isoDateTime = getCurrentIsoDateTime(queryTimeZone(refineTimeZoneArg(timeZoneArg)));
      return createPlainTime(createTimeSlots(isoDateTime));
    }
  })
});
var Temporal2 = /* @__PURE__ */ Object.defineProperties({}, {
  ...createStringTagDescriptors("Temporal"),
  ...createPropDescriptors({
    PlainYearMonth,
    PlainMonthDay,
    PlainDate,
    PlainTime,
    PlainDateTime,
    ZonedDateTime,
    Instant,
    Duration,
    Now
  })
});
var DateTimeFormat = /* @__PURE__ */ createDateTimeFormatClass(getTemporalBrandingAndSlots);

// node_modules/temporal-polyfill/shim.js
function installImplementation() {
  Object.defineProperties(globalThis, createPropDescriptors({
    Temporal: Temporal2
  })), Object.defineProperties(Intl, createPropDescriptors({
    DateTimeFormat
  })), Object.defineProperties(Date.prototype, createPropDescriptors({
    toTemporalInstant
  }));
}
function install() {
  NativeTemporal || installImplementation();
}

// node_modules/temporal-polyfill/global.esm.js
install();

// node_modules/@hebcal/noaa/dist/index.js
var GeoLocation = class {
  /**
   * GeoLocation constructor with parameters for all required fields.
   *
   * @param {string} name
   *            The location name for display use such as &quot;Lakewood, NJ&quot;
   * @param {number} latitude
   *            the latitude in a double format such as 40.095965 for Lakewood, NJ.
   *            <b>Note: </b> For latitudes south of the equator, a negative value should be used.
   * @param {number} longitude
   *            double the longitude in a double format such as -74.222130 for Lakewood, NJ.
   *            <b>Note: </b> For longitudes west of the <a href="http://en.wikipedia.org/wiki/Prime_Meridian">Prime
   *            Meridian </a> (Greenwich), a negative value should be used.
   * @param {number} elevation
   *            the elevation above sea level in Meters. Elevation is not used in most algorithms used for calculating
   *            sunrise and set.
   * @param {string} timeZoneId
   *            the <code>TimeZone</code> for the location.
   */
  constructor(name, latitude, longitude, elevation, timeZoneId) {
    this.setLocationName(name);
    this.setLatitude(latitude);
    this.setLongitude(longitude);
    this.setElevation(elevation);
    this.setTimeZone(timeZoneId);
  }
  latitude;
  longitude;
  locationName = null;
  timeZoneId;
  elevation;
  /**
   * Method to get the elevation in Meters.
   *
   * @return {number} Returns the elevation in Meters.
   */
  getElevation() {
    return this.elevation;
  }
  /**
   * Method to set the elevation in Meters <b>above </b> sea level.
   *
   * @param {number} elevation
   *            The elevation to set in Meters. An Error will be thrown if the value is a negative.
   */
  setElevation(elevation) {
    if (typeof elevation !== "number")
      throw new TypeError("Invalid elevation");
    if (elevation < 0) {
      throw new RangeError(`elevation ${elevation} must be zero or positive`);
    }
    this.elevation = elevation;
  }
  setLatitude(latitude) {
    if (typeof latitude !== "number")
      throw new TypeError("Invalid latitude");
    if (latitude < -90 || latitude > 90) {
      throw new RangeError(`Latitude ${latitude} out of range [-90,90]`);
    }
    this.latitude = latitude;
  }
  /**
   * @return {number} Returns the latitude.
   */
  getLatitude() {
    return this.latitude;
  }
  setLongitude(longitude) {
    if (typeof longitude !== "number")
      throw new TypeError("Invalid longitude");
    if (longitude < -180 || longitude > 180) {
      throw new RangeError(`Longitude ${longitude} out of range [-180,180]`);
    }
    this.longitude = longitude;
  }
  /**
   * @return {number} Returns the longitude.
   */
  getLongitude() {
    return this.longitude;
  }
  /**
   * @return {string|null} Returns the location name.
   */
  getLocationName() {
    return this.locationName;
  }
  /**
   * @param {string|null} name
   *            The setter method for the display name.
   */
  setLocationName(name) {
    this.locationName = name;
  }
  /**
   * @return {string} Returns the timeZone.
   */
  getTimeZone() {
    return this.timeZoneId;
  }
  /**
   * Method to set the TimeZone.
   * @param {string} timeZoneId
   *            The timeZone to set.
   */
  setTimeZone(timeZoneId) {
    if (!timeZoneId) {
      throw new RangeError("Invalid timeZoneId");
    }
    this.timeZoneId = timeZoneId;
  }
  /**
   * A method that will return the location's local mean time offset in milliseconds from local
   * [standard time](https://en.wikipedia.org/wiki/Standard_time). The globe is split into 360&deg;, with
   * 15&deg; per hour of the day. For a local that is at a longitude that is evenly divisible by 15
   * (longitude % 15 == 0), at solar noon (with adjustment for the
   * [equation of time](https://en.wikipedia.org/wiki/Equation_of_time)) the sun should be directly overhead,
   * so a user who is 1&deg; west of this will have noon at 4 minutes after standard time noon, and conversely,
   * a user who is 1&deg; east of the 15&deg; longitude will have noon at 11:56 AM.
   * @param instant the instant at which to read the time zone offset (DST is taken into account)
   * @return the offset in milliseconds not accounting for Daylight saving time. A positive value will be returned
   *         East of the 15&deg; timezone line, and a negative value West of it.
   */
  getLocalMeanTimeOffset(instant) {
    const timezoneOffsetMillis = instant.toZonedDateTimeISO(this.timeZoneId).offsetNanoseconds / 1e6;
    return this.longitude * 4 * 60 * 1e3 - timezoneOffsetMillis;
  }
  /**
   * Adjust the date for [antimeridian](https://en.wikipedia.org/wiki/180th_meridian) crossover. This is
   * needed to deal with edge cases such as Samoa that use a different calendar date than expected based on their
   * geographic location.
   *
   * The actual Time Zone offset may deviate from the expected offset based on the longitude. Since the 'absolute time'
   * calculations are always based on longitudinal offset from UTC for a given date, the date is presumed to only
   * increase East of the Prime Meridian, and to only decrease West of it. For Time Zones that cross the antimeridian,
   * the date will be artificially adjusted before calculation to conform with this presumption.
   *
   * For example, Apia, Samoa with a longitude of -171.75 uses a local offset of +14:00. When calculating sunrise for
   * 2018-02-03, the calculator should operate using 2018-02-02 since the expected zone is -11. After determining the
   * UTC time, the local DST offset of [UTC+14:00](https://en.wikipedia.org/wiki/UTC%2B14:00) should be applied
   * to bring the date back to 2018-02-03.
   * @param date the date, at the start of which (in this location's time zone) the offset is read
   * @return the number of days to adjust the date This will typically be 0 unless the date crosses the antimeridian
   */
  getAntimeridianAdjustment(date) {
    if (this.longitude > -90 && this.longitude < 120) {
      return 0;
    }
    const midnight = date.toZonedDateTime(this.timeZoneId).toInstant();
    const localHoursOffset = this.getLocalMeanTimeOffset(midnight) / 36e5;
    if (localHoursOffset >= 20) {
      return 1;
    } else if (localHoursOffset <= -20) {
      return -1;
    }
    return 0;
  }
};
var refraction = 34 / 60;
var solarRadius = 16 / 60;

// node_modules/@hebcal/core/dist/esm/cities.json.js
/*! @hebcal/core v6.17.1, distributed under GPLv2 or later https://www.gnu.org/licenses/gpl-2.0.txt */
var citiesJson = [
  "Ashdod|IL|31.79213|34.64966|Asia/Jerusalem|27",
  "Atlanta|US|33.749|-84.38798|America/New_York|336",
  "Austin|US|30.26715|-97.74306|America/Chicago|165",
  "Baghdad|IQ|33.34058|44.40088|Asia/Baghdad|41",
  "Beer Sheva|IL|31.25181|34.7913|Asia/Jerusalem|285",
  "Berlin|DE|52.52437|13.41053|Europe/Berlin|43",
  "Baltimore|US|39.29038|-76.61219|America/New_York|35",
  "Bogota|CO|4.60971|-74.08175|America/Bogota|2582",
  "Boston|US|42.35843|-71.05977|America/New_York|38",
  "Budapest|HU|47.49801|19.03991|Europe/Budapest|104",
  "Buenos Aires|AR|-34.61315|-58.37723|America/Argentina/Buenos_Aires|31",
  "Buffalo|US|42.88645|-78.87837|America/New_York|191",
  "Chicago|US|41.85003|-87.65005|America/Chicago|180",
  "Cincinnati|US|39.162|-84.45689|America/New_York|267",
  "Cleveland|US|41.4995|-81.69541|America/New_York|204",
  "Dallas|US|32.78306|-96.80667|America/Chicago|139",
  "Denver|US|39.73915|-104.9847|America/Denver|1636",
  "Detroit|US|42.33143|-83.04575|America/Detroit|192",
  "Eilat|IL|29.55805|34.94821|Asia/Jerusalem|63",
  "Gibraltar|GI|36.14474|-5.35257|Europe/Gibraltar|11",
  "Haifa|IL|32.81841|34.9885|Asia/Jerusalem|40",
  "Hawaii|US|21.30694|-157.85833|Pacific/Honolulu|18",
  "Helsinki|FI|60.16952|24.93545|Europe/Helsinki|26",
  "Houston|US|29.76328|-95.36327|America/Chicago|30",
  "Jerusalem|IL|31.76904|35.21633|Asia/Jerusalem|786",
  "Johannesburg|ZA|-26.20227|28.04363|Africa/Johannesburg|1767",
  "Kiev|UA|50.45466|30.5238|Europe/Kiev|187",
  "La Paz|BO|-16.5|-68.15|America/La_Paz|3782",
  "Livingston|US|40.79593|-74.31487|America/New_York|98",
  "Las Vegas|US|36.17497|-115.13722|America/Los_Angeles|613",
  "London|GB|51.50853|-0.12574|Europe/London|25",
  "Los Angeles|US|34.05223|-118.24368|America/Los_Angeles|96",
  "Marseilles|FR|43.29695|5.38107|Europe/Paris|28",
  "Miami|US|25.77427|-80.19366|America/New_York|25",
  "Minneapolis|US|44.97997|-93.26384|America/Chicago|262",
  "Melbourne|AU|-37.814|144.96332|Australia/Melbourne|25",
  "Mexico City|MX|19.42847|-99.12766|America/Mexico_City|2240",
  "Montreal|CA|45.50884|-73.58781|America/Toronto|216",
  "Moscow|RU|55.75222|37.61556|Europe/Moscow|144",
  "New York|US|40.71427|-74.00597|America/New_York|57",
  "Omaha|US|41.25861|-95.93779|America/Chicago|315",
  "Ottawa|CA|45.41117|-75.69812|America/Toronto|71",
  "Panama City|PA|8.9936|-79.51973|America/Panama|17",
  "Paris|FR|48.85341|2.3488|Europe/Paris|42",
  "Pawtucket|US|41.87871|-71.38256|America/New_York|0",
  "Petach Tikvah|IL|32.08707|34.88747|Asia/Jerusalem|54",
  "Philadelphia|US|39.95233|-75.16379|America/New_York|8",
  "Phoenix|US|33.44838|-112.07404|America/Phoenix|366",
  "Pittsburgh|US|40.44062|-79.99589|America/New_York|239",
  "Providence|US|41.82399|-71.41283|America/New_York|0",
  "Portland|US|45.52345|-122.67621|America/Los_Angeles|15",
  "Saint Louis|US|38.62727|-90.19789|America/Chicago|149",
  "Saint Petersburg|RU|59.93863|30.31413|Europe/Moscow|11",
  "San Diego|US|32.71533|-117.15726|America/Los_Angeles|20",
  "San Francisco|US|37.77493|-122.41942|America/Los_Angeles|28",
  "Sao Paulo|BR|-23.5475|-46.63611|America/Sao_Paulo|769",
  "Seattle|US|47.60621|-122.33207|America/Los_Angeles|56",
  "Sydney|AU|-33.86785|151.20732|Australia/Sydney|58",
  "Tel Aviv|IL|32.08088|34.78057|Asia/Jerusalem|15",
  "Tiberias|IL|32.79221|35.53124|Asia/Jerusalem|0",
  "Toronto|CA|43.70011|-79.4163|America/Toronto|175",
  "Vancouver|CA|49.24966|-123.11934|America/Vancouver|70",
  "White Plains|US|41.03399|-73.76291|America/New_York|82",
  "Washington DC|US|38.89511|-77.03637|America/New_York|6",
  "Worcester|US|42.26259|-71.80229|America/New_York|164"
];

// node_modules/quick-lru/index.js
var isValidMaxSize = (value) => typeof value === "number" && value > 0 && (Number.isInteger(value) || value === Infinity);
var hasExpiry = (item) => item.expiry !== void 0 && !Number.isNaN(item.expiry);
var MODE_KEYS = 0;
var MODE_VALUES = 1;
var MODE_ENTRIES = 2;
var MODE_ITEMS = 3;
var INVALID_MAX_SIZE_MESSAGE = "`maxSize` must be a whole number greater than 0 or `Infinity`";
var QuickLRU = class extends Map {
  #cache = /* @__PURE__ */ new Map();
  #oldCache = /* @__PURE__ */ new Map();
  #maxSize;
  #maxAge;
  #onEviction;
  constructor(options = {}) {
    super();
    if (!isValidMaxSize(options.maxSize)) {
      throw new TypeError(INVALID_MAX_SIZE_MESSAGE);
    }
    if (typeof options.maxAge === "number" && !(options.maxAge > 0)) {
      throw new TypeError("`maxAge` must be a number greater than 0");
    }
    this.#maxSize = options.maxSize;
    this.#maxAge = typeof options.maxAge === "number" ? options.maxAge : Infinity;
    this.#onEviction = options.onEviction;
  }
  #emitEvictions(cache) {
    if (typeof this.#onEviction !== "function") {
      return;
    }
    const evictions = [...cache].filter(([key]) => !this.#cache.has(key) && !this.#oldCache.has(key));
    for (const [key, item] of evictions) {
      this.#onEviction(key, item.value);
    }
  }
  #deleteIfExpired(key, item) {
    if (hasExpiry(item) && item.expiry <= Date.now()) {
      const deleted = this.delete(key);
      if (deleted && typeof this.#onEviction === "function") {
        this.#onEviction(key, item.value);
      }
      return deleted;
    }
    return false;
  }
  // Returns the value, or `undefined` once the item has been removed as expired.
  #getItemValue(key, item) {
    return this.#deleteIfExpired(key, item) === false ? item.value : void 0;
  }
  #set(key, item) {
    this.#cache.set(key, item);
    if (this.#cache.size < this.#maxSize) {
      return;
    }
    const oldCache = this.#oldCache;
    this.#oldCache = this.#cache;
    this.#cache = /* @__PURE__ */ new Map();
    this.#emitEvictions(oldCache);
  }
  #moveToRecent(key, item) {
    this.#oldCache.delete(key);
    this.#set(key, item);
  }
  // The current item for `key`, or `undefined` if it is gone or has expired. The recent cache wins, since an old cache copy of a key that is in both is stale. Not a generator, since this runs once per item during iteration.
  #liveItem(key) {
    const item = this.#cache.get(key) ?? this.#oldCache.get(key);
    if (item !== void 0 && this.#deleteIfExpired(key, item) === false) {
      return item;
    }
  }
  // The current item for `key`, promoted to the recent cache when it was in the old one, or `undefined` when the key is missing or has expired. Only for the methods that refresh recency, since promoting is what separates them from `peek()`. One lookup per cache, since where the item is found decides the promotion. Not a generator, since this runs once per lookup.
  #getLiveItem(key) {
    let item = this.#cache.get(key);
    if (item === void 0) {
      item = this.#oldCache.get(key);
      if (item === void 0 || this.#deleteIfExpired(key, item)) {
        return;
      }
      this.#moveToRecent(key, item);
    } else if (this.#deleteIfExpired(key, item)) {
      return;
    }
    return item;
  }
  // The old cache keys that are not also in the recent cache, since an old copy of such a key is stale. A plain loop, since this runs once per item during iteration.
  #olderKeys() {
    const keys = [];
    for (const key of this.#oldCache.keys()) {
      if (!this.#cache.has(key)) {
        keys.push(key);
      }
    }
    return keys;
  }
  *#walk(mode, descending) {
    const keys = [...this.#olderKeys(), ...this.#cache.keys()];
    if (descending) {
      keys.reverse();
    }
    for (const key of keys) {
      const item = this.#liveItem(key);
      if (item === void 0) {
        continue;
      }
      if (mode === MODE_KEYS) {
        yield key;
      } else if (mode === MODE_VALUES) {
        yield item.value;
      } else if (mode === MODE_ITEMS) {
        yield [key, item];
      } else {
        yield [key, item.value];
      }
    }
  }
  // For tests. Public on purpose, so the test suite can see where an item lives.
  // eslint-disable-next-line unicorn/prefer-private-class-fields
  get __oldCache() {
    return this.#oldCache;
  }
  get(key) {
    const item = this.#getLiveItem(key);
    return item === void 0 ? void 0 : item.value;
  }
  getOrInsert(key, value) {
    const item = this.#getLiveItem(key);
    if (item === void 0) {
      this.set(key, value);
      return value;
    }
    return item.value;
  }
  getOrInsertComputed(key, callback) {
    const item = this.#getLiveItem(key);
    if (item === void 0) {
      const value = callback(key);
      this.set(key, value);
      return value;
    }
    return item.value;
  }
  set(key, value, { maxAge = this.#maxAge } = {}) {
    const expiry = typeof maxAge === "number" && maxAge !== Infinity ? Date.now() + maxAge : void 0;
    this.#set(key, { value, expiry });
    return this;
  }
  has(key) {
    const item = this.#cache.get(key) ?? this.#oldCache.get(key);
    return item !== void 0 && !this.#deleteIfExpired(key, item);
  }
  peek(key) {
    const item = this.#cache.get(key) ?? this.#oldCache.get(key);
    return item === void 0 ? void 0 : this.#getItemValue(key, item);
  }
  expiresIn(key) {
    const item = this.#cache.get(key) ?? this.#oldCache.get(key);
    if (item) {
      return hasExpiry(item) ? item.expiry - Date.now() : Infinity;
    }
  }
  delete(key) {
    const deleted = this.#cache.delete(key);
    return this.#oldCache.delete(key) || deleted;
  }
  clear() {
    this.#cache.clear();
    this.#oldCache.clear();
  }
  resize(newSize) {
    if (!isValidMaxSize(newSize)) {
      throw new TypeError(INVALID_MAX_SIZE_MESSAGE);
    }
    const items = [...this.#walk(MODE_ITEMS)];
    const removeCount = items.length - newSize;
    if (removeCount < 0) {
      this.#cache = new Map(items);
      this.#oldCache = /* @__PURE__ */ new Map();
    } else {
      this.#oldCache = new Map(items.slice(removeCount));
      this.#cache = /* @__PURE__ */ new Map();
    }
    this.#maxSize = newSize;
    if (removeCount > 0) {
      this.#emitEvictions(items.slice(0, removeCount));
    }
  }
  evict(count = 1) {
    const requested = Number(count);
    if (!requested || requested <= 0) {
      return;
    }
    const live = [...this.#walk(MODE_ITEMS)];
    const evictCount = Math.min(Math.trunc(requested), Math.max(live.length - 1, 0));
    const evicted = [];
    for (const [key] of live.slice(0, evictCount)) {
      const item = this.#cache.get(key) ?? this.#oldCache.get(key);
      if (item !== void 0 && this.delete(key)) {
        evicted.push([key, item]);
      }
    }
    this.#emitEvictions(evicted);
  }
  keys() {
    return this.#walk(MODE_KEYS);
  }
  values() {
    return this.#walk(MODE_VALUES);
  }
  [Symbol.iterator]() {
    return this.entriesAscending();
  }
  entriesDescending() {
    return this.#walk(MODE_ENTRIES, true);
  }
  entriesAscending() {
    return this.#walk(MODE_ENTRIES);
  }
  get size() {
    const recentSize = this.#cache.size;
    const olderSize = this.#oldCache.size;
    if (recentSize === 0 || olderSize === 0) {
      return Math.min(recentSize + olderSize, this.#maxSize);
    }
    let walked = this.#cache;
    let checked = this.#oldCache;
    if (olderSize < recentSize) {
      walked = this.#oldCache;
      checked = this.#cache;
    }
    let duplicates = 0;
    for (const key of walked.keys()) {
      if (checked.has(key)) {
        duplicates++;
      }
    }
    return Math.min(recentSize + olderSize - duplicates, this.#maxSize);
  }
  get maxSize() {
    return this.#maxSize;
  }
  get maxAge() {
    return this.#maxAge;
  }
  entries() {
    return this.entriesAscending();
  }
  forEach(callbackFunction, thisArgument = this) {
    for (const [key, value] of this.entriesAscending()) {
      callbackFunction.call(thisArgument, value, key, this);
    }
  }
  get [Symbol.toStringTag]() {
    return "QuickLRU";
  }
  toString() {
    return `QuickLRU(${this.size}/${this.maxSize})`;
  }
  [/* @__PURE__ */ Symbol.for("nodejs.util.inspect.custom")]() {
    return this.toString();
  }
};

// node_modules/@hebcal/core/dist/esm/location.js
/*! @hebcal/core v6.17.1, distributed under GPLv2 or later https://www.gnu.org/licenses/gpl-2.0.txt */
var classicCities = /* @__PURE__ */ new Map();
var ZIPCODES_TZ_MAP = {
  "0": "UTC",
  "4": "America/Puerto_Rico",
  // Atlantic (GMT -04:00)
  "5": "America/New_York",
  //    Eastern  (GMT -05:00)
  "6": "America/Chicago",
  //     Central  (GMT -06:00)
  "7": "America/Denver",
  //      Mountain (GMT -07:00)
  "8": "America/Los_Angeles",
  // Pacific  (GMT -08:00)
  "9": "America/Anchorage",
  //   Alaska   (GMT -09:00)
  "10": "Pacific/Honolulu",
  //   Hawaii-Aleutian Islands (GMT -10:00)
  "11": "Pacific/Pago_Pago",
  //  American Samoa (GMT -11:00)
  "13": "Pacific/Funafuti",
  //   Marshall Islands (GMT +12:00)
  "14": "Pacific/Guam",
  //       Guam     (GMT +10:00)
  "15": "Pacific/Palau",
  //      Palau    (GMT +9:00)
  "16": "Pacific/Chuuk"
  //      Micronesia (GMT +11:00)
};
var timeFormatCache = new QuickLRU({
  maxSize: 120
});
function getFormatter(tzid) {
  const fmt = timeFormatCache.get(tzid);
  if (fmt)
    return fmt;
  const f = new Intl.DateTimeFormat("en-US", {
    timeZone: tzid,
    hour: "numeric",
    minute: "numeric",
    hour12: false
  });
  timeFormatCache.set(tzid, f);
  return f;
}
function initClassicCities() {
  for (const entry of citiesJson) {
    const [cityName, cc, lat, lng, tzid, elev] = entry.split("|");
    const location = new Location(+lat, +lng, cc === "IL", tzid, cityName, cc, void 0, +elev);
    Location.addLocation(cityName, location);
  }
}
var Location = class extends GeoLocation {
  il;
  cc;
  geoid;
  /**
   * First-level administrative division (e.g. a US state or a French
   * region) as an abbreviation, such as `"CA"`. Not set by this package;
   * populated by callers that hydrate a `Location` from a geo database.
   */
  admin1;
  /**
   * Full name of the first-level administrative division, such as
   * `"California"`. Not set by this package.
   */
  stateName;
  /**
   * Which kind of lookup produced this location: `'zip'` for a US Zip Code
   * or `'geoname'` for a GeoNames city. Not set by this package.
   */
  geo;
  /** US Zip Code, such as `"02912"`. Not set by this package. */
  zip;
  /** Approximate population of the city. Not set by this package. */
  population;
  /** City name in plain ASCII, for sorting or URL generation. Not set by this package. */
  asciiname;
  /**
   * Initialize a Location instance
   * @param latitude - Latitude as a decimal, valid range -90 thru +90 (e.g. 41.85003)
   * @param longitude - Longitude as a decimal, valid range -180 thru +180 (e.g. -87.65005)
   * @param il - in Israel (true) or Diaspora (false)
   * @param tzid - Olson timezone ID, e.g. "America/Chicago"
   * @param [cityName] - optional descriptive city name
   * @param [countryCode] - ISO 3166 alpha-2 country code (e.g. "FR")
   * @param [geoid] - optional string or numeric geographic ID
   * @param [elevation] - in meters (default `0`)
   */
  constructor(latitude, longitude, il, tzid, cityName, countryCode, geoid, elevation) {
    const lat = typeof latitude === "number" ? latitude : Number.parseFloat(latitude);
    if (Number.isNaN(lat) || lat < -90 || lat > 90) {
      throw new RangeError(`Latitude ${latitude} out of range [-90,90]`);
    }
    const long = typeof longitude === "number" ? longitude : Number.parseFloat(longitude);
    if (Number.isNaN(long) || long < -180 || long > 180) {
      throw new RangeError(`Longitude ${longitude} out of range [-180,180]`);
    }
    if (!tzid) {
      throw new RangeError("Invalid timezone");
    }
    const elev = typeof elevation === "number" && elevation > 0 ? elevation : 0;
    if (cityName && typeof cityName !== "string") {
      cityName = String(cityName);
    }
    super(cityName || null, lat, long, elev, tzid);
    this.il = Boolean(il) || countryCode === "IL";
    this.cc = countryCode;
    this.geoid = geoid;
  }
  /**
   * Returns `true` if this location is in Israel (uses the Israeli holiday
   * and Torah-reading schedule), `false` for the Diaspora.
   */
  getIsrael() {
    return this.il;
  }
  /**
   * Returns the full descriptive location name passed to the constructor,
   * or `null` if no name was provided.
   *
   * Note that the built-in classic cities are named by city alone, so
   * `getName()` and {@link getShortName} return the same string for them.
   * @example
   * const loc = new Location(41.85003, -87.65005, false,
   *   'America/Chicago', 'Chicago, Illinois, USA', 'US');
   * loc.getName(); // 'Chicago, Illinois, USA'
   * Location.lookup('San Francisco')?.getName(); // 'San Francisco'
   */
  getName() {
    return this.getLocationName();
  }
  /**
   * Returns the location name truncated at the first comma. Useful for
   * compact display where only the city name is desired.
   *
   * Special-cased so that US locations of the form `"Washington, DC ..."` or
   * `"Washington, D.C., ..."` keep the `DC` / `D.C.` suffix attached.
   * @example
   * const chi = new Location(41.85003, -87.65005, false,
   *   'America/Chicago', 'Chicago, Illinois, USA', 'US');
   * chi.getShortName(); // 'Chicago'
   * const dc = new Location(38.89511, -77.03637, false,
   *   'America/New_York', 'Washington, D.C., USA', 'US');
   * dc.getShortName(); // 'Washington, D.C.'
   */
  getShortName() {
    const name = this.getLocationName();
    if (!name)
      return name;
    const comma = name.indexOf(", ");
    if (comma === -1)
      return name;
    if (this.cc === "US" && name[comma + 2] === "D") {
      if (name[comma + 3] === "C") {
        return name.substring(0, comma + 4);
      }
      if (name[comma + 3] === "." && name[comma + 4] === "C") {
        return name.substring(0, comma + 6);
      }
    }
    return name.substring(0, comma);
  }
  /**
   * Returns the ISO 3166 alpha-2 country code (e.g. `"US"`, `"IL"`, `"FR"`)
   * passed to the constructor, or `undefined` if none was provided.
   */
  getCountryCode() {
    return this.cc;
  }
  /**
   * Returns the Olson timezone identifier (e.g. `"America/Chicago"`).
   * Alias for `getTimeZone()` from the parent `GeoLocation` class.
   */
  getTzid() {
    return this.getTimeZone();
  }
  /**
   * Returns a cached 24-hour `Intl.DateTimeFormat` (e.g. `07:41` or `20:03`)
   * configured for this location's timezone. Formatters are memoized by
   * timezone so repeated calls do not allocate.
   * @example
   * const loc = Location.lookup('Tel Aviv')!;
   * const fmt = loc.getTimeFormatter();
   * fmt.format(new Date()); // e.g. '18:42'
   */
  getTimeFormatter() {
    return getFormatter(this.getTimeZone());
  }
  /**
   * Returns the optional geographic identifier passed to the constructor
   * (typically a GeoNames numeric ID or a US Zip Code string), or
   * `undefined` if none was provided.
   */
  getGeoId() {
    return this.geoid;
  }
  /**
   * Creates a location object from one of 65 "classic" Hebcal city names.
   * The following city names are supported:
   * 'Ashdod', 'Atlanta', 'Austin', 'Baghdad', 'Beer Sheva',
   * 'Berlin', 'Baltimore', 'Bogota', 'Boston', 'Budapest',
   * 'Buenos Aires', 'Buffalo', 'Chicago', 'Cincinnati', 'Cleveland',
   * 'Dallas', 'Denver', 'Detroit', 'Eilat', 'Gibraltar', 'Haifa',
   * 'Hawaii', 'Helsinki', 'Houston', 'Jerusalem', 'Johannesburg',
   * 'Kiev', 'La Paz', 'Livingston', 'Las Vegas', 'London', 'Los Angeles',
   * 'Marseilles', 'Miami', 'Minneapolis', 'Melbourne', 'Mexico City',
   * 'Montreal', 'Moscow', 'New York', 'Omaha', 'Ottawa', 'Panama City',
   * 'Paris', 'Pawtucket', 'Petach Tikvah', 'Philadelphia', 'Phoenix',
   * 'Pittsburgh', 'Providence', 'Portland', 'Saint Louis', 'Saint Petersburg',
   * 'San Diego', 'San Francisco', 'Sao Paulo', 'Seattle', 'Sydney',
   * 'Tel Aviv', 'Tiberias', 'Toronto', 'Vancouver', 'White Plains',
   * 'Washington DC', 'Worcester'
   *
   * Lookups are case-insensitive. Returns `undefined` if the name is not
   * recognized. The list can be extended with {@link Location.addLocation}.
   * @example
   * const loc = Location.lookup('San Francisco');
   * console.log(loc?.getTzid()); // 'America/Los_Angeles'
   * @param name case-insensitive classic city name
   */
  static lookup(name) {
    if (classicCities.size === 0) {
      initClassicCities();
    }
    return classicCities.get(name.toLowerCase());
  }
  /**
   * Returns a JSON-serialized representation of this Location.
   * Useful for debugging and structured logging.
   */
  toString() {
    return JSON.stringify(this);
  }
  /**
   * Converts a legacy Hebcal-style timezone (a numeric GMT offset plus a
   * coarse DST region) to a standard IANA/Olson timezone ID.
   *
   * This exists to migrate data from older Hebcal versions that stored
   * timezones as GMT offset + DST scheme rather than as a full tzid.
   * @example
   * Location.legacyTzToTzid(2, 'israel'); // 'Asia/Jerusalem'
   * Location.legacyTzToTzid(0, 'eu');     // 'Europe/London'
   * Location.legacyTzToTzid(0, 'none');   // 'UTC'
   * Location.legacyTzToTzid(-5, 'none');  // 'Etc/GMT-5'
   * @param tz integer, GMT offset in hours
   * @param dst 'none', 'eu', 'usa', or 'israel'
   */
  static legacyTzToTzid(tz, dst) {
    tz = +tz;
    if (dst === "none") {
      if (tz === 0) {
        return "UTC";
      }
      const plus = tz > 0 ? "+" : "";
      return `Etc/GMT${plus}${tz}`;
    }
    if (tz === 2 && dst === "israel") {
      return "Asia/Jerusalem";
    }
    if (dst === "eu") {
      switch (tz) {
        case -2:
          return "Atlantic/Cape_Verde";
        case -1:
          return "Atlantic/Azores";
        case 0:
          return "Europe/London";
        case 1:
          return "Europe/Paris";
        case 2:
          return "Europe/Athens";
      }
    }
    if (dst === "usa") {
      return ZIPCODES_TZ_MAP[String(tz * -1)];
    }
    return void 0;
  }
  /**
   * Converts timezone info from Zip-Codes.com to a standard Olson tzid.
   * @example
   * Location.getUsaTzid('AZ', 7, 'Y') // 'America/Denver'
   * @param state two-letter all-caps US state abbreviation like 'CA'
   * @param tz positive number, 5=America/New_York, 8=America/Los_Angeles
   * @param dst single char 'Y' or 'N'
   */
  static getUsaTzid(state, tz, dst) {
    tz = +tz;
    if (tz === 10 && state === "AK") {
      return "America/Adak";
    }
    if (tz === 7 && state === "AZ") {
      return dst === "Y" ? "America/Denver" : "America/Phoenix";
    }
    return ZIPCODES_TZ_MAP[tz];
  }
  /**
   * Registers a new named location with the built-in `Location.lookup()`
   * registry. Names are stored case-insensitively. Returns `false` if a
   * location with the same (lower-cased) name is already registered, and
   * `true` if successfully added.
   *
   * Use this to extend the built-in set of 65 classic Hebcal cities with
   * your own custom locations.
   * @example
   * const tlv = new Location(32.0853, 34.7818, true,
   *   'Asia/Jerusalem', 'My Office, Tel Aviv', 'IL');
   * Location.addLocation('My Office', tlv);   // true
   * Location.lookup('my office')?.getTzid();  // 'Asia/Jerusalem'
   * @param cityName name to register the location under (case insensitive)
   * @param location the `Location` instance to register
   */
  static addLocation(cityName, location) {
    const name = cityName.toLowerCase();
    if (classicCities.has(name)) {
      return false;
    }
    classicCities.set(name, location);
    return true;
  }
};

// node_modules/@hebcal/core/dist/esm/reformatTimeStr.js
/*! @hebcal/core v6.17.1, distributed under GPLv2 or later https://www.gnu.org/licenses/gpl-2.0.txt */

// node_modules/@hebcal/core/dist/esm/moladBase.js
/*! @hebcal/core v6.17.1, distributed under GPLv2 or later https://www.gnu.org/licenses/gpl-2.0.txt */

// node_modules/@hebcal/core/dist/esm/moladDate.js
/*! @hebcal/core v6.17.1, distributed under GPLv2 or later https://www.gnu.org/licenses/gpl-2.0.txt */
var DAY_MILLIS = 24 * 60 * 60 * 1e3;
var JERUSALEM_LMT_OFFSET_MILLIS = Math.trunc(35.2354 * 4 * 60 * 1e3);
var moladDateCache = new QuickLRU({
  maxSize: 120
});

// node_modules/@hebcal/core/dist/esm/string.js
/*! @hebcal/core v6.17.1, distributed under GPLv2 or later https://www.gnu.org/licenses/gpl-2.0.txt */

// node_modules/@hebcal/core/dist/esm/molad.js
/*! @hebcal/core v6.17.1, distributed under GPLv2 or later https://www.gnu.org/licenses/gpl-2.0.txt */

// node_modules/@hebcal/core/dist/esm/zenith.js
/*! @hebcal/core v6.17.1, distributed under GPLv2 or later https://www.gnu.org/licenses/gpl-2.0.txt */
var GEOMETRIC_ZENITH = 90;
var CIVIL_ZENITH = GEOMETRIC_ZENITH + 6;
var ZENITH_1_POINT_583 = GEOMETRIC_ZENITH + 1 + 35 / 60;
var DEG_7_POINT_083 = 7 + 5 / 60;

// node_modules/@hebcal/core/dist/esm/horizon.js
/*! @hebcal/core v6.17.1, distributed under GPLv2 or later https://www.gnu.org/licenses/gpl-2.0.txt */
var SOLAR_SEMIDIAMETER = 16 / 60;

// node_modules/@hebcal/core/dist/esm/zmanim.js
/*! @hebcal/core v6.17.1, distributed under GPLv2 or later https://www.gnu.org/licenses/gpl-2.0.txt */

// node_modules/@hebcal/core/dist/esm/isYomTov.js
/*! @hebcal/core v6.17.1, distributed under GPLv2 or later https://www.gnu.org/licenses/gpl-2.0.txt */

// node_modules/@hebcal/core/dist/esm/isAssurBemlacha.js
/*! @hebcal/core v6.17.1, distributed under GPLv2 or later https://www.gnu.org/licenses/gpl-2.0.txt */

// node_modules/@hebcal/core/dist/esm/isAveilut.js
/*! @hebcal/core v6.17.1, distributed under GPLv2 or later https://www.gnu.org/licenses/gpl-2.0.txt */
var { NISAN: NISAN3, SIVAN: SIVAN2, TAMUZ: TAMUZ2, AV: AV2 } = months;

// node_modules/@hebcal/core/dist/esm/staticHolidays.js
/*! @hebcal/core v6.17.1, distributed under GPLv2 or later https://www.gnu.org/licenses/gpl-2.0.txt */
var { NISAN: NISAN4, IYYAR: IYYAR2, SIVAN: SIVAN3, AV: AV3, ELUL: ELUL2, TISHREI: TISHREI2, SHVAT: SHVAT3, ADAR_II: ADAR_II3 } = months;
var { CHAG, LIGHT_CANDLES, YOM_TOV_ENDS, CHUL_ONLY, IL_ONLY, LIGHT_CANDLES_TZEIS, MAJOR_FAST, MINOR_HOLIDAY, EREV, CHOL_HAMOED } = flags;
var holidayDesc = {
  /** Asara B'Tevet */
  ASARA_BTEVET: "Asara B'Tevet",
  /** Birkat Hachamah */
  BIRKAT_HACHAMAH: "Birkat Hachamah",
  /** Chag HaBanot */
  CHAG_HABANOT: "Chag HaBanot",
  /** Chanukah: 8th Day */
  CHANUKAH_8TH_DAY: "Chanukah: 8th Day",
  /** Erev Tish'a B'Av */
  EREV_TISHA_BAV: "Erev Tish'a B'Av",
  /** Leil Selichot */
  LEIL_SELICHOT: "Leil Selichot",
  /** Purim Katan */
  PURIM_KATAN: "Purim Katan",
  /** Purim Meshulash */
  PURIM_MESHULASH: "Purim Meshulash",
  /** Shabbat Chazon */
  SHABBAT_CHAZON: "Shabbat Chazon",
  /** Shabbat HaChodesh */
  SHABBAT_HACHODESH: "Shabbat HaChodesh",
  /** Shabbat HaGadol */
  SHABBAT_HAGADOL: "Shabbat HaGadol",
  /** Shabbat Nachamu */
  SHABBAT_NACHAMU: "Shabbat Nachamu",
  /** Shabbat Parah */
  SHABBAT_PARAH: "Shabbat Parah",
  /** Shabbat Shekalim */
  SHABBAT_SHEKALIM: "Shabbat Shekalim",
  /** Shabbat Shirah */
  SHABBAT_SHIRAH: "Shabbat Shirah",
  /** Shabbat Shuva */
  SHABBAT_SHUVA: "Shabbat Shuva",
  /** Shabbat Zachor */
  SHABBAT_ZACHOR: "Shabbat Zachor",
  /** Shushan Purim Katan */
  SHUSHAN_PURIM_KATAN: "Shushan Purim Katan",
  /** Ta'anit Bechorot */
  TAANIT_BECHOROT: "Ta'anit Bechorot",
  /** Ta'anit BeHaB */
  TAANIT_BEHAB: "Ta'anit BeHaB",
  /** Ta'anit Esther */
  TAANIT_ESTHER: "Ta'anit Esther",
  /** Tish'a B'Av */
  TISHA_BAV: "Tish'a B'Av",
  /** Tzom Gedaliah */
  TZOM_GEDALIAH: "Tzom Gedaliah",
  /** Tzom Tammuz */
  TZOM_TAMMUZ: "Tzom Tammuz",
  /** Yom HaAtzma'ut */
  YOM_HAATZMA_UT: "Yom HaAtzma'ut",
  /** Yom HaShoah */
  YOM_HASHOAH: "Yom HaShoah",
  /** Yom HaZikaron */
  YOM_HAZIKARON: "Yom HaZikaron",
  /** Ben-Gurion Day */
  BEN_GURION_DAY: "Ben-Gurion Day",
  /** Chanukah: 1 Candle */
  CHANUKAH_1_CANDLE: "Chanukah: 1 Candle",
  /** Erev Pesach */
  EREV_PESACH: "Erev Pesach",
  /** Erev Purim */
  EREV_PURIM: "Erev Purim",
  /** Erev Rosh Hashana */
  EREV_ROSH_HASHANA: "Erev Rosh Hashana",
  /** Erev Shavuot */
  EREV_SHAVUOT: "Erev Shavuot",
  /** Erev Sukkot */
  EREV_SUKKOT: "Erev Sukkot",
  /** Erev Yom Kippur */
  EREV_YOM_KIPPUR: "Erev Yom Kippur",
  /** Family Day */
  FAMILY_DAY: "Family Day",
  /** Hebrew Language Day */
  HEBREW_LANGUAGE_DAY: "Hebrew Language Day",
  /** Herzl Day */
  HERZL_DAY: "Herzl Day",
  /** Jabotinsky Day */
  JABOTINSKY_DAY: "Jabotinsky Day",
  /** Lag BaOmer */
  LAG_BAOMER: "Lag BaOmer",
  /** Pesach I */
  PESACH_I: "Pesach I",
  /** Pesach II */
  PESACH_II: "Pesach II",
  /** Pesach III (CH''M) */
  PESACH_III_CHM: "Pesach III (CH''M)",
  /** Pesach II (CH''M) */
  PESACH_II_CHM: "Pesach II (CH''M)",
  /** Pesach IV (CH''M) */
  PESACH_IV_CHM: "Pesach IV (CH''M)",
  /** Pesach Sheni */
  PESACH_SHENI: "Pesach Sheni",
  /** Pesach VII */
  PESACH_VII: "Pesach VII",
  /** Pesach VIII */
  PESACH_VIII: "Pesach VIII",
  /** Pesach VI (CH''M) */
  PESACH_VI_CHM: "Pesach VI (CH''M)",
  /** Pesach V (CH''M) */
  PESACH_V_CHM: "Pesach V (CH''M)",
  /** Purim */
  PURIM: "Purim",
  /** Rosh Hashana II */
  ROSH_HASHANA_II: "Rosh Hashana II",
  /** Rosh Hashana LaBehemot */
  ROSH_HASHANA_LABEHEMOT: "Rosh Hashana LaBehemot",
  /** Shavuot */
  SHAVUOT: "Shavuot",
  /** Shavuot I */
  SHAVUOT_I: "Shavuot I",
  /** Shavuot II */
  SHAVUOT_II: "Shavuot II",
  /** Shmini Atzeret */
  SHMINI_ATZERET: "Shmini Atzeret",
  /** Shushan Purim */
  SHUSHAN_PURIM: "Shushan Purim",
  /** Sigd */
  SIGD: "Sigd",
  /** Simchat Torah */
  SIMCHAT_TORAH: "Simchat Torah",
  /** Sukkot I */
  SUKKOT_I: "Sukkot I",
  /** Sukkot II */
  SUKKOT_II: "Sukkot II",
  /** Sukkot III (CH''M) */
  SUKKOT_III_CHM: "Sukkot III (CH''M)",
  /** Sukkot II (CH''M) */
  SUKKOT_II_CHM: "Sukkot II (CH''M)",
  /** Sukkot IV (CH''M) */
  SUKKOT_IV_CHM: "Sukkot IV (CH''M)",
  /** Sukkot VII (Hoshana Raba) */
  SUKKOT_VII_HOSHANA_RABA: "Sukkot VII (Hoshana Raba)",
  /** Sukkot VI (CH''M) */
  SUKKOT_VI_CHM: "Sukkot VI (CH''M)",
  /** Sukkot V (CH''M) */
  SUKKOT_V_CHM: "Sukkot V (CH''M)",
  /** Tu B'Av */
  TU_BAV: "Tu B'Av",
  /** Tu BiShvat */
  TU_BISHVAT: "Tu BiShvat",
  /** Yitzhak Rabin Memorial Day */
  YITZHAK_RABIN_MEMORIAL_DAY: "Yitzhak Rabin Memorial Day",
  /** Yom HaAliyah */
  YOM_HAALIYAH: "Yom HaAliyah",
  /** Yom HaAliyah School Observance */
  YOM_HAALIYAH_SCHOOL_OBSERVANCE: "Yom HaAliyah School Observance",
  /** Yom Kippur */
  YOM_KIPPUR: "Yom Kippur",
  /** Yom Yerushalayim */
  YOM_YERUSHALAYIM: "Yom Yerushalayim",
  /** Candle lighting */
  CANDLE_LIGHTING: "Candle lighting",
  /** Havdalah */
  HAVDALAH: "Havdalah",
  /** Fast begins */
  FAST_BEGINS: "Fast begins",
  /** Fast ends */
  FAST_ENDS: "Fast ends",
  /** Biur Chametz */
  BIUR_CHAMETZ: "Biur Chametz",
  /** Finish eating chametz */
  SOF_ZMAN_ACHILAT_CHAMETZ: "Finish eating chametz",
  /** Yizkor */
  YIZKOR: "Yizkor",
  /** Remembrance Day for the Fallen of the Swords of Iron War (October 7) */
  SWORDS_OF_IRON_WAR_MEMORIAL: "Swords of Iron War Memorial Day"
};
var d = holidayDesc;
var emojiRoshHashana = "\u{1F34F}\u{1F36F}";
var emojiSukkot = "\u{1F33F}\u{1F34B}";
var emojiPurim = "\u{1F3AD}\uFE0F\u{1F4DC}";
var emojiPesach = "\u{1FAD3}";
var emojiErevPesach = "\u{1FAD3}\u{1F377}";
var emojiShavuot = "\u26F0\uFE0F\u{1F338}";
function holiday(mm, dd, desc, holidayFlags, extras) {
  return { mm, dd, desc, flags: holidayFlags, ...extras };
}
var staticHolidays = [
  holiday(TISHREI2, 2, d.ROSH_HASHANA_II, CHAG | YOM_TOV_ENDS, {
    emoji: emojiRoshHashana
  }),
  holiday(TISHREI2, 9, d.EREV_YOM_KIPPUR, EREV | LIGHT_CANDLES),
  holiday(TISHREI2, 10, d.YOM_KIPPUR, CHAG | MAJOR_FAST | YOM_TOV_ENDS),
  // Sukkot chutz l'aretz
  holiday(TISHREI2, 14, d.EREV_SUKKOT, CHUL_ONLY | EREV | LIGHT_CANDLES, {
    emoji: emojiSukkot
  }),
  holiday(TISHREI2, 15, d.SUKKOT_I, CHUL_ONLY | CHAG | LIGHT_CANDLES_TZEIS, {
    emoji: emojiSukkot
  }),
  holiday(TISHREI2, 16, d.SUKKOT_II, CHUL_ONLY | CHAG | YOM_TOV_ENDS, {
    emoji: emojiSukkot
  }),
  holiday(TISHREI2, 17, d.SUKKOT_III_CHM, CHUL_ONLY | CHOL_HAMOED, {
    chmDay: 1,
    emoji: emojiSukkot
  }),
  holiday(TISHREI2, 18, d.SUKKOT_IV_CHM, CHUL_ONLY | CHOL_HAMOED, {
    chmDay: 2,
    emoji: emojiSukkot
  }),
  holiday(TISHREI2, 19, d.SUKKOT_V_CHM, CHUL_ONLY | CHOL_HAMOED, {
    chmDay: 3,
    emoji: emojiSukkot
  }),
  holiday(TISHREI2, 20, d.SUKKOT_VI_CHM, CHUL_ONLY | CHOL_HAMOED, {
    chmDay: 4,
    emoji: emojiSukkot
  }),
  holiday(TISHREI2, 22, d.SHMINI_ATZERET, CHUL_ONLY | CHAG | LIGHT_CANDLES_TZEIS),
  holiday(TISHREI2, 23, d.SIMCHAT_TORAH, CHUL_ONLY | CHAG | YOM_TOV_ENDS),
  // Sukkot Israel
  holiday(TISHREI2, 14, d.EREV_SUKKOT, IL_ONLY | EREV | LIGHT_CANDLES, {
    emoji: emojiSukkot
  }),
  holiday(TISHREI2, 15, d.SUKKOT_I, IL_ONLY | CHAG | YOM_TOV_ENDS, {
    emoji: emojiSukkot
  }),
  holiday(TISHREI2, 16, d.SUKKOT_II_CHM, IL_ONLY | CHOL_HAMOED, {
    chmDay: 1,
    emoji: emojiSukkot
  }),
  holiday(TISHREI2, 17, d.SUKKOT_III_CHM, IL_ONLY | CHOL_HAMOED, {
    chmDay: 2,
    emoji: emojiSukkot
  }),
  holiday(TISHREI2, 18, d.SUKKOT_IV_CHM, IL_ONLY | CHOL_HAMOED, {
    chmDay: 3,
    emoji: emojiSukkot
  }),
  holiday(TISHREI2, 19, d.SUKKOT_V_CHM, IL_ONLY | CHOL_HAMOED, {
    chmDay: 4,
    emoji: emojiSukkot
  }),
  holiday(TISHREI2, 20, d.SUKKOT_VI_CHM, IL_ONLY | CHOL_HAMOED, {
    chmDay: 5,
    emoji: emojiSukkot
  }),
  holiday(TISHREI2, 22, d.SHMINI_ATZERET, IL_ONLY | CHAG | YOM_TOV_ENDS),
  // Hoshana Raba (both Israel and Diaspora)
  holiday(TISHREI2, 21, d.SUKKOT_VII_HOSHANA_RABA, LIGHT_CANDLES | CHOL_HAMOED, {
    chmDay: -1,
    emoji: emojiSukkot
  }),
  holiday(SHVAT3, 15, d.TU_BISHVAT, MINOR_HOLIDAY, { emoji: "\u{1F333}" }),
  holiday(ADAR_II3, 13, d.EREV_PURIM, EREV | MINOR_HOLIDAY, {
    emoji: emojiPurim
  }),
  holiday(ADAR_II3, 14, d.PURIM, MINOR_HOLIDAY, { emoji: emojiPurim }),
  holiday(ADAR_II3, 15, d.SHUSHAN_PURIM, MINOR_HOLIDAY, { emoji: emojiPurim }),
  // Pesach Israel
  holiday(NISAN4, 14, d.EREV_PESACH, IL_ONLY | EREV | LIGHT_CANDLES, {
    emoji: emojiErevPesach
  }),
  holiday(NISAN4, 15, d.PESACH_I, IL_ONLY | CHAG | YOM_TOV_ENDS, {
    emoji: emojiPesach
  }),
  holiday(NISAN4, 16, d.PESACH_II_CHM, IL_ONLY | CHOL_HAMOED, {
    chmDay: 1,
    emoji: emojiPesach
  }),
  holiday(NISAN4, 17, d.PESACH_III_CHM, IL_ONLY | CHOL_HAMOED, {
    chmDay: 2,
    emoji: emojiPesach
  }),
  holiday(NISAN4, 18, d.PESACH_IV_CHM, IL_ONLY | CHOL_HAMOED, {
    chmDay: 3,
    emoji: emojiPesach
  }),
  holiday(NISAN4, 19, d.PESACH_V_CHM, IL_ONLY | CHOL_HAMOED, {
    chmDay: 4,
    emoji: emojiPesach
  }),
  holiday(NISAN4, 20, d.PESACH_VI_CHM, IL_ONLY | CHOL_HAMOED | LIGHT_CANDLES, {
    chmDay: 5,
    emoji: emojiPesach
  }),
  holiday(NISAN4, 21, d.PESACH_VII, IL_ONLY | CHAG | YOM_TOV_ENDS, {
    emoji: emojiPesach
  }),
  // Pesach chutz l'aretz
  holiday(NISAN4, 14, d.EREV_PESACH, CHUL_ONLY | EREV | LIGHT_CANDLES, {
    emoji: emojiErevPesach
  }),
  holiday(NISAN4, 15, d.PESACH_I, CHUL_ONLY | CHAG | LIGHT_CANDLES_TZEIS, {
    emoji: emojiErevPesach
  }),
  holiday(NISAN4, 16, d.PESACH_II, CHUL_ONLY | CHAG | YOM_TOV_ENDS, {
    emoji: emojiPesach
  }),
  holiday(NISAN4, 17, d.PESACH_III_CHM, CHUL_ONLY | CHOL_HAMOED, {
    chmDay: 1,
    emoji: emojiPesach
  }),
  holiday(NISAN4, 18, d.PESACH_IV_CHM, CHUL_ONLY | CHOL_HAMOED, {
    chmDay: 2,
    emoji: emojiPesach
  }),
  holiday(NISAN4, 19, d.PESACH_V_CHM, CHUL_ONLY | CHOL_HAMOED, {
    chmDay: 3,
    emoji: emojiPesach
  }),
  holiday(NISAN4, 20, d.PESACH_VI_CHM, CHUL_ONLY | CHOL_HAMOED | LIGHT_CANDLES, {
    chmDay: 4,
    emoji: emojiPesach
  }),
  holiday(NISAN4, 21, d.PESACH_VII, CHUL_ONLY | CHAG | LIGHT_CANDLES_TZEIS, {
    emoji: emojiPesach
  }),
  holiday(NISAN4, 22, d.PESACH_VIII, CHUL_ONLY | CHAG | YOM_TOV_ENDS, {
    emoji: emojiPesach
  }),
  holiday(IYYAR2, 14, d.PESACH_SHENI, MINOR_HOLIDAY),
  holiday(IYYAR2, 18, d.LAG_BAOMER, MINOR_HOLIDAY, { emoji: "\u{1F525}" }),
  holiday(SIVAN3, 5, d.EREV_SHAVUOT, EREV | LIGHT_CANDLES, {
    emoji: emojiShavuot
  }),
  holiday(SIVAN3, 6, d.SHAVUOT, IL_ONLY | CHAG | YOM_TOV_ENDS, {
    emoji: emojiShavuot
  }),
  holiday(SIVAN3, 6, d.SHAVUOT_I, CHUL_ONLY | CHAG | LIGHT_CANDLES_TZEIS, {
    emoji: emojiShavuot
  }),
  holiday(SIVAN3, 7, d.SHAVUOT_II, CHUL_ONLY | CHAG | YOM_TOV_ENDS, {
    emoji: emojiShavuot
  }),
  holiday(AV3, 15, d.TU_BAV, MINOR_HOLIDAY, { emoji: "\u2764\uFE0F" }),
  holiday(ELUL2, 1, d.ROSH_HASHANA_LABEHEMOT, MINOR_HOLIDAY, { emoji: "\u{1F411}" }),
  holiday(ELUL2, 29, d.EREV_ROSH_HASHANA, EREV | LIGHT_CANDLES, {
    emoji: emojiRoshHashana
  })
];

// node_modules/@hebcal/core/dist/esm/HolidayEvent.js
/*! @hebcal/core v6.17.1, distributed under GPLv2 or later https://www.gnu.org/licenses/gpl-2.0.txt */

// node_modules/@hebcal/core/dist/esm/modern.js
/*! @hebcal/core v6.17.1, distributed under GPLv2 or later https://www.gnu.org/licenses/gpl-2.0.txt */
var Day;
(function(Day2) {
  Day2[Day2["SUN"] = 0] = "SUN";
  Day2[Day2["TUE"] = 2] = "TUE";
  Day2[Day2["THU"] = 4] = "THU";
  Day2[Day2["FRI"] = 5] = "FRI";
  Day2[Day2["SAT"] = 6] = "SAT";
})(Day || (Day = {}));
var { NISAN: NISAN5, IYYAR: IYYAR3, CHESHVAN: CHESHVAN3 } = months;
var staticModernHolidays = [
  {
    firstYear: 5727,
    mm: IYYAR3,
    dd: 28,
    desc: holidayDesc.YOM_YERUSHALAYIM,
    chul: true
  },
  {
    firstYear: 5737,
    mm: months.KISLEV,
    dd: 6,
    desc: holidayDesc.BEN_GURION_DAY,
    postpone: "friSatToSun"
  },
  { firstYear: 5750, mm: months.SHVAT, dd: 30, desc: holidayDesc.FAMILY_DAY },
  {
    firstYear: 5758,
    mm: CHESHVAN3,
    dd: 12,
    desc: holidayDesc.YITZHAK_RABIN_MEMORIAL_DAY,
    postpone: "friSatToThu"
  },
  {
    firstYear: 5764,
    mm: IYYAR3,
    dd: 10,
    desc: holidayDesc.HERZL_DAY,
    postpone: "satToSun"
  },
  {
    firstYear: 5765,
    mm: months.TAMUZ,
    dd: 29,
    desc: holidayDesc.JABOTINSKY_DAY,
    postpone: "satToSun"
  },
  {
    firstYear: 5769,
    mm: CHESHVAN3,
    dd: 29,
    desc: holidayDesc.SIGD,
    chul: true,
    suppressEmoji: true,
    postpone: "friSatToThu"
  },
  { firstYear: 5777, mm: NISAN5, dd: 10, desc: holidayDesc.YOM_HAALIYAH, chul: true },
  {
    firstYear: 5777,
    mm: CHESHVAN3,
    dd: 7,
    desc: holidayDesc.YOM_HAALIYAH_SCHOOL_OBSERVANCE
  },
  // https://www.gov.il/he/departments/policies/2012_des5234
  {
    firstYear: 5773,
    mm: months.TEVET,
    dd: 21,
    desc: holidayDesc.HEBREW_LANGUAGE_DAY,
    postpone: "friSatToThu"
  },
  /**
   * https://fs.knesset.gov.il/25/law/25_lsr_14184773.pdf
   * (Published in Sefer HaChukim No. 3567 on 8 Av 5786 / July 22, 2026)
   */
  {
    firstYear: 5786,
    mm: months.TISHREI,
    dd: 24,
    desc: holidayDesc.SWORDS_OF_IRON_WAR_MEMORIAL,
    chul: true,
    postpone: "satToSun"
  }
];
var { MODERN_HOLIDAY, IL_ONLY: IL_ONLY2 } = flags;

// node_modules/@hebcal/core/dist/esm/sedra.js
/*! @hebcal/core v6.17.1, distributed under GPLv2 or later https://www.gnu.org/licenses/gpl-2.0.txt */
var parshiot = [
  "Bereshit",
  "Noach",
  "Lech-Lecha",
  "Vayera",
  "Chayei Sara",
  "Toldot",
  "Vayetzei",
  "Vayishlach",
  "Vayeshev",
  "Miketz",
  "Vayigash",
  "Vayechi",
  "Shemot",
  "Vaera",
  "Bo",
  "Beshalach",
  "Yitro",
  "Mishpatim",
  "Terumah",
  "Tetzaveh",
  "Ki Tisa",
  "Vayakhel",
  "Pekudei",
  "Vayikra",
  "Tzav",
  "Shmini",
  "Tazria",
  "Metzora",
  "Achrei Mot",
  "Kedoshim",
  "Emor",
  "Behar",
  "Bechukotai",
  "Bamidbar",
  "Nasso",
  "Beha'alotcha",
  "Sh'lach",
  "Korach",
  "Chukat",
  "Balak",
  "Pinchas",
  "Matot",
  "Masei",
  "Devarim",
  "Vaetchanan",
  "Eikev",
  "Re'eh",
  "Shoftim",
  "Ki Teitzei",
  "Ki Tavo",
  "Nitzavim",
  "Vayeilech",
  "Ha'azinu",
  "Vezot Haberakhah"
];
var parsha2id = new Map(parshiot.map((name, id) => [name, id]));
function D(p) {
  return -p;
}
var RH = "Rosh Hashana";
var YK = "Yom Kippur";
var SUKKOT = "Sukkot";
var CHMSUKOT = "Sukkot Shabbat Chol ha-Moed";
var SHMINI = "Shmini Atzeret";
var PESACH = "Pesach";
var PESACH1 = "Pesach I";
var CHMPESACH = "Pesach Shabbat Chol ha-Moed";
var PESACH7 = "Pesach VII";
var PESACH8 = "Pesach VIII";
var SHAVUOT = "Shavuot";
function range(start, stop) {
  return Array.from({ length: stop - start + 1 }, (_, k) => k + start);
}
var yearStartVayeilech = [51, 52, CHMSUKOT];
var yearStartHaazinu = [52, YK, CHMSUKOT];
var yearStartRH = [RH, 52, SUKKOT, SHMINI];
var r020 = range(0, 20);
var r027 = range(0, 27);
var r3340 = range(33, 40);
var r4349 = range(43, 49);
var r4350 = range(43, 50);
var types = {
  /* Hebrew year that starts on Monday, is `incomplete' (Heshvan and
   * Kislev each have 29 days), and has Passover start on Tuesday. */
  // e.g. 5753
  "020": yearStartVayeilech.concat(r020, D(21), 23, 24, CHMPESACH, 25, D(26), D(28), 30, D(31), r3340, D(41), r4349, D(50)),
  /* Hebrew year that starts on Monday, is `complete' (Heshvan and
   * Kislev each have 30 days), and has Passover start on Thursday. */
  // e.g. 5756
  "0220": yearStartVayeilech.concat(r020, D(21), 23, 24, CHMPESACH, 25, D(26), D(28), 30, D(31), 33, SHAVUOT, range(34, 37), D(38), 40, D(41), r4349, D(50)),
  /* Hebrew year that starts on Thursday, is `regular' (Heshvan has 29
   * days and Kislev has 30 days), and has Passover start on Saturday. */
  // e.g. 5701
  "0510": yearStartHaazinu.concat(r020, D(21), 23, 24, PESACH1, PESACH8, 25, D(26), D(28), 30, D(31), r3340, D(41), r4350),
  /* Hebrew year that starts on Thursday, is `regular' (Heshvan has 29
   * days and Kislev has 30 days), and has Passover start on Saturday. */
  // e.g. 5745
  "0511": yearStartHaazinu.concat(r020, D(21), 23, 24, PESACH, 25, D(26), D(28), range(30, 40), D(41), r4350),
  /* Hebrew year that starts on Thursday, is `complete' (Heshvan and
   * Kislev each have 30 days), and has Passover start on Sunday. */
  // e.g. 5754
  "052": yearStartHaazinu.concat(range(0, 24), PESACH7, 25, D(26), D(28), 30, D(31), r3340, D(41), r4350),
  /* Hebrew year that starts on Saturday, is `incomplete' (Heshvan and Kislev
   * each have 29 days), and has Passover start on Sunday. */
  // e.g. 5761
  "070": yearStartRH.concat(r020, D(21), 23, 24, PESACH7, 25, D(26), D(28), 30, D(31), r3340, D(41), r4350),
  /* Hebrew year that starts on Saturday, is `complete' (Heshvan and
   * Kislev each have 30 days), and has Passover start on Tuesday. */
  // e.g. 5716
  "072": yearStartRH.concat(r020, D(21), 23, 24, CHMPESACH, 25, D(26), D(28), 30, D(31), r3340, D(41), r4349, D(50)),
  /* --  The leap year types (keviot) -- */
  /* Hebrew year that starts on Monday, is `incomplete' (Heshvan and
   * Kislev each have 29 days), and has Passover start on Thursday. */
  // e.g. 5746
  "1200": yearStartVayeilech.concat(r027, CHMPESACH, range(28, 33), SHAVUOT, range(34, 37), D(38), 40, D(41), r4349, D(50)),
  /* Hebrew year that starts on Monday, is `incomplete' (Heshvan and
   * Kislev each have 29 days), and has Passover start on Thursday. */
  // e.g. 5746
  "1201": yearStartVayeilech.concat(r027, CHMPESACH, range(28, 40), D(41), r4349, D(50)),
  /* Hebrew year that starts on Monday, is `complete' (Heshvan and
   * Kislev each have 30 days), and has Passover start on Saturday. */
  // e.g.5752
  "1220": yearStartVayeilech.concat(r027, PESACH1, PESACH8, range(28, 40), D(41), r4350),
  /* Hebrew year that starts on Monday, is `complete' (Heshvan and
   * Kislev each have 30 days), and has Passover start on Saturday. */
  // e.g.5752
  "1221": yearStartVayeilech.concat(r027, PESACH, range(28, 50)),
  /* Hebrew year that starts on Thursday, is `incomplete' (Heshvan and
   * Kislev both have 29 days), and has Passover start on Sunday. */
  // e.g. 5768
  "150": yearStartHaazinu.concat(range(0, 28), PESACH7, range(29, 50)),
  /* Hebrew year that starts on Thursday, is `complete' (Heshvan and
   * Kislev both have 30 days), and has Passover start on Tuesday. */
  // eg. 5771
  "152": yearStartHaazinu.concat(range(0, 28), CHMPESACH, range(29, 49), D(50)),
  /* Hebrew year that starts on Saturday, is `incomplete' (Heshvan and
   * Kislev each have 29 days), and has Passover start on Tuesday. */
  // e.g.5757
  "170": yearStartRH.concat(r027, CHMPESACH, range(28, 40), D(41), r4349, D(50)),
  /* Hebrew year that starts on Saturday, is `complete' (Heshvan and
   * Kislev each have 30 days), and has Passover start on Thursday. */
  "1720": yearStartRH.concat(r027, CHMPESACH, range(28, 33), SHAVUOT, range(34, 37), D(38), 40, D(41), r4349, D(50))
};
types["0221"] = types["020"];
types["0310"] = types["0220"];
types["0311"] = types["020"];
types["1310"] = types["1220"];
types["1311"] = types["1221"];
types["1721"] = types["170"];
var sedraCache = new QuickLRU({ maxSize: 120 });

// node_modules/@hebcal/core/dist/esm/TimedEvent.js
/*! @hebcal/core v6.17.1, distributed under GPLv2 or later https://www.gnu.org/licenses/gpl-2.0.txt */
var { HAVDALAH, CANDLE_LIGHTING } = holidayDesc;

// node_modules/@hebcal/core/dist/esm/YomKippurKatanEvent.js
/*! @hebcal/core v6.17.1, distributed under GPLv2 or later https://www.gnu.org/licenses/gpl-2.0.txt */

// node_modules/@hebcal/core/dist/esm/holidays.js
/*! @hebcal/core v6.17.1, distributed under GPLv2 or later https://www.gnu.org/licenses/gpl-2.0.txt */
var { CHAG: CHAG2, LIGHT_CANDLES_TZEIS: LIGHT_CANDLES_TZEIS2, CHANUKAH_CANDLES, BEHAB, MINOR_FAST, SPECIAL_SHABBAT, MAJOR_FAST: MAJOR_FAST2, MINOR_HOLIDAY: MINOR_HOLIDAY2, EREV: EREV2 } = flags;
var { NISAN: NISAN6, IYYAR: IYYAR4, TAMUZ: TAMUZ3, AV: AV4, TISHREI: TISHREI3, CHESHVAN: CHESHVAN4, KISLEV: KISLEV3, TEVET: TEVET3, ADAR_I: ADAR_I3, ADAR_II: ADAR_II4 } = months;
var yearCache = new QuickLRU({ maxSize: 120 });

// node_modules/@hebcal/core/dist/esm/isFastDay.js
/*! @hebcal/core v6.17.1, distributed under GPLv2 or later https://www.gnu.org/licenses/gpl-2.0.txt */

// node_modules/@hebcal/core/dist/esm/candles.js
/*! @hebcal/core v6.17.1, distributed under GPLv2 or later https://www.gnu.org/licenses/gpl-2.0.txt */
var { LIGHT_CANDLES: LIGHT_CANDLES2, LIGHT_CANDLES_TZEIS: LIGHT_CANDLES_TZEIS3 } = flags;
var { FAST_BEGINS, FAST_ENDS } = holidayDesc;

// node_modules/@hebcal/core/dist/esm/KiddushLevanaEvent.js
/*! @hebcal/core v6.17.1, distributed under GPLv2 or later https://www.gnu.org/licenses/gpl-2.0.txt */

// node_modules/@hebcal/core/dist/esm/sefira.json.js
/*! @hebcal/core v6.17.1, distributed under GPLv2 or later https://www.gnu.org/licenses/gpl-2.0.txt */
var sefira = {
  "ps67lines": [
    "\u05D0\u05B1\u05DC\u05B9\u05D4\u05B4\u05D9\u05DD \u05D9\u05B0\u05D7\u05B8\u05E0\u05B5\u05BC\u05E0\u05D5\u05BC \u05D5\u05B4\u05D9\u05D1\u05B8\u05E8\u05B0\u05DB\u05B5\u05E0\u05D5\u05BC \u05D9\u05B8\u05D0\u05B5\u05E8\u05BE\u05E4\u05B8\u05BC\u05E0\u05B8\u05D9\u05D5 \u05D0\u05B4\u05EA\u05B8\u05BC\u05E0\u05D5\u05BC \u05E1\u05B6\u05DC\u05B8\u05D4",
    "\u05DC\u05B8\u05D3\u05B7\u05E2\u05B7\u05EA \u05D1\u05B8\u05BC\u05D0\u05B8\u05E8\u05B6\u05E5 \u05D3\u05B7\u05BC\u05E8\u05B0\u05DB\u05B6\u05BC\u05DA\u05B8 \u05D1\u05B0\u05BC\u05DB\u05B8\u05DC\u05BE\u05D2\u05BC\u05D5\u05B9\u05D9\u05B4\u05DD \u05D9\u05B0\u05E9\u05C1\u05D5\u05BC\u05E2\u05B8\u05EA\u05B6\u05DA\u05B8",
    "\u05D9\u05D5\u05B9\u05D3\u05D5\u05BC\u05DA\u05B8 \u05E2\u05B7\u05DE\u05B4\u05BC\u05D9\u05DD \u05D0\u05B1\u05DC\u05B9\u05D4\u05B4\u05D9\u05DD \u05D9\u05D5\u05B9\u05D3\u05D5\u05BC\u05DA\u05B8 \u05E2\u05B7\u05DE\u05B4\u05BC\u05D9\u05DD \u05DB\u05BB\u05BC\u05DC\u05B8\u05BC\u05DD",
    "\u05D9\u05B4\u05E9\u05B0\u05C2\u05DE\u05B0\u05D7\u05D5\u05BC \u05D5\u05B4\u05D9\u05E8\u05B7\u05E0\u05B0\u05BC\u05E0\u05D5\u05BC \u05DC\u05B0\u05D0\u05BB\u05DE\u05B4\u05BC\u05D9\u05DD \u05DB\u05B4\u05BC\u05D9\u05BE\u05EA\u05B4\u05E9\u05B0\u05C1\u05E4\u05B9\u05BC\u05D8 \u05E2\u05B7\u05DE\u05B4\u05BC\u05D9\u05DD \u05DE\u05B4\u05D9\u05E9\u05C1\u05D5\u05B9\u05E8 \u05D5\u05BC\u05DC\u05B0\u05D0\u05BB\u05DE\u05B4\u05BC\u05D9\u05DD \u05D1\u05B8\u05BC\u05D0\u05B8\u05E8\u05B6\u05E5 \u05EA\u05B7\u05BC\u05E0\u05D7\u05B5\u05DD \u05E1\u05B6\u05DC\u05B8\u05D4",
    "\u05D9\u05D5\u05B9\u05D3\u05D5\u05BC\u05DA\u05B8 \u05E2\u05B7\u05DE\u05B4\u05BC\u05D9\u05DD \u05D0\u05B1\u05DC\u05B9\u05D4\u05B4\u05D9\u05DD \u05D9\u05D5\u05B9\u05D3\u05D5\u05BC\u05DA\u05B8 \u05E2\u05B7\u05DE\u05B4\u05BC\u05D9\u05DD \u05DB\u05BB\u05BC\u05DC\u05B8\u05BC\u05DD",
    "\u05D0\u05B6\u05E8\u05B6\u05E5 \u05E0\u05B8\u05EA\u05B0\u05E0\u05B8\u05D4 \u05D9\u05B0\u05D1\u05D5\u05BC\u05DC\u05B8\u05D4\u05BC \u05D9\u05B0\u05D1\u05B8\u05E8\u05B0\u05DB\u05B5\u05E0\u05D5\u05BC \u05D0\u05B1\u05DC\u05B9\u05D4\u05B4\u05D9\u05DD \u05D0\u05B1\u05DC\u05B9\u05D4\u05B5\u05D9\u05E0\u05D5\u05BC",
    "\u05D9\u05B0\u05D1\u05B8\u05E8\u05B0\u05DB\u05B5\u05E0\u05D5\u05BC \u05D0\u05B1\u05DC\u05B9\u05D4\u05B4\u05D9\u05DD \u05D5\u05B0\u05D9\u05B4\u05D9\u05E8\u05B0\u05D0\u05D5\u05BC \u05D0\u05D5\u05B9\u05EA\u05D5\u05B9 \u05DB\u05B8\u05BC\u05DC\u05BE\u05D0\u05B7\u05E4\u05B0\u05E1\u05B5\u05D9\u05BE\u05D0\u05B8\u05E8\u05B6\u05E5"
  ],
  "lamnatzeachLetters": "\u05D9\u05E9\u05DE\u05D7\u05D5\u05D5\u05D9\u05E8\u05E0\u05E0\u05D5\u05DC\u05D0\u05DE\u05D9\u05DD\u05DB\u05D9\u05EA\u05E9\u05E4\u05D5\u05D8\u05E2\u05DE\u05D9\u05DD\u05DE\u05D9\u05E9\u05D5\u05E8\u05D5\u05DC\u05D0\u05DE\u05D9\u05DD\u05D1\u05D0\u05E8\u05E5\u05EA\u05E0\u05D7\u05DD\u05E1\u05DC\u05D4",
  "anaBekoach": [
    "\u05D0\u05B8\u05E0\u05BC\u05B8\u05D0",
    "\u05D1\u05BC\u05B0\u05DB\u05B9\u05D7\u05B7",
    "\u05D2\u05BC\u05B0\u05D3\u05BB\u05DC\u05BC\u05B7\u05EA",
    "\u05D9\u05B0\u05DE\u05B4\u05D9\u05E0\u05B0\u05DA\u05B8",
    "\u05EA\u05BC\u05B7\u05EA\u05BC\u05B4\u05D9\u05E8",
    "\u05E6\u05B0\u05E8\u05D5\u05BC\u05E8\u05B8\u05D4",
    "\u05D0\u05D1\u05F4\u05D2 \u05D9\u05EA\u05F4\u05E5",
    "\u05E7\u05B7\u05D1\u05BC\u05B5\u05DC",
    "\u05E8\u05B4\u05E0\u05BC\u05B7\u05EA",
    "\u05E2\u05B7\u05DE\u05BC\u05B0\u05DA\u05B8",
    "\u05E9\u05C2\u05B7\u05D2\u05BC\u05B0\u05D1\u05B5\u05E0\u05D5\u05BC",
    "\u05D8\u05B7\u05D4\u05B2\u05E8\u05B5\u05E0\u05D5\u05BC",
    "\u05E0\u05D5\u05B9\u05E8\u05B8\u05D0",
    "\u05E7\u05E8\u05F4\u05E2 \u05E9\u05D8\u05F4\u05DF",
    "\u05E0\u05B8\u05D0",
    "\u05D2\u05B4\u05D1\u05BC\u05D5\u05B9\u05E8",
    "\u05D3\u05BC\u05D5\u05B9\u05E8\u05B0\u05E9\u05C1\u05B5\u05D9",
    "\u05D9\u05B4\u05D7\u05D5\u05BC\u05D3\u05B0\u05DA\u05B8",
    "\u05DB\u05BC\u05B0\u05D1\u05B8\u05D1\u05B7\u05EA",
    "\u05E9\u05C1\u05B8\u05DE\u05B0\u05E8\u05B5\u05DD",
    "\u05E0\u05D2\u05F4\u05D3 \u05D9\u05DB\u05F4\u05E9",
    "\u05D1\u05BC\u05B8\u05E8\u05B0\u05DB\u05B5\u05DD",
    "\u05D8\u05B7\u05D4\u05B2\u05E8\u05B5\u05DD",
    "\u05E8\u05B7\u05D7\u05B2\u05DE\u05B5\u05D9",
    "\u05E6\u05B4\u05D3\u05B0\u05E7\u05B8\u05EA\u05B0\u05DA\u05B8",
    "\u05EA\u05BC\u05B8\u05DE\u05B4\u05D9\u05D3",
    "\u05D2\u05BC\u05B8\u05DE\u05B0\u05DC\u05B5\u05DD",
    "\u05D1\u05D8\u05F4\u05E8 \u05E6\u05EA\u05F4\u05D2",
    "\u05D7\u05B2\u05E1\u05B4\u05D9\u05DF",
    "\u05E7\u05B8\u05D3\u05D5\u05B9\u05E9\u05C1",
    "\u05D1\u05BC\u05B0\u05E8\u05B9\u05D1",
    "\u05D8\u05D5\u05BC\u05D1\u05B0\u05DA\u05B8",
    "\u05E0\u05B7\u05D4\u05B5\u05DC",
    "\u05E2\u05B2\u05D3\u05B8\u05EA\u05B6\u05DA\u05B8",
    "\u05D7\u05E7\u05F4\u05D1 \u05EA\u05E0\u05F4\u05E2",
    "\u05D9\u05B8\u05D7\u05B4\u05D9\u05D3",
    "\u05D2\u05BC\u05B5\u05D0\u05B6\u05D4",
    "\u05DC\u05B0\u05E2\u05B7\u05DE\u05BC\u05B0\u05DA\u05B8",
    "\u05E4\u05BC\u05B0\u05E0\u05B5\u05D4",
    "\u05D6\u05D5\u05B9\u05DB\u05B0\u05E8\u05B5\u05D9",
    "\u05E7\u05B0\u05D3\u05BB\u05E9\u05C1\u05BC\u05B8\u05EA\u05B6\u05DA\u05B8",
    "\u05D9\u05D2\u05F4\u05DC \u05E4\u05D6\u05F4\u05E7",
    "\u05E9\u05C1\u05B7\u05D5\u05B0\u05E2\u05B8\u05EA\u05B5\u05E0\u05D5\u05BC",
    "\u05E7\u05B7\u05D1\u05BC\u05B5\u05DC",
    "\u05D5\u05BC\u05E9\u05C1\u05B0\u05DE\u05B7\u05E2",
    "\u05E6\u05B7\u05E2\u05B2\u05E7\u05B8\u05EA\u05B5\u05E0\u05D5\u05BC",
    "\u05D9\u05D5\u05B9\u05D3\u05B5\u05E2\u05B7",
    "\u05EA\u05BC\u05B7\u05E2\u05B2\u05DC\u05D5\u05BC\u05DE\u05D5\u05B9\u05EA",
    "\u05E9\u05E7\u05F4\u05D5 \u05E6\u05D9\u05F4\u05EA"
  ]
};

// node_modules/@hebcal/core/dist/esm/omer.js
/*! @hebcal/core v6.17.1, distributed under GPLv2 or later https://www.gnu.org/licenses/gpl-2.0.txt */
var ones = [
  "",
  "\u05D0\u05B6\u05D7\u05B8\u05D3",
  "\u05E9\u05B0\u05C1\u05E0\u05B7\u05D9\u05B4\u05DD",
  "\u05E9\u05B0\u05C1\u05DC\u05D5\u05B9\u05E9\u05B8\u05C1\u05D4",
  "\u05D0\u05B7\u05E8\u05B0\u05D1\u05B8\u05BC\u05E2\u05B8\u05D4",
  "\u05D7\u05B2\u05DE\u05B4\u05E9\u05B8\u05BC\u05C1\u05D4",
  "\u05E9\u05B4\u05C1\u05E9\u05B8\u05BC\u05C1\u05D4",
  "\u05E9\u05B4\u05C1\u05D1\u05B0\u05E2\u05B8\u05D4",
  "\u05E9\u05B0\u05C1\u05DE\u05D5\u05B9\u05E0\u05B8\u05D4",
  "\u05EA\u05B4\u05BC\u05E9\u05B0\u05C1\u05E2\u05B8\u05D4"
];
var shnei = "\u05E9\u05B0\u05C1\u05E0\u05B5\u05D9";
var yamim = "\u05D9\u05B8\u05DE\u05B4\u05D9\u05DD";
var shneiYamim = `${shnei} ${yamim}`;
var yom = "\u05D9\u05D5\u05B9\u05DD";
var yomEchad = `${yom} ${ones[1]}`;
var anaBekoach = sefira.anaBekoach;
var ps67lines = sefira.ps67lines;
var lamnatzeach = ps67lines.flatMap((x) => x.split(/[ ־]/));
var lamnatzeachLetters = sefira.lamnatzeachLetters.split("");

// node_modules/@hebcal/core/dist/esm/tachanun.js
/*! @hebcal/core v6.17.1, distributed under GPLv2 or later https://www.gnu.org/licenses/gpl-2.0.txt */

// node_modules/@hebcal/core/dist/esm/hallel.js
/*! @hebcal/core v6.17.1, distributed under GPLv2 or later https://www.gnu.org/licenses/gpl-2.0.txt */

// node_modules/@hebcal/core/dist/esm/parshaName.js
/*! @hebcal/core v6.17.1, distributed under GPLv2 or later https://www.gnu.org/licenses/gpl-2.0.txt */

// node_modules/@hebcal/core/dist/esm/ParshaEvent.js
/*! @hebcal/core v6.17.1, distributed under GPLv2 or later https://www.gnu.org/licenses/gpl-2.0.txt */

// node_modules/@hebcal/core/dist/esm/parshaYear.js
/*! @hebcal/core v6.17.1, distributed under GPLv2 or later https://www.gnu.org/licenses/gpl-2.0.txt */

// node_modules/@hebcal/core/dist/esm/getStartAndEnd.js
/*! @hebcal/core v6.17.1, distributed under GPLv2 or later https://www.gnu.org/licenses/gpl-2.0.txt */
var { TISHREI: TISHREI4 } = months;

// node_modules/@hebcal/core/dist/esm/DailyLearning.js
/*! @hebcal/core v6.17.1, distributed under GPLv2 or later https://www.gnu.org/licenses/gpl-2.0.txt */
var cals = /* @__PURE__ */ new Map();
var DailyLearning = class {
  /**
   * Registers a new learning calendar.
   *
   * The provided function is called whenever a caller asks for an event
   * from this calendar; if no learning occurs that day (e.g. the date is
   * before the cycle's start) it should return `null`.
   * @example
   * DailyLearning.addCalendar(
   *   'myCalendar',
   *   (hd, il) => new Event(hd, 'Today\'s learning', 0),
   *   new HDate(1, 'Tishrei', 5780),
   * );
   * @param name case insensitive
   * @param calendar a function that returns an `Event` or `null`
   * @param startDate the first date for which this calendar is valid
   */
  static addCalendar(name, calendar2, startDate10) {
    if (typeof calendar2 !== "function") {
      throw new TypeError(`Invalid calendar function: ${calendar2}`);
    }
    cals.set(name.toLowerCase(), { fn: calendar2, startDate: startDate10 });
  }
  /**
   * Returns the learning event for the given date from the named calendar,
   * or `null` if there is no learning that day (or the named calendar is
   * not registered).
   * @example
   * import '@hebcal/learning';
   * import {DailyLearning, HDate, months} from '@hebcal/core';
   * DailyLearning.lookup('dafYomi', new HDate(15, months.CHESHVAN, 5784), false);
   * @param name case insensitive
   * @param hd Hebrew Date
   * @param il true for Israel, false for Diaspora
   */
  static lookup(name, hd, il) {
    const cal = cals.get(name.toLowerCase());
    return cal ? cal.fn(hd, il) : null;
  }
  /**
   * Returns the first Hebrew date for which the named learning calendar
   * is valid (as registered by {@link addCalendar}), or `undefined` if the
   * calendar was not registered with a start date or is not registered at all.
   * @param name case insensitive
   */
  static getStartDate(name) {
    return cals.get(name.toLowerCase())?.startDate;
  }
  /**
   * Returns `true` if a learning calendar with the given name has been
   * registered via {@link addCalendar}.
   * @param name case insensitive
   */
  static has(name) {
    return cals.has(name.toLowerCase());
  }
  /**
   * Returns the (lower-cased) names of all currently-registered learning
   * calendars.
   */
  static getCalendars() {
    return [...cals.keys()];
  }
};

// node_modules/@hebcal/core/dist/esm/MevarchimChodeshEvent.js
/*! @hebcal/core v6.17.1, distributed under GPLv2 or later https://www.gnu.org/licenses/gpl-2.0.txt */

// node_modules/@hebcal/core/dist/esm/calendar.js
/*! @hebcal/core v6.17.1, distributed under GPLv2 or later https://www.gnu.org/licenses/gpl-2.0.txt */
var { NISAN: NISAN7, SIVAN: SIVAN4, ELUL: ELUL3 } = months;
var { LIGHT_CANDLES: LIGHT_CANDLES3, YOM_TOV_ENDS: YOM_TOV_ENDS2, CHUL_ONLY: CHUL_ONLY2, IL_ONLY: IL_ONLY3, LIGHT_CANDLES_TZEIS: LIGHT_CANDLES_TZEIS4, CHANUKAH_CANDLES: CHANUKAH_CANDLES2, MINOR_FAST: MINOR_FAST2, SPECIAL_SHABBAT: SPECIAL_SHABBAT2, MODERN_HOLIDAY: MODERN_HOLIDAY2, MAJOR_FAST: MAJOR_FAST3, ROSH_CHODESH, PARSHA_HASHAVUA, DAF_YOMI, MISHNA_YOMI, NACH_YOMI, YERUSHALMI_YOMI, OMER_COUNT, SHABBAT_MEVARCHIM, MINOR_HOLIDAY: MINOR_HOLIDAY3, EREV: EREV3, CHOL_HAMOED: CHOL_HAMOED2, YOM_KIPPUR_KATAN, YIZKOR, BEHAB: BEHAB2, KIDDUSH_LEVANA } = flags;
var RECOGNIZED_OPTIONS = {
  location: 1,
  year: 1,
  isHebrewYear: 1,
  month: 1,
  numYears: 1,
  start: 1,
  end: 1,
  candlelighting: 1,
  candleLightingMins: 1,
  havdalahMins: 1,
  havdalahDeg: 1,
  fastEndDeg: 1,
  fastEndMins: 1,
  fastStartDeg: 1,
  fastStartMins: 1,
  tishaBavEndDeg: 1,
  tishaBavEndMins: 1,
  sedrot: 1,
  il: 1,
  noMinorFast: 1,
  noModern: 1,
  shabbatMevarchim: 1,
  noRoshChodesh: 1,
  noSpecialShabbat: 1,
  noHolidays: 1,
  omer: 1,
  molad: 1,
  ashkenazi: 1,
  locale: 1,
  addHebrewDates: 1,
  addHebrewDatesForEvents: 1,
  mask: 1,
  yomKippurKatan: 1,
  behab: 1,
  hour12: 1,
  dailyLearning: 1,
  useElevation: 1,
  yizkor: 1,
  kiddushLevanaMaharil: 1
};
var recognizedKeys = new Set(Object.keys(RECOGNIZED_OPTIONS));
var defaultLocation = new Location(0, 0, false, "UTC");

// node_modules/@hebcal/core/dist/esm/hebcal.js
/*! @hebcal/core v6.17.1, distributed under GPLv2 or later https://www.gnu.org/licenses/gpl-2.0.txt */

// node_modules/@hebcal/core/dist/esm/index.js
/*! @hebcal/core v6.17.1, distributed under GPLv2 or later https://www.gnu.org/licenses/gpl-2.0.txt */

// node_modules/@hebcal/learning/dist/esm/wrapSchedule.js
function wrapSchedule(name, startAbs, compute) {
  const calendar2 = (hd, il) => {
    if (startAbs !== void 0 && hd.abs() < startAbs) {
      return null;
    }
    return compute(hd, il);
  };
  DailyLearning.addCalendar(name, calendar2, startAbs !== void 0 ? new HDate(startAbs) : void 0);
}

// node_modules/@hebcal/learning/dist/esm/common.js
function getAbsDate(date) {
  let abs;
  if (typeof date === "number") {
    abs = date;
  } else if (isDate(date)) {
    abs = greg2abs(date);
  } else if (HDate.isHDate(date)) {
    abs = date.abs();
  } else {
    abs = Number.NaN;
  }
  if (Number.isNaN(abs)) {
    throw new TypeError(`Invalid date: ${date}`);
  }
  return abs;
}
function checkTooEarly(abs, startAbs, name) {
  if (abs < startAbs) {
    const dt = abs2greg(abs);
    const dateStr = dt.toISOString().substring(0, 10);
    const startDt = abs2greg(startAbs);
    const startDateStr = startDt.toISOString().substring(0, 10);
    throw new RangeError(`Date ${dateStr} too early; ${name} cycle began on ${startDateStr}`);
  }
}
function formatBeginEndRange(begin, end) {
  const p1 = begin.split(":");
  const p2 = end.split(":");
  const verse2 = p1[0] === p2[0] ? p2[1] : p2.join(":");
  return begin + "-" + verse2;
}
function gematriyaNN(num) {
  const s = gematriya(num);
  return s.replaceAll(/[׳״]/g, "");
}
function sefariaUrl(book, chapter) {
  const slug = book.replaceAll(" ", "_").replaceAll(",", "%2C");
  return `https://www.sefaria.org/${slug}.${chapter}?lang=bi`;
}

// node_modules/@hebcal/learning/dist/esm/arukhHaShulchanYomi.json.js
var arukhHaShulchanYomi_json_default = [
  [1, "1.1-8"],
  [1, "1.9-16"],
  [1, "1.17-22"],
  [1, "1.23-29"],
  [1, "2.1-8"],
  [1, "2.9-3.5"],
  [1, "3.6-13"],
  [1, "4.1-8"],
  [1, "4.9-15"],
  [1, "4.16-5.4"],
  [1, "6.1-8"],
  [1, "6.9-7.1"],
  [1, "7.2-8.4"],
  [1, "8.5-12"],
  [1, "8.13-19"],
  [1, "8.20-9.4"],
  [1, "9.5-14"],
  [1, "9.15-23"],
  [1, "9.24-10.3"],
  [1, "10.4-9"],
  [1, "10.10-16"],
  [1, "10.17-11.1"],
  [1, "11.2-10"],
  [1, "11.11-18"],
  [1, "11.19-24"],
  [1, "11.25-12.6"],
  [1, "12.7-13.1"],
  [1, "13.2-14.1"],
  [1, "14.2-9"],
  [1, "14.10-15.3"],
  [1, "15.4-12"],
  [1, "15.13-16.2"],
  [1, "16.3-18.1"],
  [1, "18.2-7"],
  [1, "18.8-20.3"],
  [1, "20.4-22.2"],
  [1, "22.3-25.1"],
  [1, "25.2-9"],
  [1, "25.10-15"],
  [1, "25.16-22"],
  [1, "25.23-26.1"],
  [1, "26.2-27.5"],
  [1, "27.6-12"],
  [1, "27.13-20"],
  [1, "27.21-28.6"],
  [1, "28.7-30.2"],
  [1, "30.3-31.2"],
  [1, "31.3-32.3"],
  [1, "32.4-12"],
  [1, "32.13-20"],
  [1, "32.21-27"],
  [1, "32.28-34"],
  [1, "32.35-41"],
  [1, "32.42-49"],
  [1, "32.50-56"],
  [1, "32.57-63"],
  [1, "32.64-72"],
  [1, "32.73-79"],
  [1, "32.80-86"],
  [1, "32.87-33.2"],
  [1, "33.3-34.2"],
  [1, "34.3-35.1"],
  [1, "35.2-36.8"],
  [1, "36.9-18"],
  [1, "36.19-37.1"],
  [1, "37.2-38.4"],
  [1, "38.5-12"],
  [1, "38.13-39.6"],
  [1, "40.1-41.3"],
  [1, "41.4-42.8"],
  [1, "42.9-43.4"],
  [1, "43.5-9"],
  [1, "43.10-44.3"],
  [1, "45.1-46.4"],
  [1, "46.5-12"],
  [1, "46.13-47.3"],
  [1, "47.4-11"],
  [1, "47.12-20"],
  [1, "47.21-48.1"],
  [1, "48.2-50.4"],
  [1, "51.1-7"],
  [1, "51.8-52.5"],
  [1, "52.6-53.5"],
  [1, "53.6-13"],
  [1, "53.14-21"],
  [1, "53.22-30"],
  [1, "53.31-55.3"],
  [1, "55.4-11"],
  [1, "55.12-19"],
  [1, "55.20-56.2"],
  [1, "56.3-9"],
  [1, "57.1-58.5"],
  [1, "58.6-12"],
  [1, "58.13-18"],
  [1, "58.19-59.6"],
  [1, "59.7-13"],
  [1, "59.14-60.5"],
  [1, "60.6-61.4"],
  [1, "61.5-12"],
  [1, "61.13-62.6"],
  [1, "62.7-63.6"],
  [1, "63.7-65.1"],
  [1, "65.2-66.3"],
  [1, "66.4-9"],
  [1, "66.10-16"],
  [1, "66.17-68.1"],
  [1, "68.2-69.4"],
  [1, "69.5-14"],
  [1, "69.15-70.7"],
  [1, "70.8-72.4"],
  [1, "73.1-74.4"],
  [1, "74.5-12"],
  [1, "74.13-75.6"],
  [1, "75.7-76.7"],
  [1, "76.8-18"],
  [1, "76.19-78.5"],
  [1, "79.1-9"],
  [1, "79.10-80.3"],
  [1, "80.4-82.2"],
  [1, "82.3-83.7"],
  [1, "83.8-86.1"],
  [1, "86.2-88.1"],
  [1, "88.2-89.6"],
  [1, "89.7-15"],
  [1, "89.16-22"],
  [1, "89.23-29"],
  [1, "89.30-90.6"],
  [1, "90.7-13"],
  [1, "90.14-19"],
  [1, "90.20-29"],
  [1, "90.30-91.6"],
  [1, "91.7-92.8"],
  [1, "92.9-93.5"],
  [1, "93.6-94.5"],
  [1, "94.6-13"],
  [1, "94.14-95.2"],
  [1, "95.3-97.2"],
  [1, "97.3-98.3"],
  [1, "98.4-99.6"],
  [1, "99.7-101.3"],
  [1, "101.4-102.1"],
  [1, "102.2-11"],
  [1, "102.12-104.3"],
  [1, "104.4-11"],
  [1, "104.12-106.3"],
  [1, "106.4-11"],
  [1, "106.12-107.7"],
  [1, "107.8-108.3"],
  [1, "108.4-11"],
  [1, "108.12-19"],
  [1, "108.20-109.5"],
  [1, "109.6-11"],
  [1, "109.12-110.6"],
  [1, "110.7-13"],
  [1, "110.14-112.3"],
  [1, "112.4-113.5"],
  [1, "113.6-114.5"],
  [1, "114.6-11"],
  [1, "114.12-117.2"],
  [1, "117.3-9"],
  [1, "118.1-119.3"],
  [1, "119.4-121.3"],
  [1, "122.1-7"],
  [1, "122.8-123.7"],
  [1, "123.8-124.7"],
  [1, "124.8-15"],
  [1, "124.16-125.4"],
  [1, "126.1-7"],
  [1, "127.1-128.4"],
  [1, "128.5-11"],
  [1, "128.12-17"],
  [1, "128.18-25"],
  [1, "128.26-32"],
  [1, "128.33-40"],
  [1, "128.41-46"],
  [1, "128.47-53"],
  [1, "128.54-61"],
  [1, "128.62-67"],
  [1, "128.68-130.1"],
  [1, "130.2-131.6"],
  [1, "131.7-12"],
  [1, "131.13-132.1"],
  [1, "132.2-7"],
  [1, "132.8-134.2"],
  [1, "134.3-135.5"],
  [1, "135.6-11"],
  [1, "135.12-19"],
  [1, "135.20-26"],
  [1, "135.27-136.3"],
  [1, "137.1-5"],
  [1, "137.6-138.3"],
  [1, "138.4-139.7"],
  [1, "139.8-14"],
  [1, "139.15-140.6"],
  [1, "140.7-141.5"],
  [1, "141.6-142.4"],
  [1, "142.5-143.6"],
  [1, "143.7-144.6"],
  [1, "144.7-146.6"],
  [1, "146.7-147.6"],
  [1, "147.7-14"],
  [1, "147.15-149.3"],
  [1, "150.1-7"],
  [1, "150.8-151.8"],
  [1, "151.9-16"],
  [1, "151.17-153.2"],
  [1, "153.3-8"],
  [1, "153.9-16"],
  [1, "153.17-24"],
  [1, "153.25-30"],
  [1, "153.31-35"],
  [1, "153.36-42"],
  [1, "153.43-154.3"],
  [1, "154.4-10"],
  [1, "154.11-17"],
  [1, "154.18-156.5"],
  [1, "156.6-13"],
  [1, "156.14-158.2"],
  [1, "158.3-8"],
  [1, "158.9-15"],
  [1, "158.16-159.3"],
  [1, "159.4-11"],
  [1, "159.12-19"],
  [1, "159.20-26"],
  [1, "159.27-34"],
  [1, "159.35-160.4"],
  [1, "160.5-12"],
  [1, "160.13-19"],
  [1, "160.20-161.2"],
  [1, "161.3-162.2"],
  [1, "162.3-10"],
  [1, "162.11-19"],
  [1, "162.20-27"],
  [1, "162.28-164.3"],
  [1, "164.4-165.4"],
  [1, "166.1-167.6"],
  [1, "167.7-11"],
  [1, "167.12-20"],
  [1, "167.21-28"],
  [1, "167.29-168.3"],
  [1, "168.4-12"],
  [1, "168.13-17"],
  [1, "168.18-25"],
  [1, "168.26-34"],
  [1, "168.35-40"],
  [1, "168.41-49"],
  [1, "168.50-169.4"],
  [1, "170.1-8"],
  [1, "170.9-19"],
  [1, "171.1-173.1"],
  [1, "173.2-174.6"],
  [1, "174.7-13"],
  [1, "174.14-175.2"],
  [1, "175.3-10"],
  [1, "175.11-176.7"],
  [1, "176.8-177.5"],
  [1, "177.6-178.1"],
  [1, "178.2-8"],
  [1, "178.9-14"],
  [1, "178.15-179.5"],
  [1, "179.6-180.3"],
  [1, "180.4-181.6"],
  [1, "181.7-182.4"],
  [1, "182.5-183.1"],
  [1, "183.2-7"],
  [1, "183.8-184.7"],
  [1, "184.8-185.6"],
  [1, "185.7-13"],
  [1, "185.14-187.2"],
  [1, "187.3-9"],
  [1, "188.1-6"],
  [1, "188.7-15"],
  [1, "188.16-22"],
  [1, "188.23-189.7"],
  [1, "189.8-190.5"],
  [1, "190.6-192.2"],
  [1, "192.3-193.4"],
  [1, "193.5-12"],
  [1, "193.13-194.1"],
  [1, "194.2-196.1"],
  [1, "196.2-9"],
  [1, "197.1-7"],
  [1, "197.8-199.3"],
  [1, "199.4-201.1"],
  [1, "201.2-202.5"],
  [1, "202.6-12"],
  [1, "202.13-20"],
  [1, "202.21-28"],
  [1, "202.29-36"],
  [1, "202.37-43"],
  [1, "202.44-203.5"],
  [1, "203.6-204.6"],
  [1, "204.7-15"],
  [1, "204.16-22"],
  [1, "204.23-205.1"],
  [1, "205.2-206.2"],
  [1, "206.3-11"],
  [1, "206.12-207.4"],
  [1, "208.1-8"],
  [1, "208.9-16"],
  [1, "208.17-23"],
  [1, "208.24-209.1"],
  [1, "209.2-9"],
  [1, "209.10-210.3"],
  [1, "210.4-211.4"],
  [1, "211.5-12"],
  [1, "211.13-212.3"],
  [1, "212.4-213.4"],
  [1, "213.5-215.3"],
  [1, "215.4-216.7"],
  [1, "216.8-217.1"],
  [1, "217.2-218.5"],
  [1, "218.6-219.5"],
  [1, "219.6-220.1"],
  [1, "220.2-8"],
  [1, "221.1-223.1"],
  [1, "223.2-8"],
  [1, "223.9-225.1"],
  [1, "225.2-10"],
  [1, "225.11-227.2"],
  [1, "227.3-230.2"],
  [1, "230.3-231.6"],
  [1, "231.7-232.7"],
  [1, "232.8-15"],
  [1, "232.16-233.3"],
  [1, "233.4-11"],
  [1, "233.12-234.6"],
  [1, "234.7-235.8"],
  [1, "235.9-14"],
  [1, "235.15-236.3"],
  [1, "236.4-11"],
  [1, "236.12-238.3"],
  [1, "239.1-5"],
  [1, "239.6-240.7"],
  [1, "240.8-16"],
  [1, "240.17-242.4"],
  [1, "242.5-13"],
  [1, "242.14-20"],
  [1, "242.21-27"],
  [1, "242.28-34"],
  [1, "242.35-41"],
  [1, "242.42-243.3"],
  [1, "243.4-11"],
  [1, "243.12-244.2"],
  [1, "244.3-9"],
  [1, "244.10-16"],
  [1, "244.17-23"],
  [1, "244.24-245.6"],
  [1, "245.7-12"],
  [1, "245.13-246.2"],
  [1, "246.3-10"],
  [1, "246.11-17"],
  [1, "246.18-24"],
  [1, "247.1-8"],
  [1, "247.9-248.1"],
  [1, "248.2-9"],
  [1, "248.10-249.1"],
  [1, "249.2-9"],
  [1, "249.10-251.1"],
  [1, "251.2-252.5"],
  [1, "252.6-13"],
  [1, "252.14-253.1"],
  [1, "253.2-8"],
  [1, "253.9-18"],
  [1, "253.19-25"],
  [1, "253.26-32"],
  [1, "253.33-39"],
  [1, "254.1-8"],
  [1, "254.9-15"],
  [1, "254.16-255.2"],
  [1, "255.3-257.4"],
  [1, "257.5-11"],
  [1, "257.12-19"],
  [1, "257.20-259.2"],
  [1, "259.3-11"],
  [1, "259.12-260.5"],
  [1, "260.6-261.6"],
  [1, "261.7-14"],
  [1, "261.15-262.5"],
  [1, "263.1-7"],
  [1, "263.8-15"],
  [1, "263.16-22"],
  [1, "263.23-264.2"],
  [1, "264.3-9"],
  [1, "264.10-265.6"],
  [1, "265.7-12"],
  [1, "265.13-266.7"],
  [1, "266.8-15"],
  [1, "266.16-23"],
  [1, "266.24-267.2"],
  [1, "267.3-268.1"],
  [1, "268.2-8"],
  [1, "268.9-16"],
  [1, "268.17-270.1"],
  [1, "270.2-271.5"],
  [1, "271.6-12"],
  [1, "271.13-19"],
  [1, "271.20-26"],
  [1, "271.27-31"],
  [1, "271.32-38"],
  [1, "271.39-272.4"],
  [1, "272.5-11"],
  [1, "272.12-273.1"],
  [1, "273.2-8"],
  [1, "273.9-274.5"],
  [1, "274.6-275.6"],
  [1, "275.7-14"],
  [1, "275.15-276.5"],
  [1, "276.6-12"],
  [1, "276.13-277.2"],
  [1, "277.3-8"],
  [1, "277.9-279.1"],
  [1, "279.2-8"],
  [1, "279.9-280.2"],
  [1, "280.3-281.7"],
  [1, "281.8-282.6"],
  [1, "282.7-12"],
  [1, "282.13-283.3"],
  [1, "284.1-6"],
  [1, "284.7-13"],
  [1, "284.14-285.6"],
  [1, "285.7-286.1"],
  [1, "286.2-8"],
  [1, "286.9-14"],
  [1, "286.15-288.3"],
  [1, "288.4-11"],
  [1, "288.12-289.3"],
  [1, "289.4-291.4"],
  [1, "291.5-12"],
  [1, "292.1-293.2"],
  [1, "293.3-294.8"],
  [1, "294.9-296.1"],
  [1, "296.2-9"],
  [1, "296.10-16"],
  [1, "296.17-297.7"],
  [1, "298.1-8"],
  [1, "298.9-15"],
  [1, "298.16-299.6"],
  [1, "299.7-12"],
  [1, "299.13-20"],
  [1, "299.21-301.3"],
  [1, "301.4-10"],
  [1, "301.11-17"],
  [1, "301.18-23"],
  [1, "301.24-31"],
  [1, "301.32-40"],
  [1, "301.41-47"],
  [1, "301.48-54"],
  [1, "301.55-59"],
  [1, "301.60-66"],
  [1, "301.67-74"],
  [1, "301.75-84"],
  [1, "301.85-91"],
  [1, "301.92-99"],
  [1, "301.100-106"],
  [1, "301.107-114"],
  [1, "301.115-302.1"],
  [1, "302.2-11"],
  [1, "302.12-18"],
  [1, "302.19-303.4"],
  [1, "303.5-13"],
  [1, "303.14-20"],
  [1, "303.21-29"],
  [1, "303.30-304.5"],
  [1, "304.6-305.4"],
  [1, "305.5-12"],
  [1, "305.13-18"],
  [1, "305.19-306.2"],
  [1, "306.3-9"],
  [1, "306.10-16"],
  [1, "306.17-23"],
  [1, "306.24-307.5"],
  [1, "307.6-11"],
  [1, "307.12-17"],
  [1, "307.18-25"],
  [1, "307.26-32"],
  [1, "307.33-308.6"],
  [1, "308.7-13"],
  [1, "308.14-20"],
  [1, "308.21-27"],
  [1, "308.28-36"],
  [1, "308.37-42"],
  [1, "308.43-50"],
  [1, "308.51-59"],
  [1, "308.60-68"],
  [1, "308.69-309.3"],
  [1, "309.4-12"],
  [1, "309.13-310.6"],
  [1, "310.7-12"],
  [1, "310.13-311.2"],
  [1, "311.3-8"],
  [1, "311.9-14"],
  [1, "311.15-22"],
  [1, "312.1-7"],
  [1, "312.8-313.4"],
  [1, "313.5-13"],
  [1, "313.14-21"],
  [1, "313.22-29"],
  [1, "313.30-314.3"],
  [1, "314.4-12"],
  [1, "314.13-19"],
  [1, "314.20-26"],
  [1, "315.1-7"],
  [1, "315.8-15"],
  [1, "315.16-316.4"],
  [1, "316.5-10"],
  [1, "316.11-18"],
  [1, "316.19-24"],
  [1, "316.25-31"],
  [1, "316.32-317.1"],
  [1, "317.2-10"],
  [1, "317.11-18"],
  [1, "317.19-27"],
  [1, "317.28-318.6"],
  [1, "318.7-12"],
  [1, "318.13-18"],
  [1, "318.19-25"],
  [1, "318.26-31"],
  [1, "318.32-40"],
  [1, "318.41-46"],
  [1, "318.47-54"],
  [1, "318.55-319.2"],
  [1, "319.3-10"],
  [1, "319.11-17"],
  [1, "319.18-25"],
  [1, "319.26-32"],
  [1, "319.33-42"],
  [1, "320.1-10"],
  [1, "320.11-15"],
  [1, "320.16-23"],
  [1, "320.24-32"],
  [1, "320.33-321.4"],
  [1, "321.5-13"],
  [1, "321.14-22"],
  [1, "321.23-31"],
  [1, "321.32-38"],
  [1, "321.39-322.3"],
  [1, "322.4-323.2"],
  [1, "323.3-9"],
  [1, "323.10-324.5"],
  [1, "324.6-325.2"],
  [1, "325.3-9"],
  [1, "325.10-16"],
  [1, "325.17-24"],
  [1, "325.25-31"],
  [1, "325.32-326.7"],
  [1, "326.8-327.2"],
  [1, "327.3-328.6"],
  [1, "328.7-12"],
  [1, "328.13-20"],
  [1, "328.21-29"],
  [1, "328.30-37"],
  [1, "328.38-45"],
  [1, "328.46-54"],
  [1, "328.55-329.4"],
  [1, "329.5-330.1"],
  [1, "330.2-9"],
  [1, "330.10-331.2"],
  [1, "331.3-9"],
  [1, "331.10-333.1"],
  [1, "333.2-334.3"],
  [1, "334.4-12"],
  [1, "334.13-19"],
  [1, "334.20-28"],
  [1, "334.29-36"],
  [1, "334.37-335.1"],
  [1, "335.2-336.1"],
  [1, "336.2-10"],
  [1, "336.11-18"],
  [1, "336.19-28"],
  [1, "336.29-35"],
  [1, "336.36-337.7"],
  [1, "337.8-338.7"],
  [1, "338.8-14"],
  [1, "338.15-339.8"],
  [1, "339.9-14"],
  [1, "339.15-22"],
  [1, "340.1-9"],
  [1, "340.10-18"],
  [1, "340.19-26"],
  [1, "340.27-341.1"],
  [1, "341.2-343.3"],
  [1, "343.4-345.1"],
  [1, "345.2-8"],
  [1, "345.9-15"],
  [1, "345.16-23"],
  [1, "345.24-30"],
  [1, "345.31-37"],
  [1, "345.38-44"],
  [1, "345.45-346.5"],
  [1, "346.6-12"],
  [1, "347.1-8"],
  [1, "347.9-17"],
  [1, "347.18-348.6"],
  [1, "349.1-7"],
  [1, "350.1-7"],
  [1, "351.1-352.2"],
  [1, "352.3-353.6"],
  [1, "354.1-355.5"],
  [1, "355.6-12"],
  [1, "355.13-20"],
  [1, "355.21-357.1"],
  [1, "357.2-7"],
  [1, "357.8-358.8"],
  [1, "358.9-15"],
  [1, "358.16-22"],
  [1, "358.23-360.2"],
  [1, "360.3-9"],
  [1, "360.10-361.4"],
  [1, "361.5-362.6"],
  [1, "362.7-13"],
  [1, "362.14-21"],
  [1, "362.22-28"],
  [1, "362.29-35"],
  [1, "362.36-363.6"],
  [1, "363.7-15"],
  [1, "363.16-24"],
  [1, "363.25-33"],
  [1, "363.34-39"],
  [1, "363.40-46"],
  [1, "363.47-52"],
  [1, "363.53-60"],
  [1, "363.61-364.3"],
  [1, "364.4-365.1"],
  [1, "365.2-10"],
  [1, "365.11-17"],
  [1, "365.18-366.3"],
  [1, "366.4-10"],
  [1, "366.11-17"],
  [1, "366.18-24"],
  [1, "366.25-367.6"],
  [1, "367.7-368.4"],
  [1, "368.5-370.1"],
  [1, "370.2-10"],
  [1, "370.11-18"],
  [1, "370.19-371.4"],
  [1, "371.5-372.4"],
  [1, "372.5-12"],
  [1, "372.13-20"],
  [1, "372.21-28"],
  [1, "372.29-373.3"],
  [1, "373.4-374.7"],
  [1, "375.1-8"],
  [1, "376.1-7"],
  [1, "376.8-377.7"],
  [1, "378.1-379.1"],
  [1, "379.2-380.5"],
  [1, "380.6-381.2"],
  [1, "381.3-10"],
  [1, "381.11-382.7"],
  [1, "382.8-15"],
  [1, "382.16-25"],
  [1, "382.26-383.1"],
  [1, "383.2-386.3"],
  [1, "386.4-10"],
  [1, "386.11-387.2"],
  [1, "387.3-388.3"],
  [1, "388.4-390.3"],
  [1, "391.1-392.2"],
  [1, "392.3-10"],
  [1, "392.11-393.4"],
  [1, "393.5-396.2"],
  [1, "396.3-397.10"],
  [1, "397.11-398.1"],
  [1, "398.2-10"],
  [1, "398.11-17"],
  [1, "398.18-399.3"],
  [1, "399.4-12"],
  [1, "399.13-401.2"],
  [1, "401.3-404.2"],
  [1, "404.3-405.3"],
  [1, "405.4-12"],
  [1, "405.13-408.4"],
  [1, "408.5-409.4"],
  [1, "409.5-12"],
  [1, "409.13-410.4"],
  [1, "410.5-414.3"],
  [1, "415.1-416.7"],
  [1, "416.8-417.7"],
  [1, "417.8-419.2"],
  [1, "420.1-422.7"],
  [1, "422.8-423.3"],
  [1, "423.4-425.2"],
  [1, "425.3-426.6"],
  [1, "426.7-12"],
  [1, "426.13-428.6"],
  [1, "428.7-429.7"],
  [1, "429.8-431.3"],
  [1, "431.4-10"],
  [1, "431.11-18"],
  [1, "431.19-25"],
  [1, "431.26-432.3"],
  [1, "432.4-433.5"],
  [1, "433.6-14"],
  [1, "434.1-7"],
  [1, "434.8-436.1"],
  [1, "436.2-8"],
  [1, "436.9-437.2"],
  [1, "437.3-438.4"],
  [1, "438.5-439.5"],
  [1, "439.6-12"],
  [1, "440.1-7"],
  [1, "440.8-14"],
  [1, "440.15-441.2"],
  [1, "441.3-11"],
  [1, "442.1-5"],
  [1, "442.6-13"],
  [1, "442.14-21"],
  [1, "442.22-30"],
  [1, "442.31-443.6"],
  [1, "443.7-444.5"],
  [1, "444.6-13"],
  [1, "444.14-445.5"],
  [1, "445.6-446.3"],
  [1, "446.4-11"],
  [1, "446.12-447.6"],
  [1, "447.7-14"],
  [1, "447.15-19"],
  [1, "447.20-26"],
  [1, "447.27-32"],
  [1, "447.33-40"],
  [1, "447.41-448.3"],
  [1, "448.4-10"],
  [1, "448.11-19"],
  [1, "448.20-26"],
  [1, "448.27-450.1"],
  [1, "450.2-8"],
  [1, "450.9-451.1"],
  [1, "451.2-9"],
  [1, "451.10-17"],
  [1, "451.18-26"],
  [1, "451.27-34"],
  [1, "451.35-42"],
  [1, "451.43-52"],
  [1, "452.1-7"],
  [1, "452.8-17"],
  [1, "452.18-453.5"],
  [1, "453.6-13"],
  [1, "453.14-21"],
  [1, "453.22-29"],
  [1, "454.1-9"],
  [1, "454.10-455.6"],
  [1, "455.7-456.2"],
  [1, "456.3-457.8"],
  [1, "457.9-458.3"],
  [1, "458.4-459.8"],
  [1, "459.9-460.2"],
  [1, "460.3-461.4"],
  [1, "461.5-13"],
  [1, "462.1-7"],
  [1, "462.8-15"],
  [1, "463.1-465.5"],
  [1, "466.1-9"],
  [1, "466.10-18"],
  [1, "467.1-7"],
  [1, "467.8-15"],
  [1, "467.16-24"],
  [1, "467.25-33"],
  [1, "467.34-41"],
  [1, "467.42-46"],
  [1, "467.47-468.5"],
  [1, "468.6-469.4"],
  [1, "469.5-471.3"],
  [1, "471.4-472.5"],
  [1, "472.6-12"],
  [1, "472.13-473.4"],
  [1, "473.5-11"],
  [1, "473.12-18"],
  [1, "473.19-26"],
  [1, "474.1-475.4"],
  [1, "475.5-11"],
  [1, "475.12-476.1"],
  [1, "476.2-477.5"],
  [1, "477.6-479.3"],
  [1, "480.1-483.1"],
  [1, "483.2-486.1"],
  [1, "486.2-488.1"],
  [1, "488.2-489.6"],
  [1, "489.7-14"],
  [1, "489.15-490.5"],
  [1, "491.1-493.7"],
  [1, "493.8-494.6"],
  [1, "494.7-495.9"],
  [1, "495.10-14"],
  [1, "495.15-21"],
  [1, "495.22-27"],
  [1, "495.28-35"],
  [1, "495.36-496.4"],
  [1, "496.5-497.9"],
  [1, "497.10-18"],
  [1, "497.19-498.2"],
  [1, "498.3-8"],
  [1, "498.9-17"],
  [1, "498.18-22"],
  [1, "498.23-29"],
  [1, "498.30-37"],
  [1, "498.38-499.7"],
  [1, "499.8-500.7"],
  [1, "500.8-501.2"],
  [1, "501.3-11"],
  [1, "501.12-502.3"],
  [1, "502.4-11"],
  [1, "502.12-18"],
  [1, "503.1-504.1"],
  [1, "504.2-505.4"],
  [1, "505.5-506.4"],
  [1, "506.5-507.5"],
  [1, "507.6-12"],
  [1, "507.13-509.1"],
  [1, "509.2-8"],
  [1, "509.9-16"],
  [1, "509.17-510.7"],
  [1, "510.8-14"],
  [1, "511.1-10"],
  [1, "511.11-512.5"],
  [1, "512.6-513.3"],
  [1, "513.4-11"],
  [1, "513.12-514.8"],
  [1, "514.9-15"],
  [1, "514.16-515.3"],
  [1, "515.4-10"],
  [1, "515.11-516.1"],
  [1, "516.2-518.3"],
  [1, "518.4-9"],
  [1, "518.10-16"],
  [1, "518.17-520.1"],
  [1, "521.1-525.3"],
  [1, "526.1-8"],
  [1, "526.9-14"],
  [1, "526.15-527.1"],
  [1, "527.2-8"],
  [1, "527.9-16"],
  [1, "527.17-25"],
  [1, "527.26-33"],
  [1, "527.34-529.1"],
  [1, "529.2-530.1"],
  [1, "530.2-531.8"],
  [1, "532.1-533.6"],
  [1, "533.7-534.9"],
  [1, "535.1-537.2"],
  [1, "537.3-11"],
  [1, "537.12-539.2"],
  [1, "539.3-12"],
  [1, "539.13-540.1"],
  [1, "540.2-541.2"],
  [1, "541.3-544.1"],
  [1, "544.2-545.3"],
  [1, "545.4-10"],
  [1, "545.11-17"],
  [1, "545.18-546.5"],
  [1, "546.6-547.7"],
  [1, "547.8-548.8"],
  [1, "548.9-549.3"],
  [1, "549.4-551.2"],
  [1, "551.3-9"],
  [1, "551.10-17"],
  [1, "551.18-24"],
  [1, "551.25-33"],
  [1, "551.34-552.4"],
  [1, "552.5-12"],
  [1, "552.13-554.4"],
  [1, "554.5-12"],
  [1, "554.13-21"],
  [1, "554.22-558.1"],
  [1, "558.2-559.8"],
  [1, "559.9-560.8"],
  [1, "561.1-562.5"],
  [1, "562.6-13"],
  [1, "562.14-19"],
  [1, "562.20-27"],
  [1, "562.28-564.1"],
  [1, "564.2-566.2"],
  [1, "566.3-12"],
  [1, "567.1-568.4"],
  [1, "568.5-13"],
  [1, "568.14-570.1"],
  [1, "570.2-572.5"],
  [1, "573.1-575.3"],
  [1, "575.4-13"],
  [1, "575.14-576.7"],
  [1, "576.8-18"],
  [1, "576.19-578.2"],
  [1, "579.1-10"],
  [1, "579.11-581.2"],
  [1, "581.3-10"],
  [1, "581.11-582.8"],
  [1, "582.9-583.4"],
  [1, "584.1-585.7"],
  [1, "585.8-586.4"],
  [1, "586.5-11"],
  [1, "586.12-19"],
  [1, "586.20-25"],
  [1, "586.26-33"],
  [1, "586.34-587.5"],
  [1, "587.6-588.7"],
  [1, "588.8-589.7"],
  [1, "589.8-14"],
  [1, "590.1-8"],
  [1, "590.9-16"],
  [1, "590.17-591.1"],
  [1, "591.2-10"],
  [1, "591.11-592.7"],
  [1, "592.8-597.1"],
  [1, "597.2-600.3"],
  [1, "600.4-602.7"],
  [1, "602.8-17"],
  [1, "602.18-604.6"],
  [1, "604.7-605.5"],
  [1, "606.1-607.2"],
  [1, "607.3-608.1"],
  [1, "608.2-9"],
  [1, "609.1-611.2"],
  [1, "611.3-612.5"],
  [1, "612.6-613.2"],
  [1, "613.3-10"],
  [1, "613.11-614.3"],
  [1, "614.4-616.4"],
  [1, "616.5-618.2"],
  [1, "618.3-11"],
  [1, "618.12-619.4"],
  [1, "619.5-621.2"],
  [1, "621.3-623.4"],
  [1, "623.5-624.4"],
  [1, "624.5-625.4"],
  [1, "625.5-626.6"],
  [1, "626.7-14"],
  [1, "626.15-21"],
  [1, "626.22-627.4"],
  [1, "627.5-629.3"],
  [1, "629.4-12"],
  [1, "629.13-19"],
  [1, "629.20-28"],
  [1, "629.29-630.2"],
  [1, "630.3-9"],
  [1, "630.10-18"],
  [1, "630.19-25"],
  [1, "630.26-33"],
  [1, "630.34-631.5"],
  [1, "631.6-14"],
  [1, "631.15-632.4"],
  [1, "632.5-12"],
  [1, "632.13-633.9"],
  [1, "633.10-635.1"],
  [1, "635.2-637.2"],
  [1, "637.3-638.6"],
  [1, "638.7-639.2"],
  [1, "639.3-10"],
  [1, "639.11-17"],
  [1, "639.18-25"],
  [1, "639.26-640.4"],
  [1, "640.5-12"],
  [1, "640.13-19"],
  [1, "640.20-643.2"],
  [1, "643.3-645.4"],
  [1, "645.5-12"],
  [1, "645.13-21"],
  [1, "646.1-9"],
  [1, "646.10-647.3"],
  [1, "647.4-648.4"],
  [1, "648.5-12"],
  [1, "648.13-20"],
  [1, "648.21-28"],
  [1, "648.29-37"],
  [1, "648.38-649.2"],
  [1, "649.3-12"],
  [1, "649.13-19"],
  [1, "649.20-651.1"],
  [1, "651.2-9"],
  [1, "651.10-17"],
  [1, "651.18-24"],
  [1, "651.25-652.3"],
  [1, "652.4-655.2"],
  [1, "655.3-657.1"],
  [1, "657.2-658.7"],
  [1, "658.8-15"],
  [1, "658.16-659.1"],
  [1, "659.2-663.2"],
  [1, "663.3-664.9"],
  [1, "664.10-666.4"],
  [1, "666.5-668.5"],
  [1, "668.6-670.4"],
  [1, "670.5-671.5"],
  [1, "671.6-14"],
  [1, "671.15-21"],
  [1, "671.22-28"],
  [1, "672.1-673.1"],
  [1, "673.2-9"],
  [1, "673.10-16"],
  [1, "673.17-675.4"],
  [1, "675.5-676.6"],
  [1, "676.7-13"],
  [1, "676.14-677.5"],
  [1, "677.6-679.4"],
  [1, "680.1-684.2"],
  [1, "684.3-685.5"],
  [1, "685.6-686.1"],
  [1, "686.2-687.3"],
  [1, "687.4-688.1"],
  [1, "688.2-10"],
  [1, "688.11-17"],
  [1, "688.18-689.5"],
  [1, "689.6-690.7"],
  [1, "690.8-13"],
  [1, "690.14-21"],
  [1, "690.22-691.5"],
  [1, "691.6-11"],
  [1, "691.12-692.5"],
  [1, "692.6-693.5"],
  [1, "694.1-8"],
  [1, "695.1-11"],
  [1, "695.12-696.2"],
  [1, "696.3-11"],
  [1, "696.12-697.2"],
  [2, "63.1-8"],
  [2, "63.9-17"],
  [2, "83.5-9"],
  [2, "83.10-19"],
  [2, "83.20-27"],
  [2, "83.28-36"],
  [2, "83.37-44"],
  [2, "83.45-51"],
  [2, "83.52-84.9"],
  [2, "84.10-15"],
  [2, "84.16-24"],
  [2, "84.25-32"],
  [2, "84.33-42"],
  [2, "84.43-51"],
  [2, "84.52-61"],
  [2, "84.62-69"],
  [2, "84.70-77"],
  [2, "84.78-84"],
  [2, "84.85-92"],
  [2, "84.93-85.7"],
  [2, "85.8-14"],
  [2, "85.15-22"],
  [2, "85.23-29"],
  [2, "85.30-36"],
  [2, "85.37-44"],
  [2, "85.45-86.6"],
  [2, "86.7-12"],
  [2, "86.13-23"],
  [2, "86.24-30"],
  [2, "86.31-87.6"],
  [2, "87.7-12"],
  [2, "87.13-18"],
  [2, "87.19-27"],
  [2, "87.28-34"],
  [2, "87.35-42"],
  [2, "87.43-88.8"],
  [2, "88.9-89.4"],
  [2, "89.5-13"],
  [2, "89.14-90.3"],
  [2, "90.4-11"],
  [2, "90.12-17"],
  [2, "90.18-91.5"],
  [2, "91.6-14"],
  [2, "91.15-21"],
  [2, "91.22-28"],
  [2, "91.29-35"],
  [2, "91.36-92.5"],
  [2, "92.6-11"],
  [2, "92.12-18"],
  [2, "92.19-24"],
  [2, "92.25-31"],
  [2, "92.32-38"],
  [2, "92.39-47"],
  [2, "92.48-53"],
  [2, "92.54-93.3"],
  [2, "93.4-10"],
  [2, "93.11-18"],
  [2, "94.1-8"],
  [2, "94.9-16"],
  [2, "94.17-23"],
  [2, "94.24-29"],
  [2, "94.30-35"],
  [2, "95.1-8"],
  [2, "95.9-17"],
  [2, "95.18-24"],
  [2, "95.25-96.7"],
  [2, "96.8-13"],
  [2, "96.14-20"],
  [2, "96.21-97.8"],
  [2, "97.9-98.4"],
  [2, "98.5-12"],
  [2, "98.13-21"],
  [2, "98.22-28"],
  [2, "98.29-36"],
  [2, "98.37-44"],
  [2, "98.45-51"],
  [2, "98.52-59"],
  [2, "98.60-65"],
  [2, "98.66-74"],
  [2, "98.75-83"],
  [2, "98.84-99.9"],
  [2, "99.10-18"],
  [2, "99.19-27"],
  [2, "99.28-35"],
  [2, "99.36-43"],
  [2, "99.44-100.3"],
  [2, "100.4-13"],
  [2, "100.14-101.2"],
  [2, "101.3-10"],
  [2, "101.11-18"],
  [2, "101.19-25"],
  [2, "101.26-102.6"],
  [2, "102.7-15"],
  [2, "102.16-23"],
  [2, "102.24-103.3"],
  [2, "103.4-10"],
  [2, "103.11-20"],
  [2, "103.21-104.2"],
  [2, "104.3-9"],
  [2, "104.10-15"],
  [2, "104.16-105.7"],
  [2, "105.8-14"],
  [2, "105.15-20"],
  [2, "105.21-27"],
  [2, "105.28-35"],
  [2, "105.36-43"],
  [2, "105.44-49"],
  [2, "105.50-58"],
  [2, "105.59-66"],
  [2, "105.67-106.3"],
  [2, "106.4-11"],
  [2, "106.12-107.3"],
  [2, "107.4-11"],
  [2, "107.12-108.2"],
  [2, "108.3-10"],
  [2, "108.11-18"],
  [2, "108.19-109.2"],
  [2, "109.3-9"],
  [2, "109.10-16"],
  [2, "109.17-23"],
  [2, "109.24-110.3"],
  [2, "110.4-9"],
  [2, "110.10-18"],
  [2, "110.19-26"],
  [2, "110.27-32"],
  [2, "110.33-40"],
  [2, "110.41-48"],
  [2, "110.49-53"],
  [2, "110.54-62"],
  [2, "110.63-70"],
  [2, "110.71-76"],
  [2, "110.77-84"],
  [2, "110.85-92"],
  [2, "110.93-100"],
  [2, "110.101-107"],
  [2, "110.108-115"],
  [2, "110.116-121"],
  [2, "110.122-131"],
  [2, "110.132-111.5"],
  [2, "111.6-11"],
  [2, "111.12-17"],
  [2, "111.18-25"],
  [2, "112.1-9"],
  [2, "112.10-17"],
  [2, "112.18-25"],
  [2, "112.26-113.3"],
  [2, "113.4-11"],
  [2, "113.12-20"],
  [2, "113.21-29"],
  [2, "113.30-38"],
  [2, "113.39-49"],
  [2, "113.50-114.4"],
  [2, "114.5-12"],
  [2, "114.13-20"],
  [2, "114.21-115.2"],
  [2, "115.3-8"],
  [2, "115.9-18"],
  [2, "115.19-25"],
  [2, "115.26-116.4"],
  [2, "116.5-11"],
  [2, "116.12-19"],
  [2, "116.20-117.2"],
  [2, "117.3-9"],
  [2, "117.10-16"],
  [2, "117.17-26"],
  [2, "117.27-118.4"],
  [2, "118.5-12"],
  [2, "118.13-20"],
  [2, "118.21-28"],
  [2, "118.29-34"],
  [2, "118.35-40"],
  [2, "119.1-7"],
  [2, "119.8-14"],
  [2, "119.15-19"],
  [2, "119.20-26"],
  [2, "119.27-34"],
  [2, "119.35-40"],
  [2, "119.41-47"],
  [2, "119.48-54"],
  [2, "119.55-120.6"],
  [2, "120.7-14"],
  [2, "120.15-20"],
  [2, "120.21-27"],
  [2, "120.28-34"],
  [2, "120.35-41"],
  [2, "120.42-48"],
  [2, "120.49-56"],
  [2, "120.57-121.3"],
  [2, "121.4-10"],
  [2, "121.11-17"],
  [2, "121.18-24"],
  [2, "121.25-31"],
  [2, "121.32-122.5"],
  [2, "122.6-11"],
  [2, "122.12-20"],
  [2, "122.21-183.6"],
  [2, "183.7-12"],
  [2, "183.13-21"],
  [2, "183.22-29"],
  [2, "183.30-35"],
  [2, "183.36-43"],
  [2, "183.44-49"],
  [2, "183.50-56"],
  [2, "183.57-65"],
  [2, "183.66-184.5"],
  [2, "184.6-14"],
  [2, "184.15-22"],
  [2, "184.23-28"],
  [2, "184.29-37"],
  [2, "184.38-45"],
  [2, "184.46-52"],
  [2, "185.1-9"],
  [2, "185.10-18"],
  [2, "185.19-27"],
  [2, "185.28-186.1"],
  [2, "186.2-7"],
  [2, "186.8-15"],
  [2, "186.16-187.4"],
  [2, "187.5-13"],
  [2, "187.14-21"],
  [2, "187.22-30"],
  [2, "187.31-37"],
  [2, "187.38-45"],
  [2, "187.46-54"],
  [2, "187.55-60"],
  [2, "187.61-66"],
  [2, "187.67-75"],
  [2, "187.76-82"],
  [2, "187.83-91"],
  [2, "187.92-188.6"],
  [2, "188.7-16"],
  [2, "188.17-26"],
  [2, "188.27-36"],
  [2, "188.37-44"],
  [2, "188.45-51"],
  [2, "188.52-61"],
  [2, "188.62-70"],
  [2, "188.71-189.1"],
  [2, "189.2-9"],
  [2, "189.10-16"],
  [2, "189.17-23"],
  [2, "189.24-32"],
  [2, "189.33-38"],
  [2, "189.39-47"],
  [2, "189.48-56"],
  [2, "189.57-65"],
  [2, "189.66-75"],
  [2, "189.76-84"],
  [2, "189.85-190.7"],
  [2, "190.8-15"],
  [2, "190.16-25"],
  [2, "190.26-34"],
  [2, "190.35-43"],
  [2, "190.44-52"],
  [2, "190.53-62"],
  [2, "190.63-71"],
  [2, "190.72-79"],
  [2, "190.80-87"],
  [2, "190.88-95"],
  [2, "190.96-103"],
  [2, "190.104-111"],
  [2, "190.112-119"],
  [2, "190.120-128"],
  [2, "190.129-138"],
  [2, "190.139-191.6"],
  [2, "191.7-15"],
  [2, "191.16-22"],
  [2, "191.23-30"],
  [2, "191.31-37"],
  [2, "192.1-8"],
  [2, "192.9-18"],
  [2, "193.1-194.3"],
  [2, "194.4-11"],
  [2, "194.12-20"],
  [2, "194.21-29"],
  [2, "194.30-38"],
  [2, "194.39-46"],
  [2, "194.47-55"],
  [2, "194.56-195.7"],
  [2, "195.8-15"],
  [2, "195.16-26"],
  [2, "195.27-196.7"],
  [2, "196.8-16"],
  [2, "196.17-24"],
  [2, "196.25-34"],
  [2, "196.35-41"],
  [2, "196.42-197.8"],
  [2, "197.9-16"],
  [2, "197.17-198.8"],
  [2, "198.9-17"],
  [2, "198.18-25"],
  [2, "198.26-34"],
  [2, "198.35-44"],
  [2, "198.45-52"],
  [2, "198.53-62"],
  [2, "198.63-69"],
  [2, "198.70-78"],
  [2, "198.79-86"],
  [2, "198.87-199.1"],
  [2, "199.2-11"],
  [2, "199.12-20"],
  [2, "199.21-200.3"],
  [2, "200.4-201.9"],
  [2, "201.10-17"],
  [2, "201.18-26"],
  [2, "201.27-34"],
  [2, "201.35-41"],
  [2, "201.42-50"],
  [2, "201.51-59"],
  [2, "201.60-67"],
  [2, "201.68-74"],
  [2, "201.75-82"],
  [2, "201.83-91"],
  [2, "201.92-100"],
  [2, "201.101-107"],
  [2, "201.108-114"],
  [2, "201.115-121"],
  [2, "201.122-128"],
  [2, "201.129-136"],
  [2, "201.137-143"],
  [2, "201.144-150"],
  [2, "201.151-157"],
  [2, "201.158-165"],
  [2, "201.166-171"],
  [2, "201.172-179"],
  [2, "201.180-187"],
  [2, "201.188-194"],
  [2, "201.195-202"],
  [2, "201.203-209"],
  [2, "201.210-216"],
  [2, "201.217-202.5"],
  [2, "202.6-11"],
  [2, "202.12-240.7"],
  [2, "240.8-15"],
  [2, "240.16-21"],
  [2, "240.22-28"],
  [2, "240.29-36"],
  [2, "240.37-43"],
  [2, "240.44-241.7"],
  [2, "241.8-242.5"],
  [2, "242.6-13"],
  [2, "242.14-18"],
  [2, "242.19-25"],
  [2, "242.26-32"],
  [2, "242.33-41"],
  [2, "242.42-47"],
  [2, "242.48-54"],
  [2, "242.55-60"],
  [2, "242.61-68"],
  [2, "243.1-6"],
  [2, "243.7-244.5"],
  [2, "244.6-11"],
  [2, "244.12-245.1"],
  [2, "245.2-8"],
  [2, "245.9-17"],
  [2, "245.18-25"],
  [2, "245.26-246.3"],
  [2, "246.4-10"],
  [2, "246.11-18"],
  [2, "246.19-24"],
  [2, "246.25-31"],
  [2, "246.32-38"],
  [2, "246.39-45"],
  [2, "247.1-248.1"],
  [2, "248.2-8"],
  [2, "248.9-14"],
  [2, "248.15-249.6"],
  [2, "249.7-12"],
  [2, "249.13-19"],
  [2, "249.20-250.7"],
  [2, "250.8-251.2"],
  [2, "251.3-10"],
  [2, "251.11-15"],
  [2, "251.16-252.2"],
  [2, "252.3-9"],
  [2, "252.10-253.4"],
  [2, "253.5-10"],
  [2, "253.11-17"],
  [2, "253.18-256.1"],
  [2, "256.2-7"],
  [2, "256.8-14"],
  [2, "256.15-257.3"],
  [2, "257.4-10"],
  [2, "257.11-16"],
  [2, "257.17-258.6"],
  [2, "258.7-15"],
  [2, "258.16-21"],
  [2, "258.22-27"],
  [2, "258.28-33"],
  [2, "258.34-39"],
  [2, "259.1-8"],
  [2, "259.9-14"],
  [2, "259.15-260.4"],
  [2, "261.1-5"],
  [2, "261.6-262.6"],
  [2, "262.7-15"],
  [2, "262.16-263.3"],
  [2, "263.4-10"],
  [2, "263.11-17"],
  [2, "263.18-264.6"],
  [2, "264.7-15"],
  [2, "264.16-23"],
  [2, "264.24-265.4"],
  [2, "265.5-11"],
  [2, "265.12-18"],
  [2, "265.19-24"],
  [2, "265.25-31"],
  [2, "265.32-37"],
  [2, "265.38-266.7"],
  [2, "266.8-12"],
  [2, "266.13-20"],
  [2, "266.21-267.1"],
  [2, "267.2-8"],
  [2, "267.9-16"],
  [2, "267.17-22"],
  [2, "267.23-30"],
  [2, "267.31-36"],
  [2, "267.37-43"],
  [2, "267.44-49"],
  [2, "267.50-56"],
  [2, "267.57-61"],
  [2, "267.62-70"],
  [2, "267.71-76"],
  [2, "267.77-83"],
  [2, "267.84-88"],
  [2, "267.89-93"],
  [2, "267.94-101"],
  [2, "267.102-109"],
  [2, "267.110-116"],
  [2, "267.117-122"],
  [2, "267.123-129"],
  [2, "267.130-136"],
  [2, "267.137-143"],
  [2, "267.144-150"],
  [2, "267.151-157"],
  [2, "267.158-164"],
  [2, "267.165-172"],
  [2, "267.173-268.1"],
  [2, "268.2-8"],
  [2, "268.9-269.1"],
  [2, "269.2-8"],
  [2, "270.1-8"],
  [2, "270.9-14"],
  [2, "270.15-271.4"],
  [2, "271.5-11"],
  [2, "271.12-18"],
  [2, "271.19-26"],
  [2, "271.27-34"],
  [2, "271.35-272.4"],
  [2, "272.5-12"],
  [2, "273.1-7"],
  [2, "273.8-14"],
  [2, "273.15-22"],
  [2, "273.23-274.1"],
  [2, "274.2-9"],
  [2, "274.10-275.2"],
  [2, "275.3-10"],
  [2, "275.11-15"],
  [2, "275.16-22"],
  [2, "275.23-276.5"],
  [2, "276.6-13"],
  [2, "276.14-20"],
  [2, "276.21-28"],
  [2, "276.29-36"],
  [2, "276.37-278.3"],
  [2, "278.4-10"],
  [2, "278.11-279.4"],
  [2, "279.5-13"],
  [2, "279.14-280.4"],
  [2, "280.5-11"],
  [2, "280.12-281.4"],
  [2, "281.5-13"],
  [2, "281.14-282.7"],
  [2, "282.8-14"],
  [2, "282.15-23"],
  [2, "283.1-7"],
  [2, "283.8-284.2"],
  [2, "284.3-285.5"],
  [2, "286.1-7"],
  [2, "286.8-16"],
  [2, "286.17-24"],
  [2, "286.25-33"],
  [2, "286.34-40"],
  [2, "286.41-49"],
  [2, "287.1-7"],
  [2, "287.8-288.3"],
  [2, "288.4-12"],
  [2, "289.1-9"],
  [2, "289.10-16"],
  [2, "289.17-290.4"],
  [2, "290.5-292.2"],
  [2, "292.3-11"],
  [2, "292.12-21"],
  [2, "293.1-5"],
  [2, "293.6-12"],
  [2, "293.13-20"],
  [2, "293.21-27"],
  [2, "293.28-294.6"],
  [2, "294.7-14"],
  [2, "294.15-21"],
  [2, "294.22-30"],
  [2, "294.31-40"],
  [2, "294.41-295.5"],
  [2, "295.6-13"],
  [2, "295.14-296.1"],
  [2, "296.2-8"],
  [2, "296.9-17"],
  [2, "296.18-24"],
  [2, "296.25-33"],
  [2, "296.34-42"],
  [2, "296.43-51"],
  [2, "296.52-61"],
  [2, "296.62-70"],
  [2, "296.71-79"],
  [2, "296.80-89"],
  [2, "297.1-8"],
  [2, "297.9-16"],
  [2, "297.17-24"],
  [2, "297.25-33"],
  [2, "297.34-41"],
  [2, "297.42-49"],
  [2, "297.50-58"],
  [2, "297.59-66"],
  [2, "297.67-74"],
  [2, "297.75-82"],
  [2, "297.83-299.3"],
  [2, "299.4-300.1"],
  [2, "300.2-9"],
  [2, "300.10-16"],
  [2, "300.17-24"],
  [2, "300.25-301.6"],
  [2, "301.7-13"],
  [2, "301.14-21"],
  [2, "301.22-302.2"],
  [2, "302.3-10"],
  [2, "302.11-305.2"],
  [2, "305.3-9"],
  [2, "305.10-15"],
  [2, "305.16-24"],
  [2, "305.25-32"],
  [2, "305.33-42"],
  [2, "305.43-50"],
  [2, "305.51-60"],
  [2, "305.61-70"],
  [2, "305.71-306.5"],
  [2, "306.6-13"],
  [2, "306.14-21"],
  [2, "306.22-308.3"],
  [2, "308.4-309.2"],
  [2, "309.3-10"],
  [2, "309.11-18"],
  [2, "310.1-312.4"],
  [2, "312.5-313.5"],
  [2, "313.6-16"],
  [2, "313.17-314.6"],
  [2, "314.7-315.4"],
  [2, "315.5-12"],
  [2, "315.13-316.7"],
  [2, "316.8-17"],
  [2, "317.1-318.3"],
  [2, "319.1-320.5"],
  [2, "320.6-13"],
  [2, "320.14-21"],
  [2, "320.22-321.10"],
  [2, "321.11-18"],
  [2, "321.19-322.2"],
  [2, "322.3-9"],
  [2, "322.10-16"],
  [2, "322.17-323.1"],
  [2, "323.2-10"],
  [2, "323.11-324.2"],
  [2, "324.3-10"],
  [2, "324.11-17"],
  [2, "324.18-24"],
  [2, "324.25-31"],
  [2, "324.32-38"],
  [2, "324.39-325.6"],
  [2, "325.7-326.6"],
  [2, "326.7-12"],
  [2, "326.13-327.5"],
  [2, "328.1-329.2"],
  [2, "329.3-9"],
  [2, "329.10-18"],
  [2, "330.1-9"],
  [2, "330.10-333.4"],
  [2, "333.5-12"],
  [2, "333.13-334.5"],
  [2, "334.6-14"],
  [2, "334.15-21"],
  [2, "334.22-29"],
  [2, "334.30-37"],
  [2, "334.38-335.3"],
  [2, "335.4-336.2"],
  [2, "336.3-339.2"],
  [2, "339.3-340.3"],
  [2, "340.4-11"],
  [2, "340.12-19"],
  [2, "340.20-28"],
  [2, "340.29-35"],
  [2, "340.36-341.4"],
  [2, "341.5-12"],
  [2, "341.13-19"],
  [2, "341.20-26"],
  [2, "341.27-342.6"],
  [2, "342.7-344.2"],
  [2, "344.3-10"],
  [2, "344.11-345.5"],
  [2, "345.6-347.5"],
  [2, "348.1-349.6"],
  [2, "349.7-352.3"],
  [2, "352.4-357.1"],
  [2, "357.2-360.1"],
  [2, "360.2-362.3"],
  [2, "362.4-363.2"],
  [2, "363.3-364.2"],
  [2, "364.3-9"],
  [2, "364.10-365.3"],
  [2, "366.1-368.1"],
  [2, "368.2-369.3"],
  [2, "369.4-10"],
  [2, "369.11-371.3"],
  [2, "371.4-10"],
  [2, "371.11-19"],
  [2, "371.20-26"],
  [2, "371.27-373.1"],
  [2, "373.2-8"],
  [2, "373.9-374.5"],
  [2, "374.6-14"],
  [2, "374.15-375.2"],
  [2, "375.3-9"],
  [2, "375.10-15"],
  [2, "375.16-376.4"],
  [2, "376.5-12"],
  [2, "376.13-378.2"],
  [2, "378.3-12"],
  [2, "378.13-380.5"],
  [2, "380.6-13"],
  [2, "380.14-22"],
  [2, "380.23-31"],
  [2, "380.32-381.6"],
  [2, "381.7-384.1"],
  [2, "384.2-9"],
  [2, "385.1-388.1"],
  [2, "388.2-389.7"],
  [2, "389.8-390.4"],
  [2, "390.5-391.5"],
  [2, "391.6-13"],
  [2, "391.14-392.8"],
  [2, "392.9-393.4"],
  [2, "393.5-12"],
  [2, "393.13-395.5"],
  [2, "396.1-397.2"],
  [2, "397.3-399.6"],
  [2, "399.7-13"],
  [2, "399.14-19"],
  [2, "399.20-400.5"],
  [2, "400.6-401.3"],
  [2, "401.4-402.7"],
  [2, "402.8-16"],
  [2, "402.17-403.8"],
  [3, "1.1-3"],
  [3, "1.4-8"],
  [3, "1.9-15"],
  [3, "1.16-22"],
  [3, "1.23-28"],
  [3, "1.29-2.7"],
  [3, "2.8-13"],
  [3, "2.14-17"],
  [3, "2.18-25"],
  [3, "2.26-26"],
  [3, "21.8-22.3"],
  [3, "22.4-15"],
  [3, "22.16-23.7"],
  [3, "23.8-9"],
  [4, "259.1-9"],
  [4, "259.10-260.3"],
  [4, "260.4-10"],
  [4, "260.11-16"],
  [4, "260.17-23"],
  [4, "261.1-262.5"],
  [4, "262.6-15"],
  [4, "262.16-22"],
  [4, "262.23-263.4"],
  [4, "264.1-8"],
  [4, "264.9-16"],
  [4, "264.17-265.2"],
  [4, "265.3-267.4"],
  [4, "267.5-14"],
  [4, "267.15-268.2"],
  [4, "268.3-12"],
  [4, "268.13-269.5"],
  [4, "269.6-270.7"],
  [4, "271.1-5"],
  [4, "359.9-14"],
  [4, "365.6-367.2"],
  [4, "367.3-10"],
  [4, "367.11-19"],
  [4, "367.20-28"],
  [4, "368.1-369.7"],
  [4, "369.8-17"],
  [4, "370.1-9"],
  [4, "377.2-378.5"],
  [4, "378.6-15"],
  [4, "378.16-21"],
  [4, "426.3-427.9"],
  [4, "427.10-11"]
];

// node_modules/@hebcal/learning/dist/esm/arukhHaShulchanYomiBase.js
var ahsyTable = arukhHaShulchanYomi_json_default;
var cycleLen = ahsyTable.length;
var cycleStartDate = new Date(2020, 4, 29);
var ahsyStart = greg2abs(cycleStartDate);
var sections = ["", "Orach Chaim", "Yoreh De'ah", "Even HaEzer", "Choshen Mishpat"];
function arukhHaShulchanYomi(date) {
  const cday = getAbsDate(date);
  checkTooEarly(cday, ahsyStart, "Arukh HaShulchan Yomi");
  const dayNum = (cday - ahsyStart) % cycleLen;
  const [s, v] = ahsyTable[dayNum];
  return { k: sections[s], v };
}

// node_modules/@hebcal/learning/dist/esm/DailyLearningEvent.js
var DailyLearningEvent = class extends Event {
  constructor(date, desc, mask = flags.DAILY_LEARNING) {
    super(date, desc, mask);
    this.alarm = false;
  }
  /**
   * Category name used as the location field in iCalendar event feeds.
   * Subclasses override this with their calendar's display name
   * (e.g. "Daf Yomi", "Daily Rambam", "929").
   */
  get category() {
    return void 0;
  }
};

// node_modules/@hebcal/learning/dist/esm/ashkenazi.po.js
var ashkenazi_po_default2 = { "headers": { "plural-forms": "nplurals=2; plural=(n > 1);", "language": "und-x-ashkenaz" }, "contexts": { "": { "Berachot": ["Berachos"], "Taanit": ["Taanis"], "Yevamot": ["Yevamos"], "Ketubot": ["Kesubos"], "Baba Batra": ["Baba Basra"], "Makkot": ["Makkos"], "Shevuot": ["Shevuos"], "Horayot": ["Horayos"], "Menachot": ["Menachos"], "Bechorot": ["Bechoros"], "Keritot": ["Kerisos"], "Midot": ["Midos"], "Berakhot": ["Berakhos"], "Sheviit": ["Sheviis"], "Terumot": ["Terumos"], "Maasrot": ["Maasros"], "Eduyot": ["Eduyos"], "Avot": ["Avos"], "Bekhorot": ["Bekhoros"], "Middot": ["Middos"], "Oholot": ["Oholos"], "Tahorot": ["Tahoros"], "Mikvaot": ["Mikvaos"], "Mishnah Berurah": ["Mishnah Berurah"], "Chazarah": ["Chazarah"], "Iggeret HaTeshuvah": ["Iggeres HaTeshuvah"], "Iggeret HaKodesh": ["Iggeres HaKodesh"] } } };

// node_modules/@hebcal/learning/dist/esm/he.po.js
var he_po_default2 = { "headers": { "plural-forms": "nplurals=2; plural=(n > 1);", "language": "he_IL" }, "contexts": { "": { "Berachot": ["\u05D1\u05E8\u05DB\u05D5\u05EA"], "Eruvin": ["\u05E2\u05D9\u05E8\u05D5\u05D1\u05D9\u05DF"], "Pesachim": ["\u05E4\u05E1\u05D7\u05D9\u05DD"], "Shekalim": ["\u05E9\u05E7\u05DC\u05D9\u05DD"], "Yoma": ["\u05D9\u05D5\u05DE\u05D0"], "Sukkah": ["\u05E1\u05D5\u05DB\u05D4"], "Beitzah": ["\u05D1\u05D9\u05E6\u05D4"], "Taanit": ["\u05EA\u05E2\u05E0\u05D9\u05EA"], "Megillah": ["\u05DE\u05D2\u05D9\u05DC\u05D4"], "Moed Katan": ["\u05DE\u05D5\u05E2\u05D3 \u05E7\u05D8\u05DF"], "Chagigah": ["\u05D7\u05D2\u05D9\u05D2\u05D4"], "Yevamot": ["\u05D9\u05D1\u05DE\u05D5\u05EA"], "Ketubot": ["\u05DB\u05EA\u05D5\u05D1\u05D5\u05EA"], "Nedarim": ["\u05E0\u05D3\u05E8\u05D9\u05DD"], "Nazir": ["\u05E0\u05D6\u05D9\u05E8"], "Sotah": ["\u05E1\u05D5\u05D8\u05D4"], "Gitin": ["\u05D2\u05D9\u05D8\u05D9\u05DF"], "Kiddushin": ["\u05E7\u05D9\u05D3\u05D5\u05E9\u05D9\u05DF"], "Baba Kamma": ["\u05D1\u05D1\u05D0 \u05E7\u05DE\u05D0"], "Baba Metzia": ["\u05D1\u05D1\u05D0 \u05DE\u05E6\u05D9\u05E2\u05D0"], "Baba Batra": ["\u05D1\u05D1\u05D0 \u05D1\u05EA\u05E8\u05D0"], "Sanhedrin": ["\u05E1\u05E0\u05D4\u05D3\u05E8\u05D9\u05DF"], "Makkot": ["\u05DE\u05DB\u05D5\u05EA"], "Shevuot": ["\u05E9\u05D1\u05D5\u05E2\u05D5\u05EA"], "Avodah Zarah": ["\u05E2\u05D1\u05D5\u05D3\u05D4 \u05D6\u05E8\u05D4"], "Horayot": ["\u05D4\u05D5\u05E8\u05D9\u05D5\u05EA"], "Zevachim": ["\u05D6\u05D1\u05D7\u05D9\u05DD"], "Menachot": ["\u05DE\u05E0\u05D7\u05D5\u05EA"], "Chullin": ["\u05D7\u05D5\u05DC\u05D9\u05DF"], "Bechorot": ["\u05D1\u05DB\u05D5\u05E8\u05D5\u05EA"], "Arachin": ["\u05E2\u05E8\u05DB\u05D9\u05DF"], "Temurah": ["\u05EA\u05DE\u05D5\u05E8\u05D4"], "Keritot": ["\u05DB\u05E8\u05D9\u05EA\u05D5\u05EA"], "Meilah": ["\u05DE\u05E2\u05D9\u05DC\u05D4"], "Kinnim": ["\u05E7\u05D9\u05E0\u05D9\u05DD"], "Tamid": ["\u05EA\u05DE\u05D9\u05D3"], "Midot": ["\u05DE\u05D3\u05D5\u05EA"], "Niddah": ["\u05E0\u05D3\u05D4"], "Berakhot": ["\u05D1\u05E8\u05DB\u05D5\u05EA"], "Peah": ["\u05E4\u05D0\u05D4"], "Demai": ["\u05D3\u05DE\u05D0\u05D9"], "Kilayim": ["\u05DB\u05DC\u05D0\u05D9\u05DD"], "Sheviit": ["\u05E9\u05D1\u05D9\u05E2\u05D9\u05EA"], "Terumot": ["\u05EA\u05E8\u05D5\u05DE\u05D5\u05EA"], "Maasrot": ["\u05DE\u05E2\u05E9\u05E8\u05D5\u05EA"], "Maaser Sheni": ["\u05DE\u05E2\u05E9\u05E8 \u05E9\u05E0\u05D9"], "Challah": ["\u05D7\u05DC\u05D4"], "Orlah": ["\u05E2\u05E8\u05DC\u05D4"], "Bikkurim": ["\u05D1\u05D9\u05DB\u05D5\u05E8\u05D9\u05DD"], "Rosh Hashanah": ["\u05E8\u05D0\u05E9 \u05D4\u05E9\u05E0\u05D4"], "Gittin": ["\u05D2\u05D9\u05D8\u05D9\u05DF"], "Bava Kamma": ["\u05D1\u05D1\u05D0 \u05E7\u05DE\u05D0"], "Bava Metzia": ["\u05D1\u05D1\u05D0 \u05DE\u05E6\u05D9\u05E2\u05D0"], "Bava Batra": ["\u05D1\u05D1\u05D0 \u05D1\u05EA\u05E8\u05D0"], "Eduyot": ["\u05E2\u05D3\u05D9\u05D5\u05EA"], "Avot": ["\u05D0\u05D1\u05D5\u05EA"], "Bekhorot": ["\u05D1\u05DB\u05D5\u05E8\u05D5\u05EA"], "Arakhin": ["\u05E2\u05E8\u05DB\u05D9\u05DF"], "Middot": ["\u05DE\u05D3\u05D5\u05EA"], "Kelim": ["\u05DB\u05DC\u05D9\u05DD"], "Oholot": ["\u05D0\u05D4\u05DC\u05D5\u05EA"], "Negaim": ["\u05E0\u05D2\u05E2\u05D9\u05DD"], "Parah": ["\u05E4\u05E8\u05D4"], "Tahorot": ["\u05D8\u05D4\u05E8\u05D5\u05EA"], "Mikvaot": ["\u05DE\u05E7\u05D5\u05D5\u05D0\u05D5\u05EA"], "Makhshirin": ["\u05DE\u05DB\u05E9\u05D9\u05E8\u05D9\u05DF"], "Zavim": ["\u05D6\u05D1\u05D9\u05DD"], "Tevul Yom": ["\u05D8\u05D1\u05D5\u05DC \u05D9\u05D5\u05DD"], "Yadayim": ["\u05D9\u05D3\u05D9\u05DD"], "Oktzin": ["\u05E2\u05D5\u05E7\u05E6\u05D9\u05DD"], "Transmission of the Oral Law": ["\u05DE\u05E1\u05D9\u05E8\u05EA \u05EA\u05D5\u05E8\u05D4 \u05E9\u05D1\u05E2\u05DC \u05E4\u05D4"], "Positive Mitzvot": ["\u05DE\u05E6\u05D5\u05D5\u05EA \u05E2\u05E9\u05D4"], "Negative Mitzvot": ["\u05DE\u05E6\u05D5\u05D5\u05EA \u05DC\u05D0 \u05EA\u05E2\u05E9\u05D4"], "Overview of Mishneh Torah Contents": ["\u05EA\u05D5\u05DB\u05DF \u05D4\u05D7\u05D9\u05D1\u05D5\u05E8"], "Foundations of the Torah": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05D9\u05E1\u05D5\u05D3\u05D9 \u05D4\u05EA\u05D5\u05E8\u05D4"], "Human Dispositions": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05D3\u05E2\u05D5\u05EA"], "Torah Study": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05EA\u05DC\u05DE\u05D5\u05D3 \u05EA\u05D5\u05E8\u05D4"], "Foreign Worship and Customs of the Nations": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05E2\u05D1\u05D5\u05D3\u05D4 \u05D6\u05E8\u05D4 \u05D5\u05D7\u05D5\u05E7\u05D5\u05EA \u05D4\u05D2\u05D5\u05D9\u05D9\u05DD"], "Repentance": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05EA\u05E9\u05D5\u05D1\u05D4"], "Reading the Shema": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05E7\u05E8\u05D9\u05D0\u05EA \u05E9\u05DE\u05E2"], "Prayer and the Priestly Blessing": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05EA\u05E4\u05D9\u05DC\u05D4 \u05D5\u05D1\u05E8\u05DB\u05EA \u05DB\u05D4\u05E0\u05D9\u05DD"], "Tefillin, Mezuzah and the Torah Scroll": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05EA\u05E4\u05D9\u05DC\u05D9\u05DF \u05D5\u05DE\u05D6\u05D5\u05D6\u05D4 \u05D5\u05E1\u05E4\u05E8 \u05EA\u05D5\u05E8\u05D4"], "Fringes": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05E6\u05D9\u05E6\u05D9\u05EA"], "Blessings": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05D1\u05E8\u05DB\u05D5\u05EA"], "Circumcision": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05DE\u05D9\u05DC\u05D4"], "The Order of Prayer": ["\u05E1\u05D3\u05E8 \u05D4\u05EA\u05E4\u05D9\u05DC\u05D4"], "Sabbath": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05E9\u05D1\u05EA"], "Rest on the Tenth of Tishrei": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05E9\u05D1\u05D9\u05EA\u05EA \u05E2\u05E9\u05D5\u05E8"], "Rest on a Holiday": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05E9\u05D1\u05D9\u05EA\u05EA \u05D9\u05D5\u05DD \u05D8\u05D5\u05D1"], "Leavened and Unleavened Bread": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05D7\u05DE\u05E5 \u05D5\u05DE\u05E6\u05D4"], "Shofar, Sukkah and Lulav": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05E9\u05D5\u05E4\u05E8 \u05D5\u05E1\u05D5\u05DB\u05D4 \u05D5\u05DC\u05D5\u05DC\u05D1"], "Sheqel Dues": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05E9\u05E7\u05DC\u05D9\u05DD"], "Sanctification of the New Month": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05E7\u05D9\u05D3\u05D5\u05E9 \u05D4\u05D7\u05D5\u05D3\u05E9"], "Fasts": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05EA\u05E2\u05E0\u05D9\u05D5\u05EA"], "Scroll of Esther and Hanukkah": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05DE\u05D2\u05D9\u05DC\u05D4 \u05D5\u05D7\u05E0\u05D5\u05DB\u05D4"], "Marriage": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05D0\u05D9\u05E9\u05D5\u05EA"], "Divorce": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05D2\u05D9\u05E8\u05D5\u05E9\u05D9\u05DF"], "Levirate Marriage and Release": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05D9\u05D1\u05D5\u05DD \u05D5\u05D7\u05DC\u05D9\u05E6\u05D4"], "Virgin Maiden": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05E0\u05E2\u05E8\u05D4 \u05D1\u05EA\u05D5\u05DC\u05D4"], "Woman Suspected of Infidelity": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05E1\u05D5\u05D8\u05D4"], "Forbidden Intercourse": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05D0\u05D9\u05E1\u05D5\u05E8\u05D9 \u05D1\u05D9\u05D0\u05D4"], "Forbidden Foods": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05DE\u05D0\u05DB\u05DC\u05D5\u05EA \u05D0\u05E1\u05D5\u05E8\u05D5\u05EA"], "Ritual Slaughter": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05E9\u05D7\u05D9\u05D8\u05D4"], "Oaths": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05E9\u05D1\u05D5\u05E2\u05D5\u05EA"], "Vows": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05E0\u05D3\u05E8\u05D9\u05DD"], "Nazariteship": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05E0\u05D6\u05D9\u05E8\u05D5\u05EA"], "Appraisals and Devoted Property": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05E2\u05E8\u05DB\u05D9\u05DD \u05D5\u05D7\u05E8\u05DE\u05D9\u05DF"], "Diverse Species": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05DB\u05DC\u05D0\u05D9\u05DD"], "Gifts to the Poor": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05DE\u05EA\u05E0\u05D5\u05EA \u05E2\u05E0\u05D9\u05D9\u05DD"], "Heave Offerings": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05EA\u05E8\u05D5\u05DE\u05D5\u05EA"], "Tithes": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05DE\u05E2\u05E9\u05E8\u05D5\u05EA"], "Second Tithes and Fourth Year's Fruit": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05DE\u05E2\u05E9\u05E8 \u05E9\u05E0\u05D9 \u05D5\u05E0\u05D8\u05E2 \u05E8\u05D1\u05E2\u05D9"], "First Fruits and other Gifts to Priests Outside the Sanctuary": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05D1\u05D9\u05DB\u05D5\u05E8\u05D9\u05DD \u05D5\u05E9\u05D0\u05E8 \u05DE\u05EA\u05E0\u05D5\u05EA \u05DB\u05D4\u05D5\u05E0\u05D4 \u05E9\u05D1\u05D2\u05D1\u05D5\u05DC\u05D9\u05DF"], "Sabbatical Year and the Jubilee": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05E9\u05DE\u05D9\u05D8\u05D4 \u05D5\u05D9\u05D5\u05D1\u05DC"], "The Chosen Temple": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05D1\u05D9\u05EA \u05D4\u05D1\u05D7\u05D9\u05E8\u05D4"], "Vessels of the Sanctuary and Those who Serve Therein": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05DB\u05DC\u05D9 \u05D4\u05DE\u05E7\u05D3\u05E9 \u05D5\u05D4\u05E2\u05D5\u05D1\u05D3\u05D9\u05DF \u05D1\u05D5"], "Admission into the Sanctuary": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05D1\u05D9\u05D0\u05EA \u05DE\u05E7\u05D3\u05E9"], "Things Forbidden on the Altar": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05D0\u05D9\u05E1\u05D5\u05E8\u05D9 \u05D4\u05DE\u05D6\u05D1\u05D7"], "Sacrificial Procedure": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05DE\u05E2\u05E9\u05D4 \u05D4\u05E7\u05E8\u05D1\u05E0\u05D5\u05EA"], "Daily Offerings and Additional Offerings": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05EA\u05DE\u05D9\u05D3\u05D9\u05DD \u05D5\u05DE\u05D5\u05E1\u05E4\u05D9\u05DF"], "Sacrifices Rendered Unfit": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05E4\u05E1\u05D5\u05DC\u05D9 \u05D4\u05DE\u05D5\u05E7\u05D3\u05E9\u05D9\u05DF"], "Service on the Day of Atonement": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05E2\u05D1\u05D5\u05D3\u05EA \u05D9\u05D5\u05DD \u05D4\u05DB\u05E4\u05D5\u05E8\u05D9\u05DD"], "Trespass": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05DE\u05E2\u05D9\u05DC\u05D4"], "Paschal Offering": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05E7\u05E8\u05D1\u05DF \u05E4\u05E1\u05D7"], "Festival Offering": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05D7\u05D2\u05D9\u05D2\u05D4"], "Firstlings": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05D1\u05DB\u05D5\u05E8\u05D5\u05EA"], "Offerings for Unintentional Transgressions": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05E9\u05D2\u05D2\u05D5\u05EA"], "Offerings for Those with Incomplete Atonement": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05DE\u05D7\u05D5\u05E1\u05E8\u05D9 \u05DB\u05E4\u05E8\u05D4"], "Substitution": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05EA\u05DE\u05D5\u05E8\u05D4"], "Defilement by a Corpse": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05D8\u05D5\u05DE\u05D0\u05EA \u05DE\u05EA"], "Red Heifer": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05E4\u05E8\u05D4 \u05D0\u05D3\u05D5\u05DE\u05D4"], "Defilement by Leprosy": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05D8\u05D5\u05DE\u05D0\u05EA \u05E6\u05E8\u05E2\u05EA"], "Those Who Defile Bed or Seat": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05DE\u05D8\u05DE\u05D0\u05D9 \u05DE\u05E9\u05DB\u05D1 \u05D5\u05DE\u05D5\u05E9\u05D1"], "Other Sources of Defilement": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05E9\u05D0\u05E8 \u05D0\u05D1\u05D5\u05EA \u05D4\u05D8\u05D5\u05DE\u05D0\u05D5\u05EA"], "Defilement of Foods": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05D8\u05D5\u05DE\u05D0\u05EA \u05D0\u05D5\u05DB\u05DC\u05D9\u05DD"], "Vessels": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05DB\u05DC\u05D9\u05DD"], "Immersion Pools": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05DE\u05E7\u05D5\u05D0\u05D5\u05EA"], "Damages to Property": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05E0\u05D6\u05E7\u05D9 \u05DE\u05DE\u05D5\u05DF"], "Theft": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05D2\u05E0\u05D9\u05D1\u05D4"], "Robbery and Lost Property": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05D2\u05D6\u05D9\u05DC\u05D4 \u05D5\u05D0\u05D1\u05D9\u05D3\u05D4"], "One Who Injures a Person or Property": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05D7\u05D5\u05D1\u05DC \u05D5\u05DE\u05D6\u05D9\u05E7"], "Murderer and the Preservation of Life": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05E8\u05D5\u05E6\u05D7 \u05D5\u05E9\u05DE\u05D9\u05E8\u05EA \u05E0\u05E4\u05E9"], "Sales": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05DE\u05DB\u05D9\u05E8\u05D4"], "Ownerless Property and Gifts": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05D6\u05DB\u05D9\u05D9\u05D4 \u05D5\u05DE\u05EA\u05E0\u05D4"], "Neighbors": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05E9\u05DB\u05E0\u05D9\u05DD"], "Agents and Partners": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05E9\u05DC\u05D5\u05D7\u05D9\u05DF \u05D5\u05E9\u05D5\u05EA\u05E4\u05D9\u05DF"], "Slaves": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05E2\u05D1\u05D3\u05D9\u05DD"], "Hiring": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05E9\u05DB\u05D9\u05E8\u05D5\u05EA"], "Borrowing and Deposit": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05E9\u05D0\u05DC\u05D4 \u05D5\u05E4\u05D9\u05E7\u05D3\u05D5\u05DF"], "Creditor and Debtor": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05DE\u05DC\u05D5\u05D5\u05D4 \u05D5\u05DC\u05D5\u05D5\u05D4"], "Plaintiff and Defendant": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05D8\u05D5\u05E2\u05DF \u05D5\u05E0\u05D8\u05E2\u05DF"], "Inheritances": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05E0\u05D7\u05DC\u05D5\u05EA"], "The Sanhedrin and the Penalties within their Jurisdiction": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05E1\u05E0\u05D4\u05D3\u05E8\u05D9\u05DF \u05D5\u05D4\u05E2\u05D5\u05E0\u05E9\u05D9\u05DF \u05D4\u05DE\u05E1\u05D5\u05E8\u05D9\u05DF \u05DC\u05D4\u05DD"], "Testimony": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05E2\u05D3\u05D5\u05EA"], "Rebels": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05DE\u05DE\u05E8\u05D9\u05DD"], "Mourning": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05D0\u05D1\u05DC"], "Kings and Wars": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05DE\u05DC\u05DB\u05D9\u05DD \u05D5\u05DE\u05DC\u05D7\u05DE\u05D5\u05EA"], "Hakdamah": ["\u05D4\u05E7\u05D3\u05DE\u05D4"], "Psichah": ["\u05E4\u05EA\u05D9\u05D7\u05D4"], "Lavin": ["\u05DC\u05D0\u05D5\u05D5\u05D9\u05DF"], "Asin": ["\u05E2\u05E9\u05D9\u05D9\u05DF"], "Arurin": ["\u05D0\u05E8\u05D5\u05E8\u05D9\u05DF"], "Hilchos LH": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05DC\u05E9\u05D5\u05DF \u05D4\u05E8\u05E2"], "Hilchos Rechilus": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05E8\u05DB\u05D9\u05DC\u05D5\u05EA"], "Tziyurim": ["\u05E6\u05D9\u05D5\u05E8\u05D9\u05DD"], "Shar Hazechira": ["\u05E9\u05E2\u05E8 \u05D4\u05D6\u05DB\u05D9\u05E8\u05D4"], "Shar Hatvuna": ["\u05E9\u05E2\u05E8 \u05D4\u05EA\u05D1\u05D5\u05E0\u05D4"], "Shar Hatorah": ["\u05E9\u05E2\u05E8 \u05D4\u05EA\u05D5\u05E8\u05D4"], "Chasimas Hasefer": ["\u05D7\u05EA\u05D9\u05DE\u05EA \u05D4\u05E1\u05E4\u05E8"], "Kings": ["\u05DE\u05B0\u05DC\u05B8\u05DB\u05B4\u05D9\u05DD"], "Minor Prophets": ["\u05EA\u05B0\u05BC\u05E8\u05B5\u05D9 \u05E2\u05B2\u05E9\u05B7\u05C2\u05E8"], "Ezra and Nehemiah": ["\u05E2\u05B6\u05D6\u05B0\u05E8\u05B8\u05D0 \u05D5\u05B0\u05E0\u05B0\u05D7\u05B6\u05DE\u05B0\u05D9\u05B8\u05D4"], "Chronicles": ["\u05D3\u05B4\u05D1\u05E8\u05B5\u05D9 \u05D4\u05B7\u05D9\u05B8\u05DE\u05B4\u05D9\u05DD"], "Samuel": ["\u05E9\u05B0\u05C1\u05DE\u05D5\u05BC\u05D0\u05B5\u05DC"], "Chofetz Chaim": ["\u05D7\u05B8\u05E4\u05B5\u05E5 \u05D7\u05B7\u05D9\u05B4\u05BC\u05D9\u05DD"], "Daf Weekly": ["\u05D3\u05B7\u05E3 \u05E9\u05B0\u05C1\u05D1\u05D5\u05BC\u05E2\u05B4\u05D9"], "Daily Rambam": ["\u05E8\u05DE\u05D1\u05F4\u05DD \u05D9\u05D5\u05B9\u05DE\u05B4\u05D9"], "Mishna Yomi": ["\u05DE\u05B4\u05E9\u05B0\u05C1\u05E0\u05B8\u05D4 \u05D9\u05D5\u05B9\u05DE\u05B4\u05D9"], "Nach Yomi": ["\u05E0\u05F4\u05DA \u05D9\u05D5\u05B9\u05DE\u05B4\u05D9"], "Tanakh Yomi": ["\u05EA\u05E0\u05F4\u05DA \u05D9\u05D5\u05B9\u05DE\u05B4\u05D9"], "Shemirat HaLashon": ["\u05E9\u05B0\u05C1\u05DE\u05B4\u05D9\u05E8\u05B7\u05EA \u05D4\u05B7\u05DC\u05B8\u05BC\u05E9\u05C1\u05D5\u05B9\u05DF"], "Yerushalmi Yomi": ["\u05D9\u05B0\u05E8\u05D5\u05BC\u05E9\u05B7\u05C1\u05DC\u05B0\u05DE\u05B4\u05D9 \u05D9\u05D5\u05B9\u05DE\u05B4\u05D9"], "Klalim": ["\u05DB\u05DC\u05DC\u05D9\u05DD"], "Hilchot Shmita v'Terumah": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05E9\u05DE\u05D9\u05D8\u05D4 \u05D5\u05EA\u05E8\u05D5\u05F4\u05DE"], "Hilchot Brachot v'Tefilah": ["\u05D4\u05DC\u05DB\u05D5\u05EA \u05D1\u05E8\u05DB\u05D5\u05EA \u05D5\u05EA\u05E4\u05DC\u05D4"], "Arukh HaShulchan": ["\u05E2\u05E8\u05D5\u05DA \u05D4\u05E9\u05D5\u05DC\u05D7\u05DF"], "Orach Chaim": ["\u05D0\u05D5\u05E8\u05D7 \u05D7\u05D9\u05D9\u05DD"], "Yoreh De'ah": ["\u05D9\u05D5\u05E8\u05D4 \u05D3\u05E2\u05D4"], "Even HaEzer": ["\u05D0\u05D1\u05DF \u05D4\u05E2\u05D6\u05E8"], "Choshen Mishpat": ["\u05D7\u05D5\u05E9\u05DF \u05DE\u05E9\u05E4\u05D8"], "Daf Yomi": ["\u05D3\u05B7\u05BC\u05E3 \u05D9\u05D5\u05B9\u05DE\u05B4\u05D9"], "Yerushalmi": ["\u05D9\u05B0\u05E8\u05D5\u05BC\u05E9\u05B7\u05C1\u05DC\u05B0\u05DE\u05B4\u05D9"], "Pirkei Avot": ["\u05E4\u05B4\u05BC\u05E8\u05B0\u05E7\u05B5\u05D9 \u05D0\u05B8\u05D1\u05D5\u05B9\u05EA"], "Genesis": ["\u05D1\u05B0\u05BC\u05E8\u05B5\u05D0\u05E9\u05B4\u05C1\u05D9\u05EA"], "Exodus": ["\u05E9\u05B0\u05C1\u05DE\u05D5\u05B9\u05EA"], "Leviticus": ["\u05D5\u05B7\u05D9\u05B4\u05BC\u05E7\u05B0\u05E8\u05B8\u05D0"], "Numbers": ["\u05D1\u05B0\u05BC\u05DE\u05B4\u05D3\u05B0\u05D1\u05B7\u05BC\u05E8"], "Deuteronomy": ["\u05D3\u05B0\u05BC\u05D1\u05B8\u05E8\u05B4\u05D9\u05DD"], "Joshua": ["\u05D9\u05B0\u05D4\u05D5\u05B9\u05E9\u05BB\u05C1\u05E2\u05B7"], "Judges": ["\u05E9\u05C1\u05D5\u05B9\u05E4\u05B0\u05D8\u05B4\u05D9\u05DD"], "I Samuel": ["\u05E9\u05B0\u05C1\u05DE\u05D5\u05BC\u05D0\u05B5\u05DC \u05D0\u05F3"], "II Samuel": ["\u05E9\u05B0\u05C1\u05DE\u05D5\u05BC\u05D0\u05B5\u05DC \u05D1\u05F3"], "I Kings": ["\u05DE\u05B0\u05DC\u05B8\u05DB\u05B4\u05D9\u05DD \u05D0\u05F3"], "II Kings": ["\u05DE\u05B0\u05DC\u05B8\u05DB\u05B4\u05D9\u05DD \u05D1\u05F3"], "Isaiah": ["\u05D9\u05B0\u05E9\u05B7\u05C1\u05E2\u05B0\u05D9\u05B8\u05D4\u05D5\u05BC"], "Jeremiah": ["\u05D9\u05B4\u05E8\u05B0\u05DE\u05B0\u05D9\u05B8\u05D4\u05D5\u05BC"], "Ezekiel": ["\u05D9\u05B0\u05D7\u05B6\u05D6\u05B0\u05E7\u05B5\u05D0\u05DC"], "Hosea": ["\u05D4\u05D5\u05B9\u05E9\u05B5\u05C1\u05E2\u05B7"], "Joel": ["\u05D9\u05D5\u05B9\u05D0\u05B5\u05DC"], "Amos": ["\u05E2\u05B8\u05DE\u05D5\u05BC\u05E1"], "Obadiah": ["\u05E2\u05D5\u05B9\u05D1\u05B7\u05D3\u05B0\u05D9\u05B8\u05D4"], "Jonah": ["\u05D9\u05D5\u05B9\u05E0\u05B8\u05D4"], "Micah": ["\u05DE\u05B4\u05D9\u05DB\u05B8\u05D4"], "Nahum": ["\u05E0\u05B7\u05D7\u05D5\u05BC\u05DD"], "Nachum": ["\u05E0\u05B7\u05D7\u05D5\u05BC\u05DD"], "Habakkuk": ["\u05D7\u05B2\u05D1\u05B7\u05E7\u05BC\u05D5\u05BC\u05E7"], "Zephaniah": ["\u05E6\u05B0\u05E4\u05B7\u05E0\u05B0\u05D9\u05B8\u05D4"], "Haggai": ["\u05D7\u05B7\u05D2\u05B7\u05BC\u05D9"], "Zechariah": ["\u05D6\u05B0\u05DB\u05B7\u05E8\u05B0\u05D9\u05B8\u05D4"], "Malachi": ["\u05DE\u05B7\u05DC\u05B0\u05D0\u05B8\u05DB\u05B4\u05D9"], "Psalms": ["\u05EA\u05B0\u05BC\u05D4\u05B4\u05DC\u05B4\u05BC\u05D9\u05DD"], "Proverbs": ["\u05DE\u05B4\u05E9\u05B0\u05C1\u05DC\u05B5\u05D9"], "Job": ["\u05D0\u05B4\u05D9\u05BC\u05D5\u05B9\u05D1"], "Song of Songs": ["\u05E9\u05B4\u05C1\u05D9\u05E8 \u05D4\u05B7\u05E9\u05B4\u05BC\u05C1\u05D9\u05E8\u05B4\u05D9\u05DD"], "Ruth": ["\u05E8\u05D5\u05BC\u05EA"], "Lamentations": ["\u05D0\u05B5\u05D9\u05DB\u05B8\u05D4"], "Ecclesiastes": ["\u05E7\u05B9\u05D4\u05B6\u05DC\u05B6\u05EA"], "Esther": ["\u05D0\u05B6\u05E1\u05B0\u05EA\u05B5\u05BC\u05E8"], "Daniel": ["\u05D3\u05B8\u05BC\u05E0\u05B4\u05D9\u05B5\u05BC\u05D0\u05DC"], "Ezra": ["\u05E2\u05B6\u05D6\u05B0\u05E8\u05B8\u05D0"], "Nehemiah": ["\u05E0\u05B0\u05D7\u05B6\u05DE\u05B0\u05D9\u05B8\u05D4"], "I Chronicles": ["\u05D3\u05B4\u05D1\u05E8\u05B5\u05D9 \u05D4\u05B7\u05D9\u05B8\u05DE\u05B4\u05D9\u05DD \u05D0\u05F3"], "II Chronicles": ["\u05D3\u05B4\u05D1\u05E8\u05B5\u05D9 \u05D4\u05B7\u05D9\u05B8\u05DE\u05B4\u05D9\u05DD \u05D1\u05F3"], "Daf HaYomi B'Halacha": ["\u05D3\u05B7\u05E3 \u05D4\u05B7\u05D9\u05D5\u05B9\u05DE\u05B4\u05D9 \u05D1\u05B7\u05BC\u05D4\u05B2\u05DC\u05B8\u05DB\u05B8\u05D4"], "Mishnah Berurah": ["\u05DE\u05B4\u05E9\u05B0\u05C1\u05E0\u05B8\u05D4 \u05D1\u05B0\u05BC\u05E8\u05D5\u05BC\u05E8\u05B8\u05D4"], "Chazarah": ["\u05D7\u05B2\u05D6\u05B8\u05E8\u05B8\u05D4"], "Tanya Yomi": ["\u05EA\u05B7\u05BC\u05E0\u05B0\u05D9\u05B8\u05D0 \u05D9\u05D5\u05B9\u05DE\u05B4\u05D9"], "Tanya": ["\u05EA\u05B7\u05BC\u05E0\u05B0\u05D9\u05B8\u05D0"], "Likkutei Amarim": ["\u05DC\u05B4\u05E7\u05BC\u05D5\u05BC\u05D8\u05B5\u05D9 \u05D0\u05B2\u05DE\u05B8\u05E8\u05B4\u05D9\u05DD"], "Shaar HaYichud VehaEmunah": ["\u05E9\u05B7\u05C1\u05E2\u05B7\u05E8 \u05D4\u05B7\u05D9\u05B4\u05BC\u05D7\u05D5\u05BC\u05D3 \u05D5\u05B0\u05D4\u05B8\u05D0\u05B1\u05DE\u05D5\u05BC\u05E0\u05B8\u05D4"], "Iggeret HaTeshuvah": ["\u05D0\u05B4\u05D2\u05B6\u05BC\u05E8\u05B6\u05EA \u05D4\u05B7\u05EA\u05B0\u05BC\u05E9\u05C1\u05D5\u05BC\u05D1\u05B8\u05D4"], "Iggeret HaKodesh": ["\u05D0\u05B4\u05D2\u05B6\u05BC\u05E8\u05B6\u05EA \u05D4\u05B7\u05E7\u05B9\u05BC\u05D3\u05B6\u05E9\u05C1"], "Kuntres Acharon": ["\u05E7\u05D5\u05BC\u05E0\u05B0\u05D8\u05B0\u05E8\u05B5\u05E1 \u05D0\u05B7\u05D7\u05B2\u05E8\u05D5\u05B9\u05DF"], "Title Page": ["\u05E9\u05B7\u05C1\u05E2\u05B7\u05E8 \u05D4\u05B7\u05E1\u05B5\u05BC\u05E4\u05B6\u05E8"], "Approbation": ["\u05D4\u05B7\u05E1\u05B0\u05DB\u05B8\u05BC\u05DE\u05B8\u05D4"], "Compiler's Foreword": ["\u05D4\u05B7\u05E7\u05B0\u05D3\u05B8\u05BC\u05DE\u05B7\u05EA \u05D4\u05B7\u05DE\u05B0\u05DC\u05B7\u05E7\u05B5\u05BC\u05D8"], "Chinukh Katan": ["\u05D7\u05B4\u05E0\u05BC\u05D5\u05BC\u05DA\u05B0 \u05E7\u05B8\u05D8\u05B8\u05DF"] } } };

// node_modules/@hebcal/learning/dist/esm/locale.js
Locale.addTranslations("he", he_po_default2);
Locale.addTranslations("ashkenazi", ashkenazi_po_default2);
var poHeNoNikud3 = Locale.copyLocaleNoNikud(he_po_default2);
Locale.addTranslations("he-x-NoNikud", poHeNoNikud3);

// node_modules/@hebcal/learning/dist/esm/ArukhHaShulchanYomiEvent.js
var ArukhHaShulchanYomiEvent = class extends DailyLearningEvent {
  reading;
  get category() {
    return "Arukh HaShulchan Yomi";
  }
  constructor(date, reading) {
    super(date, `${reading.k} ${reading.v}`);
    this.reading = reading;
  }
  render(locale) {
    const reading = this.reading;
    const name = Locale.gettext(reading.k, locale);
    if (Locale.isHebrewLocale(locale)) {
      const parts = reading.v.split("-");
      const beginEnd = parts.map((x) => x.split(/\./).map(gematriyaNN).join(":"));
      return name + " " + beginEnd.join("-");
    }
    return name + " " + reading.v.replaceAll(".", ":");
  }
  /**
   * Returns a link to sefaria.org
   */
  url() {
    const reading = this.reading;
    return sefariaUrl("Arukh HaShulchan, " + reading.k, reading.v);
  }
  getCategories() {
    return ["arukhHaShulchanYomi"];
  }
};

// node_modules/@hebcal/learning/dist/esm/arukhHaShulchanYomi.js
wrapSchedule("arukhHaShulchanYomi", ahsyStart, (hd) => new ArukhHaShulchanYomiEvent(hd, arukhHaShulchanYomi(hd)));

// node_modules/@hebcal/learning/dist/esm/amudim.json.js
var amudim_json_default = {
  "Berachot": 125,
  "Shabbat": 312,
  "Eruvin": 207,
  "Pesachim": 240,
  "Shekalim": 42,
  "Yoma": 173,
  "Sukkah": 110,
  "Beitzah": 78,
  "Rosh Hashana": 67,
  "Taanit": 59,
  "Megillah": 61,
  "Moed Katan": 55,
  "Chagigah": 51,
  "Yevamot": 242,
  "Ketubot": 222,
  "Nedarim": 180,
  "Nazir": 130,
  "Sotah": 96,
  "Gitin": 178,
  "Kiddushin": 162,
  "Baba Kamma": 236,
  "Baba Metzia": 235,
  "Baba Batra": 350,
  "Sanhedrin": 224,
  "Makkot": 46,
  "Shevuot": 96,
  "Avodah Zarah": 150,
  "Horayot": 25,
  "Zevachim": 238,
  "Menachot": 217,
  "Chullin": 281,
  "Bechorot": 119,
  "Arachin": 65,
  "Temurah": 65,
  "Keritot": 54,
  "Meilah": 41,
  "Kinnim": 6,
  "Tamid": 17,
  "Midot": 8,
  "Niddah": 143
};

// node_modules/@hebcal/learning/dist/esm/dirshuAmudYomiBase.js
var startDate = new Date(2023, 9, 16);
var dirshuAmudYomiStart = greg2abs(startDate);
var shas = Object.entries(amudim_json_default).map(([name, amudim]) => ({ name, amudim }));
var totalAmudim = shas.reduce((s, a) => s + a.amudim, 0);
function calculateDirshuAmud(date) {
  const cday = getAbsDate(date);
  checkTooEarly(cday, dirshuAmudYomiStart, "Dirshu Amud HaYomi");
  const dno = (cday - dirshuAmudYomiStart) % totalAmudim;
  let total = 0;
  for (const tractate of shas) {
    if (dno < total + tractate.amudim) {
      const idx = dno - total;
      const amud = 2 + Math.floor(idx / 2);
      const side = idx % 2 === 0 ? "a" : "b";
      return { name: tractate.name, amud, side };
    }
    total += tractate.amudim;
  }
  throw new Error("Internal error: Dirshu Amud HaYomi calculation failed");
}

// node_modules/@hebcal/learning/dist/esm/shekalimDafYomiMap.json.js
var shekalimDafYomiMap_json_default = {
  "2a": "1:1:1-5",
  "2b": "1:1:5-10",
  "3a": "1:1:10-2:5",
  "3b": "1:2:5-4:1",
  "4a": "1:4:1-5",
  "4b": "1:4:5-9",
  "5a": "1:4:9-2:1:4",
  "5b": "2:1:4-3:1",
  "6a": "2:3:1-4:1",
  "6b": "2:4:1-5",
  "7a": "2:4:5-5:4",
  "7b": "2:5:4-3:1:3",
  "8a": "3:1:3-2:2",
  "8b": "3:2:2-8",
  "9a": "3:2:8-3:1",
  "9b": "3:3:1-4:1:1",
  "10a": "4:1:1-2:1",
  "10b": "4:2:1-4",
  "11a": "4:2:4-3:2",
  "11b": "4:3:2-4:1",
  "12a": "4:4:1-5",
  "12b": "4:4:5-9",
  "13a": "4:4:9-5:1:3",
  "13b": "5:1:3-12",
  "14a": "5:1:12-21",
  "14b": "5:1:21-3:2",
  "15a": "5:3:2-4:10",
  "15b": "5:4:10-6:1:5",
  "16a": "6:1:5-11",
  "16b": "6:1:11-2:1",
  "17a": "6:2:1-7",
  "17b": "6:2:7-3:3",
  "18a": "6:3:3-4:2",
  "18b": "6:4:2-7",
  "19a": "6:4:7-7:2:1",
  "19b": "7:2:1-7",
  "20a": "7:2:7-3:2",
  "20b": "7:3:2-7",
  "21a": "7:3:7-8:1:1",
  "21b": "8:1:1-3:1",
  "22a": "8:3:1-4:4",
  "22b": "8:4:4"
};

// node_modules/@hebcal/learning/dist/esm/DafPageEvent.js
var shekalimDafYomiMap = shekalimDafYomiMap_json_default;
var dafYomiSefaria = {
  Berachot: "Berakhot",
  "Rosh Hashana": "Rosh Hashanah",
  Gitin: "Gittin",
  "Baba Kamma": "Bava Kamma",
  "Baba Metzia": "Bava Metzia",
  "Baba Batra": "Bava Batra",
  Bechorot: "Bekhorot",
  Arachin: "Arakhin",
  Midot: "Middot",
  Shekalim: "Jerusalem_Talmud_Shekalim"
};
var DafPageEvent = class extends DailyLearningEvent {
  daf;
  constructor(date, daf, mask) {
    super(date, daf.render("en"), mask);
    this.daf = daf;
  }
  /**
   * Returns Daf Yomi name including the 'Daf Yomi: ' prefix (e.g. "Daf Yomi: Pesachim 107").
   * @param [locale] Optional locale name (defaults to empty locale).
   */
  render(locale) {
    return this.daf.render(locale);
  }
  /**
   * Returns Daf Yomi name without the 'Daf Yomi: ' prefix (e.g. "Pesachim 107").
   * @param [locale] Optional locale name (defaults to empty locale).
   */
  renderBrief(locale) {
    return this.daf.render(locale);
  }
  /**
   * Returns a link to sefaria.org or dafyomi.org
   */
  url() {
    const daf = this.daf;
    const tractate = daf.getName();
    const blatt = daf.getBlatt();
    if (tractate === "Kinnim" || tractate === "Midot") {
      return `https://www.dafyomi.org/index.php?masechta=meilah&daf=${blatt}a`;
    } else if (tractate === "Shekalim") {
      const aEntry = shekalimDafYomiMap[`${blatt}a`];
      const bEntry = shekalimDafYomiMap[`${blatt}b`];
      const aStart = aEntry.split("-")[0];
      const bEnd = bEntry.includes("-") ? bEntry.split("-")[1] : bEntry;
      const ref = `${aStart}-${bEnd}`.replaceAll(":", ".");
      return sefariaUrl("Jerusalem Talmud Shekalim", ref);
    } else {
      const name0 = dafYomiSefaria[tractate] || tractate;
      return sefariaUrl(name0, `${blatt}a`);
    }
  }
};

// node_modules/@hebcal/learning/dist/esm/DirshuAmudYomiEvent.js
var DirshuAmudYomiEvent = class extends DailyLearningEvent {
  amud;
  get category() {
    return "Dirshu Amud HaYomi";
  }
  constructor(date) {
    const amud = calculateDirshuAmud(date);
    super(date, `${amud.name} ${amud.amud}${amud.side}`);
    this.amud = amud;
  }
  /**
   * Returns the name with "Dirshu Amud HaYomi: " prefix (e.g. "Dirshu Amud HaYomi: Shekalim 4b").
   * In Hebrew, uses full amud notation with "דף" and "ע״א"/"ע״ב" (e.g. "פסחים דף פ״ד ע״ב").
   * @param [locale] Optional locale name (defaults to empty locale).
   */
  render(locale) {
    const prefix = Locale.gettext("Dirshu Amud HaYomi", locale);
    const amud = this.amud;
    const name = Locale.gettext(amud.name, locale);
    let amudStr;
    if (Locale.isHebrewLocale(locale)) {
      const sideStr = amud.side === "a" ? "\u05E2\u05F4\u05D0" : "\u05E2\u05F4\u05D1";
      amudStr = name + " \u05D3\u05E3 " + gematriya(amud.amud) + " " + sideStr;
    } else {
      amudStr = name + " " + amud.amud + amud.side;
    }
    return prefix + ": " + amudStr;
  }
  /**
   * Returns name of tractate and amud (e.g. "Shekalim 4b").
   * In Hebrew, uses short notation without "דף" and with plain "א"/"ב" (e.g. "פסחים פ״ד ב").
   * @param [locale] Optional locale name (defaults to empty locale).
   */
  renderBrief(locale) {
    const amud = this.amud;
    const name = Locale.gettext(amud.name, locale);
    if (Locale.isHebrewLocale(locale)) {
      const sideStr = amud.side === "a" ? "\u05D0" : "\u05D1";
      return name + " " + gematriya(amud.amud) + " " + sideStr;
    }
    return name + " " + amud.amud + amud.side;
  }
  /**
   * Returns a link to sefaria.org
   */
  url() {
    const amud = this.amud;
    const tractate = amud.name;
    if (tractate === "Shekalim") {
      const entry = shekalimDafYomiMap[`${amud.amud}${amud.side}`];
      const ref = entry.replaceAll(":", ".");
      return sefariaUrl("Jerusalem Talmud Shekalim", ref);
    }
    const name0 = dafYomiSefaria[tractate] || tractate;
    return sefariaUrl(name0, `${amud.amud}${amud.side}`);
  }
  getCategories() {
    return ["dirshuAmudYomi"];
  }
};

// node_modules/@hebcal/learning/dist/esm/dirshuAmudYomi.js
wrapSchedule("dirshuAmudYomi", dirshuAmudYomiStart, (hd) => new DirshuAmudYomiEvent(hd));

// node_modules/@hebcal/learning/dist/esm/dirshuDafHalacha.json.js
var dirshuDafHalacha_json_default = {
  "amud": { "from": 602, "volumes": [602, 1179], "extra": { "1235": 2 } },
  "readings": [
    "1:1",
    "1:1-1:2",
    "1:3-1:5",
    "1:5-1:9",
    "2:1-2:5",
    "2:6",
    "3:1-3:6",
    "3:7-3:12",
    "3:13-4:1",
    "4:1",
    "4:2-4:7",
    "4:8-4:13",
    "4:14-4:17",
    "4:18-4:21",
    "4:22-5",
    "6:1",
    "6:2",
    "6:3-6:4",
    "7-8:1",
    "8:2-8:5",
    "8:6-8:9",
    "8:10-8:12",
    "8:12-8:13",
    "8:13-8:14",
    "8:15-8:17",
    "9:1",
    "9:2-9:6",
    "10:1-10:5",
    "10:6",
    "10:7-10:10",
    "10:11-10:12",
    "11:1-11:2",
    "11:2-11:3",
    "11:4-11:5",
    "11:6-11:7",
    "11:8-11:9",
    "11:10-11:11",
    "11:12-11:14",
    "11:14-11:15",
    "12:1",
    "12:1-12:3",
    "13:1-13:3",
    "13:3",
    "14:1-14:2",
    "14:3",
    "14:4-14:5",
    "15:1-15:3",
    "15:4",
    "15:5-15:6",
    "16",
    "17:1-17:2",
    "17:3-18",
    "19-20",
    "21:1-21:2",
    "21:3-22",
    "23-24:4",
    "24:5-25:1",
    "25:2-25:4",
    "25:5",
    "25:6-25:9",
    "25:10-25:11",
    "25:11-25:12",
    "25:12-25:13",
    "25:13",
    "26-27:1",
    "27:1-27:3",
    "27:4-27:5",
    "27:6-27:8",
    "27:9",
    "27:10-27:11",
    "28",
    "29-30:2",
    "30:3-30:5",
    "31",
    "32:1-32:2",
    "32:3",
    "32:4-32:5",
    "32:6-32:8",
    "32:8-32:9",
    "32:9-32:12",
    "32:13-32:15",
    "32:15",
    "32:16",
    "32:16",
    "32:17",
    "32:17-32:18",
    "32:18",
    "32:18",
    "32:19",
    "32:20-32:23",
    "32:23-32:25",
    "32:25",
    "32:26-32:27",
    "32:28-32:32",
    "32:33-32:35",
    "32:36",
    "32:36",
    "32:36",
    "32:37",
    "32:38-32:39",
    "32:39-32:40",
    "32:41-32:42",
    "32:43-32:44",
    "32:45-32:49",
    "32:50-32:52",
    "33:1",
    "33:2-33:3",
    "33:3-33:4",
    "33:5",
    "34:1-34:2",
    "34:2",
    "34:2-34:3",
    "34:4-35",
    "36:1-36:3",
    "36:3",
    "36:3",
    "36:3",
    "36:3",
    "36:3",
    "36:3",
    "36:3",
    "36:3",
    "37:1-37:2",
    "37:3-38:3",
    "38:4-38:7",
    "38:8-38:11",
    "38:12-39:1",
    "39:1-39:2",
    "39:3-39:6",
    "39:7-39:10",
    "40:1-40:2",
    "40:3-40:8",
    "41",
    "42:1",
    "42:2-42:3",
    "42:3",
    "42:3-43:1",
    "43:1-43:4",
    "43:5-43:9",
    "44-45:1",
    "45:2-46:1",
    "46:1-46:4",
    "46:4-46:8",
    "46:9",
    "47:1-47:3",
    "47:4-47:8",
    "47:9-47:12",
    "47:13-47:14",
    "48-49",
    "50-51:3",
    "51:4-51:5",
    "51:6-51:9",
    "52:1",
    "52:1-53:2",
    "53:3-53:4",
    "53:4-53:5",
    "53:6-53:10",
    "53:11-53:15",
    "53:16-53:19",
    "53:19-53:21",
    "53:22-53:24",
    "53:25",
    "53:26-54:3",
    "54:3-55:1",
    "55:1-55:3",
    "55:3-55:5",
    "55:6-55:9",
    "55:10-55:12",
    "55:13-55:16",
    "55:17-55:21",
    "55:22-56:1",
    "56:1",
    "56:2-57",
    "58:1",
    "58:2-58:3",
    "58:4-58:7",
    "59:1-59:2",
    "59:3-59:4",
    "59:4-60:1",
    "60:2-60:4",
    "60:4-61:1",
    "61:2-61:5",
    "61:6-61:11",
    "61:12-61:20",
    "61:21-62:1",
    "62:2-62:5",
    "63:1-63:3",
    "63:4-63:9",
    "64",
    "65:1",
    "65:2-65:3",
    "66:1",
    "66:2-66:3",
    "66:4-66:5",
    "66:6-66:8",
    "66:8",
    "67",
    "68",
    "69:1",
    "69:1-69:2",
    "70:1-70:3",
    "70:4-70:5",
    "71:1",
    "71:2",
    "72",
    "73",
    "74:1",
    "74:2-74:4",
    "74:5-75:1",
    "75:1-75:2",
    "75:3-75:5",
    "75:6-76:3",
    "76:4-76:6",
    "76:7-76:8",
    "77-78",
    "79:1",
    "79:1",
    "79:2-79:3",
    "79:4-79:7",
    "79:8-80",
    "81",
    "82-83:1",
    "83:1-83:3",
    "83:4-83:5",
    "84",
    "85:1-85:2",
    "85:2-87:1",
    "87:1-87:3",
    "88:1",
    "88:1",
    "89:1",
    "89:1-89:2",
    "89:3-89:4",
    "89:5-89:7",
    "89:8-90:3",
    "90:4-90:7",
    "90:8-90:9",
    "90:10-90:12",
    "90:13-90:18",
    "90:19-90:22",
    "90:23-90:27",
    "91",
    "92:1-92:2",
    "92:2-92:3",
    "92:4-92:7",
    "92:8-93",
    "94:1-94:2",
    "94:3-94:8",
    "94:9-95:3",
    "95:4-97:1",
    "97:2-97:5",
    "98",
    "99",
    "100-101:2",
    "101:3-101:4",
    "102:1-102:3",
    "102:4-103",
    "104:1-104:4",
    "104:5-104:6",
    "104:7-106:1",
    "106:2-106:3",
    "107:1-107:2",
    "107:3-108:1",
    "108:2-108:4",
    "108:5-108:8",
    "108:9-108:10",
    "108:11-108:12",
    "109:1",
    "109:1-109:3",
    "110:1-110:3",
    "110:4-110:6",
    "110:7-110:8",
    "111-112",
    "113:1-113:7",
    "113:8-114:2",
    "114:2-114:4",
    "114:5-114:6",
    "114:7-114:8",
    "114:9-115",
    "116-117:1",
    "117:2-117:3",
    "117:4-118",
    "119:1-119:2",
    "119:3-120",
    "121-122:1",
    "122:1-123:2",
    "123:2-123:4",
    "123:5-124:2",
    "124:3-124:4",
    "124:5-124:8",
    "124:8",
    "124:9-124:12",
    "125:1-125:2",
    "125:2-126:2",
    "126:2-126:4",
    "127",
    "128:1",
    "128:2-128:4",
    "128:5-128:6",
    "128:6-128:8",
    "128:9-128:10",
    "128:11-128:13",
    "128:14-128:18",
    "128:18-128:20",
    "128:20-128:23",
    "128:24-128:25",
    "128:26-128:28",
    "128:29-128:32",
    "128:33-128:35",
    "128:36-128:37",
    "128:38-128:40",
    "128:41-128:44",
    "128:44-128:45",
    "128:45-129:1",
    "129:2-130",
    "131:1",
    "131:2-131:4",
    "131:4",
    "131:5-131:8",
    "131:8-132:1",
    "132:2",
    "132:2",
    "132:2",
    "132:2-134:1",
    "134:2",
    "135:1-135:2",
    "135:3-135:5",
    "135:6-135:9",
    "135:10-135:11",
    "135:12-135:14",
    "136-137:1",
    "137:2-137:3",
    "137:3-137:4",
    "137:4-137:6",
    "138",
    "139:1-139:3",
    "139:4-139:5",
    "139:6-139:11",
    "140",
    "141:1-141:3",
    "141:4-141:7",
    "141:8-142:1",
    "142:2-143:3",
    "143:4",
    "143:4",
    "143:4",
    "143:4-143:5",
    "144:1-144:3",
    "144:4-146:1",
    "146:2",
    "146:2-147:1",
    "147:1",
    "147:2-147:8",
    "148-149",
    "150:1-150:3",
    "150:4-150:5",
    "151:1",
    "151:1-151:5",
    "151:6-151:10",
    "151:11-151:12",
    "152:1",
    "152:1",
    "153:1-153:4",
    "153:5",
    "153:6-153:7",
    "153:7",
    "153:7",
    "153:7-153:8",
    "153:8-153:9",
    "153:10-153:11",
    "153:11-153:13",
    "153:14-153:17",
    "153:18-153:20",
    "153:21-153:22",
    "154:1-154:2",
    "154:3",
    "154:3-154:6",
    "154:6-154:8",
    "154:9-154:11",
    "154:11-154:14",
    "154:15",
    "155:1",
    "155:2-156:1",
    "156:1",
    "157-158:1",
    "158:2-158:4",
    "158:4-158:5",
    "158:6-158:10",
    "158:11-158:13",
    "159:1-159:2",
    "159:2-159:3",
    "159:4-159:5",
    "159:6-159:7",
    "159:7",
    "159:8-159:9",
    "159:10-159:13",
    "159:14-159:20",
    "160:1-160:2",
    "160:2-160:6",
    "160:7-160:10",
    "160:11-160:12",
    "160:12-160:13",
    "160:13-160:15",
    "161:1",
    "161:2-161:4",
    "162:1",
    "162:1",
    "162:2",
    "162:3-162:4",
    "162:4-162:6",
    "162:7-162:8",
    "162:9-162:10",
    "163",
    "164:1",
    "164:2-165:1",
    "165:1-165:2",
    "166-167:1",
    "167:1-167:3",
    "167:4-167:5",
    "167:6",
    "167:7-167:10",
    "167:11-167:12",
    "167:13-167:15",
    "167:16-167:20",
    "168:1-168:4",
    "168:5",
    "168:6-168:7",
    "168:7-168:8",
    "168:8-168:9",
    "168:10",
    "168:11-168:12",
    "168:13",
    "168:13-168:14",
    "168:15-168:17",
    "169:1",
    "169:2-170:1",
    "170:1-170:7",
    "170:8-170:16",
    "170:17-170:21",
    "170:22-171:1",
    "171:1-171:5",
    "172-173",
    "174:1-174:3",
    "174:4-174:5",
    "174:6-174:7",
    "174:7",
    "174:8",
    "175:1-175:2",
    "175:3-175:6",
    "176",
    "177:1",
    "177:1-177:2",
    "177:3-177:5",
    "178:1",
    "178:1-178:2",
    "178:2",
    "178:2",
    "178:3",
    "178:4-178:7",
    "179:1",
    "179:2-179:4",
    "179:5-180:3",
    "180:4-181:1",
    "181:2-181:6",
    "181:7-182:1",
    "182:2",
    "182:3-183:1",
    "183:2-183:4",
    "183:5-183:6",
    "183:7-183:12",
    "184:1-184:4",
    "184:5-184:6",
    "185:1-185:4",
    "185:5",
    "186-187:1",
    "187:2-188:2",
    "188:3-188:5",
    "188:6",
    "188:7",
    "188:7-188:10",
    "189:1",
    "189:2-190:2",
    "190:3-190:4",
    "190:5-191",
    "192:1",
    "192:2-193:1",
    "193:1-193:2",
    "193:3-193:4",
    "193:5-193:6",
    "194",
    "195:1-195:2",
    "195:3-196:1",
    "196:2-196:4",
    "197:1-197:2",
    "197:3-197:4",
    "197:4-198",
    "199:1-199:4",
    "199:5-199:9",
    "199:10-199:11",
    "200:1",
    "200:2-201:1",
    "201:1-201:4",
    "202:1",
    "202:2",
    "202:3-202:4",
    "202:4-202:6",
    "202:7-202:8",
    "202:9-202:10",
    "202:11",
    "202:12-202:14",
    "202:15-202:17",
    "202:18-203:2",
    "203:3-203:7",
    "203:8-204:1",
    "204:1-204:2",
    "204:3-204:5",
    "204:6-204:7",
    "204:8-204:10",
    "204:11-204:13",
    "205:1",
    "205:2",
    "205:3-206:1",
    "206:2-206:3",
    "206:4-206:5",
    "206:6-207",
    "208:1-208:2",
    "208:3-208:5",
    "208:6-208:7",
    "208:8",
    "208:9",
    "208:10",
    "208:11-208:15",
    "208:16-208:17",
    "208:18-209:1",
    "209:2",
    "209:3-210:1",
    "210:1",
    "210:2",
    "211:1",
    "211:1-211:2",
    "211:3-211:4",
    "211:5",
    "211:6",
    "212:1",
    "212:1-212:2",
    "213:1",
    "213:1-213:3",
    "214-215:1",
    "215:2",
    "215:3-215:4",
    "216:1-216:2",
    "216:2",
    "216:3-216:5",
    "216:6-216:9",
    "216:10-216:11",
    "216:12-216:14",
    "217:1",
    "217:2-217:3",
    "217:4-217:8",
    "218:1-218:3",
    "218:4-218:6",
    "218:7-218:8",
    "218:9",
    "219:1-219:2",
    "219:3-219:4",
    "219:4-219:7",
    "219:8-220:1",
    "220:2-221:1",
    "221:2-222:3",
    "222:4-223:1",
    "223:2-223:3",
    "223:4-223:5",
    "223:6-224:5",
    "224:6-224:13",
    "225:1-225:2",
    "225:3-225:4",
    "225:5-225:7",
    "225:8-225:10",
    "226-227:1",
    "227:2-228",
    "229",
    "230",
    "231",
    "232:1-232:2",
    "232:2",
    "232:2-232:3",
    "233:1",
    "233:1",
    "233:2-234:1",
    "234:1-235:1",
    "235:1",
    "235:2",
    "235:3-235:4",
    "236:1-236:2",
    "236:3-238:1",
    "238:2-239:1",
    "239:1-239:2",
    "240:1-240:2",
    "240:3-240:6",
    "240:6-240:10",
    "240:11-240:14",
    "240:15-241",
    "242:1",
    "242:1",
    "243:1",
    "243:1-243:2",
    "244:1",
    "244:1",
    "244:2",
    "244:3-244:5",
    "244:5-244:6",
    "244:6",
    "245:1",
    "245:1-245:2",
    "245:3-245:5",
    "245:6-246:1",
    "246:2-246:3",
    "246:3",
    "246:4-246:5",
    "246:5",
    "247:1",
    "247:2-247:6",
    "248:1",
    "248:2-248:3",
    "248:4",
    "248:4-249:1",
    "249:2",
    "249:2-249:3",
    "249:4",
    "250:1",
    "250:1-250:2",
    "251:1-251:2",
    "251:2-252:1",
    "252:1-252:2",
    "252:2-252:3",
    "252:4",
    "252:5",
    "252:5-252:7",
    "253:1",
    "253:1",
    "253:1",
    "253:1",
    "253:2",
    "253:2",
    "253:3-253:4",
    "253:5",
    "253:5",
    "253:5-254:1",
    "254:1-254:2",
    "254:3-254:5",
    "254:5-254:6",
    "254:7-254:9",
    "255",
    "256-257:1",
    "257:1-257:3",
    "257:4-257:7",
    "257:8",
    "257:8-258",
    "259:1",
    "259:2-259:7",
    "259:7",
    "260:1",
    "260:2-261:1",
    "261:1",
    "261:2",
    "261:2",
    "261:3-261:4",
    "262:1-262:3",
    "262:3-263:1",
    "263:2-263:3",
    "263:4",
    "263:5",
    "263:6-263:9",
    "263:10-263:13",
    "263:14-263:17",
    "264:1-264:2",
    "264:3-264:6",
    "264:7-265:3",
    "265:4",
    "266:1",
    "266:2-266:6",
    "266:7-266:8",
    "266:9-266:11",
    "266:12-267:1",
    "267:2-268:1",
    "268:2-268:4",
    "268:5-268:11",
    "268:12-269",
    "270",
    "271:1",
    "271:2-271:3",
    "271:4-271:5",
    "271:6",
    "271:7-271:10",
    "271:11-271:12",
    "271:13",
    "271:14",
    "271:15-271:17",
    "272:1-272:3",
    "272:4-272:8",
    "272:9",
    "272:10-273:1",
    "273:2-273:3",
    "273:4",
    "273:5-273:6",
    "273:7-274:3",
    "274:4-275:1",
    "275:2-275:5",
    "275:6-275:12",
    "276:1",
    "276:2",
    "276:3",
    "276:4-276:5",
    "277:1-277:2",
    "277:3",
    "277:4-278",
    "279:1-279:2",
    "279:3-279:5",
    "279:6-280",
    "281",
    "282:1-282:3",
    "282:4",
    "282:5-283",
    "284:1-284:4",
    "284:5-284:7",
    "285:1-285:3",
    "285:4-285:7",
    "286:1-286:3",
    "286:4-288:1",
    "288:2-288:4",
    "288:5-288:8",
    "288:9-289",
    "290",
    "291:1-291:2",
    "291:3-291:4",
    "291:5-292:1",
    "292:2-293:1",
    "293:2-293:3",
    "294",
    "295-296:1",
    "296:2",
    "296:3-296:7",
    "296:8-297:2",
    "297:3-297:5",
    "298:1-298:3",
    "298:4-298:6",
    "298:7-298:14",
    "298:15",
    "299:1-299:2",
    "299:3-299:5",
    "299:6-299:7",
    "299:8-299:10",
    "300",
    "301:1-301:6",
    "301:7",
    "301:8-301:10",
    "301:11-301:12",
    "301:13-301:16",
    "301:17-301:20",
    "301:21-301:22",
    "301:23-301:24",
    "301:25",
    "301:26-301:29",
    "301:30-301:31",
    "301:32-301:35",
    "301:36-301:38",
    "301:39-301:40",
    "301:41-301:43",
    "301:44-301:47",
    "301:48-301:51",
    "302:1",
    "302:2-302:3",
    "302:4-302:6",
    "302:7-302:8",
    "302:9",
    "302:9",
    "302:10",
    "302:11-302:12",
    "302:13-303:2",
    "303:3-303:9",
    "303:10-303:14",
    "303:15-303:16",
    "303:17-303:18",
    "303:19-303:24",
    "303:25-303:27",
    "304:1",
    "304:1-304:2",
    "304:3-305:1",
    "305:1-305:7",
    "305:8-305:11",
    "305:12-305:17",
    "305:18-305:19",
    "305:20-305:22",
    "305:23-306:1",
    "306:2-306:4",
    "306:4-306:6",
    "306:6-306:7",
    "306:8-306:11",
    "306:12-306:13",
    "306:14",
    "307:1-307:3",
    "307:4-307:5",
    "307:6-307:8",
    "307:9-307:11",
    "307:12-307:15",
    "307:16-307:19",
    "307:20-307:22",
    "308:1",
    "308:2-308:3",
    "308:4-308:6",
    "308:7-308:8",
    "308:9-308:10",
    "308:11-308:14",
    "308:15-308:17",
    "308:18-308:20",
    "308:21-308:26",
    "308:27-308:30",
    "308:31-308:35",
    "308:36-308:40",
    "308:41-308:45",
    "308:46-308:52",
    "309:1-309:3",
    "309:4",
    "309:4-310:2",
    "310:2-310:5",
    "310:6-310:7",
    "310:7-310:8",
    "310:9-311:1",
    "311:2",
    "311:3-311:7",
    "311:8",
    "311:9-312:1",
    "312:2-312:8",
    "312:9-313:1",
    "313:1-313:2",
    "313:3-313:4",
    "313:5-313:7",
    "313:8-314:1",
    "314:1-314:2",
    "314:3-314:6",
    "314:7-314:10",
    "314:11-314:12",
    "315:1",
    "315:2",
    "315:3",
    "315:4-315:6",
    "315:7-315:9",
    "315:10-315:11",
    "315:12-315:13",
    "316:1",
    "316:2",
    "316:3-316:4",
    "316:5-316:6",
    "316:7",
    "316:8",
    "316:9",
    "316:9",
    "316:10-316:11",
    "316:12",
    "316:12",
    "317:1",
    "317:1",
    "317:2-317:3",
    "317:4-317:7",
    "318:1",
    "318:2-318:3",
    "318:4",
    "318:4",
    "318:4",
    "318:5",
    "318:6-318:8",
    "318:9-318:10",
    "318:11-318:12",
    "318:13-318:14",
    "318:15-318:16",
    "318:17-318:18",
    "318:19",
    "319:1",
    "319:2-319:3",
    "319:3",
    "319:4-319:6",
    "319:7-319:9",
    "319:10-319:11",
    "319:12-319:14",
    "319:15-319:16",
    "319:17-320:1",
    "320:1",
    "320:2-320:5",
    "320:6-320:7",
    "320:8-320:13",
    "320:14-320:18",
    "320:18",
    "320:19-321:2",
    "321:3-321:4",
    "321:5-321:7",
    "321:8-321:11",
    "321:12",
    "321:13-321:14",
    "321:14",
    "321:15-321:16",
    "321:16-321:18",
    "321:19",
    "322:1-322:3",
    "322:4-322:5",
    "322:6",
    "323:1-323:4",
    "323:4-323:5",
    "323:6-323:7",
    "323:8-323:10",
    "324:1-324:3",
    "324:4-324:8",
    "324:9-324:14",
    "324:15-325:1",
    "325:2-325:4",
    "325:5-325:7",
    "325:8",
    "325:9-325:10",
    "325:10",
    "325:11-325:13",
    "325:14-325:16",
    "326:1-326:5",
    "326:6-326:8",
    "326:9-326:10",
    "326:11-327:2",
    "327:3-328:2",
    "328:3",
    "328:4-328:7",
    "328:8-328:12",
    "328:13-328:16",
    "328:17-328:18",
    "328:19-328:24",
    "328:25-328:28",
    "328:29-328:34",
    "328:35-328:37",
    "328:38-328:42",
    "328:43-328:47",
    "328:48-328:49",
    "329:1-329:3",
    "329:4-329:9",
    "330:1-330:3",
    "330:4-330:5",
    "330:6-330:7",
    "330:8-331:1",
    "331:2-331:4",
    "331:5-331:6",
    "331:7-331:9",
    "331:10-332",
    "333:1",
    "333:2-334:1",
    "334:2-334:3",
    "334:4-334:9",
    "334:10-334:12",
    "334:13-334:14",
    "334:15-334:21",
    "334:22-334:25",
    "334:26",
    "334:27-335:1",
    "335:2-335:5",
    "336:1",
    "336:2-336:3",
    "336:4-336:8",
    "336:9-336:11",
    "336:12-336:13",
    "336:13-337:1",
    "337:2",
    "337:3-337:4",
    "338:1",
    "338:2",
    "338:3-338:7",
    "338:8-339:3",
    "339:4",
    "339:4",
    "339:5-339:6",
    "339:7",
    "340:1",
    "340:2-340:3",
    "340:3",
    "340:4",
    "340:4",
    "340:4-340:5",
    "340:6-340:7",
    "340:8-340:12",
    "340:13",
    "340:14",
    "341",
    "342",
    "343:1",
    "343:1",
    "344:1",
    "344:2",
    "345:1-345:3",
    "345:4-345:6",
    "345:7",
    "345:8-345:9",
    "345:10-345:12",
    "345:13-345:14",
    "345:15-345:17",
    "345:18-345:19",
    "346:1-346:3",
    "346:3",
    "346:3",
    "347",
    "348",
    "349:1-349:2",
    "349:3-349:4",
    "349:5-350:1",
    "350:2-351",
    "352:1",
    "352:2-353:1",
    "353:2-353:3",
    "354",
    "355:1",
    "355:1",
    "355:2-355:3",
    "355:4-355:5",
    "356",
    "357:1",
    "357:2-357:3",
    "358:1",
    "358:1",
    "358:2",
    "358:2-358:3",
    "358:4-358:7",
    "358:8-358:9",
    "358:10",
    "358:11",
    "358:12-358:14",
    "359",
    "360:1-360:2",
    "360:3",
    "361",
    "362:1-362:2",
    "362:3-362:4",
    "362:5-362:7",
    "362:8-362:9",
    "362:10-362:12",
    "363:1-363:2",
    "363:3-363:5",
    "363:6-363:7",
    "363:8-363:12",
    "363:13-363:15",
    "363:16-363:22",
    "363:23-363:25",
    "363:26",
    "363:26",
    "363:26-363:27",
    "363:28-363:29",
    "363:30",
    "363:31-363:33",
    "363:34-363:36",
    "364:1",
    "364:2",
    "364:3-364:5",
    "365:1-365:2",
    "365:3",
    "365:3-365:4",
    "365:5-365:8",
    "366:1-366:2",
    "366:2",
    "366:3",
    "366:4-366:5",
    "366:6-366:8",
    "366:9-366:10",
    "366:11-366:14",
    "366:15-367:1",
    "367:1",
    "368:1-368:2",
    "368:3-368:5",
    "369",
    "370:1-370:2",
    "370:3",
    "370:4-370:5",
    "370:6-370:8",
    "370:8-371:1",
    "371:2-371:3",
    "371:4-371:5",
    "371:6-372:1",
    "372:2-372:3",
    "372:4-372:5",
    "372:6-372:7",
    "372:8",
    "372:9-372:12",
    "372:13-372:16",
    "372:17-372:19",
    "373",
    "374:1",
    "374:2-374:4",
    "375:1-375:2",
    "375:3-376:1",
    "376:2-376:4",
    "377",
    "378:1-378:3",
    "378:4-379",
    "380:1-380:3",
    "380:4",
    "381:1-381:3",
    "381:4-381:7",
    "382:1",
    "382:1-382:2",
    "382:3-382:5",
    "382:6-382:9",
    "382:10-382:13",
    "382:14-382:15",
    "382:16-382:18",
    "382:19-382:20",
    "383",
    "384",
    "385",
    "386:1-386:2",
    "386:3-386:5",
    "386:6-386:7",
    "386:8-386:9",
    "387",
    "388-389",
    "390-391:1",
    "391:1",
    "391:2-392:1",
    "392:2-392:4",
    "392:5-392:8",
    "393",
    "394",
    "395-396",
    "397:1-397:4",
    "397:5-397:9",
    "397:10-397:15",
    "397:16-397:18",
    "398:1-398:4",
    "398:5-398:6",
    "398:6-398:7",
    "398:8-398:10",
    "398:11-399:4",
    "399:5-399:8",
    "399:9-399:11",
    "400",
    "401",
    "402",
    "403-404:1",
    "404:1",
    "405:1-405:4",
    "405:5-405:6",
    "405:7-405:8",
    "405:9",
    "406-407",
    "408:1",
    "408:1",
    "408:1-408:2",
    "408:3-409:1",
    "409:2-409:4",
    "409:5-409:6",
    "409:7",
    "409:8-409:10",
    "409:11",
    "409:12-410:1",
    "410:2-410:3",
    "411-412",
    "413",
    "414",
    "415:1-415:2",
    "415:3-416:1",
    "416:2",
    "416:3-416:5",
    "417",
    "418:1-418:2",
    "418:3-419",
    "420-421",
    "422:1",
    "422:2-422:3",
    "422:4-422:7",
    "423",
    "424-425:1",
    "425:2-426:1",
    "426:2",
    "426:2",
    "426:2-426:4",
    "427",
    "428:1-428:3",
    "428:4-428:5",
    "428:6-428:7",
    "428:8",
    "429:1",
    "429:2",
    "430-431:1",
    "431:2",
    "432",
    "433:1-433:3",
    "433:4-433:7",
    "433:8-433:9",
    "433:10-433:11",
    "434:1-434:3",
    "434:4",
    "435-436:1",
    "436:1",
    "436:2-436:3",
    "437:1",
    "437:2-437:4",
    "438",
    "439",
    "440:1",
    "440:2",
    "440:3-440:4",
    "441:1",
    "441:2",
    "442:1",
    "442:2",
    "442:3-442:4",
    "442:5-442:7",
    "442:8-442:9",
    "442:10-442:11",
    "443:1",
    "443:2",
    "443:3",
    "444:1",
    "444:2-444:4",
    "444:5-444:7",
    "444:7-444:8",
    "445:1",
    "445:2",
    "445:3-446:1",
    "446:2-446:4",
    "447:1",
    "447:1",
    "447:2",
    "447:3",
    "447:4",
    "447:5",
    "447:5",
    "447:5",
    "447:5",
    "447:6-447:7",
    "447:8",
    "447:9-447:10",
    "447:11",
    "447:11-447:12",
    "448:1-448:2",
    "448:3",
    "448:3",
    "448:3",
    "448:3",
    "448:3",
    "448:4",
    "448:5",
    "448:6-448:7",
    "449",
    "450:1-450:3",
    "450:4-450:6",
    "450:6",
    "450:7",
    "451:1",
    "451:1-451:2",
    "451:3",
    "451:4-451:5",
    "451:6-451:9",
    "451:10-451:11",
    "451:12",
    "451:13-451:14",
    "451:15-451:16",
    "451:17",
    "451:18",
    "451:19-451:21",
    "451:21",
    "451:22",
    "451:23-451:24",
    "451:25-451:27",
    "452:1",
    "452:1",
    "452:2",
    "452:3-452:7",
    "453:1",
    "453:2-453:3",
    "453:4",
    "453:5",
    "453:6-453:7",
    "453:8-453:9",
    "454:1-454:2",
    "454:3",
    "454:4",
    "455:1",
    "455:1-455:2",
    "455:3",
    "455:4-455:6",
    "456",
    "457:1",
    "457:1",
    "457:2",
    "458",
    "459:1",
    "459:2",
    "459:3-459:4",
    "459:4-459:6",
    "460:1",
    "460:2-460:3",
    "460:4-460:5",
    "460:6-460:7",
    "461:1",
    "461:2",
    "461:3",
    "461:4-461:5",
    "461:5",
    "461:5",
    "462:1-462:2",
    "462:3",
    "462:4-462:5",
    "462:6",
    "462:7-463:1",
    "463:2-464",
    "465:1-465:2",
    "465:3",
    "466:1-466:2",
    "466:3-466:4",
    "466:4",
    "466:4-466:5",
    "466:6-467:1",
    "467:2",
    "467:3-467:4",
    "467:5-467:8",
    "467:8",
    "467:8-467:9",
    "467:10",
    "467:11",
    "467:12",
    "467:12",
    "467:13",
    "467:14",
    "467:14",
    "467:14",
    "467:15-467:16",
    "468:1-468:3",
    "468:4",
    "468:5-468:10",
    "469",
    "470",
    "471:1",
    "471:2-471:3",
    "472:1-472:4",
    "472:5-472:7",
    "472:8-472:9",
    "472:10-472:16",
    "473:1",
    "473:2-473:3",
    "473:4",
    "473:5",
    "473:5",
    "473:6",
    "473:7-474",
    "475:1",
    "475:1",
    "475:2-475:4",
    "475:5-475:7",
    "476",
    "477",
    "478-479:1",
    "479:1-480:1",
    "480-482",
    "482:1",
    "482:1",
    "483",
    "484-485",
    "486",
    "487:1",
    "487:2-487:4",
    "488",
    "489:1",
    "489:1",
    "489:2",
    "489:3-489:4",
    "489:5-489:7",
    "489:8-489:9",
    "489:10",
    "490:1-490:5",
    "490:6-490:9",
    "491-492",
    "493:1-493:2",
    "493:3-493:4",
    "494:1",
    "494:2-494:3",
    "494:3",
    "495:1",
    "495:2-495:4",
    "495:4",
    "496:1-496:2",
    "496:3",
    "497:1-497:2",
    "497:3-497:5",
    "497:6-497:7",
    "497:8-497:11",
    "497:12-497:15",
    "497:16-497:17",
    "498:1-498:3",
    "498:4-498:5",
    "498:6",
    "498:7-498:8",
    "498:9-498:10",
    "498:11-498:13",
    "498:14-498:15",
    "498:16",
    "498:18",
    "498:19-499:2",
    "499:3-499:4",
    "499:5-500:1",
    "500:2-500:3",
    "500:4-500:5",
    "500:6",
    "501:1-501:3",
    "501:4-501:6",
    "501:7",
    "502:1-502:2",
    "502:3-502:4",
    "503:1",
    "503:1-504:1",
    "504:1-504:2",
    "504:3-504:4",
    "505:1",
    "505:1",
    "506:1-506:2",
    "506:3",
    "506:3-506:4",
    "506:5-506:9",
    "507:1-507:2",
    "507:3-507:4",
    "507:4",
    "507:5-507:6",
    "507:7",
    "508-509:1",
    "509:1-509:2",
    "509:3-509:5",
    "509:6-510:1",
    "510:2-510:3",
    "510:4-510:7",
    "510:8-511:1",
    "511:2",
    "511:2-511:3",
    "511:4",
    "512:1",
    "512:1-512:2",
    "512:3-513:2",
    "513:3-513:5",
    "513:6-513:7",
    "513:8-514:1",
    "514:2",
    "514:3",
    "514:4-514:5",
    "514:6-514:7",
    "514:8-514:11"
  ]
};

// node_modules/@hebcal/learning/dist/esm/dirshuDafHalachaBase.js
var startDate2 = new Date(2022, 1, 20);
var dirshuDafHalachaStart = greg2abs(startDate2);
var readings = dirshuDafHalacha_json_default.readings;
var amudFrom = dirshuDafHalacha_json_default.amud.from;
var amudVolumes = dirshuDafHalacha_json_default.amud.volumes;
var amudExtra = Object.entries(dirshuDafHalacha_json_default.amud.extra).map(([idx, n]) => [
  Number(idx),
  n
]);
var week0 = dirshuDafHalachaStart - dirshuDafHalachaStart % 7;
var startOrdinal = dirshuDafHalachaStart - week0;
function ordinal(abs) {
  const n = abs - week0;
  const week = Math.floor(n / 7);
  return week * 5 + (n - week * 7);
}
function learningDayAbs(n) {
  return week0 + Math.floor(n / 5) * 7 + n % 5;
}
var dirshuDafHalachaEnd = learningDayAbs(readings.length - 1 + startOrdinal);
function splitReading(str) {
  const idx = str.indexOf("-");
  return idx === -1 ? [str, void 0] : [str.substring(0, idx), str.substring(idx + 1)];
}
function amudFor(idx) {
  if (idx < amudFrom) {
    return {};
  }
  let volStart = amudVolumes[0];
  for (const v of amudVolumes) {
    if (v > idx)
      break;
    volStart = v;
  }
  let n = idx - volStart;
  for (const [at, count] of amudExtra) {
    if (at >= volStart && at < idx)
      n += count;
  }
  return { daf: 2 + Math.floor(n / 2), side: n % 2 === 0 ? "a" : "b" };
}
function dirshuDafHalacha(date) {
  const cday = getAbsDate(date);
  checkTooEarly(cday, dirshuDafHalachaStart, "Daf HaYomi B'Halacha");
  const dow = cday % 7;
  if (dow < 5) {
    const idx = ordinal(cday) - startOrdinal;
    if (idx >= readings.length) {
      return null;
    }
    const [b2, e2] = splitReading(readings[idx]);
    return { b: b2, e: e2, review: false, ...amudFor(idx) };
  }
  const first = ordinal(cday - dow) - startOrdinal;
  const last = first + 4;
  if (first < 0 || last >= readings.length) {
    return null;
  }
  const [b] = splitReading(readings[first]);
  const [lastB, lastE] = splitReading(readings[last]);
  const e = lastE ?? lastB;
  return { b, e: e === b ? void 0 : e, review: true };
}

// node_modules/@hebcal/learning/dist/esm/DirshuDafHalachaEvent.js
var BOOK_NAME = "Mishnah Berurah";
var PROGRAM_NAME = "Daf HaYomi B'Halacha";
var SEFARIA_BOOK = "Shulchan Arukh, Orach Chayim";
function gematriyaRef(ref) {
  return ref.split(":").map(gematriyaNN).join(":");
}
function renderRange(reading, hebrew) {
  const { b, e } = reading;
  if (!hebrew) {
    return e ? formatBeginEndRange(b, e) : b;
  }
  const begin = gematriyaRef(b);
  if (!e) {
    return begin;
  }
  const p1 = b.split(":");
  const p2 = e.split(":");
  const end = p1[0] === p2[0] && p2.length > 1 ? gematriyaNN(p2[1]) : gematriyaRef(e);
  return begin + "-" + end;
}
var DirshuDafHalachaEvent = class extends DailyLearningEvent {
  reading;
  get category() {
    return PROGRAM_NAME;
  }
  constructor(date, reading) {
    const range2 = renderRange(reading, false);
    const chazarah = reading.review ? "Chazarah " : "";
    super(date, `${chazarah}${BOOK_NAME} ${range2}`);
    this.reading = reading;
  }
  /**
   * Returns the name with "Daf HaYomi B'Halacha: " prefix
   * (e.g. "Daf HaYomi B'Halacha: Mishnah Berurah 345:1-3").
   * @param [locale] Optional locale name (defaults to empty locale).
   */
  render(locale) {
    return Locale.gettext(PROGRAM_NAME, locale) + ": " + this.renderBrief(locale);
  }
  /**
   * Returns the book name and reference without the program name
   * (e.g. "Mishnah Berurah 345:1-3", or "Chazarah Mishnah Berurah 345:1-346:3"
   * on the Friday and Shabbat review days).
   * @param [locale] Optional locale name (defaults to empty locale).
   */
  renderBrief(locale) {
    const reading = this.reading;
    const prefix = reading.review ? Locale.gettext("Chazarah", locale) + " " : "";
    const book = Locale.gettext(BOOK_NAME, locale);
    return prefix + book + " " + renderRange(reading, Locale.isHebrewLocale(locale));
  }
  /**
   * Returns a link to sefaria.org for the Shulchan Arukh, Orach Chayim
   * siman and se'if covered by this reading.
   */
  url() {
    const { b, e } = this.reading;
    const wholeSiman = b.indexOf(":") === -1 || e && e.indexOf(":") === -1;
    const range2 = e && !wholeSiman ? formatBeginEndRange(b, e) : b;
    return sefariaUrl(SEFARIA_BOOK, range2.replaceAll(":", "."));
  }
  getCategories() {
    return ["dirshuDafHalacha"];
  }
};

// node_modules/@hebcal/learning/dist/esm/dirshuDafHalacha.js
wrapSchedule("dirshuDafHalacha", dirshuDafHalachaStart, (hd) => {
  const reading = dirshuDafHalacha(hd);
  return reading === null ? null : new DirshuDafHalachaEvent(hd, reading);
});

// node_modules/@hebcal/learning/dist/esm/chofetzChaimBase.js
var { TISHREI: TISHREI5, CHESHVAN: CHESHVAN5, KISLEV: KISLEV4, TEVET: TEVET4, SHVAT: SHVAT4, ADAR_I: ADAR_I4, ADAR_II: ADAR_II5, NISAN: NISAN8, IYYAR: IYYAR5, SIVAN: SIVAN5, TAMUZ: TAMUZ4, AV: AV5, ELUL: ELUL4 } = months;
var startDate3 = new HDate(1, TISHREI5, 5634);
var chofetzChaimStart = startDate3.abs();
var Hakdamah = "Hakdamah";
var Psichah = "Psichah";
var Lavin = "Lavin";
var Asin = "Asin";
var Arurin = "Arurin";
var HilchosLH = "HilchosLH";
var HilchosRechilus = "HilchosRechilus";
var Tziyurim = "Tziyurim";
var intro = "Introduction to the Laws of the Prohibition of Lashon Hara and Rechilut";
var englishNames = {
  Hakdamah: "Preface",
  Psichah: `${intro}, Opening Comments`,
  Lavin: `${intro}, Negative Commandments`,
  Asin: `${intro}, Positive Commandments`,
  Arurin: `${intro}, Curses`,
  HilchosLH: "Part One, The Prohibition Against Lashon Hara",
  HilchosRechilus: "Part Two, The Prohibition Against Rechilut",
  Tziyurim: "Illustrations"
};
var simple = [
  [[1, TISHREI5, 1, SHVAT4, 1, SIVAN5], Hakdamah, 1, 4, "\u05D1\u05E8\u05D5\u05DA \u05D3\u05F3", "\u05E9\u05DB\u05D9\u05E0\u05EA\u05D5 \u05D1\u05EA\u05D5\u05DB\u05E0\u05D5"],
  [[2, TISHREI5, 2, SHVAT4, 2, SIVAN5], Hakdamah, 5, 10, "\u05D5\u05DB\u05D0\u05E9\u05E8 \u05E0\u05D7\u05E4\u05E9\u05D4", "\u05DE\u05D2\u05D3\u05DC \u05D4\u05E2\u05D5\u05DF"],
  [[3, TISHREI5, 3, SHVAT4, 3, SIVAN5], Hakdamah, 11, 16, "\u05D5\u05E0\u05E8\u05D0\u05D4 \u05E4\u05E9\u05D5\u05D8", "\u05DC\u05D0\u05D9\u05DF \u05E9\u05E2\u05D5\u05E8"],
  [[4, TISHREI5, 4, SHVAT4, 4, SIVAN5], Hakdamah, 17, 22, "\u05D5\u05D0\u05D7\u05E9\u05D1\u05D4", "\u05D1\u05E4\u05E0\u05D9\u05DD \u05D4\u05E1\u05E4\u05E8"],
  [[5, TISHREI5, 5, SHVAT4, 5, SIVAN5], Hakdamah, 23, 27, "\u05E2\u05DC \u05DB\u05DF", "\u05E6\u05D3 \u05D4\u05D3\u05D9"],
  [[6, TISHREI5, 6, SHVAT4, 6, SIVAN5], Hakdamah, 28, [33, 34], "\u05D5\u05D0\u05D7\u05DC\u05D4 \u05DC\u05D4\u05E7\u05D5\u05E8\u05D0", "\u05D1\u05DE\u05D4\u05E8\u05D4 \u05D1\u05D9\u05DE\u05D9\u05E0\u05D5 \u05D0\u05DE\u05DF"],
  [[7, TISHREI5, 6, SHVAT4, 6, SIVAN5], Hakdamah, 29, 32, "\u05D5\u05D0\u05DC \u05D9\u05E4\u05DC\u05D0", "\u05DC\u05E2\u05D5\u05DF \u05DB\u05DC\u05DC"],
  [[8, TISHREI5, 7, SHVAT4, 7, SIVAN5], Psichah, 1, 4],
  [[9, TISHREI5, 8, SHVAT4, 8, SIVAN5], Psichah, 5, 11],
  [[10, TISHREI5, 9, SHVAT4, 9, SIVAN5], Lavin, 1, 2],
  [[11, TISHREI5, 10, SHVAT4, 10, SIVAN5], Lavin, 3, 4],
  [[12, TISHREI5, 11, SHVAT4, 11, SIVAN5], Lavin, 5, 6],
  [[13, TISHREI5, 12, SHVAT4, 12, SIVAN5], Lavin, 7, 9],
  [[14, TISHREI5, 13, SHVAT4, 13, SIVAN5], Lavin, 10, 11],
  [[15, TISHREI5, 14, SHVAT4, 14, SIVAN5], Lavin, 12, 13],
  [[16, TISHREI5, 15, SHVAT4, 15, SIVAN5], Lavin, 14, 15],
  [[17, TISHREI5, 16, SHVAT4, 16, SIVAN5], Lavin, 16, 17],
  [[18, TISHREI5, 17, SHVAT4, 17, SIVAN5], Asin, 1, 2],
  [[19, TISHREI5, 18, SHVAT4, 18, SIVAN5], Asin, 3, 4],
  [[20, TISHREI5, 19, SHVAT4, 19, SIVAN5], Asin, 5, 6],
  [[21, TISHREI5, 20, SHVAT4, 20, SIVAN5], Asin, 7, 8],
  [[22, TISHREI5, 21, SHVAT4, 21, SIVAN5], Asin, 9, 10],
  [[23, TISHREI5, 22, SHVAT4, 22, SIVAN5], Asin, 11, 12],
  [[24, TISHREI5, 23, SHVAT4, 23, SIVAN5], Asin, 13, 14],
  [[25, TISHREI5, 24, SHVAT4, 24, SIVAN5], Arurin],
  [[26, TISHREI5, 25, SHVAT4, 25, SIVAN5], HilchosLH, 1.1, 1.2],
  [[27, TISHREI5, 26, SHVAT4, 26, SIVAN5], HilchosLH, 1.3, 1.4],
  [[28, TISHREI5, 27, SHVAT4, 27, SIVAN5], HilchosLH, 1.5, 1.6],
  [[29, TISHREI5, 28, SHVAT4, 28, SIVAN5], HilchosLH, 1.7, 1.9],
  [[30, TISHREI5, 29, SHVAT4, 29, SIVAN5], HilchosLH, 2.1, 2.2],
  [[1, CHESHVAN5, 30, SHVAT4, 30, SIVAN5], HilchosLH, 2.3, 2.4],
  [[2, CHESHVAN5, 1, ADAR_I4, 1, TAMUZ4], HilchosLH, 2.5, 2.6],
  [[3, CHESHVAN5, 2, ADAR_I4, 2, TAMUZ4], HilchosLH, 2.7, 2.8],
  [[4, CHESHVAN5, 3, ADAR_I4, 3, TAMUZ4], HilchosLH, 2.9, "2.10"],
  [[5, CHESHVAN5, 4, ADAR_I4, 4, TAMUZ4], HilchosLH, 2.11],
  [[6, CHESHVAN5, 5, ADAR_I4, 5, TAMUZ4], HilchosLH, 2.12, 2.13],
  [[7, CHESHVAN5, 6, ADAR_I4, 6, TAMUZ4], HilchosLH, 3.1, 3.2],
  [[8, CHESHVAN5, 7, ADAR_I4, 7, TAMUZ4], HilchosLH, 3.3, 3.4],
  [[9, CHESHVAN5, 8, ADAR_I4, 8, TAMUZ4], HilchosLH, 3.5, 3.6],
  [[10, CHESHVAN5, 9, ADAR_I4, 9, TAMUZ4], HilchosLH, 3.7, 3.8],
  [[11, CHESHVAN5, 10, ADAR_I4, 10, TAMUZ4], HilchosLH, 4.1, 4.2],
  [[12, CHESHVAN5, 11, ADAR_I4, 11, TAMUZ4], HilchosLH, 4.3, 4.4],
  [[13, CHESHVAN5, 12, ADAR_I4, 12, TAMUZ4], HilchosLH, 4.5, 4.6],
  [[14, CHESHVAN5, 13, ADAR_I4, 13, TAMUZ4], HilchosLH, 4.7, 4.8],
  [[15, CHESHVAN5, 14, ADAR_I4, 14, TAMUZ4], HilchosLH, 4.9, "4.10"],
  [[16, CHESHVAN5, 15, ADAR_I4, 15, TAMUZ4], HilchosLH, 4.11],
  [[17, CHESHVAN5, 16, ADAR_I4, 16, TAMUZ4], HilchosLH, 4.12, 5.1],
  [[18, CHESHVAN5, 17, ADAR_I4, 17, TAMUZ4], HilchosLH, 5.2, 5.4],
  [[19, CHESHVAN5, 18, ADAR_I4, 18, TAMUZ4], HilchosLH, 5.5, 5.6],
  [[20, CHESHVAN5, 19, ADAR_I4, 19, TAMUZ4], HilchosLH, 5.7, 5.8],
  [[21, CHESHVAN5, 20, ADAR_I4, 20, TAMUZ4], HilchosLH, 6.1, 6.2],
  [[22, CHESHVAN5, 21, ADAR_I4, 21, TAMUZ4], HilchosLH, 6.3, 6.4],
  [[23, CHESHVAN5, 22, ADAR_I4, 22, TAMUZ4], HilchosLH, 6.5, 6.6],
  [[24, CHESHVAN5, 23, ADAR_I4, 23, TAMUZ4], HilchosLH, 6.7, 6.8],
  [[25, CHESHVAN5, 24, ADAR_I4, 24, TAMUZ4], HilchosLH, 6.9, "6.10"],
  [[26, CHESHVAN5, 25, ADAR_I4, 25, TAMUZ4], HilchosLH, 6.11, 6.12],
  [[27, CHESHVAN5, 26, ADAR_I4, 26, TAMUZ4], HilchosLH, 7.1, 7.2],
  [[28, CHESHVAN5, 27, ADAR_I4, 27, TAMUZ4], HilchosLH, 7.3, 7.4],
  [[29, CHESHVAN5, 28, ADAR_I4, 28, TAMUZ4], HilchosLH, 7.5, 7.6],
  [[30, CHESHVAN5, 29, ADAR_I4, 29, TAMUZ4], HilchosLH, 7.7, 7.8],
  [[1, KISLEV4, 1, NISAN8, 1, AV5], HilchosLH, 7.9],
  [[2, KISLEV4, 2, NISAN8, 2, AV5], HilchosLH, "7.10", 7.12],
  [[3, KISLEV4, 3, NISAN8, 3, AV5], HilchosLH, 7.13, 7.14],
  [[4, KISLEV4, 4, NISAN8, 4, AV5], HilchosLH, 8.1, 8.2],
  [[5, KISLEV4, 5, NISAN8, 5, AV5], HilchosLH, 8.3, 8.4],
  [[6, KISLEV4, 6, NISAN8, 6, AV5], HilchosLH, 8.5, 8.7],
  [[7, KISLEV4, 7, NISAN8, 7, AV5], HilchosLH, 8.8, 8.9],
  [[8, KISLEV4, 8, NISAN8, 8, AV5], HilchosLH, "8.10", 8.11],
  [[9, KISLEV4, 9, NISAN8, 9, AV5], HilchosLH, 8.12],
  [[10, KISLEV4, 10, NISAN8, 10, AV5], HilchosLH, 8.13, 8.14],
  [[11, KISLEV4, 11, NISAN8, 11, AV5], HilchosLH, 9.1, 9.2],
  [[12, KISLEV4, 12, NISAN8, 12, AV5], HilchosLH, 9.3, 9.4],
  [[13, KISLEV4, 13, NISAN8, 13, AV5], HilchosLH, 9.5, 9.6],
  [[14, KISLEV4, 14, NISAN8, 14, AV5], HilchosLH, 10.1, 10.2],
  [[15, KISLEV4, 15, NISAN8, 15, AV5], HilchosLH, 10.3, 10.4],
  [[16, KISLEV4, 16, NISAN8, 16, AV5], HilchosLH, 10.5, 10.6],
  [[17, KISLEV4, 17, NISAN8, 17, AV5], HilchosLH, 10.7, 10.8],
  [[18, KISLEV4, 18, NISAN8, 18, AV5], HilchosLH, 10.9, "10.10"],
  [[19, KISLEV4, 19, NISAN8, 19, AV5], HilchosLH, 10.11, 10.12],
  [[20, KISLEV4, 20, NISAN8, 20, AV5], HilchosLH, 10.13, 10.14],
  [[21, KISLEV4, 21, NISAN8, 21, AV5], HilchosLH, 10.15, 10.16],
  [[22, KISLEV4, 22, NISAN8, 22, AV5], HilchosLH, 10.17],
  [[23, KISLEV4, 23, NISAN8, 23, AV5], HilchosRechilus, 1.1, 1.3],
  [[24, KISLEV4, 24, NISAN8, 24, AV5], HilchosRechilus, 1.4, 1.5],
  [[25, KISLEV4, 25, NISAN8, 25, AV5], HilchosRechilus, 1.6, 1.7],
  [[26, KISLEV4, 26, NISAN8, 26, AV5], HilchosRechilus, 1.8, 1.9],
  [[27, KISLEV4, 27, NISAN8, 27, AV5], HilchosRechilus, "1.10", 1.11],
  [[28, KISLEV4, 28, NISAN8, 28, AV5], HilchosRechilus, 2.1, 2.2],
  [[29, KISLEV4, 29, NISAN8, 29, AV5], HilchosRechilus, 2.3, 2.4],
  [[30, KISLEV4, 30, NISAN8, 30, AV5], HilchosRechilus, 3.1],
  [[1, TEVET4, 1, IYYAR5, 1, ELUL4], HilchosRechilus, 3.2, 3.4],
  [[2, TEVET4, 2, IYYAR5, 2, ELUL4], HilchosRechilus, 4.1, 4.3],
  [[3, TEVET4, 3, IYYAR5, 3, ELUL4], HilchosRechilus, 5.1, 5.2],
  [[4, TEVET4, 4, IYYAR5, 4, ELUL4], HilchosRechilus, 5.3, 5.4],
  [[5, TEVET4, 5, IYYAR5, 5, ELUL4], HilchosRechilus, 5.5],
  [[6, TEVET4, 6, IYYAR5, 6, ELUL4], HilchosRechilus, 5.6, 5.7],
  [[7, TEVET4, 7, IYYAR5, 7, ELUL4], HilchosRechilus, 6.1, 6.2],
  [[8, TEVET4, 8, IYYAR5, 8, ELUL4], HilchosRechilus, 6.3, 6.4],
  [[9, TEVET4, 9, IYYAR5, 9, ELUL4], HilchosRechilus, 6.5, 6.7],
  [[10, TEVET4, 10, IYYAR5, 10, ELUL4], HilchosRechilus, 6.8, "6.10"],
  [[11, TEVET4, 11, IYYAR5, 11, ELUL4], HilchosRechilus, 7.1],
  [[12, TEVET4, 12, IYYAR5, 12, ELUL4], HilchosRechilus, 7.2],
  [[13, TEVET4, 13, IYYAR5, 13, ELUL4], HilchosRechilus, 7.3, 7.4],
  [[14, TEVET4, 14, IYYAR5, 14, ELUL4], HilchosRechilus, 7.5],
  [[15, TEVET4, 15, IYYAR5, 15, ELUL4], HilchosRechilus, 8.1, 8.3],
  [[16, TEVET4, 16, IYYAR5, 16, ELUL4], HilchosRechilus, 8.4, 8.5],
  [[17, TEVET4, 17, IYYAR5, 17, ELUL4], HilchosRechilus, 9.1, 9.2],
  [[18, TEVET4, 18, IYYAR5, 18, ELUL4], HilchosRechilus, 9.3, 9.4],
  [[19, TEVET4, 19, IYYAR5, 19, ELUL4], HilchosRechilus, 9.5, 9.6],
  [[20, TEVET4, 20, IYYAR5, 20, ELUL4], HilchosRechilus, 9.7, 9.9],
  [[21, TEVET4, 21, IYYAR5, 21, ELUL4], HilchosRechilus, "9.10"],
  [[22, TEVET4, 22, IYYAR5, 22, ELUL4], HilchosRechilus, 9.11, 9.12],
  [[23, TEVET4, 23, IYYAR5, 23, ELUL4], HilchosRechilus, 9.13],
  [[24, TEVET4, 24, IYYAR5, 24, ELUL4], HilchosRechilus, 9.14, 9.15],
  [[25, TEVET4, 25, IYYAR5, 25, ELUL4], Tziyurim, 1, 3],
  [[26, TEVET4, 26, IYYAR5, 26, ELUL4], Tziyurim, 4, 5],
  [[27, TEVET4, 27, IYYAR5, 27, ELUL4], Tziyurim, 6, 7],
  [[28, TEVET4, 28, IYYAR5, 28, ELUL4], Tziyurim, 8, 9],
  [[29, TEVET4, 29, IYYAR5, 29, ELUL4], Tziyurim, 10, 11]
];
var leap = [
  [[1, TISHREI5, 11, SHVAT4, 20, IYYAR5], Hakdamah, 1, 4, "\u05D1\u05E8\u05D5\u05DA \u05D3\u05F3", "\u05E9\u05DB\u05D9\u05E0\u05EA\u05D5 \u05D1\u05EA\u05D5\u05DB\u05E0\u05D5"],
  [[2, TISHREI5, 12, SHVAT4, 21, IYYAR5], Hakdamah, 5, 10, "\u05D5\u05DB\u05D0\u05E9\u05E8 \u05E0\u05D7\u05E4\u05E9\u05D4", "\u05DE\u05D2\u05D3\u05DC \u05D4\u05E2\u05D5\u05DF"],
  [[3, TISHREI5, 13, SHVAT4, 22, IYYAR5], Hakdamah, 11, 16, "\u05D5\u05E0\u05E8\u05D0\u05D4 \u05E4\u05E9\u05D5\u05D8", "\u05DC\u05D0\u05D9\u05DF \u05E9\u05E2\u05D5\u05E8"],
  [[4, TISHREI5, 14, SHVAT4, 23, IYYAR5], Hakdamah, 17, 22, "\u05D5\u05D0\u05D7\u05E9\u05D1\u05D4", "\u05D1\u05E4\u05E0\u05D9\u05DD \u05D4\u05E1\u05E4\u05E8"],
  [[5, TISHREI5, 15, SHVAT4, 24, IYYAR5], Hakdamah, 23, 27, "\u05E2\u05DC \u05DB\u05DF", "\u05E6\u05D3 \u05D4\u05D3\u05D9"],
  [[6, TISHREI5, 16, SHVAT4, 25, IYYAR5], Hakdamah, 28, [33, 34], "\u05D5\u05D0\u05D7\u05DC\u05D4 \u05DC\u05D4\u05E7\u05D5\u05E8\u05D0", "\u05D1\u05DE\u05D4\u05E8\u05D4 \u05D1\u05D9\u05DE\u05D9\u05E0\u05D5 \u05D0\u05DE\u05DF"],
  [[7, TISHREI5, 16, SHVAT4, 25, IYYAR5], Hakdamah, 29, 32, "\u05D5\u05D0\u05DC \u05D9\u05E4\u05DC\u05D0", "\u05DC\u05E2\u05D5\u05DF \u05DB\u05DC\u05DC"],
  [[8, TISHREI5, 17, SHVAT4, 26, IYYAR5], Psichah, 1, 4],
  [[9, TISHREI5, 18, SHVAT4, 27, IYYAR5], Psichah, 5, 11],
  [[10, TISHREI5, 19, SHVAT4, 28, IYYAR5], Lavin, 1, 2],
  [[11, TISHREI5, 20, SHVAT4, 29, IYYAR5], Lavin, 3, 4],
  [[12, TISHREI5, 21, SHVAT4, 1, SIVAN5], Lavin, 5, 6],
  [[13, TISHREI5, 22, SHVAT4, 2, SIVAN5], Lavin, 7, 9],
  [[14, TISHREI5, 23, SHVAT4, 3, SIVAN5], Lavin, 10, 11],
  [[15, TISHREI5, 24, SHVAT4, 4, SIVAN5], Lavin, 12, 13],
  [[16, TISHREI5, 25, SHVAT4, 5, SIVAN5], Lavin, 14, 15],
  [[17, TISHREI5, 26, SHVAT4, 6, SIVAN5], Lavin, 16, 17],
  [[18, TISHREI5, 27, SHVAT4, 7, SIVAN5], Asin, 1, 2],
  [[19, TISHREI5, 28, SHVAT4, 8, SIVAN5], Asin, 3, 4],
  [[20, TISHREI5, 29, SHVAT4, 9, SIVAN5], Asin, 5, 6],
  [[21, TISHREI5, 30, SHVAT4, 10, SIVAN5], Asin, 7, 8],
  [[22, TISHREI5, 1, ADAR_I4, 11, SIVAN5], Asin, 9, 10],
  [[23, TISHREI5, 2, ADAR_I4, 12, SIVAN5], Asin, 11, 12],
  [[24, TISHREI5, 3, ADAR_I4, 13, SIVAN5], Asin, 13, 14],
  [[25, TISHREI5, 4, ADAR_I4, 14, SIVAN5], Arurin],
  [[26, TISHREI5, 5, ADAR_I4, 15, SIVAN5], HilchosLH, 1.1, 1.2],
  [[27, TISHREI5, 6, ADAR_I4, 16, SIVAN5], HilchosLH, 1.3, 1.4],
  [[28, TISHREI5, 7, ADAR_I4, 17, SIVAN5], HilchosLH, 1.5, 1.6],
  [[29, TISHREI5, 8, ADAR_I4, 18, SIVAN5], HilchosLH, 1.7, 1.9],
  [[30, TISHREI5, 9, ADAR_I4, 19, SIVAN5], HilchosLH, 2.1, 2.2],
  [[1, CHESHVAN5, 10, ADAR_I4, 20, SIVAN5], HilchosLH, 2.3, 2.4],
  [[2, CHESHVAN5, 11, ADAR_I4, 21, SIVAN5], HilchosLH, 2.5, 2.6],
  [[3, CHESHVAN5, 12, ADAR_I4, 22, SIVAN5], HilchosLH, 2.7, 2.8],
  [[4, CHESHVAN5, 13, ADAR_I4, 23, SIVAN5], HilchosLH, 2.9, "2.10"],
  [[5, CHESHVAN5, 14, ADAR_I4, 24, SIVAN5], HilchosLH, 2.11],
  [[6, CHESHVAN5, 15, ADAR_I4, 25, SIVAN5], HilchosLH, 2.12, 2.13],
  [[7, CHESHVAN5, 16, ADAR_I4, 26, SIVAN5], HilchosLH, 3.1, 3.2],
  [[8, CHESHVAN5, 17, ADAR_I4, 27, SIVAN5], HilchosLH, 3.3, 3.4],
  [[9, CHESHVAN5, 18, ADAR_I4, 28, SIVAN5], HilchosLH, 3.5, 3.6],
  [[10, CHESHVAN5, 19, ADAR_I4, 29, SIVAN5], HilchosLH, 3.7, 3.8],
  [[11, CHESHVAN5, 20, ADAR_I4, 30, SIVAN5], HilchosLH, 4.1, 4.2],
  [[12, CHESHVAN5, 21, ADAR_I4, 1, TAMUZ4], HilchosLH, 4.3, 4.4],
  [[13, CHESHVAN5, 22, ADAR_I4, 2, TAMUZ4], HilchosLH, 4.5, 4.6],
  [[14, CHESHVAN5, 23, ADAR_I4, 3, TAMUZ4], HilchosLH, 4.7, 4.8],
  [[15, CHESHVAN5, 24, ADAR_I4, 4, TAMUZ4], HilchosLH, 4.9, "4.10"],
  [[16, CHESHVAN5, 25, ADAR_I4, 5, TAMUZ4], HilchosLH, 4.11],
  [[17, CHESHVAN5, 26, ADAR_I4, 6, TAMUZ4], HilchosLH, 4.12, 4.12],
  [[18, CHESHVAN5, 27, ADAR_I4, 7, TAMUZ4], HilchosLH, 5.1, 5.1],
  [[19, CHESHVAN5, 28, ADAR_I4, 8, TAMUZ4], HilchosLH, 5.2, 5.2],
  [[20, CHESHVAN5, 29, ADAR_I4, 9, TAMUZ4], HilchosLH, 5.3, 5.4],
  [[21, CHESHVAN5, 30, ADAR_I4, 10, TAMUZ4], HilchosLH, 5.5, 5.6],
  [[22, CHESHVAN5, 1, ADAR_II5, 11, TAMUZ4], HilchosLH, 5.7, 5.8],
  [[23, CHESHVAN5, 2, ADAR_II5, 12, TAMUZ4], HilchosLH, 6.1, 6.2],
  [[24, CHESHVAN5, 3, ADAR_II5, 13, TAMUZ4], HilchosLH, 6.3, 6.4],
  [[25, CHESHVAN5, 4, ADAR_II5, 14, TAMUZ4], HilchosLH, 6.5, 6.6],
  [[26, CHESHVAN5, 5, ADAR_II5, 15, TAMUZ4], HilchosLH, 6.7, 6.8],
  [[27, CHESHVAN5, 6, ADAR_II5, 16, TAMUZ4], HilchosLH, 6.9, "6.10"],
  [[28, CHESHVAN5, 7, ADAR_II5, 17, TAMUZ4], HilchosLH, 6.11, 6.12],
  [[29, CHESHVAN5, 8, ADAR_II5, 18, TAMUZ4], HilchosLH, 7.1, 7.2],
  [[30, CHESHVAN5, 9, ADAR_II5, 19, TAMUZ4], HilchosLH, 7.3, 7.4],
  [[1, KISLEV4, 10, ADAR_II5, 20, TAMUZ4], HilchosLH, 7.5, 7.6],
  [[2, KISLEV4, 11, ADAR_II5, 21, TAMUZ4], HilchosLH, 7.7, 7.8],
  [[3, KISLEV4, 12, ADAR_II5, 22, TAMUZ4], HilchosLH, 7.9],
  [[4, KISLEV4, 13, ADAR_II5, 23, TAMUZ4], HilchosLH, "7.10"],
  [[5, KISLEV4, 14, ADAR_II5, 24, TAMUZ4], HilchosLH, 7.11, 7.12],
  [[6, KISLEV4, 15, ADAR_II5, 25, TAMUZ4], HilchosLH, 7.13, 7.14],
  [[7, KISLEV4, 16, ADAR_II5, 26, TAMUZ4], HilchosLH, 8.1, 8.2],
  [[8, KISLEV4, 17, ADAR_II5, 27, TAMUZ4], HilchosLH, 8.3, 8.4],
  [[9, KISLEV4, 18, ADAR_II5, 28, TAMUZ4], HilchosLH, 8.5, 8.5],
  [[10, KISLEV4, 19, ADAR_II5, 29, TAMUZ4], HilchosLH, 8.6, 8.7],
  [[11, KISLEV4, 20, ADAR_II5, 1, AV5], HilchosLH, 8.8, 8.9],
  [[12, KISLEV4, 21, ADAR_II5, 2, AV5], HilchosLH, "8.10", 8.11],
  [[13, KISLEV4, 22, ADAR_II5, 3, AV5], HilchosLH, 8.12],
  [[14, KISLEV4, 23, ADAR_II5, 4, AV5], HilchosLH, 8.13, 8.14],
  [[15, KISLEV4, 24, ADAR_II5, 5, AV5], HilchosLH, 9.1, 9.2],
  [[16, KISLEV4, 25, ADAR_II5, 6, AV5], HilchosLH, 9.3, 9.4],
  [[17, KISLEV4, 26, ADAR_II5, 7, AV5], HilchosLH, 9.5, 9.6],
  [[18, KISLEV4, 27, ADAR_II5, 8, AV5], HilchosLH, 10.1, 10.2],
  [[19, KISLEV4, 28, ADAR_II5, 9, AV5], HilchosLH, 10.3, 10.3],
  [[20, KISLEV4, 29, ADAR_II5, 10, AV5], HilchosLH, 10.4, 10.4],
  [[21, KISLEV4, 1, NISAN8, 11, AV5], HilchosLH, 10.5, 10.6],
  [[22, KISLEV4, 2, NISAN8, 12, AV5], HilchosLH, 10.7, 10.8],
  [[23, KISLEV4, 3, NISAN8, 13, AV5], HilchosLH, 10.9, "10.10"],
  [[24, KISLEV4, 4, NISAN8, 14, AV5], HilchosLH, 10.11, 10.12],
  [[25, KISLEV4, 5, NISAN8, 15, AV5], HilchosLH, 10.13, 10.13],
  [[26, KISLEV4, 6, NISAN8, 16, AV5], HilchosLH, 10.14, 10.14],
  [[27, KISLEV4, 7, NISAN8, 17, AV5], HilchosLH, 10.15, 10.16],
  [[28, KISLEV4, 8, NISAN8, 18, AV5], HilchosLH, 10.17],
  [[29, KISLEV4, 9, NISAN8, 19, AV5], HilchosRechilus, 1.1, 1.2],
  [[30, KISLEV4, 10, NISAN8, 20, AV5], HilchosRechilus, 1.3, 1.3],
  [[1, TEVET4, 11, NISAN8, 21, AV5], HilchosRechilus, 1.4, 1.5],
  [[2, TEVET4, 12, NISAN8, 22, AV5], HilchosRechilus, 1.6, 1.7],
  [[3, TEVET4, 13, NISAN8, 23, AV5], HilchosRechilus, 1.8, 1.9],
  [[4, TEVET4, 14, NISAN8, 24, AV5], HilchosRechilus, "1.10", 1.11],
  [[5, TEVET4, 15, NISAN8, 25, AV5], HilchosRechilus, 2.1, 2.2],
  [[6, TEVET4, 16, NISAN8, 26, AV5], HilchosRechilus, 2.3, 2.4],
  [[7, TEVET4, 17, NISAN8, 27, AV5], HilchosRechilus, 3.1],
  [[8, TEVET4, 18, NISAN8, 28, AV5], HilchosRechilus, 3.2, 3.4],
  [[9, TEVET4, 19, NISAN8, 29, AV5], HilchosRechilus, 4.1, 4.3],
  [[10, TEVET4, 20, NISAN8, 30, AV5], HilchosRechilus, 5.1, 5.2],
  [[11, TEVET4, 21, NISAN8, 1, ELUL4], HilchosRechilus, 5.3, 5.4],
  [[12, TEVET4, 22, NISAN8, 2, ELUL4], HilchosRechilus, 5.5],
  [[13, TEVET4, 23, NISAN8, 3, ELUL4], HilchosRechilus, 5.6, 5.7],
  [[14, TEVET4, 24, NISAN8, 4, ELUL4], HilchosRechilus, 6.1, 6.2],
  [[15, TEVET4, 25, NISAN8, 5, ELUL4], HilchosRechilus, 6.3, 6.4],
  [[16, TEVET4, 26, NISAN8, 6, ELUL4], HilchosRechilus, 6.5, 6.6],
  [[17, TEVET4, 27, NISAN8, 7, ELUL4], HilchosRechilus, 6.7, 6.7],
  [[18, TEVET4, 28, NISAN8, 8, ELUL4], HilchosRechilus, 6.8, 6.9],
  [[19, TEVET4, 29, NISAN8, 9, ELUL4], HilchosRechilus, "6.10"],
  [[20, TEVET4, 30, NISAN8, 10, ELUL4], HilchosRechilus, 7.1],
  [[21, TEVET4, 1, IYYAR5, 11, ELUL4], HilchosRechilus, 7.2],
  [[22, TEVET4, 2, IYYAR5, 12, ELUL4], HilchosRechilus, 7.3, 7.4],
  [[23, TEVET4, 3, IYYAR5, 13, ELUL4], HilchosRechilus, 7.5],
  [[24, TEVET4, 4, IYYAR5, 14, ELUL4], HilchosRechilus, 8.1, 8.3],
  [[25, TEVET4, 5, IYYAR5, 15, ELUL4], HilchosRechilus, 8.4, 8.5],
  [[26, TEVET4, 6, IYYAR5, 16, ELUL4], HilchosRechilus, 9.1, 9.2],
  [[27, TEVET4, 7, IYYAR5, 17, ELUL4], HilchosRechilus, 9.3, 9.4],
  [[28, TEVET4, 8, IYYAR5, 18, ELUL4], HilchosRechilus, 9.5, 9.6],
  [[29, TEVET4, 9, IYYAR5, 19, ELUL4], HilchosRechilus, 9.7, 9.9],
  [[1, SHVAT4, 10, IYYAR5, 20, ELUL4], HilchosRechilus, "9.10"],
  [[2, SHVAT4, 11, IYYAR5, 21, ELUL4], HilchosRechilus, 9.11, 9.12],
  [[3, SHVAT4, 12, IYYAR5, 22, ELUL4], HilchosRechilus, 9.13],
  [[4, SHVAT4, 13, IYYAR5, 23, ELUL4], HilchosRechilus, 9.14, 9.15],
  [[5, SHVAT4, 14, IYYAR5, 24, ELUL4], Tziyurim, 1, 2],
  [[6, SHVAT4, 15, IYYAR5, 25, ELUL4], Tziyurim, 3, 3],
  [[7, SHVAT4, 16, IYYAR5, 26, ELUL4], Tziyurim, 4, 5],
  [[8, SHVAT4, 17, IYYAR5, 27, ELUL4], Tziyurim, 6, 7],
  [[9, SHVAT4, 18, IYYAR5, 28, ELUL4], Tziyurim, 8, 9],
  [[10, SHVAT4, 19, IYYAR5, 29, ELUL4], Tziyurim, 10, 11]
];
function chofetzChaim(hdate) {
  if (!HDate.isHDate(hdate)) {
    throw new TypeError(`Invalid date: ${hdate}`);
  }
  const cday = hdate.abs();
  if (cday < chofetzChaimStart) {
    throw new RangeError(`Date ${hdate} too early; Sefer Chofetz Chaim cycle began on ${startDate3}`);
  }
  const readings2 = hdate.isLeapYear() ? leap : simple;
  const day = hdate.getDate();
  const month = hdate.getMonth();
  const result = lookupReading(readings2, day, month);
  const year = hdate.getFullYear();
  if (day === 29 && (month === KISLEV4 && shortKislev(year) || month === CHESHVAN5 && !longCheshvan(year))) {
    const extra = lookupReading(readings2, 30, month);
    result.e = extra.e;
  }
  return result;
}
function lookupReading(readings2, day, month) {
  let k = "";
  let b = 0;
  let e = 0;
  let textBegin = "";
  let textEnd = "";
  for (const reading of readings2) {
    const dates = reading[0];
    for (let i = 0; i < dates.length; i += 2) {
      const dd = dates[i];
      const mm = dates[i + 1];
      if (dd === day && mm === month) {
        if (!k) {
          k = reading[1];
          b = reading[2];
          if (typeof reading[4] === "string") {
            textBegin = reading[4];
          }
        }
        if (Array.isArray(e)) {
          e = e[e.length - 1];
        } else {
          e = reading[3];
        }
        if (typeof reading[5] === "string") {
          textEnd = reading[5];
        }
      }
    }
  }
  const result = { k, b, e };
  if (textBegin) {
    result.textBegin = textBegin;
  }
  if (textEnd) {
    result.textEnd = textEnd;
  }
  return result;
}
function formatReadingPages(reading) {
  let str = "";
  if (reading.b !== void 0) {
    str += " " + reading.b;
    if (Array.isArray(reading.e)) {
      str += ", " + reading.e.join(", ");
    } else if (reading.e !== void 0 && reading.e !== reading.b) {
      str += "-" + reading.e;
    }
  }
  return str;
}

// node_modules/@hebcal/learning/dist/esm/ChofetzChaimEvent.js
var ChofetzChaimEvent = class extends DailyLearningEvent {
  reading;
  get category() {
    return "Chofetz Chaim";
  }
  constructor(date, reading) {
    const desc = reading.k + formatReadingPages(reading);
    super(date, desc);
    this.reading = reading;
    this.memo = this.render("memo");
  }
  /**
   * Returns name of reading
   * @param [locale] Optional locale name (defaults to empty locale).
   */
  renderBrief(locale) {
    const reading = this.reading;
    const book = reading.k;
    const book2 = book.replace("Hilchos", "Hilchos ");
    let name = locale === "memo" ? englishNames[book] : Locale.gettext(book2, locale);
    name += formatReadingPages(reading);
    return name;
  }
  /**
   * Returns name of reading
   * @param [locale] Optional locale name (defaults to empty locale).
   */
  render(locale) {
    const str = this.renderBrief(locale);
    const reading = this.reading;
    if (typeof reading.textBegin === "string") {
      return str + " " + reading.textBegin + " - " + reading.textEnd;
    } else {
      return str;
    }
  }
  /**
   * Returns a link to sefaria.org
   *  e.g. https://www.sefaria.org/Chofetz_Chaim%2C_Part_One%2C_The_Prohibition_Against_Lashon_Hara%2C_Principle_7.7
   */
  url() {
    const reading = this.reading;
    const book = reading.k;
    let name = "Chofetz Chaim, " + englishNames[book];
    let separator = ".";
    if (book === HilchosLH || book === HilchosRechilus) {
      name += ", Principle";
      separator = "_";
    } else if (book === Tziyurim) {
      name += ", Illustration";
      separator = "_";
    }
    if (reading.b !== void 0) {
      name += separator + reading.b;
    }
    const urlName = encodeURIComponent(name.replaceAll(" ", "_"));
    return `https://www.sefaria.org/${urlName}?lang=bi`;
  }
  getCategories() {
    return ["chofetzChaim"];
  }
};

// node_modules/@hebcal/learning/dist/esm/chofetzChaim.js
wrapSchedule("chofetzChaim", chofetzChaimStart, (hd) => new ChofetzChaimEvent(hd, chofetzChaim(hd)));

// node_modules/@hebcal/learning/dist/esm/DafPage.js
var DafPage = class {
  name;
  blatt;
  cycle;
  /**
   * Initializes a daf yomi instance
   */
  constructor(name, blatt, cycle) {
    this.name = name;
    this.blatt = blatt;
    this.cycle = cycle;
  }
  getBlatt() {
    return this.blatt;
  }
  getName() {
    return this.name;
  }
  /**
   * Formats (with translation) the dafyomi result as a string like "Pesachim 34"
   * @param [locale] Optional locale name (defaults to empty locale).
   */
  render(locale) {
    const { name, blatt } = this;
    if (Locale.isHebrewLocale(locale)) {
      return Locale.gettext(name, locale) + " \u05D3\u05E3 " + gematriya(blatt);
    }
    return Locale.gettext(name, locale) + " " + blatt;
  }
};

// node_modules/@hebcal/learning/dist/esm/bavli.json.js
var bavli_json_default = {
  "Berachot": 64,
  "Shabbat": 157,
  "Eruvin": 105,
  "Pesachim": 121,
  "Shekalim": 22,
  "Yoma": 88,
  "Sukkah": 56,
  "Beitzah": 40,
  "Rosh Hashana": 35,
  "Taanit": 31,
  "Megillah": 32,
  "Moed Katan": 29,
  "Chagigah": 27,
  "Yevamot": 122,
  "Ketubot": 112,
  "Nedarim": 91,
  "Nazir": 66,
  "Sotah": 49,
  "Gitin": 90,
  "Kiddushin": 82,
  "Baba Kamma": 119,
  "Baba Metzia": 119,
  "Baba Batra": 176,
  "Sanhedrin": 113,
  "Makkot": 24,
  "Shevuot": 49,
  "Avodah Zarah": 76,
  "Horayot": 14,
  "Zevachim": 120,
  "Menachot": 110,
  "Chullin": 142,
  "Bechorot": 61,
  "Arachin": 34,
  "Temurah": 34,
  "Keritot": 28,
  "Meilah": 22,
  "Kinnim": 4,
  "Tamid": 9,
  "Midot": 5,
  "Niddah": 73
};

// node_modules/@hebcal/learning/dist/esm/dafYomiBase.js
var TRACTATE_NAMES = Object.keys(bavli_json_default);
var TRACTATE_LAST_DAF = Object.values(bavli_json_default);
var TRACTATE_COUNT = TRACTATE_LAST_DAF.length;
var SHEKALIM_INDEX = 4;
var SHEKALIM_OLD_LAST_DAF = 13;
var LAST_DAF_OLD = [...TRACTATE_LAST_DAF];
LAST_DAF_OLD[SHEKALIM_INDEX] = SHEKALIM_OLD_LAST_DAF;
var DAF_OFFSETS = {
  36: 21,
  // Kinnim starts at 23
  37: 24,
  // Tamid starts at 26
  38: 32
  // Midos starts at 34
};
var oldStart = greg2abs(new Date(1923, 8, 11));
var newStart = greg2abs(new Date(1975, 5, 24));
var OLD_CYCLE_LENGTH = 2702;
var NEW_CYCLE_LENGTH = 2711;
var FIRST_NEW_CYCLE = 8;
function calculateDaf(date) {
  const absolute = getAbsDate(date);
  checkTooEarly(absolute, oldStart, "Daf Yomi");
  let cycle;
  let dayInCycle;
  if (absolute >= newStart) {
    const elapsed = absolute - newStart;
    cycle = FIRST_NEW_CYCLE + Math.floor(elapsed / NEW_CYCLE_LENGTH);
    dayInCycle = elapsed % NEW_CYCLE_LENGTH;
  } else {
    const elapsed = absolute - oldStart;
    cycle = 1 + Math.floor(elapsed / OLD_CYCLE_LENGTH);
    dayInCycle = elapsed % OLD_CYCLE_LENGTH;
  }
  const lastDaf = cycle < FIRST_NEW_CYCLE ? LAST_DAF_OLD : TRACTATE_LAST_DAF;
  let daysSoFar = 0;
  for (let index = 0; index < TRACTATE_COUNT; index++) {
    daysSoFar += lastDaf[index] - 1;
    if (dayInCycle < daysSoFar) {
      const daf = lastDaf[index] + 1 - (daysSoFar - dayInCycle) + (DAF_OFFSETS[index] ?? 0);
      const tractate = TRACTATE_NAMES[index];
      return new DafPage(tractate, daf, cycle);
    }
  }
  throw new Error("Daf Yomi calculation fell through; masechta table is inconsistent.");
}
var DafYomi = class extends DafPage {
  /**
   * Computes the Daf Yomi for the given date.
   * @param date - Hebrew date, Gregorian `Date`, or absolute (R.D.)
   *   day number.
   */
  constructor(date) {
    const d2 = calculateDaf(date);
    super(d2.name, d2.blatt, d2.cycle);
  }
};

// node_modules/@hebcal/learning/dist/esm/dafWeeklyBase.js
var startDate4 = new Date(2005, 2, 6);
var dafWeeklyStart = greg2abs(startDate4);
var numDays = NEW_CYCLE_LENGTH * 7;
function dafWeekly(date) {
  const abs = getAbsDate(date);
  checkTooEarly(abs, dafWeeklyStart, "Daf-a-Week");
  const dayNum = (abs - dafWeeklyStart) % numDays;
  const weekNum = Math.trunc(dayNum / 7);
  let weeksSoFar = 0;
  for (let index = 0; index < TRACTATE_COUNT; index++) {
    weeksSoFar += TRACTATE_LAST_DAF[index] - 1;
    if (weekNum < weeksSoFar) {
      const daf = TRACTATE_LAST_DAF[index] + 1 - (weeksSoFar - weekNum) + (DAF_OFFSETS[index] ?? 0);
      const tractate = TRACTATE_NAMES[index];
      return new DafPage(tractate, daf);
    }
  }
  throw new Error("dafWeekly calculation fell through; masechta table is inconsistent.");
}

// node_modules/@hebcal/learning/dist/esm/DafWeeklyEvent.js
var DafWeeklyEvent = class extends DafPageEvent {
  get category() {
    return "Daf Weekly";
  }
  constructor(date, daf) {
    super(date, daf, flags.DAILY_LEARNING);
  }
  getCategories() {
    return ["dafWeekly"];
  }
};

// node_modules/@hebcal/learning/dist/esm/dafWeekly.js
wrapSchedule("dafWeekly", dafWeeklyStart, (hd) => new DafWeeklyEvent(hd, dafWeekly(hd)));
wrapSchedule("dafWeeklySunday", dafWeeklyStart, (hd) => hd.getDay() === 0 ? new DafWeeklyEvent(hd, dafWeekly(hd)) : null);

// node_modules/@hebcal/learning/dist/esm/DafYomiEvent.js
var DafYomiEvent = class extends DafPageEvent {
  get category() {
    return "Daf Yomi";
  }
  constructor(date) {
    const daf = new DafYomi(date);
    super(date, daf, flags.DAF_YOMI);
  }
  /**
   * Returns Daf Yomi name including the 'Daf Yomi: ' prefix (e.g. "Daf Yomi: Pesachim 107").
   * @param [locale] Optional locale name (defaults to empty locale).
   */
  render(locale) {
    return Locale.gettext("Daf Yomi", locale) + ": " + this.daf.render(locale);
  }
  getCategories() {
    return ["dafyomi"];
  }
};

// node_modules/@hebcal/learning/dist/esm/dafYomi.js
wrapSchedule("dafYomi", oldStart, (hd) => new DafYomiEvent(hd));

// node_modules/@hebcal/learning/dist/esm/kitzurSa.json.js
var kitzurSa_json_default = {
  "Tishrei": [
    "133:17-133:21",
    "133:22-133:26",
    "133:27-4:1",
    "134:2-134:6",
    "134:7-134:12",
    "134:13-135:2",
    "135:3-135:6",
    "135:7-135:12",
    "135:13-135:E",
    "136:1-136:2",
    "136:3-136:E",
    "137:1-137:7",
    "137:8-138:1",
    "138:2-138:E",
    "98:1-98:7",
    "98:8-98:13",
    "98:14-98:22",
    "98:33-98:32",
    "98:33-99:2",
    "99:3-100:3",
    "100:5-100:10",
    "100:11-100:16",
    "100:17-100:E",
    "1:1-1:4",
    "1:5-2:4",
    "2:5-3:1",
    "3:2-3:E",
    "4:1-5:1",
    "5:2-5:8",
    "5:9-6:16"
  ],
  "Cheshvan": [
    "6:17-6:3",
    "6:4-6:9",
    "6:10-7:E",
    "8:1-8:5",
    "8:6-9:3",
    "9:4-9:9",
    "9:10-9:13",
    "9:14-9:E",
    "10:1-10:3",
    "10:4-10:12",
    "10:13-10:19",
    "10:20-10:E",
    "11:1-11:11",
    "11:12-11:20",
    "11:21-12:4",
    "12:5-12:10",
    "12:11-13:1",
    "13:2-14:3",
    "14:4-14:E",
    "15:1-15:6",
    "15:7-15:E",
    "16:1-16:E",
    "17:1-17:7",
    "17:8-18:2",
    "18:3-18:9",
    "18:10-18:14",
    "18:15-18:E",
    "19:1-19:7",
    "19:8-19:13"
  ],
  "Kislev": [
    "19:14-20:7",
    "20:8-21:2",
    "21:3-21:8",
    "21:9-22:E",
    "23:1-23:9",
    "23:10-23:15",
    "23:16-23:22",
    "23:23-23:E",
    "24:1-24:6",
    "24:7-24:E",
    "25:1-26:2",
    "26:3-26:12",
    "26:13-26:21",
    "26:22-27:E",
    "28:1-28:10",
    "28:10-29:3",
    "29:4-29:10",
    "29:11-29:17",
    "29:18-30:3",
    "30:4-31:1",
    "31:2-32:1",
    "32:2-32:7",
    "32:8-32:18",
    "32:16-32:22",
    "139:1-139:4",
    "139:5-139:11",
    "139:12-139:19",
    "139:20-139:E",
    "32:23-32:E",
    "33:1-33:6"
  ],
  "Tevet": [
    "33:7-33:E",
    "34:1-34:4",
    "34:5-34:13",
    "34:14-35:7",
    "35:8-36:10",
    "36:11-36:26",
    "36:27-37:9",
    "37:10-38:8",
    "38:9-39:1",
    "121:1-121:5",
    "39:2-40:4",
    "40:5-40:13",
    "40:14-40:E",
    "41:1-41:7",
    "41:8-42:5",
    "42:6-42:19",
    "42:20-43:3",
    "43:4-44:4",
    "44:5-44:13",
    "44:14-45:2",
    "45:3-45:8",
    "45:9-45:16",
    "45:17-46:3",
    "46:4-46:16",
    "46:17-46:29",
    "46:30-46:40",
    "46:41-47:7",
    "47:8-47:21",
    "47:22-48:5"
  ],
  "Sh'vat": [
    "48:6-48:E",
    "49:1-49:6",
    "49:7-50:2",
    "50:3-50:10",
    "50:11-51:1",
    "51:2-51:7",
    "51:8-51:E",
    "52:1-52:7",
    "52:8-52:15",
    "52:16-53:2",
    "53:3-54:3",
    "54:4-55:1",
    "55:2-56:5",
    "56:6-57:5",
    "57:6-58:7",
    "58:8-59:1",
    "59:2-59:8",
    "59:9-59:19",
    "59:20-60:5",
    "60:6-60:13",
    "60:14-61:5",
    "61:6-62:3",
    "62:4-62:14",
    "62:15-63:1",
    "63:2-64:E",
    "65:1-65:8",
    "65:9-65:15",
    "65:16-65:22",
    "65:23-65:E",
    "66:1-66:6"
  ],
  "Adar": [
    "66:7-66:10",
    "66:11-67:5",
    "67:6-67:E",
    "68:1-68:7",
    "68:8-69:1",
    "69:2-69:7",
    "69:8-70:E",
    "71:1-71:4",
    "71:5-72:4",
    "72:5-72:10",
    "140:1-141:3",
    "141:4-141:13",
    "141:14-141:21",
    "141:22-142:5",
    "142:6-142:E",
    "72:11-72:19",
    "72:20-73:4",
    "73:5-73:E",
    "74:1-75:3",
    "75:4-75:9",
    "75:10-76:4",
    "76:5-76:13",
    "107:1-108:3",
    "108:4-109:6",
    "109:7-110:5",
    "110:6-110:12",
    "110:13-111:6",
    "111:7-111:13",
    "111:14-112:4"
  ],
  "Nisan": [
    "112:5-113:7",
    "113:8-114:4",
    "114:5-114:12",
    "114:13-115:3",
    "115:4-116:4",
    "116:5-116:14",
    "116:15-117:4",
    "117:5-117:11",
    "117:12-118:4",
    "118:5-118:8",
    "118:9-119:2",
    "119:3-119:5",
    "119:6-119:8",
    "119:9-119:E",
    "120:1-120:E",
    "101:1-102:1",
    "102:2-103:2",
    "103:3-103:11",
    "103:12-104:6",
    "104:7-104:E",
    "104:1-105:E",
    "76:14-76:22",
    "76:23-77:8",
    "77:9-77:15",
    "77:16-77:E",
    "78:1-78:7",
    "78:8-79:1",
    "79:2-79:E",
    "80:1-80:8",
    "80:9-80:17"
  ],
  "Iyyar": [
    "80:17-80:26",
    "80:267-80:35",
    "80:36-80:45",
    "80:46-80:60",
    "80:61-80:67",
    "80:68-80:76",
    "80:77-80:86",
    "80:87-81:2",
    "81:3-82:2",
    "82:3-82:8",
    "82:9-83:2",
    "83:3-84:4",
    "84:5-84:15",
    "84:16-85:3",
    "85:4-86:5",
    "86:6-87:6",
    "87:7-87:17",
    "87:18-88:1",
    "88:2-88:6",
    "88:7-88:14",
    "88:15-89:3",
    "89:4-90:4",
    "90:5-90:14",
    "90:15-91:1",
    "91:2-91:13",
    "91:14-92:2",
    "92:3-92:E",
    "93:1-94:2",
    "94:3-94:8"
  ],
  "Sivan": [
    "94:9-94:19",
    "94:20-95:1",
    "95:2-95:11",
    "95:12-95:E",
    "96:1-96:5",
    "96:6-96:14",
    "96:15-97:9",
    "97:10-97:E",
    "143:1-143:9",
    "143:10-143:18",
    "143:19-144:6",
    "144:7-145:6",
    "145:7-145:20",
    "145:21-146:E",
    "147:1-148:E",
    "149:1-149:11",
    "149:12-150:5",
    "150:6-150:13",
    "150:14-151:5",
    "151:6-152:7",
    "152:8-152:E",
    "153:1-153:9",
    "153:10-154:1",
    "154:2-154:E",
    "155:1-155:6",
    "155:7-155:E",
    "156:1-157:3",
    "157:4-158:E",
    "159:1-159:6",
    "159:7-160:5"
  ],
  "Tamuz": [
    "160:6-161:8",
    "161:9-161:17",
    "161:18-162:5",
    "162:6-162:11",
    "162:12-163:4",
    "163:5-164:4",
    "164:5-165:3",
    "165:4-165:11",
    "165:12-166:3",
    "166:4-167:9",
    "167:10-168:5",
    "168:6-171:1",
    "171:2-173:1",
    "173:2-175:3",
    "175:4-176:7",
    "176:8-177:8",
    "121:6-121:E",
    "177:9-178:3",
    "178:4-179:8",
    "179:9-180:8",
    "180:9-181:4",
    "181:5-181:13",
    "181:14-182:1",
    "182:2-182:11",
    "182:12-183:3",
    "183:4-184:5",
    "184:6-185:4",
    "185:5-187:E",
    "188:1-189:5"
  ],
  "Av": [
    "189:6-191:E",
    "122:1-122:6",
    "122:7-122:11",
    "122:12-123:2",
    "123:3-1234:3",
    "124:4-124:11",
    "124:12-124:20",
    "124:21-125:E",
    "126:1-126:E",
    "127:1-127:10",
    "127:11-127:E",
    "192:1-192:7",
    "192:8-193:5",
    "193:6-193:E",
    "194:1-194:11",
    "194:12-195:7",
    "195:8-196:1",
    "196:2-196:8",
    "196:9-196:19",
    "196:20-197:5",
    "197:6-198:3",
    "198:4-198:14",
    "198:15-199:9",
    "199:10-200:2",
    "200:3-200:9",
    "200:10-202:1",
    "202:2-202:8",
    "202:9-203:2",
    "203:3-204:5",
    "204:6-205:3"
  ],
  "Elul": [
    "205:4-206:6",
    "206:7-207:5",
    "207:6-208:9",
    "208:10-209:6",
    "209:7-210:E",
    "211:1-211:11",
    "211:12-212:E",
    "213:1-214:E",
    "215:1-216:E",
    "217:1-219:1",
    "219:2-219:7",
    "219:8-220:4",
    "220:5-221:2",
    "221:3-221:E",
    "Klalim",
    "128:1-128:4",
    "128:5-128:11",
    "128:12-128:E",
    "129:1-129:7",
    "129:8-129:13",
    "129:14-129:19",
    "129:20-129:E",
    "130:1-130:E",
    "131:1-131:4",
    "131:5-131:9",
    "131:10-131:16",
    "131:17-132:E",
    "133:1-133:8",
    "133:9-133:15"
  ],
  "Adar I": [],
  "Adar II": [],
  "Leap Option A": [
    "1-4",
    "5-9",
    "10-14",
    "15-18",
    "19-23",
    "24-28",
    "29-31",
    "32-34",
    "35-E",
    "Shmita:1-4",
    "5-7",
    "8-12",
    "13-17",
    "18-21",
    "22-24",
    "25-27",
    "28-32",
    "33-34:1",
    "34:2-34:5",
    "34:6-38",
    "39-42",
    "43-46",
    "47-50",
    "51-53",
    "54-46",
    "57-61",
    "62-66",
    "67-70",
    "71-75"
  ],
  "Leap Option B": [
    "6:1-6:4",
    "6:5-6:7",
    "6:8-7:E",
    "14:1-14:8",
    "15:1-15:6",
    "15:7-15:E",
    "16:1-16:E",
    "11:1-17:7",
    "17-8:18-2",
    "18:3-18:9",
    "18:10-18:14",
    "18:15-18:E",
    "19:1-19:7",
    "19:8-19:E",
    "43:1-43:E",
    "44:1-44:11",
    "44:12-44:E",
    "50:1-10",
    "50:11-51:1",
    "51:2-51:7",
    "51:8-51:E",
    "52:1-52:7",
    "52:8-52:15",
    "52:16-53:2",
    "53:3-54:3",
    "54:4-55:1",
    "55:2-56-4",
    "56:5-57:1",
    "57:2-57:E"
  ]
};

// node_modules/@hebcal/learning/dist/esm/kitzurShulchanAruchBase.js
var { CHESHVAN: CHESHVAN6, ADAR_I: ADAR_I5, ADAR_II: ADAR_II6 } = months;
function getMonthName2(hd, leapOption) {
  const mm = hd.getMonth();
  if (hd.isLeapYear() && mm === ADAR_II6) {
    return `Leap Option ${leapOption}`;
  }
  return mm === ADAR_I5 ? "Adar" : hd.getMonthName();
}
function kitzurShulchanAruch(date, leapOption = "A") {
  const hd = new HDate(date);
  const dd = hd.getDate();
  const mm = hd.getMonth();
  if (dd === 30 && (mm === ADAR_I5 || mm === CHESHVAN6)) {
    return void 0;
  }
  const monthName = getMonthName2(hd, leapOption);
  const reading = kitzurSa_json_default[monthName][dd - 1];
  if (!reading) {
    throw new Error(`No reading found for ${hd.toString()}`);
  }
  const [begin, end] = reading.split("-");
  return { b: begin, e: end };
}

// node_modules/@hebcal/learning/dist/esm/KitzurShulchanAruchEvent.js
var BOOK_NAME2 = "Kitzur Shulchan Arukh";
function gematriyaOrSof(s) {
  return s === "E" ? "\u05E1\u05D5\u05E3" : gematriyaNN(s);
}
function renderReading(reading, locale) {
  if (Locale.isHebrewLocale(locale)) {
    if (reading.b === "Klalim") {
      return Locale.gettext(reading.b, locale);
    }
    const cv1 = reading.b.split(":");
    const begin2 = cv1.map((s) => {
      return s === "Shmita" ? "\u05E9\u05DE\u05D9\u05D8\u05D4" : gematriyaNN(s);
    }).join(":");
    if (reading.e) {
      const end2 = reading.e.split(":");
      const chap = gematriyaOrSof(end2[0]);
      if (!end2[1]) {
        return begin2 + `-${chap}`;
      }
      const verse = gematriyaOrSof(end2[1]);
      const chapColon = end2[0] === cv1[0] ? "" : chap + ":";
      return begin2 + `-${chapColon}${verse}`;
    }
    return begin2;
  }
  const begin = reading.b;
  const end = reading.e;
  if (end) {
    return formatBeginEndRange(begin, end);
  }
  return begin;
}
var KitzurShulchanAruchEvent = class extends DailyLearningEvent {
  reading;
  optionB;
  leapAdar2;
  get category() {
    return BOOK_NAME2;
  }
  constructor(date, reading, optionB) {
    let desc = reading.b;
    if (reading.e) {
      desc += "-" + reading.e;
    }
    if (optionB) {
      desc += ` / ${optionB.b}-${optionB.e}`;
    }
    super(date, desc);
    this.reading = reading;
    this.optionB = optionB;
    this.leapAdar2 = date.isLeapYear() && date.getMonth() === months.ADAR_II;
  }
  /**
   * Returns name of reading
   * @param [locale] Optional locale name (defaults to empty locale).
   */
  render(locale) {
    const prefix = this.leapAdar2 ? "" : Locale.gettext(BOOK_NAME2, locale) + " ";
    return prefix + this.renderBrief(locale);
  }
  /**
   * Returns a brief (translated) description of this event.
   * @param [locale] Optional locale name (defaults to empty locale).
   */
  renderBrief(locale) {
    let str = "";
    if (this.leapAdar2) {
      str += Locale.gettext("Hilchot Shmita v'Terumah", locale) + " ";
    }
    str += renderReading(this.reading, locale);
    if (this.optionB) {
      str += " / " + Locale.gettext("Hilchot Brachot v'Tefilah", locale) + " ";
      str += renderReading(this.optionB, locale);
    }
    return str;
  }
  /**
   * Returns a link to sefaria.org
   */
  url() {
    if (this.leapAdar2) {
      return void 0;
    }
    const prefix = "https://www.sefaria.org/Kitzur_Shulchan_Arukh";
    const reading = this.reading;
    const cv1 = reading.b;
    if (!reading.e || reading.e.endsWith(":E")) {
      const verse1 = cv1.replace(":", ".");
      return `${prefix}.${verse1}?lang=bi`;
    }
    const range2 = formatBeginEndRange(reading.b, reading.e);
    const rangeDot = range2.replace(":", ".");
    return `${prefix}.${rangeDot}?lang=bi`;
  }
  getCategories() {
    return ["kitzurShulchanAruch"];
  }
};

// node_modules/@hebcal/learning/dist/esm/kitzurShulchanAruch.js
wrapSchedule("kitzurShulchanAruch", void 0, (hd) => {
  const reading = kitzurShulchanAruch(hd, "A");
  if (!reading) {
    return null;
  }
  const optionB = hd.isLeapYear() && hd.getMonth() === months.ADAR_II ? kitzurShulchanAruch(hd, "B") : void 0;
  return new KitzurShulchanAruchEvent(hd, reading, optionB);
});

// node_modules/@hebcal/learning/dist/esm/mishnayot.json.js
var mishnayot_json_default = {
  "Berakhot": [5, 8, 6, 7, 5, 8, 5, 8, 5],
  "Peah": [6, 8, 8, 11, 8, 11, 8, 9],
  "Demai": [4, 5, 6, 7, 11, 12, 8],
  "Kilayim": [9, 11, 7, 9, 8, 9, 8, 6, 10],
  "Sheviit": [8, 10, 10, 10, 9, 6, 7, 11, 9, 9],
  "Terumot": [10, 6, 9, 13, 9, 6, 7, 12, 7, 12, 10],
  "Maasrot": [8, 8, 10, 6, 8],
  "Maaser Sheni": [7, 10, 13, 12, 15],
  "Challah": [9, 8, 10, 11],
  "Orlah": [9, 17, 9],
  "Bikkurim": [11, 11, 12, 5],
  "Shabbat": [11, 7, 6, 2, 4, 10, 4, 7, 7, 6, 6, 6, 7, 4, 3, 8, 8, 3, 6, 5, 3, 6, 5, 5],
  "Eruvin": [10, 6, 9, 11, 9, 10, 11, 11, 4, 15],
  "Pesachim": [7, 8, 8, 9, 10, 6, 13, 8, 11, 9],
  "Shekalim": [7, 5, 4, 9, 6, 6, 7, 8],
  "Yoma": [8, 7, 11, 6, 7, 8, 5, 9],
  "Sukkah": [11, 9, 15, 10, 8],
  "Beitzah": [10, 10, 8, 7, 7],
  "Rosh Hashanah": [9, 9, 8, 9],
  "Taanit": [7, 10, 9, 8],
  "Megillah": [11, 6, 6, 10],
  "Moed Katan": [10, 5, 9],
  "Chagigah": [8, 7, 8],
  "Yevamot": [4, 10, 10, 13, 6, 6, 6, 6, 6, 9, 7, 6, 13, 9, 10, 7],
  "Ketubot": [10, 10, 9, 12, 9, 7, 10, 8, 9, 6, 6, 4, 11],
  "Nedarim": [4, 5, 11, 8, 6, 10, 9, 7, 10, 8, 12],
  "Nazir": [7, 10, 7, 7, 7, 11, 4, 2, 5],
  "Sotah": [9, 6, 8, 5, 5, 4, 8, 7, 15],
  "Gittin": [6, 7, 8, 9, 9, 7, 9, 10, 10],
  "Kiddushin": [10, 10, 13, 14],
  "Bava Kamma": [4, 6, 11, 9, 7, 6, 7, 7, 12, 10],
  "Bava Metzia": [8, 11, 12, 12, 11, 8, 11, 9, 13, 6],
  "Bava Batra": [6, 14, 8, 9, 11, 8, 4, 8, 10, 8],
  "Sanhedrin": [6, 5, 8, 5, 5, 6, 11, 7, 6, 6, 6],
  "Makkot": [10, 8, 16],
  "Shevuot": [7, 5, 11, 13, 5, 7, 8, 6],
  "Eduyot": [14, 10, 12, 12, 7, 3, 9, 7],
  "Avodah Zarah": [9, 7, 10, 12, 12],
  "Avot": [18, 16, 18, 22, 23, 11],
  "Horayot": [5, 7, 8],
  "Zevachim": [4, 5, 6, 6, 8, 7, 6, 12, 7, 8, 8, 6, 8, 10],
  "Menachot": [4, 5, 7, 5, 9, 7, 6, 7, 9, 9, 9, 5, 11],
  "Chullin": [7, 10, 7, 7, 5, 7, 6, 6, 8, 4, 2, 5],
  "Bekhorot": [7, 9, 4, 10, 6, 12, 7, 10, 8],
  "Arakhin": [4, 6, 5, 4, 6, 5, 5, 7, 8],
  "Temurah": [6, 3, 5, 4, 6, 5, 6],
  "Keritot": [7, 6, 10, 3, 8, 9],
  "Meilah": [4, 9, 8, 6, 5, 6],
  "Tamid": [4, 5, 9, 3, 6, 3, 4],
  "Middot": [9, 6, 8, 7, 4],
  "Kinnim": [4, 5, 6],
  "Kelim": [9, 8, 8, 4, 11, 4, 6, 11, 8, 8, 9, 8, 8, 8, 6, 8, 17, 9, 10, 7, 3, 10, 5, 17, 9, 9, 12, 10, 8, 4],
  "Oholot": [8, 7, 7, 3, 7, 7, 6, 6, 16, 7, 9, 8, 6, 7, 10, 5, 5, 10],
  "Negaim": [6, 5, 8, 11, 5, 8, 5, 10, 3, 10, 12, 7, 12, 13],
  "Parah": [4, 5, 11, 4, 9, 5, 12, 11, 9, 6, 9, 11],
  "Tahorot": [9, 8, 8, 13, 9, 10, 9, 9, 9, 8],
  "Mikvaot": [8, 10, 4, 5, 6, 11, 7, 5, 7, 8],
  "Niddah": [7, 7, 7, 7, 9, 14, 5, 4, 11, 8],
  "Makhshirin": [6, 11, 8, 10, 11, 8],
  "Zavim": [6, 4, 3, 7, 12],
  "Tevul Yom": [5, 8, 6, 7],
  "Yadayim": [5, 4, 5, 8],
  "Oktzin": [6, 10, 12]
};

// node_modules/@hebcal/learning/dist/esm/mishnaYomiBase.js
var mishnayot = Object.entries(mishnayot_json_default).map(([k, v]) => ({ k, v }));
var cycleStartDate2 = new Date(1947, 4, 20);
var mishnaYomiStart = greg2abs(cycleStartDate2);
var numMishnayot = 4192;
var numDays2 = numMishnayot / 2;
var MishnaYomiIndex = class {
  days;
  /**
   * Builds the in-memory index of all 2,096 days in the cycle.
   * Construction walks every mishna in the Shisha Sidrei; reuse the
   * same instance across many lookups instead of constructing on each
   * call.
   */
  constructor() {
    const tmp = Array.from({ length: numMishnayot });
    let i = 0;
    for (const tractate of mishnayot) {
      const v = tractate.v;
      for (let chap = 1; chap <= v.length; chap++) {
        const numv = v[chap - 1];
        for (let verse = 1; verse <= numv; verse++) {
          tmp[i++] = { k: tractate.k, v: `${chap}:${verse}` };
        }
      }
    }
    const days = Array.from({ length: numDays2 });
    for (let j = 0; j < numDays2; j++) {
      const k = j * 2;
      days[j] = [tmp[k], tmp[k + 1]];
    }
    this.days = days;
  }
  /**
   * Returns the two mishnayot to study on the given date.
   *
   * @param date - Hebrew date, Gregorian `Date`, or absolute (R.D.)
   *   day number.
   * @returns An array of exactly two {@link MishnaYomi} entries. The
   *   two mishnayot are usually consecutive within the same tractate
   *   but can straddle a tractate boundary on the last day of a
   *   tractate.
   * @throws {RangeError} if `date` is before 20 May 1947.
   * @throws {TypeError} if `date` is not an `HDate`, `Date`, or
   *   finite number.
   */
  lookup(date) {
    const abs = getAbsDate(date);
    checkTooEarly(abs, mishnaYomiStart, "Mishna Yomi");
    const dayNum = (abs - mishnaYomiStart) % numDays2;
    return this.days[dayNum];
  }
};

// node_modules/@hebcal/learning/dist/esm/MishnaYomiEvent.js
function formatMyomi(mishnaYomi, locale) {
  const k1 = mishnaYomi[0].k;
  const cv1 = mishnaYomi[0].v;
  const mishna1 = Locale.gettext(k1, locale) + " " + cv1;
  const k2 = mishnaYomi[1].k;
  const cv2 = mishnaYomi[1].v;
  if (k1 !== k2) {
    return mishna1 + "-" + Locale.gettext(k2, locale) + " " + cv2;
  }
  const p1 = cv1.split(":");
  const p2 = cv2.split(":");
  if (p1[0] === p2[0]) {
    return mishna1 + "-" + p2[1];
  }
  return mishna1 + "-" + cv2;
}
var MishnaYomiEvent = class extends DailyLearningEvent {
  mishnaYomi;
  get category() {
    return "Mishna Yomi";
  }
  constructor(date, mishnaYomi) {
    super(date, formatMyomi(mishnaYomi), flags.MISHNA_YOMI);
    this.mishnaYomi = mishnaYomi;
  }
  /**
   * Returns Mishna Yomi name (e.g. "Bava Metzia 10:5-6" or "Berakhot 9:5-Peah 1:1").
   * @param [locale] Optional locale name (defaults to empty locale).
   */
  render(locale) {
    return formatMyomi(this.mishnaYomi, locale);
  }
  /**
   * Returns a link to sefaria.org
   */
  url() {
    const mishnaYomi = this.mishnaYomi;
    const k1 = mishnaYomi[0].k;
    const mishna = k1 === "Avot" ? "Pirkei" : "Mishnah";
    const name = k1.replaceAll(" ", "_");
    const prefix = `https://www.sefaria.org/${mishna}_${name}`;
    const cv1 = mishnaYomi[0].v;
    if (k1 !== mishnaYomi[1].k) {
      const verse12 = cv1.replace(":", ".");
      return `${prefix}.${verse12}?lang=bi`;
    }
    const cv2 = mishnaYomi[1].v;
    const p1 = cv1.split(":");
    const p2 = cv2.split(":");
    const verse1 = p1.join(".");
    const verse2 = p1[0] === p2[0] ? p2[1] : p2.join(".");
    return `${prefix}.${verse1}-${verse2}?lang=bi`;
  }
  getCategories() {
    return ["mishnayomi"];
  }
};

// node_modules/@hebcal/learning/dist/esm/mishnaYomi.js
var mishnaYomiIndex = new MishnaYomiIndex();
wrapSchedule("mishnaYomi", mishnaYomiStart, (hd) => new MishnaYomiEvent(hd, mishnaYomiIndex.lookup(hd)));

// node_modules/@hebcal/learning/dist/esm/DailyChapterEvent.js
var DailyChapterEvent = class extends DailyLearningEvent {
  k;
  v;
  constructor(date, k, v, mask) {
    super(date, `${k} ${v}`, mask);
    this.k = k;
    this.v = v;
  }
  /**
   * Returns name of tractate and page (e.g. "Beitzah 21").
   * @param [locale] Optional locale name (defaults to empty locale).
   */
  render(locale) {
    const name = Locale.gettext(this.k, locale);
    if (Locale.isHebrewLocale(locale)) {
      return name + " " + gematriya(this.v);
    }
    return name + " " + this.v;
  }
  /**
   * Returns a link to sefaria.org
   */
  url() {
    return sefariaUrl(this.k, this.v);
  }
  getCategories() {
    return ["unknown"];
  }
};

// node_modules/@hebcal/learning/dist/esm/NachYomiEvent.js
var NachYomiEvent = class extends DailyChapterEvent {
  get category() {
    return "Nach Yomi";
  }
  constructor(date, reading) {
    super(date, reading.k, reading.v, flags.NACH_YOMI);
  }
  getCategories() {
    return ["nachyomi"];
  }
};

// node_modules/@hebcal/learning/dist/esm/tanakhNumChap.json.js
var tanakhNumChap_json_default = {
  "Genesis": 50,
  "Exodus": 40,
  "Leviticus": 27,
  "Numbers": 36,
  "Deuteronomy": 34,
  "Joshua": 24,
  "Judges": 21,
  "I Samuel": 31,
  "II Samuel": 24,
  "I Kings": 22,
  "II Kings": 25,
  "Isaiah": 66,
  "Jeremiah": 52,
  "Ezekiel": 48,
  "Hosea": 14,
  "Joel": 4,
  "Amos": 9,
  "Obadiah": 1,
  "Jonah": 4,
  "Micah": 7,
  "Nachum": 3,
  "Habakkuk": 3,
  "Zephaniah": 3,
  "Haggai": 2,
  "Zechariah": 14,
  "Malachi": 3,
  "Psalms": 150,
  "Proverbs": 31,
  "Job": 42,
  "Song of Songs": 8,
  "Ruth": 4,
  "Lamentations": 5,
  "Ecclesiastes": 12,
  "Esther": 10,
  "Daniel": 12,
  "Ezra": 10,
  "Nehemiah": 13,
  "I Chronicles": 29,
  "II Chronicles": 36
};

// node_modules/@hebcal/learning/dist/esm/nachYomiBase.js
var nach = Object.entries(tanakhNumChap_json_default).slice(5);
var cycleStartDate3 = new Date(2007, 10, 1);
var nachYomiStart = greg2abs(cycleStartDate3);
var numChapters = 742;
var NachYomiIndex = class {
  days;
  /**
   * Builds the in-memory index of all 742 chapters in the cycle.
   * Reuse the same instance across many lookups.
   */
  constructor() {
    const days = Array.from({ length: numChapters });
    let i = 0;
    for (const [book, chapters] of nach) {
      for (let chap = 1; chap <= chapters; chap++) {
        days[i++] = { k: book, v: chap };
      }
    }
    this.days = days;
  }
  /**
   * Returns the chapter of Nach to study on the given date.
   *
   * @param date - Hebrew date, Gregorian `Date`, or absolute (R.D.)
   *   day number.
   * @returns A {@link NachYomi} `{k, v}` — book name and chapter
   *   number. Never `null`; the cycle has no skip days.
   * @throws {RangeError} if `date` is before 1 November 2007.
   * @throws {TypeError} if `date` is not an `HDate`, `Date`, or
   *   finite number.
   */
  lookup(date) {
    const abs = getAbsDate(date);
    checkTooEarly(abs, nachYomiStart, "Nach Yomi");
    const dayNum = (abs - nachYomiStart) % numChapters;
    return this.days[dayNum];
  }
};

// node_modules/@hebcal/learning/dist/esm/nachYomi.js
var nachYomiIndex = new NachYomiIndex();
wrapSchedule("nachYomi", nachYomiStart, (hd) => new NachYomiEvent(hd, nachYomiIndex.lookup(hd)));

// node_modules/@hebcal/learning/dist/esm/pirkeiAvotBase.js
function pirkeiAvot(dt, il) {
  const hd = new HDate(dt);
  if (hd.getDay() !== 6) {
    return null;
  }
  const hyear = hd.getFullYear();
  const pesach7 = new HDate(21, months.NISAN, hyear);
  if (hd.abs() <= pesach7.abs()) {
    return null;
  }
  const first = pesach7.after(6);
  let weekDiff = Math.ceil(hd.deltaDays(first) / 7);
  const holidays = [];
  if (!il) {
    holidays.push(pesach7.next(), new HDate(7, months.SIVAN, hyear));
  }
  const av8 = new HDate(8, months.AV, hyear);
  holidays.push(av8, av8.next());
  for (const day of holidays) {
    if (day.isSameDate(hd)) {
      return null;
    }
    if (day.deltaDays(hd) <= 0 && day.getDay() === 6) {
      weekDiff -= 1;
    }
  }
  if (weekDiff < 0) {
    return null;
  } else if (weekDiff < 18) {
    return [weekDiff % 6 + 1];
  }
  const rh = new HDate(1, months.TISHREI, hyear + 1);
  const last = rh.before(6);
  const weeksRemain = Math.ceil(last.deltaDays(hd) / 7);
  switch (weeksRemain) {
    case 0:
      return [5, 6];
    case 1:
      return [3, 4];
    case 2:
      return weekDiff % 6 === 1 ? [2] : [1, 2];
    case 3:
      return [1];
  }
  return null;
}

// node_modules/@hebcal/learning/dist/esm/PirkeiAvotSummerEvent.js
var PIRKEI_AVOT = "Pirkei Avot";
var PirkeiAvotSummerEvent = class extends DailyLearningEvent {
  reading;
  get category() {
    return PIRKEI_AVOT;
  }
  constructor(date, reading) {
    super(date, PIRKEI_AVOT + " " + reading.join("-"));
    this.reading = reading;
  }
  /**
   * Returns name of reading
   * @param [locale] Optional locale name (defaults to empty locale).
   */
  render(locale) {
    const book = Locale.gettext(PIRKEI_AVOT, locale);
    const reading = this.reading;
    if (Locale.isHebrewLocale(locale)) {
      return book + " " + reading.map(gematriya).join("-");
    }
    return book + " " + reading.join("-");
  }
  /**
   * Returns a link to sefaria.org
   */
  url() {
    const chaps = this.reading.join("-");
    return sefariaUrl("Pirkei Avot", chaps);
  }
  getCategories() {
    return ["pirkeiAvotSummer"];
  }
};

// node_modules/@hebcal/learning/dist/esm/pirkeiAvotSummer.js
wrapSchedule("pirkeiAvotSummer", void 0, (hd, il) => {
  const reading = pirkeiAvot(hd, il);
  return reading === null ? null : new PirkeiAvotSummerEvent(hd, reading);
});

// node_modules/@hebcal/learning/dist/esm/psalmsBase.js
var schedule = [
  [0, 0],
  [1, 9],
  [10, 17],
  [18, 22],
  [23, 28],
  [29, 34],
  [35, 38],
  [39, 43],
  [44, 48],
  [49, 54],
  [55, 59],
  [60, 65],
  [66, 68],
  [69, 71],
  [72, 76],
  [77, 78],
  [79, 82],
  [83, 87],
  [88, 89],
  [90, 96],
  [97, 103],
  [104, 105],
  [106, 107],
  [108, 112],
  [113, 118],
  ["119:1", "119:96"],
  ["119:97", "119:176"],
  [120, 134],
  [135, 139],
  [140, 144],
  [145, 150]
];
function dailyPsalms(date) {
  const hd = new HDate(date);
  const dd = hd.getDate();
  if (dd === 29 && hd.daysInMonth() === 29) {
    return [140, 150];
  }
  return schedule[dd];
}

// node_modules/@hebcal/learning/dist/esm/PsalmsEvent.js
var PsalmsEvent = class extends DailyLearningEvent {
  reading;
  get category() {
    return "Psalms";
  }
  constructor(date, reading) {
    super(date, `Psalms ${reading[0]}-${reading[1]}`);
    this.reading = reading;
  }
  /**
   * Returns name of reading
   * @param [locale] Optional locale name (defaults to empty locale).
   */
  render(locale) {
    const book = Locale.gettext("Psalms", locale);
    const reading = this.reading;
    if (Locale.isHebrewLocale(locale) && typeof reading[0] === "number") {
      return book + " " + gematriya(reading[0]) + "-" + gematriya(reading[1]);
    }
    return book + " " + reading[0] + "-" + reading[1];
  }
  /**
   * Returns a link to sefaria.org
   *  e.g. https://www.sefaria.org/Psalms.1-9?lang=b
   */
  url() {
    const r = this.reading;
    const chapter = `${r[0]}-${r[1]}`.replaceAll(":", ".");
    return sefariaUrl("Psalms", chapter);
  }
  getCategories() {
    return ["dailyPsalms"];
  }
};

// node_modules/@hebcal/learning/dist/esm/psalms.js
wrapSchedule("psalms", void 0, (hd) => new PsalmsEvent(hd, dailyPsalms(hd)));

// node_modules/@hebcal/learning/dist/esm/mishnehTorah.json.js
var mishnehTorah_json_default = {
  "Transmission of the Oral Law": 3,
  "Positive Mitzvot": 3,
  "Negative Mitzvot": 3,
  "Overview of Mishneh Torah Contents": 3,
  "Foundations of the Torah": 10,
  "Human Dispositions": 7,
  "Torah Study": 7,
  "Foreign Worship and Customs of the Nations": 12,
  "Repentance": 10,
  "Reading the Shema": 4,
  "Prayer and the Priestly Blessing": 15,
  "Tefillin, Mezuzah and the Torah Scroll": 10,
  "Fringes": 3,
  "Blessings": 11,
  "Circumcision": 3,
  "The Order of Prayer": 4,
  "Sabbath": 30,
  "Eruvin": 8,
  "Rest on the Tenth of Tishrei": 3,
  "Rest on a Holiday": 8,
  "Leavened and Unleavened Bread": 9,
  "Shofar, Sukkah and Lulav": 8,
  "Sheqel Dues": 4,
  "Sanctification of the New Month": 19,
  "Fasts": 5,
  "Scroll of Esther and Hanukkah": 4,
  "Marriage": 25,
  "Divorce": 13,
  "Levirate Marriage and Release": 8,
  "Virgin Maiden": 3,
  "Woman Suspected of Infidelity": 4,
  "Forbidden Intercourse": 22,
  "Forbidden Foods": 17,
  "Ritual Slaughter": 14,
  "Oaths": 12,
  "Vows": 13,
  "Nazariteship": 10,
  "Appraisals and Devoted Property": 8,
  "Diverse Species": 10,
  "Gifts to the Poor": 10,
  "Heave Offerings": 15,
  "Tithes": 14,
  "Second Tithes and Fourth Year's Fruit": 11,
  "First Fruits and other Gifts to Priests Outside the Sanctuary": 12,
  "Sabbatical Year and the Jubilee": 13,
  "The Chosen Temple": 8,
  "Vessels of the Sanctuary and Those who Serve Therein": 10,
  "Admission into the Sanctuary": 9,
  "Things Forbidden on the Altar": 7,
  "Sacrificial Procedure": 19,
  "Daily Offerings and Additional Offerings": 10,
  "Sacrifices Rendered Unfit": 19,
  "Service on the Day of Atonement": 5,
  "Trespass": 8,
  "Paschal Offering": 10,
  "Festival Offering": 3,
  "Firstlings": 8,
  "Offerings for Unintentional Transgressions": 15,
  "Offerings for Those with Incomplete Atonement": 5,
  "Substitution": 4,
  "Defilement by a Corpse": 25,
  "Red Heifer": 15,
  "Defilement by Leprosy": 16,
  "Those Who Defile Bed or Seat": 13,
  "Other Sources of Defilement": 20,
  "Defilement of Foods": 16,
  "Vessels": 28,
  "Immersion Pools": 11,
  "Damages to Property": 14,
  "Theft": 9,
  "Robbery and Lost Property": 18,
  "One Who Injures a Person or Property": 8,
  "Murderer and the Preservation of Life": 13,
  "Sales": 30,
  "Ownerless Property and Gifts": 12,
  "Neighbors": 14,
  "Agents and Partners": 10,
  "Slaves": 9,
  "Hiring": 13,
  "Borrowing and Deposit": 8,
  "Creditor and Debtor": 27,
  "Plaintiff and Defendant": 16,
  "Inheritances": 11,
  "The Sanhedrin and the Penalties within their Jurisdiction": 26,
  "Testimony": 22,
  "Rebels": 7,
  "Mourning": 14,
  "Kings and Wars": 12
};

// node_modules/@hebcal/learning/dist/esm/rambam1Base.js
var rambam1cycleLen = 1017;
var startDate5 = new Date(1984, 3, 29);
var rambam1Start = greg2abs(startDate5);
var mishnehTorah1 = Object.entries(mishnehTorah_json_default).map(([name, ch]) => ({
  name,
  ch
}));
var first4verses = [
  ["1-21", "22-33", "34-45"],
  // Transmission of the Oral Law
  ["1-83", "84-166", "167-248"],
  // Positive Mitzvot
  ["1-122", "123-245", "246-365"],
  // Negative Mitzvot
  ["1:1-4:8", "5:1-9:9", "10:1-14:10"]
  // Overview of Mishneh Torah Contents
];
function dailyRambam1(date) {
  const cday = getAbsDate(date);
  checkTooEarly(cday, rambam1Start, "Daily Rambam 1");
  const dno = (cday - rambam1Start) % rambam1cycleLen;
  const reading = getChap(dno, mishnehTorah1);
  if (reading.name === "The Order of Prayer" && reading.perek === 4) {
    reading.perek = "4-5";
  }
  return reading;
}
function getChap(idx, mishnehTorah) {
  let total = idx;
  for (let j = 0; j < mishnehTorah.length; j++) {
    if (total < mishnehTorah[j].ch) {
      const chapNum = total + 1;
      const perek = j < 4 ? first4verses[j][chapNum - 1] : chapNum;
      return { name: mishnehTorah[j].name, perek };
    }
    total -= mishnehTorah[j].ch;
  }
  throw new Error("Interal error, this code should be unreachable");
}

// node_modules/@hebcal/learning/dist/esm/DailyRambamEvent.js
var DailyRambamEvent = class extends DailyLearningEvent {
  reading;
  get category() {
    return "Daily Rambam";
  }
  constructor(date, reading) {
    super(date, `${reading.name} ${reading.perek}`);
    this.reading = reading;
  }
  /**
   * Returns name of reading
   * @param [locale] Optional locale name (defaults to empty locale).
   */
  render(locale) {
    const reading = this.reading;
    const name = Locale.gettext(reading.name, locale);
    if (Locale.isHebrewLocale(locale)) {
      const perekStr = typeof reading.perek === "number" ? gematriyaNN(reading.perek) : reading.perek;
      return name + " \u05E4\u05E8\u05E7 " + perekStr;
    }
    return name + " " + reading.perek;
  }
  /**
   * Returns a link to sefaria.org
   */
  url() {
    const reading = this.reading;
    const name = "Mishneh Torah, " + reading.name + "." + reading.perek;
    const urlName = encodeURIComponent(name.replaceAll(" ", "_").replaceAll(":", "."));
    return `https://www.sefaria.org/${urlName}?lang=bi`;
  }
  getCategories() {
    return ["dailyRambam1"];
  }
};

// node_modules/@hebcal/learning/dist/esm/rambam1.js
wrapSchedule("rambam1", rambam1Start, (hd) => new DailyRambamEvent(hd, dailyRambam1(hd)));

// node_modules/@hebcal/learning/dist/esm/rambam3Base.js
var rambam3cycleLen = rambam1cycleLen / 3;
var mishnehTorah3 = structuredClone(mishnehTorah1);
mishnehTorah3[15].ch = 5;
mishnehTorah3[20].ch = 8;
function dailyRambam3(date) {
  const cday = getAbsDate(date);
  checkTooEarly(cday, rambam1Start, "Daily Rambam 3");
  const dno = (cday - rambam1Start) % rambam3cycleLen;
  const idx = dno * 3;
  const r1 = getChap(idx, mishnehTorah3);
  if (r1.name === "Leavened and Unleavened Bread" && r1.perek === 8) {
    r1.perek = "8-9";
  }
  const r2 = getChap(idx + 1, mishnehTorah3);
  const r3 = getChap(idx + 2, mishnehTorah3);
  return [r1, r2, r3];
}

// node_modules/@hebcal/learning/dist/esm/DailyRambam3Event.js
function combinePair(r1, r2) {
  const { name, perek: perek1 } = r1;
  const perek2 = String(r2.perek);
  const perek = typeof perek1 === "number" ? `${perek1}-${perek2}` : `${perek1.split("-")[0]}-${perek2.split("-")[1]}`;
  return { name, perek };
}
function collapseAdjacent(r) {
  if (r[0].name === r[1].name && r[1].name === r[2].name) {
    return [combinePair(r[0], r[2])];
  }
  if (r[0].name === r[1].name) {
    return [combinePair(r[0], r[1]), r[2]];
  }
  if (r[1].name === r[2].name) {
    return [r[0], combinePair(r[1], r[2])];
  }
  return r;
}
var DailyRambam3Event = class extends DailyLearningEvent {
  readings;
  events;
  get category() {
    return "Daily Rambam";
  }
  constructor(date, readings2) {
    const collapsed = collapseAdjacent(readings2);
    super(date, collapsed.map((r) => `${r.name} ${r.perek}`).join(", "));
    this.readings = collapsed;
    this.events = collapsed.map((r) => new DailyRambamEvent(date, r));
    if (collapsed.length > 1) {
      this.memo = this.events.map((ev) => ev.getDesc() + "\n" + ev.url()).join("\n\n");
    }
  }
  /**
   * Returns name of reading
   * @param [locale] Optional locale name (defaults to empty locale).
   */
  render(locale) {
    return this.events.map((ev) => ev.render(locale)).join(", ");
  }
  /**
   * Returns a link to sefaria.org
   */
  url() {
    if (this.events.length === 1) {
      return this.events[0].url();
    }
    return void 0;
  }
  getCategories() {
    return ["dailyRambam3"];
  }
};

// node_modules/@hebcal/learning/dist/esm/rambam3.js
wrapSchedule("rambam3", rambam1Start, (hd) => new DailyRambam3Event(hd, dailyRambam3(hd)));

// node_modules/@hebcal/learning/dist/esm/PerekYomiEvent.js
var PerekYomiEvent = class extends DailyChapterEvent {
  get category() {
    return "Perek Yomi";
  }
  constructor(date, reading) {
    super(date, reading.k, reading.v, flags.DAILY_LEARNING);
  }
  /**
   * Returns a link to sefaria.org
   */
  url() {
    const masechta = this.k;
    const prefix = masechta === "Avot" ? "Pirkei" : "Mishnah";
    const name = masechta.replaceAll(" ", "_");
    return sefariaUrl(`${prefix} ${name}`, this.v);
  }
  getCategories() {
    return ["perekYomi"];
  }
};

// node_modules/@hebcal/learning/dist/esm/perekYomiBase.js
var mishnayot2 = Object.entries(mishnayot_json_default).map(([k, v]) => ({ k, v }));
var cycleLen2 = 525;
var startDate6 = new Date(2002, 1, 9);
var perekYomiStart = greg2abs(startDate6);
function perekYomi(date) {
  const cday = getAbsDate(date);
  checkTooEarly(cday, perekYomiStart, "Perek Yomi");
  const dno = (cday - perekYomiStart) % cycleLen2;
  let total = dno;
  for (const tractate of mishnayot2) {
    const numChaps = tractate.v.length;
    if (total < numChaps) {
      return { k: tractate.k, v: total + 1 };
    }
    total -= numChaps;
  }
  throw new Error("Interal error, this code should be unreachable");
}

// node_modules/@hebcal/learning/dist/esm/perekYomi.js
wrapSchedule("perekYomi", perekYomiStart, (hd) => new PerekYomiEvent(hd, perekYomi(hd)));

// node_modules/@hebcal/learning/dist/esm/seferHaMitzvot.json.js
var seferHaMitzvot_json_default = [
  "Maimonides\u2019 Introduction to Sefer Hamitzvot",
  "Principle 1-3",
  "Principle 4-9",
  "Principle 10-14",
  "P1, N1, P2",
  "P3, P4, P9",
  "N63, N65, P172",
  "N64, P8, P6, P206",
  "P207, N302, P205, N303",
  "N256, N301, N304, N305",
  "P11",
  "P209",
  "N10, N47, N60, N6, N5, N2, N3, N4, N15, P186, N23, N24",
  "N16, N17, N18, N19, N20, N21, N26, N28, N27, N29, N14, N8, N9, N7",
  "N11, N12, N13, P185, N25, N22, N48, N50, N51, N30, N33, N31, N32",
  "N35, N38, N36, N37, N34, N43, N44, N40, N39, N41, N45, N171",
  "P73",
  "P73",
  "P73",
  "P73, P10",
  "P10, P5",
  "P5",
  "P5",
  "P5",
  "P5",
  "P26, P12",
  "P13",
  "P15, P18",
  "P17",
  "P14",
  "P19",
  "P19",
  "P19",
  "P19, P215",
  "P215, Nusach HaTefila",
  "Nusach HaTefila, Order of Prayer",
  "Nusach HaTefila, Order of Prayer, P154",
  "P154",
  "N320",
  "N320",
  "N322",
  "N322",
  "N321",
  "N321",
  "P155",
  "P155",
  "P155",
  "N320",
  "N321",
  "P165, N329, P164, N196",
  "P159, N323, P160, N324",
  "P162, N325, P163, N326",
  "P166, N327, P167, N328, N199",
  "P156, N197, N198",
  "N200, N201, P158",
  "P157, Text of the Haggadah, P170",
  "P168",
  "P169",
  "P171",
  "P171, P153",
  "P153",
  "P153",
  "P153",
  "P153",
  "P153",
  "P153, P59",
  "P59",
  "P59, Laws of Megillah and Chanukah Chapters 1-2",
  "Laws of Megillah and Chanukah Chapters 3-4, P213",
  "P213",
  "N355",
  "N355",
  "N355",
  "N262",
  "N262",
  "P212",
  "P212",
  "P222",
  "P222",
  "N356",
  "N356",
  "N356, P216",
  "P217",
  "N357",
  "P220, P218, N358, P219, N359",
  "P223, N104",
  "N105, N330, N331, N332, N333, N334",
  "N336, N335, N337, N338, N339",
  "N340, N341, N342, N343, N344, N345",
  "N348, N349, N350, N351",
  "N352, N347, N346",
  "N52, N53, N55, N54, N354, N360, N361",
  "N161, N162, P38, N160, N158, N159",
  "N353, P149",
  "P150, P151, P152, N172, N174",
  "N173, N175, N176, N177, N178",
  "N179, N180, N188",
  "N181, N182, N184, N185, N183",
  "N187, N186, N189, N190, N191, N192",
  "N193, N153, N194, P146",
  "N101",
  "P147",
  "N306",
  "P148",
  "N61",
  "N62",
  "N248, N249",
  "P7",
  "P94",
  "P94",
  "N157",
  "P95",
  "P95, P92, N209",
  "N202, N203, N204",
  "N205, N206, N208, N207",
  "P93, P114",
  "P115, P116, P117",
  "P145, N110",
  "N111, N215",
  "N216",
  "N217, N218",
  "N42, P120, N210",
  "P121, N211, P123, N212",
  "P124, N213, P122, N214",
  "P130, P195, N232",
  "P126, P129",
  "N154",
  "N133, N134",
  "N135, N136",
  "N137",
  "P127",
  "P127",
  "P127",
  "P127",
  "P127, P128, N152",
  "N150, N151",
  "N141, N142, N143",
  "P119",
  "P131, P125",
  "N149, P132",
  "P133, P143, P144",
  "P80, P81",
  "P82, P135, N220, N221, N222",
  "N223, P134, P141, N230, N231",
  "P140, P136, P137, N224, N225, N226",
  "P138, N227, P139",
  "N169, N170, P183, N228, P20",
  "N79, N80",
  "P21",
  "P22, N67, P35, N83, N84",
  "N85, N82, P34, N86",
  "P23, N72, P32, P36",
  "P33, N88, N87, N73, N163, N164",
  "N68, N165, P31, N77, N78",
  "N75, N76, P24, N69, N70, N71",
  "N74, P61, N91, N92, N93",
  "N94, N95, N96, N97, P86",
  "P60, N100, N98, P62, N99",
  "P63, N146, P64",
  "N139, N112, P65",
  "P89, N145, N148",
  "P66, N147, P67, N102, N103, N138",
  "N124, P88, P83, N155",
  "P84, P85, N90",
  "N89, P39, P29, N81, P30",
  "P28, P25, P40, P41, P27, P42",
  "P43, P44, P45, P46, P47, P48, P50, P51",
  "P161, N140",
  "N132",
  "N120",
  "N131",
  "N130, N129",
  "P91",
  "P90",
  "P49",
  "P49, P118",
  "N113",
  "N114",
  "N114, P55, N115, N116",
  "P57, P56, P58",
  "N125, N123, N128, N126, N127, N121, N122",
  "N117, N119, N118, P53, P52",
  "P54, N156, N229, P16, P79",
  "N144, N108",
  "P78",
  "N109, P69",
  "P70",
  "P70",
  "P71",
  "P72",
  "P68, P75, P76",
  "P74, P77",
  "N106, P87",
  "N107, P107",
  "P107",
  "P107",
  "P107",
  "P107",
  "P107",
  "P107",
  "P107",
  "P107, P113",
  "P113",
  "P113",
  "P108",
  "P108",
  "P108, P101",
  "N308, N307",
  "P112",
  "P110",
  "P111",
  "P102, P103",
  "P99",
  "P100",
  "P106",
  "P104",
  "P104, P96",
  "P96",
  "P97",
  "P97",
  "P105",
  "P105",
  "P105",
  "P98",
  "P98",
  "P98",
  "P98",
  "P98",
  "P98",
  "P107",
  "P108",
  "P101",
  "P99",
  "P100",
  "P106",
  "P104",
  "P96",
  "P109",
  "P109",
  "P109",
  "P109",
  "P109, P237",
  "P240",
  "P238",
  "P241",
  "P241",
  "N244, P239",
  "P208, N271, N272",
  "N246, N243",
  "N245",
  "N247",
  "N265",
  "N266",
  "P194",
  "N269, P204",
  "P236",
  "P236",
  "P236, N289, N296",
  "P225, N295, N292",
  "P247, N293, N297, P182",
  "P181, N309, N298, P184",
  "N299, P202, P203, N270",
  "P245",
  "P245",
  "N250",
  "N250",
  "N251",
  "N251",
  "N253",
  "N253",
  "N252",
  "N252",
  "P245",
  "P245",
  "P245",
  "P245",
  "P236",
  "P236",
  "P236",
  "P236",
  "P245",
  "P245",
  "P245",
  "P245",
  "P232, N258, N259, N257, N260",
  "P196, N233, P234, P233, N261",
  "P235, N254, N255",
  "P243",
  "P200, N238",
  "P201",
  "N267, N268",
  "N219, P244",
  "P244",
  "P242",
  "P197, N234",
  "P142",
  "N239",
  "P199, N240",
  "N241, N242",
  "N235",
  "N236",
  "N237",
  "P198",
  "P246",
  "P246",
  "P246",
  "P246",
  "P246",
  "P246, P248",
  "P248",
  "P248",
  "P248",
  "P176, N284, P175",
  "N282, N283, P229, P228",
  "P226, P227, P230, P231, N66",
  "N310, P224, N300",
  "N294, N290",
  "N279, N277, N275, N278, N273",
  "N280, P177, N276, N274",
  "N315, N281, N316",
  "N317, P178",
  "P179",
  "N291",
  "N288",
  "N286",
  "N287",
  "N285",
  "P180",
  "P174, N312, N313, N314",
  "N318, N319, P210, P211",
  "N195, P37",
  "N168",
  "N167",
  "N166",
  "N166",
  "P173, N362, N364, N363, N365",
  "P187, N49, P188, P189, N59",
  "N46, P190, N56, N57, P192, P193",
  "P191, P214, N311, N58, P221, N263, N264"
];

// node_modules/@hebcal/learning/dist/esm/seferHaMitzvotBase.js
var cycleLen3 = seferHaMitzvot_json_default.length;
var cycleStartDate4 = new Date(1984, 3, 29);
var seferHaMitzvotStart = greg2abs(cycleStartDate4);
var notes = {
  140: [148, 149, 161],
  161: [149, 148, 140],
  258: [296, 295, 259],
  259: [295, 296, 258]
};
function getNote(day) {
  const arr = notes[day];
  if (!arr) {
    return void 0;
  }
  const [nm1, nm2, otherDay] = arr;
  return `In some editions of the Sefer Hamitzvot Schedule, today\u2019s Sefer Hamitzvot (Day ${day}) has Negative Mitzvah ${nm1} listed instead of Negative Mitzvah ${nm2} (and Day ${otherDay} has Negative Mitzvah ${nm2} instead of ${nm1})`;
}
function seferHaMitzvot(date) {
  const cday = getAbsDate(date);
  checkTooEarly(cday, seferHaMitzvotStart, "Sefer Hamitzvot");
  const day0 = (cday - seferHaMitzvotStart) % cycleLen3;
  const reading = seferHaMitzvot_json_default[day0];
  const day = day0 + 1;
  const note = getNote(day);
  return note ? { day, reading, note } : { day, reading };
}

// node_modules/@hebcal/learning/dist/esm/SeferHaMitzvotEvent.js
function commandmentType(part) {
  if (!/^[PN]\d/.test(part)) {
    return void 0;
  }
  return part[0] === "P" ? "Positive" : "Negative";
}
var SeferHaMitzvotEvent = class extends DailyLearningEvent {
  reading;
  get category() {
    return "Sefer Hamitzvot";
  }
  constructor(date, reading) {
    const desc = `Day ${reading.day}: ${reading.reading}`;
    super(date, desc);
    this.reading = reading;
    if (reading.note) {
      this.memo = reading.note;
    }
  }
  render(_locale) {
    const r = this.reading;
    const parts = r.reading.split(", ");
    let prev;
    let str = "";
    for (const part of parts) {
      const type = commandmentType(part);
      const suffix = part.substring(1);
      if (type && type === prev) {
        str += `, ${suffix}`;
      } else if (type) {
        str += `; ${type} Commandment ${suffix}`;
      } else {
        str += `; ${part}`;
      }
      prev = type;
    }
    if (r.note) {
      str += "; Note About Varying Customs";
    }
    return `Day ${r.day}: ` + str.substring(2);
  }
  renderBrief(_locale) {
    return this.getDesc();
  }
  /**
   * Returns a link to chabad.org
   */
  url() {
    const dt = this.getDate().greg();
    const yy = dt.getFullYear();
    const mm = dt.getMonth() + 1;
    const dd = dt.getDate();
    const dateStr = `${mm}/${dd}/${yy}`;
    return `https://www.chabad.org/dailystudy/seferHamitzvos.asp?tdate=${dateStr}`;
  }
  getCategories() {
    return ["seferHaMitzvot"];
  }
};

// node_modules/@hebcal/learning/dist/esm/seferHaMitzvot.js
wrapSchedule("seferHaMitzvot", seferHaMitzvotStart, (hd) => new SeferHaMitzvotEvent(hd, seferHaMitzvot(hd)));

// node_modules/@hebcal/learning/dist/esm/shemiratHaLashonBase.js
var { TISHREI: TISHREI6, CHESHVAN: CHESHVAN7, KISLEV: KISLEV5, TEVET: TEVET5, SHVAT: SHVAT5, ADAR_I: ADAR_I6, ADAR_II: ADAR_II7, NISAN: NISAN9, IYYAR: IYYAR6, SIVAN: SIVAN6, TAMUZ: TAMUZ5, AV: AV6, ELUL: ELUL5 } = months;
var startDate7 = new HDate(21, SHVAT5, 5636);
var shemiratHaLashonStart = startDate7.abs();
var Book1 = 1;
var Book2 = 2;
var Hakdamah2 = "Hakdamah";
var Shar_Hazechira = "Shar Hazechira";
var Shar_Hatorah = "Shar Hatorah";
var Shar_Hatvuna = "Shar Hatvuna";
var Epilogue = "Chasimas Hasefer";
var Chapters = "x";
var englishNames2 = {
  Hakdamah: "Introduction",
  Shar_Hazechira: "The Gate of Remembering",
  Shar_Hatvuna: "The Gate of Discerning",
  Shar_Hatorah: "The Gate of Torah",
  Chasimas_Hasefer: "Epilogue",
  x: null
};
var schedule2 = [
  [[1, TISHREI6], [1, TISHREI6], Book1, Hakdamah2, 1, 2],
  [[2, TISHREI6], [2, TISHREI6], Book1, Hakdamah2, 3, 4],
  [[3, TISHREI6], [3, TISHREI6], Book1, Hakdamah2, 5, 6],
  [[4, TISHREI6], [4, TISHREI6], Book1, Hakdamah2, 7, 13],
  [[5, TISHREI6], [5, TISHREI6], Book1, Hakdamah2, 14, 15],
  [[6, TISHREI6], [6, TISHREI6], Book1, Hakdamah2, 16, void 0],
  [[7, TISHREI6], [7, TISHREI6], Book1, Hakdamah2, 17, void 0],
  [[8, TISHREI6], [8, TISHREI6], Book1, Hakdamah2, 18, 20],
  [[9, TISHREI6], [9, TISHREI6], Book1, Hakdamah2, 21, 22],
  [[10, TISHREI6], [10, TISHREI6], Book1, Hakdamah2, 23, 24],
  [[11, TISHREI6], [11, TISHREI6], Book1, Shar_Hazechira, 1.1, 1.4],
  [[12, TISHREI6], [12, TISHREI6], Book1, Shar_Hazechira, 1.5, 1.6],
  [[13, TISHREI6], [13, TISHREI6], Book1, Shar_Hazechira, 1.7, void 0],
  [[14, TISHREI6], [14, TISHREI6], Book1, Shar_Hazechira, 2.1, 2.5],
  [[15, TISHREI6], [15, TISHREI6], Book1, Shar_Hazechira, 2.6, 2.8],
  [[15, TISHREI6], [16, TISHREI6], Book1, Shar_Hazechira, 2.9, void 0],
  [[16, TISHREI6], [17, TISHREI6], Book1, Shar_Hazechira, "2.10", 2.11],
  [[16, TISHREI6], [18, TISHREI6], Book1, Shar_Hazechira, 2.12, void 0],
  [[17, TISHREI6], [19, TISHREI6], Book1, Shar_Hazechira, 2.13, 2.14],
  [[18, TISHREI6], [20, TISHREI6], Book1, Shar_Hazechira, 3.1, 3.5],
  [[18, TISHREI6], [21, TISHREI6], Book1, Shar_Hazechira, 3.6, void 0],
  [[19, TISHREI6], [22, TISHREI6], Book1, Shar_Hazechira, 3.7, 3.8],
  [[20, TISHREI6], [23, TISHREI6], Book1, Shar_Hazechira, 4.1, 4.2],
  [[20, TISHREI6], [24, TISHREI6], Book1, Shar_Hazechira, 4.3, 4.4],
  [[21, TISHREI6], [25, TISHREI6], Book1, Shar_Hazechira, 4.5, 4.6],
  [[22, TISHREI6], [26, TISHREI6], Book1, Shar_Hazechira, 4.7, 4.9],
  [[23, TISHREI6], [27, TISHREI6], Book1, Shar_Hazechira, "4.10", 4.16],
  [[24, TISHREI6], [28, TISHREI6], Book1, Shar_Hazechira, 4.17, 4.19],
  [[25, TISHREI6], [29, TISHREI6], Book1, Shar_Hazechira, 5.1, 5.4],
  [[26, TISHREI6], [30, TISHREI6], Book1, Shar_Hazechira, 5.5, 5.6],
  [[27, TISHREI6], [1, CHESHVAN7], Book1, Shar_Hazechira, 5.7, void 0],
  [[27, TISHREI6], [2, CHESHVAN7], Book1, Shar_Hazechira, 5.8, "5.10"],
  [[28, TISHREI6], [3, CHESHVAN7], Book1, Shar_Hazechira, 6.1, 6.4],
  [[29, TISHREI6], [4, CHESHVAN7], Book1, Shar_Hazechira, 6.5, 6.6],
  [[29, TISHREI6], [5, CHESHVAN7], Book1, Shar_Hazechira, 6.7, 6.9],
  [[30, TISHREI6], [6, CHESHVAN7], Book1, Shar_Hazechira, "6.10", void 0],
  [[1, CHESHVAN7], [7, CHESHVAN7], Book1, Shar_Hazechira, 7.1, 7.7],
  [[2, CHESHVAN7], [8, CHESHVAN7], Book1, Shar_Hazechira, 7.8, 7.11],
  [[3, CHESHVAN7], [9, CHESHVAN7], Book1, Shar_Hazechira, 7.12, 7.15],
  [[4, CHESHVAN7], [10, CHESHVAN7], Book1, Shar_Hazechira, 7.16, 7.17],
  [[5, CHESHVAN7], [11, CHESHVAN7], Book1, Shar_Hazechira, 7.18, 7.19],
  [[6, CHESHVAN7], [12, CHESHVAN7], Book1, Shar_Hazechira, 8.1, 8.4],
  [[7, CHESHVAN7], [13, CHESHVAN7], Book1, Shar_Hazechira, 8.5, void 0],
  [[7, CHESHVAN7], [14, CHESHVAN7], Book1, Shar_Hazechira, 8.6, void 0],
  [[8, CHESHVAN7], [15, CHESHVAN7], Book1, Shar_Hazechira, 8.7, 8.9],
  [[9, CHESHVAN7], [16, CHESHVAN7], Book1, Shar_Hazechira, "8.10", 8.13],
  [[10, CHESHVAN7], [17, CHESHVAN7], Book1, Shar_Hazechira, 9.1, 9.4],
  [[11, CHESHVAN7], [18, CHESHVAN7], Book1, Shar_Hazechira, 9.5, void 0],
  [[12, CHESHVAN7], [19, CHESHVAN7], Book1, Shar_Hazechira, 9.6, 9.7],
  [[13, CHESHVAN7], [20, CHESHVAN7], Book1, Shar_Hazechira, 10.1, 10.2],
  [[14, CHESHVAN7], [21, CHESHVAN7], Book1, Shar_Hazechira, 10.3, void 0],
  [[15, CHESHVAN7], [22, CHESHVAN7], Book1, Shar_Hazechira, 10.4, 10.6],
  [[16, CHESHVAN7], [23, CHESHVAN7], Book1, Shar_Hazechira, 11.1, 11.2],
  [[16, CHESHVAN7], [24, CHESHVAN7], Book1, Shar_Hazechira, 11.3, 11.6],
  [[17, CHESHVAN7], [25, CHESHVAN7], Book1, Shar_Hazechira, 11.7, 11.9],
  [[18, CHESHVAN7], [26, CHESHVAN7], Book1, Shar_Hazechira, "11.10", void 0],
  [[19, CHESHVAN7], [27, CHESHVAN7], Book1, Shar_Hazechira, 11.11, void 0],
  [[20, CHESHVAN7], [28, CHESHVAN7], Book1, Shar_Hazechira, 11.12, 11.15],
  [[21, CHESHVAN7], [29, CHESHVAN7], Book1, Shar_Hazechira, 12.1, 12.3],
  [[22, CHESHVAN7], [30, CHESHVAN7], Book1, Shar_Hazechira, 12.4, void 0],
  [[23, CHESHVAN7], [1, KISLEV5], Book1, Shar_Hazechira, 12.5, 12.6],
  [[24, CHESHVAN7], [2, KISLEV5], Book1, Shar_Hazechira, 13.1, 13.3],
  [[25, CHESHVAN7], [3, KISLEV5], Book1, Shar_Hazechira, 13.4, void 0],
  [[26, CHESHVAN7], [4, KISLEV5], Book1, Shar_Hazechira, 13.5, void 0],
  [[27, CHESHVAN7], [5, KISLEV5], Book1, Shar_Hazechira, 13.6, 13.7],
  [[28, CHESHVAN7], [6, KISLEV5], Book1, Shar_Hazechira, 14.1, 14.2],
  [[29, CHESHVAN7], [7, KISLEV5], Book1, Shar_Hazechira, 14.3, 14.4],
  [[30, CHESHVAN7], [8, KISLEV5], Book1, Shar_Hazechira, 14.5, void 0],
  [[1, KISLEV5], [9, KISLEV5], Book1, Shar_Hazechira, 15.1, 15.3],
  [[2, KISLEV5], [10, KISLEV5], Book1, Shar_Hazechira, 15.4, 15.7],
  [[3, KISLEV5], [11, KISLEV5], Book1, Shar_Hazechira, 15.8, "15.10"],
  [[3, KISLEV5], [12, KISLEV5], Book1, Shar_Hazechira, 15.11, void 0],
  [[4, KISLEV5], [13, KISLEV5], Book1, Shar_Hazechira, 15.12, 15.15],
  [[5, KISLEV5], [14, KISLEV5], Book1, Shar_Hazechira, 16.1, 16.2],
  [[6, KISLEV5], [15, KISLEV5], Book1, Shar_Hazechira, 16.3, 16.4],
  [[7, KISLEV5], [16, KISLEV5], Book1, Shar_Hazechira, 16.5, void 0],
  [[8, KISLEV5], [17, KISLEV5], Book1, Shar_Hazechira, 16.6, void 0],
  [[9, KISLEV5], [18, KISLEV5], Book1, Shar_Hazechira, 16.7, void 0],
  [[10, KISLEV5], [19, KISLEV5], Book1, Shar_Hazechira, 17.1, 17.2],
  [[10, KISLEV5], [20, KISLEV5], Book1, Shar_Hazechira, 17.3, void 0],
  [[11, KISLEV5], [21, KISLEV5], Book1, Shar_Hazechira, 17.4, 17.6],
  [[12, KISLEV5], [22, KISLEV5], Book1, Shar_Hazechira, 17.7, void 0],
  [[13, KISLEV5], [23, KISLEV5], Book1, Shar_Hatvuna, 1.1, 1.2],
  [[14, KISLEV5], [24, KISLEV5], Book1, Shar_Hatvuna, 1.3, void 0],
  [[15, KISLEV5], [25, KISLEV5], Book1, Shar_Hatvuna, 1.4, void 0],
  [[16, KISLEV5], [26, KISLEV5], Book1, Shar_Hatvuna, 2.1, 2.2],
  [[17, KISLEV5], [27, KISLEV5], Book1, Shar_Hatvuna, 2.3, void 0],
  [[18, KISLEV5], [28, KISLEV5], Book1, Shar_Hatvuna, 2.4, void 0],
  [[19, KISLEV5], [29, KISLEV5], Book1, Shar_Hatvuna, 2.5, void 0],
  [[20, KISLEV5], [30, KISLEV5], Book1, Shar_Hatvuna, 2.6, "2.10"],
  [[21, KISLEV5], [1, TEVET5], Book1, Shar_Hatvuna, 3.1, 3.2],
  [[22, KISLEV5], [2, TEVET5], Book1, Shar_Hatvuna, 3.3, void 0],
  [[23, KISLEV5], [3, TEVET5], Book1, Shar_Hatvuna, 3.4, 3.5],
  [[24, KISLEV5], [4, TEVET5], Book1, Shar_Hatvuna, 3.6, void 0],
  [[25, KISLEV5], [5, TEVET5], Book1, Shar_Hatvuna, 3.7, 3.8],
  [[26, KISLEV5], [6, TEVET5], Book1, Shar_Hatvuna, 4.1, 4.3],
  [[27, KISLEV5], [7, TEVET5], Book1, Shar_Hatvuna, 4.4, void 0],
  [[28, KISLEV5], [8, TEVET5], Book1, Shar_Hatvuna, 4.5, 4.6],
  [[29, KISLEV5], [9, TEVET5], Book1, Shar_Hatvuna, 5.1, 5.2],
  [[30, KISLEV5], [10, TEVET5], Book1, Shar_Hatvuna, 5.3, 5.4],
  [[1, TEVET5], [11, TEVET5], Book1, Shar_Hatvuna, 5.5, 5.6],
  [[2, TEVET5], [12, TEVET5], Book1, Shar_Hatvuna, 6.1, 6.5],
  [[3, TEVET5], [13, TEVET5], Book1, Shar_Hatvuna, 6.6, void 0],
  [[4, TEVET5], [14, TEVET5], Book1, Shar_Hatvuna, 6.7, 6.8],
  [[5, TEVET5], [15, TEVET5], Book1, Shar_Hatvuna, 6.9, 6.13],
  [[6, TEVET5], [16, TEVET5], Book1, Shar_Hatvuna, 7.1, 7.2],
  [[7, TEVET5], [17, TEVET5], Book1, Shar_Hatvuna, 7.3, 7.5],
  [[8, TEVET5], [18, TEVET5], Book1, Shar_Hatvuna, 7.6, 7.9],
  [[9, TEVET5], [19, TEVET5], Book1, Shar_Hatvuna, "7.10", 7.11],
  [[10, TEVET5], [20, TEVET5], Book1, Shar_Hatvuna, 7.12, void 0],
  [[11, TEVET5], [21, TEVET5], Book1, Shar_Hatvuna, 8.1, 8.3],
  [[12, TEVET5], [22, TEVET5], Book1, Shar_Hatvuna, 8.4, 8.5],
  [[13, TEVET5], [23, TEVET5], Book1, Shar_Hatvuna, 8.6, 8.7],
  [[14, TEVET5], [24, TEVET5], Book1, Shar_Hatvuna, 8.8, 8.9],
  [[15, TEVET5], [25, TEVET5], Book1, Shar_Hatvuna, "8.10", 8.12],
  [[16, TEVET5], [26, TEVET5], Book1, Shar_Hatvuna, 8.13, void 0],
  [[17, TEVET5], [27, TEVET5], Book1, Shar_Hatvuna, 9.1, 9.2],
  [[18, TEVET5], [28, TEVET5], Book1, Shar_Hatvuna, 9.3, void 0],
  [[19, TEVET5], [29, TEVET5], Book1, Shar_Hatvuna, 9.4, void 0],
  [[20, TEVET5], [1, SHVAT5], Book1, Shar_Hatvuna, 9.5, 9.6],
  [[21, TEVET5], [2, SHVAT5], Book1, Shar_Hatvuna, 10.1, 10.3],
  [[22, TEVET5], [3, SHVAT5], Book1, Shar_Hatvuna, 10.4, void 0],
  [[23, TEVET5], [4, SHVAT5], Book1, Shar_Hatvuna, 10.5, void 0],
  [[24, TEVET5], [5, SHVAT5], Book1, Shar_Hatvuna, 10.6, void 0],
  [[25, TEVET5], [6, SHVAT5], Book1, Shar_Hatvuna, 11.1, 11.2],
  [[26, TEVET5], [7, SHVAT5], Book1, Shar_Hatvuna, 11.3, 11.4],
  [[27, TEVET5], [8, SHVAT5], Book1, Shar_Hatvuna, 11.5, 11.7],
  [[28, TEVET5], [9, SHVAT5], Book1, Shar_Hatvuna, 12.1, 12.2],
  [[29, TEVET5], [10, SHVAT5], Book1, Shar_Hatvuna, 12.3, void 0],
  [[1, SHVAT5], [11, SHVAT5], Book1, Shar_Hatvuna, 12.4, void 0],
  [[2, SHVAT5], [12, SHVAT5], Book1, Shar_Hatvuna, 12.5, 12.6],
  [[3, SHVAT5], [13, SHVAT5], Book1, Shar_Hatvuna, 13.1, 13.2],
  [[4, SHVAT5], [14, SHVAT5], Book1, Shar_Hatvuna, 13.3, 13.4],
  [[5, SHVAT5], [15, SHVAT5], Book1, Shar_Hatvuna, 13.5, void 0],
  [[5, SHVAT5], [16, SHVAT5], Book1, Shar_Hatvuna, 13.6, void 0],
  [[6, SHVAT5], [17, SHVAT5], Book1, Shar_Hatvuna, 13.7, 13.8],
  [[7, SHVAT5], [18, SHVAT5], Book1, Shar_Hatvuna, 13.9, void 0],
  [[8, SHVAT5], [19, SHVAT5], Book1, Shar_Hatvuna, "13.10", void 0],
  [[9, SHVAT5], [20, SHVAT5], Book1, Shar_Hatvuna, 13.11, 13.13],
  [[10, SHVAT5], [21, SHVAT5], Book1, Shar_Hatvuna, 14.1, 14.3],
  [[11, SHVAT5], [22, SHVAT5], Book1, Shar_Hatvuna, 14.4, void 0],
  [[12, SHVAT5], [23, SHVAT5], Book1, Shar_Hatvuna, 14.5, 14.6],
  [[13, SHVAT5], [24, SHVAT5], Book1, Shar_Hatvuna, 14.7, 14.8],
  [[14, SHVAT5], [25, SHVAT5], Book1, Shar_Hatvuna, 15.1, 15.3],
  [[15, SHVAT5], [26, SHVAT5], Book1, Shar_Hatvuna, 15.4, 15.5],
  [[16, SHVAT5], [27, SHVAT5], Book1, Shar_Hatvuna, 15.6, void 0],
  [[17, SHVAT5], [28, SHVAT5], Book1, Shar_Hatvuna, 16.1, 16.3],
  [[18, SHVAT5], [29, SHVAT5], Book1, Shar_Hatvuna, 16.4, 16.8],
  [[19, SHVAT5], [30, SHVAT5], Book1, Shar_Hatvuna, 16.9, 16.11],
  [[20, SHVAT5], [1, ADAR_I6], Book1, Shar_Hatvuna, 16.12, void 0],
  [[21, SHVAT5], [2, ADAR_I6], Book1, Shar_Hatvuna, 16.13, void 0],
  [[22, SHVAT5], [3, ADAR_I6], Book1, Shar_Hatvuna, 16.14, 16.15],
  [[23, SHVAT5], [4, ADAR_I6], Book1, Shar_Hatvuna, 17.1, 17.4],
  [[23, SHVAT5], [5, ADAR_I6], Book1, Shar_Hatvuna, 17.5, 17.6],
  [[24, SHVAT5], [6, ADAR_I6], Book1, Shar_Hatvuna, 17.7, 17.9],
  [[25, SHVAT5], [7, ADAR_I6], Book1, Shar_Hatvuna, "17.10", void 0],
  [[26, SHVAT5], [8, ADAR_I6], Book1, Shar_Hatvuna, 17.11, 17.12],
  [[27, SHVAT5], [9, ADAR_I6], Book1, Shar_Hatorah, 1.1, 1.3],
  [[28, SHVAT5], [10, ADAR_I6], Book1, Shar_Hatorah, 1.4, void 0],
  [[29, SHVAT5], [11, ADAR_I6], Book1, Shar_Hatorah, 1.5, 1.7],
  [[30, SHVAT5], [12, ADAR_I6], Book1, Shar_Hatorah, 1.8, 1.9],
  [[1, ADAR_I6], [13, ADAR_I6], Book1, Shar_Hatorah, "1.10", void 0],
  [[2, ADAR_I6], [14, ADAR_I6], Book1, Shar_Hatorah, 1.11, 1.12],
  [[3, ADAR_I6], [15, ADAR_I6], Book1, Shar_Hatorah, 1.13, void 0],
  [[4, ADAR_I6], [16, ADAR_I6], Book1, Shar_Hatorah, 1.14, 1.16],
  [[5, ADAR_I6], [17, ADAR_I6], Book1, Shar_Hatorah, 2.1, 2.3],
  [[6, ADAR_I6], [18, ADAR_I6], Book1, Shar_Hatorah, 2.4, 2.9],
  [[7, ADAR_I6], [19, ADAR_I6], Book1, Shar_Hatorah, "2.10", void 0],
  [[8, ADAR_I6], [20, ADAR_I6], Book1, Shar_Hatorah, 2.11, void 0],
  [[9, ADAR_I6], [21, ADAR_I6], Book1, Shar_Hatorah, 2.12, 2.16],
  [[10, ADAR_I6], [22, ADAR_I6], Book1, Shar_Hatorah, 2.17, 2.19],
  [[10, ADAR_I6], [23, ADAR_I6], Book1, Shar_Hatorah, "2.20", 2.23],
  [[11, ADAR_I6], [24, ADAR_I6], Book1, Shar_Hatorah, 2.24, 2.25],
  [[11, ADAR_I6], [25, ADAR_I6], Book1, Shar_Hatorah, 2.26, 2.27],
  [[12, ADAR_I6], [26, ADAR_I6], Book1, Shar_Hatorah, 3.1, 3.3],
  [[13, ADAR_I6], [27, ADAR_I6], Book1, Shar_Hatorah, 3.4, 3.6],
  [[13, ADAR_I6], [28, ADAR_I6], Book1, Shar_Hatorah, 3.7, void 0],
  [[14, ADAR_I6], [29, ADAR_I6], Book1, Shar_Hatorah, 3.8, void 0],
  [[15, ADAR_I6], [30, ADAR_I6], Book1, Shar_Hatorah, 3.9, 3.12],
  [[16, ADAR_I6], [1, ADAR_II7], Book1, Shar_Hatorah, 3.13, 3.14],
  [[17, ADAR_I6], [2, ADAR_II7], Book1, Shar_Hatorah, 3.15, void 0],
  [[18, ADAR_I6], [3, ADAR_II7], Book1, Shar_Hatorah, 3.16, 3.19],
  [[19, ADAR_I6], [4, ADAR_II7], Book1, Shar_Hatorah, 4.1, 4.3],
  [[20, ADAR_I6], [5, ADAR_II7], Book1, Shar_Hatorah, 4.4, 4.5],
  [[21, ADAR_I6], [6, ADAR_II7], Book1, Shar_Hatorah, 4.6, 4.7],
  [[22, ADAR_I6], [7, ADAR_II7], Book1, Shar_Hatorah, 4.8, 4.11],
  [[23, ADAR_I6], [8, ADAR_II7], Book1, Shar_Hatorah, 4.12, 4.16],
  [[24, ADAR_I6], [9, ADAR_II7], Book1, Shar_Hatorah, 4.17, 4.19],
  [[25, ADAR_I6], [10, ADAR_II7], Book1, Shar_Hatorah, "4.20", 4.25],
  [[26, ADAR_I6], [11, ADAR_II7], Book1, Shar_Hatorah, 4.26, void 0],
  [[27, ADAR_I6], [12, ADAR_II7], Book1, Shar_Hatorah, 4.27, 4.29],
  [[28, ADAR_I6], [13, ADAR_II7], Book1, Shar_Hatorah, 5.1, 5.2],
  [[29, ADAR_I6], [14, ADAR_II7], Book1, Shar_Hatorah, 5.3, 5.4],
  [[1, NISAN9], [15, ADAR_II7], Book1, Shar_Hatorah, 5.5, void 0],
  [[2, NISAN9], [16, ADAR_II7], Book1, Shar_Hatorah, 5.6, 5.8],
  [[3, NISAN9], [17, ADAR_II7], Book1, Shar_Hatorah, 5.9, 5.11],
  [[4, NISAN9], [18, ADAR_II7], Book1, Shar_Hatorah, 5.12, 5.13],
  [[5, NISAN9], [19, ADAR_II7], Book1, Shar_Hatorah, 5.14, 5.15],
  [[6, NISAN9], [20, ADAR_II7], Book1, Shar_Hatorah, 5.16, 5.17],
  [[7, NISAN9], [21, ADAR_II7], Book1, Shar_Hatorah, 6.1, 6.3],
  [[8, NISAN9], [22, ADAR_II7], Book1, Shar_Hatorah, 6.4, 6.5],
  [[9, NISAN9], [23, ADAR_II7], Book1, Shar_Hatorah, 6.6, 6.9],
  [[10, NISAN9], [24, ADAR_II7], Book1, Shar_Hatorah, "6.10", 6.14],
  [[11, NISAN9], [25, ADAR_II7], Book1, Shar_Hatorah, 6.15, 6.16],
  [[12, NISAN9], [26, ADAR_II7], Book1, Shar_Hatorah, 7.1, 7.2],
  [[13, NISAN9], [27, ADAR_II7], Book1, Shar_Hatorah, 7.3, 7.4],
  [[14, NISAN9], [28, ADAR_II7], Book1, Shar_Hatorah, 7.5, 7.6],
  [[15, NISAN9], [29, ADAR_II7], Book1, Shar_Hatorah, 7.7, 7.8],
  [[16, NISAN9], [1, NISAN9], Book1, Shar_Hatorah, 7.9, void 0],
  [[17, NISAN9], [2, NISAN9], Book1, Shar_Hatorah, "7.10", 7.11],
  [[18, NISAN9], [3, NISAN9], Book1, Shar_Hatorah, 7.12, 7.14],
  [[19, NISAN9], [4, NISAN9], Book1, Shar_Hatorah, 7.15, 7.17],
  [[20, NISAN9], [5, NISAN9], Book1, Shar_Hatorah, 7.18, void 0],
  [[21, NISAN9], [6, NISAN9], Book1, Shar_Hatorah, 7.19, void 0],
  [[22, NISAN9], [7, NISAN9], Book1, Shar_Hatorah, 8.1, 8.3],
  [[23, NISAN9], [8, NISAN9], Book1, Shar_Hatorah, 8.4, void 0],
  [[24, NISAN9], [9, NISAN9], Book1, Shar_Hatorah, 8.5, 8.6],
  [[25, NISAN9], [10, NISAN9], Book1, Shar_Hatorah, 8.7, void 0],
  [[26, NISAN9], [11, NISAN9], Book1, Shar_Hatorah, 8.8, void 0],
  [[27, NISAN9], [12, NISAN9], Book1, Shar_Hatorah, 8.9, "8.10"],
  [[28, NISAN9], [13, NISAN9], Book1, Shar_Hatorah, 9.1, 9.5],
  [[29, NISAN9], [14, NISAN9], Book1, Shar_Hatorah, 9.6, 9.7],
  [[30, NISAN9], [15, NISAN9], Book1, Shar_Hatorah, 9.8, 9.11],
  [[1, IYYAR6], [16, NISAN9], Book1, Shar_Hatorah, 9.12, void 0],
  [[2, IYYAR6], [17, NISAN9], Book1, Shar_Hatorah, 9.13, 9.14],
  [[3, IYYAR6], [18, NISAN9], Book1, Shar_Hatorah, 9.15, 9.17],
  [[4, IYYAR6], [19, NISAN9], Book1, Shar_Hatorah, 10.1, 10.4],
  [[5, IYYAR6], [20, NISAN9], Book1, Shar_Hatorah, 10.5, 10.7],
  [[6, IYYAR6], [21, NISAN9], Book1, Shar_Hatorah, 10.8, 10.9],
  [[7, IYYAR6], [22, NISAN9], Book1, Shar_Hatorah, "10.10", 10.11],
  [[8, IYYAR6], [23, NISAN9], Book1, Epilogue, 1.1, 1.4],
  [[9, IYYAR6], [24, NISAN9], Book1, Epilogue, 1.5, void 0],
  [[10, IYYAR6], [25, NISAN9], Book1, Epilogue, 2.1, 2.4],
  [[11, IYYAR6], [26, NISAN9], Book1, Epilogue, 2.5, void 0],
  [[12, IYYAR6], [27, NISAN9], Book1, Epilogue, 3.1, 3.2],
  [[13, IYYAR6], [28, NISAN9], Book1, Epilogue, 3.3, 3.4],
  [[14, IYYAR6], [29, NISAN9], Book1, Epilogue, 3.5, void 0],
  [[15, IYYAR6], [30, NISAN9], Book1, Epilogue, 3.6, void 0],
  [[16, IYYAR6], [1, IYYAR6], Book1, Epilogue, 4.1, 4.3],
  [[17, IYYAR6], [2, IYYAR6], Book1, Epilogue, 4.4, 4.5],
  [[18, IYYAR6], [3, IYYAR6], Book1, Epilogue, 4.6, 4.8],
  [[19, IYYAR6], [4, IYYAR6], Book1, Epilogue, 5.1, 5.3],
  [[20, IYYAR6], [5, IYYAR6], Book1, Epilogue, 6.1, 6.2],
  [[21, IYYAR6], [6, IYYAR6], Book1, Epilogue, 6.3, 6.4],
  [[22, IYYAR6], [7, IYYAR6], Book1, Epilogue, 6.5, 6.6],
  [[23, IYYAR6], [8, IYYAR6], Book1, Epilogue, 6.7, 6.9],
  [[24, IYYAR6], [9, IYYAR6], Book1, Epilogue, "6.10", 6.11],
  [[25, IYYAR6], [10, IYYAR6], Book1, Epilogue, 7.1, 7.5],
  [[26, IYYAR6], [11, IYYAR6], Book1, Epilogue, 7.6, void 0],
  [[27, IYYAR6], [12, IYYAR6], Book1, Epilogue, 7.7, 7.8],
  [[28, IYYAR6], [13, IYYAR6], Book1, Epilogue, 7.9, void 0],
  [[29, IYYAR6], [14, IYYAR6], Book1, Epilogue, "7.10", void 0],
  [[1, SIVAN6], [15, IYYAR6], Book1, Epilogue, 7.11, void 0],
  [[2, SIVAN6], [16, IYYAR6], Book1, Epilogue, 7.12, 7.13],
  [[3, SIVAN6], [17, IYYAR6], Book2, Chapters, 1.1, 1.2],
  [[4, SIVAN6], [18, IYYAR6], Book2, Chapters, 1.3, 1.5],
  [[5, SIVAN6], [19, IYYAR6], Book2, Chapters, 1.6, 1.7],
  [[6, SIVAN6], [20, IYYAR6], Book2, Chapters, 1.8, void 0],
  [[7, SIVAN6], [21, IYYAR6], Book2, Chapters, 2.1, 2.4],
  [[8, SIVAN6], [22, IYYAR6], Book2, Chapters, 2.5, 2.6],
  [[9, SIVAN6], [23, IYYAR6], Book2, Chapters, 2.7, void 0],
  [[10, SIVAN6], [24, IYYAR6], Book2, Chapters, 2.8, void 0],
  [[10, SIVAN6], [25, IYYAR6], Book2, Chapters, 2.9, void 0],
  [[11, SIVAN6], [26, IYYAR6], Book2, Chapters, "2.10", void 0],
  [[12, SIVAN6], [27, IYYAR6], Book2, Chapters, 2.11, void 0],
  [[13, SIVAN6], [28, IYYAR6], Book2, Chapters, 3.1, 3.2],
  [[14, SIVAN6], [29, IYYAR6], Book2, Chapters, 3.3, 3.4],
  [[15, SIVAN6], [1, SIVAN6], Book2, Chapters, 3.5, 3.6],
  [[16, SIVAN6], [2, SIVAN6], Book2, Chapters, 3.7, void 0],
  [[17, SIVAN6], [3, SIVAN6], Book2, Chapters, 4.1, 4.5],
  [[18, SIVAN6], [4, SIVAN6], Book2, Chapters, 4.6, 4.7],
  [[19, SIVAN6], [5, SIVAN6], Book2, Chapters, 5.1, 5.3],
  [[20, SIVAN6], [6, SIVAN6], Book2, Chapters, 5.4, 5.5],
  [[21, SIVAN6], [7, SIVAN6], Book2, Chapters, 5.6, 5.7],
  [[22, SIVAN6], [8, SIVAN6], Book2, Chapters, 6.1, 6.3],
  [[23, SIVAN6], [9, SIVAN6], Book2, Chapters, 6.4, 6.5],
  [[24, SIVAN6], [10, SIVAN6], Book2, Chapters, 7.1, 7.3],
  [[25, SIVAN6], [11, SIVAN6], Book2, Chapters, 7.4, void 0],
  [[25, SIVAN6], [12, SIVAN6], Book2, Chapters, 7.5, 7.6],
  [[26, SIVAN6], [13, SIVAN6], Book2, Chapters, 7.7, 7.9],
  [[27, SIVAN6], [14, SIVAN6], Book2, Chapters, 8.1, 8.3],
  [[28, SIVAN6], [15, SIVAN6], Book2, Chapters, 8.4, 8.5],
  [[29, SIVAN6], [16, SIVAN6], Book2, Chapters, 8.6, 8.7],
  [[30, SIVAN6], [17, SIVAN6], Book2, Chapters, 8.8, void 0],
  [[1, TAMUZ5], [18, SIVAN6], Book2, Chapters, 9.1, 9.5],
  [[2, TAMUZ5], [19, SIVAN6], Book2, Chapters, 9.6, 9.7],
  [[3, TAMUZ5], [20, SIVAN6], Book2, Chapters, 9.8, "9.10"],
  [[4, TAMUZ5], [21, SIVAN6], Book2, Chapters, 10.1, 10.4],
  [[5, TAMUZ5], [22, SIVAN6], Book2, Chapters, 11.1, 11.3],
  [[5, TAMUZ5], [23, SIVAN6], Book2, Chapters, 11.4, 11.6],
  [[6, TAMUZ5], [24, SIVAN6], Book2, Chapters, 11.7, 11.8],
  [[7, TAMUZ5], [25, SIVAN6], Book2, Chapters, 11.9, "11.10"],
  [[8, TAMUZ5], [26, SIVAN6], Book2, Chapters, 11.11, 11.12],
  [[9, TAMUZ5], [27, SIVAN6], Book2, Chapters, 11.13, void 0],
  [[10, TAMUZ5], [28, SIVAN6], Book2, Chapters, 11.14, 11.17],
  [[11, TAMUZ5], [29, SIVAN6], Book2, Chapters, 11.18, 11.19],
  [[12, TAMUZ5], [30, SIVAN6], Book2, Chapters, "11.20", 11.21],
  [[13, TAMUZ5], [1, TAMUZ5], Book2, Chapters, 11.22, 11.25],
  [[14, TAMUZ5], [2, TAMUZ5], Book2, Chapters, 12.1, 12.3],
  [[15, TAMUZ5], [3, TAMUZ5], Book2, Chapters, 12.4, void 0],
  [[16, TAMUZ5], [4, TAMUZ5], Book2, Chapters, 12.5, void 0],
  [[17, TAMUZ5], [5, TAMUZ5], Book2, Chapters, 12.6, void 0],
  [[18, TAMUZ5], [6, TAMUZ5], Book2, Chapters, 12.7, void 0],
  [[18, TAMUZ5], [7, TAMUZ5], Book2, Chapters, 12.8, void 0],
  [[19, TAMUZ5], [8, TAMUZ5], Book2, Chapters, 12.9, "12.10"],
  [[19, TAMUZ5], [9, TAMUZ5], Book2, Chapters, 12.11, void 0],
  [[20, TAMUZ5], [10, TAMUZ5], Book2, Chapters, 13.1, 13.4],
  [[21, TAMUZ5], [11, TAMUZ5], Book2, Chapters, 13.5, 13.7],
  [[22, TAMUZ5], [12, TAMUZ5], Book2, Chapters, 13.8, 13.13],
  [[23, TAMUZ5], [13, TAMUZ5], Book2, Chapters, 14.1, 14.4],
  [[24, TAMUZ5], [14, TAMUZ5], Book2, Chapters, 14.5, 14.7],
  [[25, TAMUZ5], [15, TAMUZ5], Book2, Chapters, 15.1, 15.3],
  [[26, TAMUZ5], [16, TAMUZ5], Book2, Chapters, 15.4, 15.6],
  [[27, TAMUZ5], [17, TAMUZ5], Book2, Chapters, 15.7, 15.8],
  [[28, TAMUZ5], [18, TAMUZ5], Book2, Chapters, 16.1, 16.4],
  [[29, TAMUZ5], [19, TAMUZ5], Book2, Chapters, 16.5, void 0],
  [[29, TAMUZ5], [20, TAMUZ5], Book2, Chapters, 16.6, "16.10"],
  [[1, AV6], [21, TAMUZ5], Book2, Chapters, 16.11, 16.12],
  [[2, AV6], [22, TAMUZ5], Book2, Chapters, 16.13, void 0],
  [[3, AV6], [23, TAMUZ5], Book2, Chapters, 16.14, void 0],
  [[3, AV6], [24, TAMUZ5], Book2, Chapters, 16.15, void 0],
  [[4, AV6], [25, TAMUZ5], Book2, Chapters, 17.1, 17.2],
  [[5, AV6], [26, TAMUZ5], Book2, Chapters, 17.3, void 0],
  [[6, AV6], [27, TAMUZ5], Book2, Chapters, 17.4, void 0],
  [[6, AV6], [28, TAMUZ5], Book2, Chapters, 17.5, void 0],
  [[7, AV6], [29, TAMUZ5], Book2, Chapters, 18.1, 18.7],
  [[8, AV6], [1, AV6], Book2, Chapters, 19.1, 19.2],
  [[9, AV6], [2, AV6], Book2, Chapters, 19.3, 19.4],
  [[10, AV6], [3, AV6], Book2, Chapters, 19.5, 19.6],
  [[11, AV6], [4, AV6], Book2, Chapters, 19.7, 19.8],
  [[12, AV6], [5, AV6], Book2, Chapters, 19.9, "19.10"],
  [[13, AV6], [6, AV6], Book2, Chapters, 19.11, 19.12],
  // this footnote is not a separate rule like some of them are. It may be easier if Sefaria adds it as its own rule
  [[14, AV6], [7, AV6], Book2, Chapters, "19.Footnote_in_11", void 0],
  [[15, AV6], [8, AV6], Book2, Chapters, 19.12, 19.14],
  [[15, AV6], [9, AV6], Book2, Chapters, 19.15, void 0],
  [[16, AV6], [10, AV6], Book2, Chapters, 20.1, 20.4],
  [[17, AV6], [11, AV6], Book2, Chapters, 20.5, 20.6],
  [[18, AV6], [12, AV6], Book2, Chapters, 21.1, 21.4],
  [[19, AV6], [13, AV6], Book2, Chapters, 21.5, "21.10"],
  [[20, AV6], [14, AV6], Book2, Chapters, 21.11, 21.13],
  [[21, AV6], [15, AV6], Book2, Chapters, 21.14, void 0],
  [[22, AV6], [16, AV6], Book2, Chapters, 21.15, void 0],
  [[23, AV6], [17, AV6], Book2, Chapters, 22.1, 22.3],
  [[24, AV6], [18, AV6], Book2, Chapters, 22.4, void 0],
  [[25, AV6], [19, AV6], Book2, Chapters, 22.5, 22.6],
  [[26, AV6], [20, AV6], Book2, Chapters, 23.1, 23.2],
  [[27, AV6], [21, AV6], Book2, Chapters, 23.3, void 0],
  [[27, AV6], [22, AV6], Book2, Chapters, 23.4, 23.5],
  [[28, AV6], [23, AV6], Book2, Chapters, 24.1, 24.3],
  [[29, AV6], [24, AV6], Book2, Chapters, 25.1, 25.3],
  [[30, AV6], [25, AV6], Book2, Chapters, 26.1, 26.4],
  [[1, ELUL5], [26, AV6], Book2, Chapters, 26.5, void 0],
  [[2, ELUL5], [27, AV6], Book2, Chapters, 26.6, 26.11],
  [[3, ELUL5], [28, AV6], Book2, Chapters, 27.1, 27.2],
  [[4, ELUL5], [29, AV6], Book2, Chapters, 27.3, void 0],
  [[4, ELUL5], [30, AV6], Book2, Chapters, 27.4, void 0],
  [[5, ELUL5], [1, ELUL5], Book2, Chapters, 27.5, void 0],
  [[6, ELUL5], [2, ELUL5], Book2, Chapters, 27.6, 27.7],
  [[7, ELUL5], [3, ELUL5], Book2, Chapters, 28.1, 28.2],
  [[8, ELUL5], [4, ELUL5], Book2, Chapters, 28.3, void 0],
  [[9, ELUL5], [5, ELUL5], Book2, Chapters, 29.1, 29.8],
  [[10, ELUL5], [6, ELUL5], Book2, Chapters, 29.9, 29.13],
  [[11, ELUL5], [7, ELUL5], Book2, Chapters, 29.14, 29.16],
  [[12, ELUL5], [8, ELUL5], Book2, Chapters, 29.17, void 0],
  [[13, ELUL5], [9, ELUL5], Book2, Chapters, 29.18, "29.20"],
  [[14, ELUL5], [10, ELUL5], Book2, Chapters, 30.1, 30.5],
  [[15, ELUL5], [11, ELUL5], Book2, Chapters, 30.6, 30.9],
  [[16, ELUL5], [12, ELUL5], Book2, Chapters, "30.10", 30.12],
  [[17, ELUL5], [13, ELUL5], Book2, Chapters, 30.13, 30.14],
  [[18, ELUL5], [14, ELUL5], Book2, Chapters, 30.15, 30.16],
  [[19, ELUL5], [15, ELUL5], Book2, Chapters, 30.17, void 0],
  [[19, ELUL5], [16, ELUL5], Book2, Chapters, 30.18, "30.20"],
  [[20, ELUL5], [17, ELUL5], Book2, Epilogue, 1.1, 1.2],
  [[21, ELUL5], [18, ELUL5], Book2, Epilogue, 1.3, void 0],
  [[22, ELUL5], [19, ELUL5], Book2, Epilogue, 1.4, 1.6],
  [[23, ELUL5], [20, ELUL5], Book2, Epilogue, 1.7, void 0],
  [[23, ELUL5], [21, ELUL5], Book2, Epilogue, 1.8, void 0],
  [[24, ELUL5], [22, ELUL5], Book2, Epilogue, 1.9, 1.12],
  [[25, ELUL5], [23, ELUL5], Book2, Epilogue, 1.13, 1.16],
  [[26, ELUL5], [24, ELUL5], Book2, Epilogue, 1.17, void 0],
  [[26, ELUL5], [25, ELUL5], Book2, Epilogue, 1.18, void 0],
  [[26, ELUL5], [26, ELUL5], Book2, Epilogue, 1.19, void 0],
  [[27, ELUL5], [27, ELUL5], Book2, Epilogue, 2.1, 2.2],
  [[28, ELUL5], [28, ELUL5], Book2, Epilogue, 3.1, 3.4],
  // 3 and on was written as an additive for previous discussions in Sefer Chofetz Chaim and Shmiras Halashon
  [[29, ELUL5], [29, ELUL5], Book2, Epilogue, 4.1, 4.2]
];
function shemiratHaLashon(hdate) {
  if (!HDate.isHDate(hdate)) {
    throw new TypeError(`Invalid date: ${hdate}`);
  }
  const cday = hdate.abs();
  if (cday < shemiratHaLashonStart) {
    throw new RangeError(`Date ${hdate} too early; Sefer Shemirat HaLashon cycle began on ${startDate7}`);
  }
  const day = hdate.getDate();
  const month = hdate.getMonth();
  const isLeapYear2 = hdate.isLeapYear();
  const result = lookupReading2(day, month, isLeapYear2);
  const year = hdate.getFullYear();
  if (day === 29 && (month === KISLEV5 && shortKislev(year) || month === CHESHVAN7 && !longCheshvan(year))) {
    const extra = lookupReading2(30, month, isLeapYear2);
    result.e = extra.e;
  }
  return result;
}
function lookupReading2(day, month, isLeapYear2) {
  let bk = 0;
  let k = "";
  let b = 0;
  let e = 0;
  for (const reading of schedule2) {
    const dates = reading[isLeapYear2 ? 1 : 0];
    const dd = dates[0];
    const mm = dates[1];
    if (dd === day && mm === month) {
      if (!k) {
        bk = reading[2];
        k = reading[3];
        b = reading[4];
      }
      e = reading[5] || reading[4];
    }
  }
  return { bk, k, b, e };
}

// node_modules/@hebcal/learning/dist/esm/ShemiratHaLashonEvent.js
var ShemiratHaLashonEvent = class extends DailyLearningEvent {
  reading;
  get category() {
    return "Shemirat HaLashon";
  }
  constructor(date, reading) {
    const book = reading.bk === 1 ? "Book I" : "Book II";
    const section = reading.k === Chapters ? "" : `, ${reading.k}`;
    const desc = book + section + formatReadingPages(reading);
    super(date, desc);
    this.reading = reading;
    this.memo = this.render("memo");
  }
  /**
   * Returns name of reading
   * @param [locale] Optional locale name (defaults to empty locale).
   */
  render(locale) {
    const prefix = this.renderPrefix(locale);
    return prefix + formatReadingPages(this.reading);
  }
  /**
   * @private
   * @param locale
   */
  renderPrefix(locale) {
    const reading = this.reading;
    const book = reading.bk === 1 ? "Book I" : "Book II";
    const section0 = reading.k.replaceAll(" ", "_");
    const section = locale === "memo" ? englishNames2[section0] : reading.k === Chapters ? null : Locale.gettext(reading.k, locale);
    return section ? `${book}, ${section}` : book;
  }
  /**
   * Returns a link to sefaria.org
   *  e.g. https://www.sefaria.org/Shemirat_HaLashon%2C_Book_I%2C_The_Gate_of_Torah.4.2?lang=b
   */
  url() {
    return sefariaUrl("Shemirat HaLashon, " + this.renderPrefix("memo"), this.reading.b);
  }
  getCategories() {
    return ["shemiratHaLashon"];
  }
};

// node_modules/@hebcal/learning/dist/esm/shemiratHaLashon.js
wrapSchedule("shemiratHaLashon", shemiratHaLashonStart, (hd) => new ShemiratHaLashonEvent(hd, shemiratHaLashon(hd)));

// node_modules/@hebcal/learning/dist/esm/masoretic.json.js
var masoretic_json_default = {
  "split": {
    "Joshua": {
      "4.1": "6:27-7:26",
      "4.2": "8:1-32"
    },
    "Jeremiah": {
      "9.1": "17:7-25",
      "9.2": "17:26-18:18"
    },
    "Song of Songs": {
      "1.1": "1:1-5:1",
      "1.2": "5:2-8:14"
    },
    "Ruth": {
      "1.1": "1:1-2:11",
      "1.2": "2:12-4:22"
    }
  },
  "regular": {
    "Joshua": [
      "1:1-3:6",
      "3:7-4:23",
      "4:24-6:26",
      "6:27-8:32",
      "8:33-10:7",
      "10:8-41",
      "10:42-12:24",
      "13:1-14:14",
      "14:15-17:3",
      "17:4-18:27",
      "18:28-19:50",
      "19:51-21:40",
      "21:41-22:33",
      "22:34-24:33"
    ],
    "Judges": [
      "1:1-2:6",
      "2:7-3:30",
      "3:31-5:30",
      "5:31-6:39",
      "6:40-8:2",
      "8:3-9:6",
      "9:7-57",
      "10:1-11:31",
      "11:32-13:23",
      "13:24-16:2",
      "16:3-18:5",
      "18:6-19:19",
      "19:20-20:26",
      "20:27-21:25"
    ],
    "Samuel": [
      "I Samuel 1:1-2:9",
      "I Samuel 2:10-3:19",
      "I Samuel 3:20-6:13",
      "I Samuel 6:14-9:1",
      "I Samuel 9:2-10:23",
      "I Samuel 10:24-12:21",
      "I Samuel 12:22-14:22",
      "I Samuel 14:23-15:16",
      "I Samuel 15:17-16:17",
      "I Samuel 16:18-17:36",
      "I Samuel 17:37-18:13",
      "I Samuel 18:14-20:3",
      "I Samuel 20:4-41",
      "I Samuel 20:42-23:3",
      "I Samuel 23:4-24:19",
      "I Samuel 24:20-25:32",
      "I Samuel 25:33-26:24",
      "I Samuel 26:25-28:23",
      "I Samuel 28:24-30:24",
      "I Samuel 30:25-II Samuel 2:6",
      "II Samuel 2:7-3:20",
      "II Samuel 3:21-5:9",
      "II Samuel 5:10-7:15",
      "II Samuel 7:16-10:11",
      "II Samuel 10:12-12:12",
      "II Samuel 12:13-13:24",
      "II Samuel 13:25-14:32",
      "II Samuel 14:33-15:36",
      "II Samuel 15:37-17:19",
      "II Samuel 17:20-18:26",
      "II Samuel 18:27-19:39",
      "II Samuel 19:40-21:6",
      "II Samuel 21:7-22:50",
      "II Samuel 22:51-24:25"
    ],
    "Song of Songs": ["1:1-8:14"],
    "Ruth": ["1:1-4:22"],
    "Kings": [
      "I Kings 1:1-47",
      "I Kings 1:48-2:44",
      "I Kings 2:45-4:19",
      "I Kings 4:20-6:12",
      "I Kings 6:13-7:20",
      "I Kings 7:21-8:10",
      "I Kings 8:11-57",
      "I Kings 8:58-10:8",
      "I Kings 10:9-11:27",
      "I Kings 11:28-12:23",
      "I Kings 12:24-13:30",
      "I Kings 13:31-15:7",
      "I Kings 15:8-16:14",
      "I Kings 16:15-17:23",
      "I Kings 17:24-18:38",
      "I Kings 18:39-20:12",
      "I Kings 20:13-21:16",
      "I Kings 21:17-22:42",
      "I Kings 22:43-II Kings 2:14",
      "II Kings 2:15-4:25",
      "II Kings 4:26-6:22",
      "II Kings 6:23-7:15",
      "II Kings 7:16-9:12",
      "II Kings 9:13-10:14",
      "II Kings 10:15-12:2",
      "II Kings 12:3-13:22",
      "II Kings 13:23-15:6",
      "II Kings 15:7-16:19",
      "II Kings 16:20-18:5",
      "II Kings 18:6-19:18",
      "II Kings 19:19-20:7",
      "II Kings 20:8-22:1",
      "II Kings 22:2-23:24",
      "II Kings 23:25-24:17",
      "II Kings 24:18-25:30"
    ],
    "Isaiah": [
      "1:1-4:2",
      "4:3-6:2",
      "6:3-9:5",
      "9:6-11:1",
      "11:2-14:1",
      "14:2-16:4",
      "16:5-19:24",
      "19:25-22:22",
      "22:23-24:22",
      "24:23-27:12",
      "27:13-29:22",
      "29:23-32:17",
      "32:18-35:9",
      "35:10-37:19",
      "37:20-39:8",
      "40:1-41:26",
      "41:27-44:5",
      "44:6-45:16",
      "45:17-48:1",
      "48:2-49:25",
      "49:26-52:6",
      "52:7-55:12",
      "55:13-58:13",
      "58:14-61:8",
      "61:9-65:8",
      "65:9-66:24"
    ],
    "Jeremiah": [
      "1:1-3:3",
      "3:4-4:31",
      "5:1-6:1",
      "6:2-7:22",
      "7:23-9:22",
      "9:23-12:14",
      "12:15-14:21",
      "14:22-17:6",
      "17:7-18:18",
      "18:19-20:12",
      "20:13-23:5",
      "23:6-24:6",
      "24:7-25:38",
      "26:1-27:4",
      "27:5-29:6",
      "29:7-30:8",
      "30:9-31:31",
      "31:32-32:21",
      "32:22-33:15",
      "33:16-35:9",
      "35:10-36:25",
      "36:26-38:7",
      "38:8-39:17",
      "39:18-42:11",
      "42:12-44:19",
      "44:20-46:26",
      "46:27-49:1",
      "49:2-50:4",
      "50:5-51:9",
      "51:10-58",
      "51:59-52:34"
    ],
    "Ezekiel": [
      "1:1-3:11",
      "3:12-5:17",
      "6:1-7:27",
      "8:1-9:11",
      "10:1-11:19",
      "11:20-13:23",
      "14:1-16:13",
      "16:14-59",
      "16:60-18:8",
      "18:9-19:14",
      "20:1-40",
      "20:41-22:15",
      "22:16-23:26",
      "23:27-24:23",
      "24:24-26:19",
      "26:20-28:12",
      "28:13-29:20",
      "29:21-31:18",
      "32:1-33:15",
      "33:16-34:25",
      "34:26-36:24",
      "36:25-37:27",
      "37:28-39:21",
      "39:22-40:44",
      "40:45-42:12",
      "42:13-43:26",
      "43:27-45:14",
      "45:15-47:11",
      "47:12-48:35"
    ],
    "Minor Prophets": [
      "Hosea 1:1-6:1",
      "Hosea 6:2-10:11",
      "Hosea 10:12-14:5",
      "Hosea 14:6-Joel 2:26",
      "Joel 2:27-Amos 2:9",
      "Amos 2:10-5:13",
      "Amos 5:14-7:14",
      "Amos 7:15-Obadiah 1:20",
      "Obadiah 1:21-Jonah 4:11",
      "Micah 1:1-4:4",
      "Micah 4:5-7:19",
      "Micah 7:20-Nahum 3:19",
      "Habakkuk 1:1-3:19",
      "Zephaniah 1:1-3:19",
      "Zephaniah 3:20-Haggai 2:22",
      "Haggai 2:23-Zechariah 4:1",
      "Zechariah 4:2-6:13",
      "Zechariah 6:14-8:22",
      "Zechariah 8:23-11:17",
      "Zechariah 12:1-14:20",
      "Zechariah 14:21-Malachi 3:24"
    ],
    "Psalms": [
      "1:1-11:6",
      "11:7-20:9",
      "20:10-29:10",
      "29:11-35:27",
      "35:28-41:13",
      "41:14-49:18",
      "49:19-57:11",
      "57:12-67:7",
      "67:8-72:19",
      "72:20-78:37",
      "78:38-84:12",
      "84:13-90:16",
      "90:17-100:5",
      "101:1-105:44",
      "105:45-111:9",
      "111:10-119:71",
      "119:72-128:5",
      "128:6-140:13",
      "140:14-150:6"
    ],
    "Proverbs": [
      "1:1-5:17",
      "5:18-9:10",
      "9:11-14:3",
      "14:4-18:9",
      "18:10-22:20",
      "22:21-25:12",
      "25:13-28:15",
      "28:16-31:31"
    ],
    "Job": [
      "1:1-5:26",
      "5:27-11:18",
      "11:19-17:8",
      "17:9-22:29",
      "22:30-29:13",
      "29:14-33:32",
      "33:33-38:34",
      "38:35-42:17"
    ],
    "Lamentations": ["1:1-5:22"],
    "Ecclesiastes": [
      "1:1-3:12",
      "3:13-6:12",
      "7:1-9:6",
      "9:7-12:14"
    ],
    "Esther": [
      "1:1-2:4",
      "2:5-3:7",
      "3:8-6:10",
      "6:11-8:15",
      "8:16-10:3"
    ],
    "Daniel": [
      "1:1-2:34",
      "2:35-3:29",
      "3:30-5:11",
      "5:12-6:10",
      "6:11-9:3",
      "9:4-10:20",
      "10:21-12:13"
    ],
    "Ezra and Nehemiah": [
      "Ezra 1:1-3:12",
      "Ezra 3:13-6:17",
      "Ezra 6:18-8:34",
      "Ezra 8:35-Nehemiah 1:10",
      "Nehemiah 1:11-3:37",
      "Nehemiah 3:38-6:14",
      "Nehemiah 6:15-8:9",
      "Nehemiah 8:10-9:37",
      "Nehemiah 10:1-12:26",
      "Nehemiah 12:27-13:31"
    ],
    "Chronicles": [
      "I Chronicles 1:1-4:9",
      "I Chronicles 4:10-6:33",
      "I Chronicles 6:34-8:39",
      "I Chronicles 8:40-11:8",
      "I Chronicles 11:9-12:40",
      "I Chronicles 12:41-16:35",
      "I Chronicles 16:36-19:12",
      "I Chronicles 19:13-22:18",
      "I Chronicles 22:19-26:4",
      "I Chronicles 26:5-28:9",
      "I Chronicles 28:10-II Chronicles 2:2",
      "II Chronicles 2:3-5:13",
      "II Chronicles 5:14-7:10",
      "II Chronicles 7:11-9:23",
      "II Chronicles 9:24-12:11",
      "II Chronicles 12:12-15:14",
      "II Chronicles 15:15-18:17",
      "II Chronicles 18:18-20:29",
      "II Chronicles 20:30-23:10",
      "II Chronicles 23:11-26:1",
      "II Chronicles 26:2-29:10",
      "II Chronicles 29:11-31:9",
      "II Chronicles 31:10-34:1",
      "II Chronicles 34:2-35:5",
      "II Chronicles 35:6-36:23"
    ]
  }
};

// node_modules/@hebcal/learning/dist/esm/tanakhYomiBase.js
var { TISHREI: TISHREI7, ADAR_I: ADAR_I7, ADAR_II: ADAR_II8, NISAN: NISAN10, IYYAR: IYYAR7, SIVAN: SIVAN7, AV: AV7 } = months;
var masoretic = masoretic_json_default;
var startDate8 = new Date(1948, 9, 26);
var tanakhYomiStart = greg2abs(startDate8);
var JOSHUA = "Joshua";
var JEREMIAH = "Jeremiah";
var RUTH = "Ruth";
var SHIR_HASHIRIM = "Song of Songs";
var books = [
  [JOSHUA, 14],
  ["Judges", 14],
  ["Samuel", 34],
  ["Kings", 35],
  ["Isaiah", 26],
  [JEREMIAH, 31],
  ["Ezekiel", 29],
  ["Minor Prophets", 21],
  // תרי עשר
  ["Psalms", 19],
  ["Proverbs", 8],
  ["Job", 8],
  [SHIR_HASHIRIM, 1],
  [RUTH, 1],
  // רות ס' א1, רות ס' א2
  ["Lamentations", 1],
  ["Ecclesiastes", 4],
  ["Esther", 5],
  ["Daniel", 7],
  ["Ezra and Nehemiah", 10],
  ["Chronicles", 25],
  ["Chronicles", 25]
].map(([name, blatt]) => ({ name, blatt }));
function tanakhYomi(date) {
  const hd = HDate.isHDate(date) ? date : new HDate(date);
  if (skipDay(hd)) {
    return null;
  }
  const cday = hd.abs();
  checkTooEarly(cday, tanakhYomiStart, "Tanakh Yomi");
  const hyear = hd.getFullYear();
  const rh = hebrew2abs(hyear, TISHREI7, 1);
  const startAbs = rh + 22;
  if (cday < startAbs) {
    return endOfPreviousCycle(hd, rh);
  }
  let total = countReadingDays(startAbs, cday);
  const readings2 = makeReadingTable(hyear);
  for (const { name, blatt } of readings2.table) {
    if (total < blatt) {
      return new TanakhYomi(name, sederFor(readings2, name, total + 1));
    }
    total -= blatt;
  }
  throw new Error(`Interal error with ${hd.toString()}`);
}
function endOfPreviousCycle(hd, rh) {
  const rhDow = rh % 7;
  let blatt = 12;
  if (rhDow === 4) {
    blatt = 11;
  } else if (rhDow === 6) {
    blatt = 10;
  }
  blatt += countReadingDays(rh + 2, hd.abs());
  if (blatt === 26) {
    throw new Error(`${hd.toString()} Chronicles ${blatt}`);
  }
  return new TanakhYomi("Chronicles", blatt);
}
function sederFor(readings2, name, day) {
  if (readings2.longShirHaShirim && name === SHIR_HASHIRIM || readings2.longRuth && name === RUTH) {
    return "1." + day;
  }
  if (readings2.longJoshua && name === JOSHUA) {
    return splitSeder(day, 4);
  }
  if (readings2.longJeremiah && name === JEREMIAH) {
    return splitSeder(day, 9);
  }
  return day;
}
function splitSeder(day, splitAt) {
  if (day < splitAt) {
    return day;
  } else if (day === splitAt) {
    return `${splitAt}.1`;
  } else if (day === splitAt + 1) {
    return `${splitAt}.2`;
  }
  return day - 1;
}
function skipDay(hd) {
  const dow = hd.getDay();
  if (dow === 6) {
    return true;
  }
  const mm = hd.getMonth();
  const dd = hd.getDate();
  switch (mm) {
    case TISHREI7:
      return dd === 1 || dd === 2 || dd === 10 || dd === 15 || dd === 22;
    case NISAN10:
      return dd === 15 || dd === 21;
    case IYYAR7:
      return dd === yomHaAtzmautDay(hd.getFullYear());
    case SIVAN7:
      return dd === 6;
    case AV7:
      return dd === 9 || dd === 10 && dow === 0;
    case ADAR_I7:
      return dd === 14 && !isLeapYear(hd.getFullYear());
    case ADAR_II8:
      return dd === 14;
    default:
      return false;
  }
}
function yomHaAtzmautDay(year) {
  const pdow = hebrew2abs(year, NISAN10, 15) % 7;
  if (pdow === 0) {
    return 3;
  } else if (pdow === 6) {
    return 4;
  } else if (year >= 5764 && pdow === 2) {
    return 6;
  }
  return 5;
}
var MAX_CACHED_YEARS = 64;
var yearCache2 = new QuickLRU({ maxSize: MAX_CACHED_YEARS });
function getYearReadingDays(year) {
  const cached = yearCache2.get(year);
  if (cached) {
    return cached;
  }
  const rh = hebrew2abs(year, TISHREI7, 1);
  const len = hebrew2abs(year + 1, TISHREI7, 1) - rh;
  const prefix = new Int32Array(len + 1);
  let count = 0;
  for (let i = 0; i < len; i++) {
    prefix[i] = count;
    if (!skipDay(new HDate(rh + i))) {
      count++;
    }
  }
  prefix[len] = count;
  const info = { rh, len, prefix };
  yearCache2.set(year, info);
  return info;
}
function countReadingDays(startAbs, endAbs) {
  let count = 0;
  let abs = startAbs;
  while (abs < endAbs) {
    const info = getYearReadingDays(new HDate(abs).getFullYear());
    const stop = Math.min(endAbs, info.rh + info.len);
    count += info.prefix[stop - info.rh] - info.prefix[abs - info.rh];
    abs = stop;
  }
  return count;
}
function calculateNumDaysToRead(year) {
  const startAbs = hebrew2abs(year, TISHREI7, 23);
  const endAbs = hebrew2abs(year + 1, TISHREI7, 22);
  return countReadingDays(startAbs, endAbs + 1);
}
var readingTableCache = new QuickLRU({ maxSize: MAX_CACHED_YEARS });
function makeReadingTable(year) {
  const cached = readingTableCache.get(year);
  if (cached) {
    return cached;
  }
  const result = buildReadingTable(year);
  readingTableCache.set(year, result);
  return result;
}
function buildReadingTable(year) {
  const numDays3 = calculateNumDaysToRead(year);
  const count = isLeapYear(year) ? numDays3 - 25 : numDays3;
  const extra = count - 293;
  const table = books.slice();
  const result = {
    numDays: numDays3,
    table,
    longRuth: false,
    longShirHaShirim: false,
    longJeremiah: false,
    longJoshua: false
  };
  switch (extra) {
    case 0:
      return result;
    case 4:
      table[0] = { name: JOSHUA, blatt: 15 };
      result.longJoshua = true;
    /* FALLTHROUGH */
    case 3:
      table[5] = { name: JEREMIAH, blatt: 32 };
      result.longJeremiah = true;
    /* FALLTHROUGH */
    case 2:
      table[11] = { name: SHIR_HASHIRIM, blatt: 2 };
      result.longShirHaShirim = true;
    /* FALLTHROUGH */
    case 1:
      table[12] = { name: RUTH, blatt: 2 };
      result.longRuth = true;
      break;
    default:
      throw new Error(`${year} => ${numDays3} ${count} ${extra}`);
  }
  return result;
}
function masoreticVerses(name, blatt) {
  if (typeof blatt === "number") {
    return masoretic.regular[name][blatt - 1];
  }
  return masoretic.split[name][blatt];
}
var TanakhYomi = class extends DafPage {
  verses;
  /**
   * Builds a TanakhYomi for the given book and seder number.
   * Throws if `(name, blatt)` is not a valid seder in the Masoretic
   * table — call {@link tanakhYomi} to compute the right values from
   * a date instead of constructing directly.
   */
  constructor(name, blatt) {
    super(name, blatt);
    const verses = masoreticVerses(name, blatt);
    if (!verses) {
      throw new Error(`${name} ${blatt}`);
    }
    const ch = verses.codePointAt(0);
    this.verses = ch >= 48 && ch <= 57 ? `${name} ${verses}` : verses;
  }
  /**
   * Formats (with translation) the dafyomi result as a string like "Pesachim 34"
   * @param [locale] Optional locale name (defaults to empty locale).
   */
  render(locale) {
    const name = Locale.gettext(this.name, locale);
    const blatt = this.blatt;
    if (Locale.isHebrewLocale(locale)) {
      const prefix = name + " \u05E1\u05F3 ";
      if (typeof blatt === "string") {
        const major = blatt[0];
        const minor = blatt[2];
        return prefix + gematriyaNN(+major) + minor;
      }
      return prefix + gematriyaNN(blatt);
    }
    return name + " Seder " + blatt;
  }
};

// node_modules/@hebcal/learning/dist/esm/TanakhYomiEvent.js
var RANGE_RE = /^(.+?) (\d+:\d+)(?:-(?:(.+?) )?(\d+(?::\d+)?))?$/;
function parseVerses(verses) {
  const m = RANGE_RE.exec(verses);
  if (m === null) {
    throw new Error(`Unparseable Tanakh Yomi verses: ${verses}`);
  }
  return { book: m[1], start: m[2], endBook: m[3], end: m[4] };
}
var lastVerse = {
  "I Samuel": "31:13",
  "I Kings": "22:54",
  Hosea: "14:10",
  Joel: "4:21",
  Amos: "9:15",
  Obadiah: "1:21",
  Micah: "7:20",
  Zephaniah: "3:20",
  Haggai: "2:23",
  Zechariah: "14:21",
  Ezra: "10:44",
  "I Chronicles": "29:30"
};
var TanakhYomiEvent = class extends DafPageEvent {
  get category() {
    return "Tanakh Yomi";
  }
  constructor(date, daf) {
    super(date, daf, flags.DAILY_LEARNING);
    this.memo = daf.verses;
  }
  /**
   * Returns the seder followed by its verse range, e.g.
   * "Joshua Seder 9 (14:15-17:3)" or "Kings Seder 6 (I Kings 7:21-8:10)".
   * The book is named in the range only when it differs from the seder's
   * book, so a printed calendar shows what to read without a lookup.
   * @param [locale] Optional locale name (defaults to empty locale).
   */
  render(locale) {
    return this.daf.render(locale) + " (" + this.renderVerses(locale) + ")";
  }
  /**
   * Same as {@link render}: the verse range is the reading itself, not
   * supplementary detail.
   * @param [locale] Optional locale name (defaults to empty locale).
   */
  renderBrief(locale) {
    const str = this.render(locale);
    return str.replace(" Seder ", " S");
  }
  /**
   * Renders just the verse range, e.g. "14:15-17:3" or
   * "Hosea 14:6-Joel 2:26". Hebrew locales use Hebrew book names and
   * numerals ("יד:טו-יז:ג").
   * @param [locale] Optional locale name (defaults to empty locale).
   */
  renderVerses(locale) {
    const r = parseVerses(this.memo);
    const isHebrew = Locale.isHebrewLocale(locale);
    const num = (s) => isHebrew ? s.split(":").map(gematriyaNN).join(":") : s;
    const book = (s) => Locale.gettext(s, locale) + " ";
    let str = (r.book === this.daf.getName() ? "" : book(r.book)) + num(r.start);
    if (r.end) {
      str += "-" + (r.endBook ? book(r.endBook) : "") + num(r.end);
    }
    return str;
  }
  /**
   * Returns a link to sefaria.org
   */
  url() {
    const r = parseVerses(this.memo);
    let end = r.end;
    if (r.endBook) {
      end = lastVerse[r.book];
    }
    let verses = r.start;
    if (end && end !== r.start) {
      verses += "-" + end;
    }
    return sefariaUrl(r.book, verses.replaceAll(":", "."));
  }
  getCategories() {
    return ["tanakhYomi"];
  }
};

// node_modules/@hebcal/learning/dist/esm/tanakhYomi.js
wrapSchedule("tanakhYomi", tanakhYomiStart, (hd) => {
  const daf = tanakhYomi(hd);
  return daf === null ? null : new TanakhYomiEvent(hd, daf);
});

// node_modules/@hebcal/learning/dist/esm/tanyaYomi.json.js
var tanyaYomi_json_default = {
  "regular": {
    "Tishrei": [
      "IK 19:4",
      "IK 19:11",
      "IK 19:16",
      "IK 20:1",
      "IK 20:5",
      "IK 20:7",
      "IK 20:8",
      "IK 20:13",
      "IK 20:17",
      "IK 20:20",
      "IK 20:25",
      "IK 20:34",
      "IK 21:1",
      "IK 21:5",
      "IK 22:1",
      "IK 22:5",
      "IK 22:10",
      "IK 22:13",
      "IK 22:17",
      "IK 23:1",
      "IK 23:4",
      "IK 23:8",
      "IK 23:10",
      "IK 24:1",
      "IK 25:1",
      "IK 25:6",
      "IK 25:11",
      "IK 25:17",
      "IK 25:23",
      "IK 25:26"
    ],
    "Cheshvan": [
      "IK 25:27",
      "IK 25:30",
      "IK 25:36",
      "IK 26:1",
      "IK 26:11",
      "IK 26:15",
      "IK 26:20",
      "IK 26:22",
      "IK 26:25",
      "IK 26:26",
      "IK 26:30",
      "IK 27:2",
      "IK 27:6",
      "IK 27:8",
      "IK 27:13",
      "IK 27:17",
      "IK 28:1",
      "IK 28:6",
      "IK 29:1",
      "IK 29:9",
      "IK 29:14",
      "IK 29:19",
      "IK 29:22",
      "IK 30:1",
      "IK 31:1",
      "IK 32:1",
      "KA 1:1",
      "KA 2:1",
      "KA 3:1",
      "KA 3:2"
    ],
    "Kislev": [
      "KA 3:4",
      "KA 4:1",
      "KA 4:10",
      "KA 4:14",
      "KA 4:18",
      "KA 4:25",
      "KA 4:28",
      "KA 4:35",
      "KA 4:40",
      "KA 4:44",
      "KA 4:50",
      "KA 4:54",
      "KA 5:1",
      "KA 6:1",
      "KA 6:8",
      "KA 7:1",
      "KA 8:1",
      "KA 9:1",
      "LA, Title Page 1",
      "LA, Compiler's Foreword 1",
      "LA, Compiler's Foreword 9",
      "LA 1:1",
      "LA 1:13",
      "LA 2:1",
      "LA 3:1",
      "LA 3:8",
      "LA 4:1",
      "LA 4:5",
      "LA 4:11",
      "LA 5:1"
    ],
    "Tevet": [
      "LA 5:7",
      "LA 6:1",
      "LA 6:7",
      "LA 7:1",
      "LA 7:6",
      "LA 7:12",
      "LA 8:1",
      "LA 8:5",
      "LA 9:1",
      "LA 9:5",
      "LA 10:1",
      "LA 10:5",
      "LA 11:1",
      "LA 12:1",
      "LA 12:5",
      "LA 12:7",
      "LA 12:10",
      "LA 13:1",
      "LA 13:6",
      "LA 13:11",
      "LA 14:1",
      "LA 14:4",
      "LA 15:1",
      "LA 15:9",
      "LA 16:1",
      "LA 16:7",
      "LA 17:1",
      "LA 17:5",
      "LA 18:1"
    ],
    "Sh'vat": [
      "LA 18:9",
      "LA 19:1",
      "LA 19:7",
      "LA 19:10",
      "LA 20:1",
      "LA 20:5",
      "LA 21:1",
      "LA 21:6",
      "LA 22:1",
      "LA 22:6",
      "LA 23:1",
      "LA 23:8",
      "LA 23:12",
      "LA 24:1",
      "LA 24:8",
      "LA 24:12",
      "LA 25:1",
      "LA 25:6",
      "LA 25:11",
      "LA 26:1",
      "LA 26:5",
      "LA 26:7",
      "LA 27:1",
      "LA 27:6",
      "LA 27:11",
      "LA 28:1",
      "LA 28:5",
      "LA 29:1",
      "LA 29:9",
      "LA 29:15"
    ],
    "Adar": [
      "LA 29:18",
      "LA 29:21",
      "LA 30:1",
      "LA 30:8",
      "LA 31:1",
      "LA 31:9",
      "LA 31:11",
      "LA 31:17",
      "LA 32:1",
      "LA 32:4",
      "LA 33:1",
      "LA 33:6",
      "LA 33:9",
      "LA 34:1",
      "LA 34:6",
      "LA 35:1",
      "LA 35:4",
      "LA 35:5",
      "LA 35:8",
      "LA 35:11",
      "LA 36:1",
      "LA 36:9",
      "LA 37:1",
      "LA 37:9",
      "LA 37:12",
      "LA 37:17",
      "LA 37:19",
      "LA 37:22",
      "LA 37:26"
    ],
    "Nisan": [
      "LA 37:28",
      "LA 38:1",
      "LA 38:4",
      "LA 38:6",
      "LA 38:10",
      "LA 38:14",
      "LA 39:1",
      "LA 39:6",
      "LA 39:10",
      "LA 39:15",
      "LA 39:17",
      "LA 39:19",
      "LA 40:1",
      "LA 40:5",
      "LA 40:7",
      "LA 40:14",
      "LA 41:1",
      "LA 41:5",
      "LA 41:11",
      "LA 41:16",
      "LA 41:20",
      "LA 41:22",
      "LA 41:25",
      "LA 42:1",
      "LA 42:5",
      "LA 42:10",
      "LA 42:14",
      "LA 42:16",
      "LA 43:1",
      "LA 43:6"
    ],
    "Iyyar": [
      "LA 43:9",
      "LA 44:1",
      "LA 44:6",
      "LA 44:9",
      "LA 44:13",
      "LA 44:17",
      "LA 45:1",
      "LA 45:3",
      "LA 46:1",
      "LA 46:4",
      "LA 46:8",
      "LA 46:11",
      "LA 47:1",
      "LA 48:1",
      "LA 48:3",
      "LA 48:7",
      "LA 48:10",
      "LA 49:1",
      "LA 49:6",
      "LA 49:12",
      "LA 50:1",
      "LA 50:6",
      "LA 51:1",
      "LA 51:4",
      "LA 51:5",
      "LA 52:1",
      "LA 52:5",
      "LA 52:7",
      "LA 52:9"
    ],
    "Sivan": [
      "LA 53:1",
      "LA 53:3",
      "LA 53:6",
      "SY, Chinukh Katan 1",
      "SY, Chinukh Katan 10",
      "SY, Chinukh Katan 12",
      "SY 1:1",
      "SY 1:6",
      "SY 2:1",
      "SY 3:1",
      "SY 3:3",
      "SY 4:1",
      "SY 4:4",
      "SY 4:8",
      "SY 5:1",
      "SY 6:1",
      "SY 6:3",
      "SY 6:6",
      "SY 7:1",
      "SY 7:4",
      "SY 7:8",
      "SY 7:10",
      "SY 7:15",
      "SY 7:19",
      "SY 7:22",
      "SY 8:1",
      "SY 8:3",
      "SY 9:1",
      "SY 9:3",
      "SY 9:6"
    ],
    "Tamuz": [
      "SY 10:1",
      "SY 10:4",
      "SY 11:1",
      "SY 11:6",
      "SY 12:1",
      "SY 12:5",
      "IT 1:1",
      "IT 1:7",
      "IT 2:1",
      "IT 3:1",
      "IT 3:4",
      "IT 3:8",
      "IT 4:1",
      "IT 4:4",
      "IT 4:9",
      "IT 4:16",
      "IT 5:1",
      "IT 6:1",
      "IT 6:7",
      "IT 7:1",
      "IT 7:8",
      "IT 7:11",
      "IT 8:1",
      "IT 8:4",
      "IT 9:1",
      "IT 10:1",
      "IT 10:5",
      "IT 11:1",
      "IT 11:6"
    ],
    "Av": [
      "IT 11:12",
      "IT 12:1",
      "IK 1:1",
      "IK 1:6",
      "IK 1:9",
      "IK 2:1",
      "IK 3:1",
      "IK 3:9",
      "IK 4:1",
      "IK 4:5",
      "IK 4:10",
      "IK 4:13",
      "IK 5:1",
      "IK 5:6",
      "IK 5:7",
      "IK 5:10",
      "IK 5:15",
      "IK 5:20",
      "IK 6:1",
      "IK 6:9",
      "IK 7:1",
      "IK 7:6",
      "IK 7:9",
      "IK 7:12",
      "IK 8:1",
      "IK 8:4",
      "IK 8:6",
      "IK 8:8",
      "IK 9:1",
      "IK 9:3"
    ],
    "Elul": [
      "IK 10:1",
      "IK 10:5",
      "IK 10:8",
      "IK 10:9",
      "IK 10:13",
      "IK 11:1",
      "IK 11:4",
      "IK 12:1",
      "IK 12:6",
      "IK 12:13",
      "IK 12:16",
      "IK 13:1",
      "IK 13:6",
      "IK 13:10",
      "IK 14:1",
      "IK 14:8",
      "IK 15:1",
      "IK 15:4",
      "IK 15:9",
      "IK 15:21",
      "IK 15:30",
      "IK 16:1",
      "IK 16:5",
      "IK 17:1",
      "IK 17:7",
      "IK 17:10",
      "IK 18:1",
      "IK 18:5",
      "IK 19:1"
    ]
  },
  "leap": {
    "Tishrei": [
      "IK 20:1",
      "IK 20:5",
      "IK 20:8",
      "IK 20:13",
      "IK 20:17",
      "IK 20:20",
      "IK 20:22",
      "IK 20:25",
      "IK 20:29",
      "IK 20:34",
      "IK 21:1",
      "IK 21:5",
      "IK 22:1",
      "IK 22:5",
      "IK 22:6",
      "IK 22:13",
      "IK 23:1",
      "IK 23:4",
      "IK 23:5",
      "IK 23:8",
      "IK 23:10",
      "IK 23:12",
      "IK 24:1",
      "IK 24:6",
      "IK 25:1",
      "IK 25:5",
      "IK 25:11",
      "IK 25:17",
      "IK 25:23",
      "IK 25:26"
    ],
    "Cheshvan": [
      "IK 25:27",
      "IK 25:30",
      "IK 25:36",
      "IK 26:1",
      "IK 26:4",
      "IK 26:11",
      "IK 26:15",
      "IK 26:20",
      "IK 26:22",
      "IK 26:30",
      "IK 27:2",
      "IK 27:6",
      "IK 27:8",
      "IK 27:13",
      "IK 27:17",
      "IK 28:1",
      "IK 28:6",
      "IK 29:1",
      "IK 29:9",
      "IK 29:14",
      "IK 29:19",
      "IK 29:22",
      "IK 30:1",
      "IK 31:1",
      "IK 32:1",
      "KA 1:1",
      "KA 2:1",
      "KA 3:1",
      "KA 3:4",
      "KA 3:7"
    ],
    "Kislev": [
      "KA 4:1",
      "KA 4:10",
      "KA 4:14",
      "KA 4:18",
      "KA 4:24",
      "KA 4:28",
      "KA 4:35",
      "KA 4:40",
      "KA 4:44",
      "KA 4:46",
      "KA 4:50",
      "KA 4:54",
      "KA 5:1",
      "KA 6:1",
      "KA 6:8",
      "KA 7:1",
      "KA 8:1",
      "KA 9:1",
      "LA, Title Page 1",
      "LA, Approbation 3:1",
      "LA, Compiler's Foreword 1",
      "LA, Compiler's Foreword 9",
      "LA, Compiler's Foreword 13",
      "LA 1:1",
      "LA 1:13",
      "LA 2:1",
      "LA 3:1",
      "LA 3:8",
      "LA 4:1",
      "LA 4:2"
    ],
    "Tevet": [
      "LA 4:5",
      "LA 4:9",
      "LA 4:12",
      "LA 5:1",
      "LA 6:1",
      "LA 6:4",
      "LA 6:8",
      "LA 7:1",
      "LA 7:6",
      "LA 7:12",
      "LA 8:1",
      "LA 9:1",
      "LA 9:5",
      "LA 9:6",
      "LA 10:1",
      "LA 10:3",
      "LA 10:7",
      "LA 11:1",
      "LA 12:1",
      "LA 12:3",
      "LA 12:5",
      "LA 12:7",
      "LA 12:10",
      "LA 13:1",
      "LA 13:5",
      "LA 14:1",
      "LA 14:2",
      "LA 14:4",
      "LA 15:1"
    ],
    "Sh'vat": [
      "LA 15:4",
      "LA 15:9",
      "LA 16:1",
      "LA 17:1",
      "LA 17:4",
      "LA 17:7",
      "LA 18:1",
      "LA 18:4",
      "LA 18:9",
      "LA 19:1",
      "LA 20:1",
      "LA 20:4",
      "LA 20:6",
      "LA 21:1",
      "LA 21:5",
      "LA 21:7",
      "LA 22:1",
      "LA 23:1",
      "LA 23:4",
      "LA 23:5",
      "LA 23:8",
      "LA 23:10",
      "LA 23:13",
      "LA 24:1",
      "LA 25:1",
      "LA 25:4",
      "LA 25:6",
      "LA 25:7",
      "LA 25:10",
      "LA 25:15"
    ],
    "Adar I": [
      "LA 26:1",
      "LA 27:1",
      "LA 27:3",
      "LA 27:4",
      "LA 27:8",
      "LA 27:11",
      "LA 27:12",
      "LA 28:1",
      "LA 29:1",
      "LA 29:5",
      "LA 29:8",
      "LA 29:9",
      "LA 29:12",
      "LA 29:15",
      "LA 29:17",
      "LA 30:1",
      "LA 30:4",
      "LA 30:6",
      "LA 30:8",
      "LA 30:14",
      "LA 30:17",
      "LA 31:1",
      "LA 32:1",
      "LA 32:2",
      "LA 32:3",
      "LA 32:4",
      "LA 32:5",
      "LA 32:6",
      "LA 33:1",
      "LA 34:1"
    ],
    "Adar II": [
      "LA 34:4",
      "LA 34:6",
      "LA 34:8",
      "LA 35:1",
      "LA 35:3",
      "LA 35:4",
      "LA 36:1",
      "LA 36:5",
      "LA 36:6",
      "LA 36:9",
      "LA 36:11",
      "LA 37:1",
      "LA 37:4",
      "LA 37:9",
      "LA 37:10",
      "LA 37:12",
      "LA 37:14",
      "LA 37:15",
      "LA 37:17",
      "LA 37:19",
      "LA 38:1",
      "LA 38:3",
      "LA 38:4",
      "LA 38:6",
      "LA 38:10",
      "LA 38:14",
      "LA 39:1",
      "LA 39:10",
      "LA 39:11"
    ],
    "Nisan": [
      "LA 39:14",
      "LA 39:15",
      "LA 39:17",
      "LA 39:19",
      "LA 40:1",
      "LA 40:9",
      "LA 40:10",
      "LA 40:12",
      "LA 40:14",
      "LA 41:1",
      "LA 41:3",
      "LA 41:5",
      "LA 41:7",
      "LA 41:9",
      "LA 41:11",
      "LA 41:16",
      "LA 41:25",
      "LA 41:27",
      "LA 42:1",
      "LA 42:5",
      "LA 42:6",
      "LA 42:10",
      "LA 42:14",
      "LA 42:16",
      "LA 42:20",
      "LA 43:1",
      "LA 43:9",
      "LA 44:1",
      "LA 44:6",
      "LA 44:9"
    ],
    "Iyyar": [
      "LA 44:13",
      "LA 44:17",
      "LA 45:1",
      "LA 46:1",
      "LA 46:3",
      "LA 46:4",
      "LA 46:5",
      "LA 46:7",
      "LA 46:11",
      "LA 47:1",
      "LA 48:1",
      "LA 48:3",
      "LA 48:4",
      "LA 48:7",
      "LA 48:9",
      "LA 48:11",
      "LA 49:1",
      "LA 49:8",
      "LA 49:10",
      "LA 49:12",
      "LA 49:13",
      "LA 50:1",
      "LA 50:6",
      "LA 51:1",
      "LA 51:5",
      "LA 51:7",
      "LA 51:9",
      "LA 52:1",
      "LA 52:5"
    ],
    "Sivan": [
      "LA 52:6",
      "LA 52:7",
      "LA 53:1",
      "LA 53:3",
      "LA 53:6",
      "SY, Chinukh Katan 1",
      "SY 1:1",
      "SY 2:1",
      "SY 2:4",
      "SY 3:1",
      "SY 3:3",
      "SY 3:4",
      "SY 4:1",
      "SY 4:4",
      "SY 4:8",
      "SY 5:1",
      "SY 6:1",
      "SY 6:3",
      "SY 6:6",
      "SY 7:1",
      "SY 7:4",
      "SY 7:8",
      "SY 7:10",
      "SY 7:15",
      "SY 7:17",
      "SY 7:19",
      "SY 7:20",
      "SY 7:22",
      "SY 7:23",
      "SY 8:1"
    ],
    "Tamuz": [
      "SY 9:1",
      "SY 9:3",
      "SY 9:6",
      "SY 10:1",
      "SY 10:3",
      "SY 10:4",
      "SY 11:1",
      "SY 11:6",
      "SY 12:1",
      "SY 12:5",
      "IT 1:1",
      "IT 1:7",
      "IT 2:1",
      "IT 3:1",
      "IT 3:4",
      "IT 3:8",
      "IT 3:11",
      "IT 4:1",
      "IT 4:4",
      "IT 4:6",
      "IT 4:9",
      "IT 5:1",
      "IT 6:1",
      "IT 6:7",
      "IT 7:1",
      "IT 7:8",
      "IT 7:11",
      "IT 8:1",
      "IT 9:1"
    ],
    "Av": [
      "IT 10:1",
      "IT 10:5",
      "IT 11:1",
      "IT 11:6",
      "IT 11:12",
      "IT 12:1",
      "IK 1:1",
      "IK 1:6",
      "IK 1:9",
      "IK 2:1",
      "IK 3:1",
      "IK 3:9",
      "IK 4:1",
      "IK 4:13",
      "IK 5:1",
      "IK 5:6",
      "IK 5:10",
      "IK 5:13",
      "IK 5:15",
      "IK 5:17",
      "IK 6:1",
      "IK 6:9",
      "IK 7:1",
      "IK 7:6",
      "IK 7:9",
      "IK 7:12",
      "IK 8:1",
      "IK 9:1",
      "IK 9:3",
      "IK 10:1"
    ],
    "Elul": [
      "IK 10:5",
      "IK 10:9",
      "IK 10:13",
      "IK 11:1",
      "IK 12:1",
      "IK 12:3",
      "IK 12:6",
      "IK 12:10",
      "IK 12:13",
      "IK 12:16",
      "IK 13:1",
      "IK 14:1",
      "IK 14:5",
      "IK 15:1",
      "IK 15:4",
      "IK 15:9",
      "IK 15:17",
      "IK 15:21",
      "IK 16:1",
      "IK 16:5",
      "IK 17:1",
      "IK 17:7",
      "IK 18:1",
      "IK 18:5",
      "IK 19:1",
      "IK 19:4",
      "IK 19:11",
      "IK 19:14",
      "IK 19:16"
    ]
  }
};

// node_modules/@hebcal/learning/dist/esm/tanyaYomiBase.js
var PARTS = {
  "Likkutei Amarim": "Part I",
  "Shaar HaYichud VehaEmunah": "Part II",
  "Iggeret HaTeshuvah": "Part III",
  "Iggeret HaKodesh": "Part IV",
  "Kuntres Acharon": "Part V"
};
var BOOKS = {
  LA: "Likkutei Amarim",
  SY: "Shaar HaYichud VehaEmunah",
  IT: "Iggeret HaTeshuvah",
  IK: "Iggeret HaKodesh",
  KA: "Kuntres Acharon"
};
var tables = tanyaYomi_json_default;
var CYCLE_START_KISLEV = 19;
function cycleYear(hd) {
  const mm = hd.getMonth();
  const year = hd.getFullYear();
  if (mm === months.TISHREI || mm === months.CHESHVAN || mm === months.KISLEV && hd.getDate() < CYCLE_START_KISLEV) {
    return year - 1;
  }
  return year;
}
function parseRef(ref) {
  const m = /^([^,]+?)(?:, ([^\d]+?))? (\d+)(?::(\d+))?$/.exec(ref);
  if (!m) {
    throw new Error(`Unparseable Tanya ref: ${ref}`);
  }
  const [, abbr, section, n1, n2] = m;
  const book = BOOKS[abbr];
  const reading = n2 === void 0 ? { book, verse: Number(n1) } : { book, chap: Number(n1), verse: Number(n2) };
  if (section) {
    reading.section = section;
  }
  return reading;
}
function tanyaYomiSefariaRef(reading) {
  let ref = `Tanya, ${PARTS[reading.book]}; ${reading.book}`;
  if (reading.section) {
    ref += `, ${reading.section}`;
  }
  ref += " ";
  if (reading.chap !== void 0) {
    ref += `${reading.chap}:`;
  }
  return ref + reading.verse;
}
function tanyaYomi(date) {
  const hd = new HDate(date);
  const table = isLeapYear(cycleYear(hd)) ? tables.leap : tables.regular;
  const ref = table[hd.getMonthName()]?.[hd.getDate() - 1];
  if (!ref) {
    throw new Error(`No Tanya Yomi reading found for ${hd.toString()}`);
  }
  return parseRef(ref);
}

// node_modules/@hebcal/learning/dist/esm/TanyaYomiEvent.js
function renderReading2(reading, locale) {
  const book = Locale.gettext(reading.book, locale);
  if (reading.section) {
    return book + ", " + Locale.gettext(reading.section, locale);
  }
  const chap = reading.chap;
  const num = Locale.isHebrewLocale(locale) ? gematriyaNN(chap) : String(chap);
  return book + " " + num;
}
var TanyaYomiEvent = class extends DailyLearningEvent {
  reading;
  get category() {
    return "Tanya Yomi";
  }
  constructor(date, reading) {
    super(date, tanyaYomiSefariaRef(reading).replace(/^Tanya, Part [IV]+; /, ""));
    this.reading = reading;
  }
  /**
   * Returns name of reading
   * @param [locale] Optional locale name (defaults to empty locale).
   */
  render(locale) {
    return Locale.gettext("Tanya", locale) + ": " + this.renderBrief(locale);
  }
  /**
   * Returns a brief (translated) description of this event.
   * @param [locale] Optional locale name (defaults to empty locale).
   */
  renderBrief(locale) {
    return renderReading2(this.reading, locale);
  }
  /**
   * Returns a link to sefaria.org
   */
  url() {
    const ref = tanyaYomiSefariaRef(this.reading).replaceAll(" ", "_").replaceAll(",", "%2C").replaceAll(";", "%3B").replace(/_(\d+):(\d+)$/, ".$1.$2").replace(/_(\d+)$/, ".$1");
    return `https://www.sefaria.org/${ref}?lang=bi`;
  }
  getCategories() {
    return ["tanyaYomi"];
  }
};

// node_modules/@hebcal/learning/dist/esm/tanyaYomi.js
wrapSchedule("tanyaYomi", void 0, (hd) => new TanyaYomiEvent(hd, tanyaYomi(hd)));

// node_modules/@hebcal/learning/dist/esm/yerushalmiBase.js
var vilnaStartDate = new Date(1980, 1, 2);
var vilna = {
  ed: "vilna",
  startDate: vilnaStartDate,
  startAbs: greg2abs(vilnaStartDate),
  skipYK9Av: true,
  shas: [
    ["Berakhot", 68],
    ["Peah", 37],
    ["Demai", 34],
    ["Kilayim", 44],
    ["Sheviit", 31],
    ["Terumot", 59],
    ["Maasrot", 26],
    ["Maaser Sheni", 33],
    ["Challah", 28],
    ["Orlah", 20],
    ["Bikkurim", 13],
    ["Shabbat", 92],
    ["Eruvin", 65],
    ["Pesachim", 71],
    ["Beitzah", 22],
    ["Rosh Hashanah", 22],
    ["Yoma", 42],
    ["Sukkah", 26],
    ["Taanit", 26],
    ["Shekalim", 33],
    ["Megillah", 34],
    ["Chagigah", 22],
    ["Moed Katan", 19],
    ["Yevamot", 85],
    ["Ketubot", 72],
    ["Sotah", 47],
    ["Nedarim", 40],
    ["Nazir", 47],
    ["Gittin", 54],
    ["Kiddushin", 48],
    ["Bava Kamma", 44],
    ["Bava Metzia", 37],
    ["Bava Batra", 34],
    ["Shevuot", 44],
    ["Makkot", 9],
    ["Sanhedrin", 57],
    ["Avodah Zarah", 37],
    ["Horayot", 19],
    ["Niddah", 13]
  ],
  numDapim: 0
};
var schottensteinStartDate = new Date(2022, 10, 14);
var schottenstein = {
  ed: "schottenstein",
  startDate: schottensteinStartDate,
  startAbs: greg2abs(schottensteinStartDate),
  skipYK9Av: false,
  shas: [
    ["Berakhot", 94],
    ["Peah", 73],
    ["Demai", 77],
    ["Kilayim", 84],
    ["Sheviit", 87],
    ["Terumot", 107],
    ["Maasrot", 46],
    ["Maaser Sheni", 59],
    ["Challah", 49],
    ["Orlah", 42],
    ["Bikkurim", 26],
    ["Shabbat", 113],
    ["Eruvin", 71],
    ["Pesachim", 86],
    ["Shekalim", 61],
    ["Yoma", 57],
    ["Sukkah", 33],
    ["Beitzah", 49],
    ["Rosh Hashanah", 27],
    ["Taanit", 31],
    ["Megillah", 41],
    ["Chagigah", 28],
    ["Moed Katan", 23],
    ["Yevamot", 88],
    ["Ketubot", 77],
    ["Nedarim", 42],
    ["Nazir", 53],
    ["Sotah", 52],
    ["Gittin", 53],
    ["Kiddushin", 53],
    ["Bava Kamma", 40],
    ["Bava Metzia", 35],
    ["Bava Batra", 39],
    ["Sanhedrin", 75],
    ["Shevuot", 49],
    ["Avodah Zarah", 34],
    ["Makkot", 11],
    ["Horayot", 18],
    ["Niddah", 11]
  ],
  numDapim: 0
};
var SUN = 0;
var SAT = 6;
function countDapim(config) {
  if (config.numDapim) {
    return config.numDapim;
  }
  const shas2 = config.shas;
  let numDapim = 0;
  for (const masechet of shas2) {
    numDapim += masechet[1];
  }
  config.numDapim = numDapim;
  return numDapim;
}
function yomKippurAbs(year) {
  return hebrew2abs(year, months.TISHREI, 10);
}
function tishaBavObservedAbs(year) {
  let av9dt = new HDate(9, months.AV, year);
  if (av9dt.getDay() === SAT) {
    av9dt = av9dt.next();
  }
  return av9dt.abs();
}
function skippedDaysBefore(abs) {
  const year = new HDate(abs).getFullYear();
  let n = 2 * year;
  if (yomKippurAbs(year) < abs) {
    n++;
  }
  if (tishaBavObservedAbs(year) < abs) {
    n++;
  }
  return n;
}
function readingsBefore(config, cday) {
  const elapsed = cday - config.startAbs;
  if (!config.skipYK9Av) {
    return elapsed;
  }
  return elapsed - (skippedDaysBefore(cday) - skippedDaysBefore(config.startAbs));
}
function yerushalmiYomi(date, config) {
  if (typeof config !== "object" || !Array.isArray(config.shas)) {
    throw new RangeError("invalid yerushalmi config");
  }
  const cday = getAbsDate(date);
  const startAbs = config.startAbs;
  checkTooEarly(cday, startAbs, "Yerushalmi Yomi");
  if (config.skipYK9Av && skipDay2(new HDate(cday))) {
    return null;
  }
  const shas2 = config.shas;
  let total = readingsBefore(config, cday) % countDapim(config);
  for (const masechet of shas2) {
    if (total < masechet[1]) {
      return { name: masechet[0], blatt: total + 1, ed: config.ed };
    }
    total -= masechet[1];
  }
  throw new Error("Interal error, this code should be unreachable");
}
function skipDay2(hd) {
  if (hd.getMonth() === months.TISHREI && hd.getDate() === 10 || hd.getMonth() === months.AV && (hd.getDate() === 9 && hd.getDay() !== SAT || hd.getDate() === 10 && hd.getDay() === SUN)) {
    return true;
  }
  return false;
}

// node_modules/@hebcal/learning/dist/esm/yerushalmiVilnaMap.json.js
var yerushalmiVilnaMap_json_default = {
  "Berakhot": ["1:1:1-2", "1:1:7-11", "1:1:12-15", "1:1:16-19", "1:1:23-27", "1:1:29-31", "1:1:36-2:2", "1:2:8-9", "1:4:3-5:3", "1:5:9-14", "1:5:18-6:3", "2:1:1-4", "2:1:14-19", "2:3:4-7", "2:3:10-14", "2:4:1-3", "2:4:8-12", "2:5:1-8", "2:6:3-7:2", "2:8:2-7", "2:9:1-4", "3:1:4-7", "3:1:12-18", "3:1:23-2:3", "3:2:5-3:8", "3:3:11-4:5", "3:4:15-5:6", "3:5:13-6:1", "4:1:1-2", "4:1:10-16", "4:1:21-25", "4:1:28-31", "4:1:33-3:2", "4:3:11-4:2", "4:4:9-5:5", "4:6:3-7", "5:1:3-11", "5:1:18-2:3", "5:2:6-10", "5:3:2-7", "6:1:1-2", "6:1:4-6", "6:1:8-9", "6:1:11-15", "6:1:17-23", "6:2:1-4", "6:4:2-4", "6:5:3-5", "6:6:3-4", "6:6:6-8:2", "7:1:1-3", "7:1:5-6", "7:1:7-2:2", "7:2:7-3:1", "7:3:4-4:3", "7:5:5-11", "8:1:6-7", "8:2:2-6", "8:2:12-3:3", "8:4:1-5:6", "8:6:4-11", "9:1:1-4", "9:1:13-22", "9:1:33-2:6", "9:2:12-20", "9:3:3-7", "9:5:1-7", "9:5:16-22"],
  "Peah": ["1:1:1-3", "1:1:6-11", "1:1:15-22", "1:1:31-39", "1:1:47-56", "1:3:1-3", "1:3:5-4:1", "1:4:3-7", "1:5:1-2", null, "2:1:4-9", "2:1:11-3:2", "2:4:3-5:1", "3:1:1-7", "3:1:10-2:4", "3:4:3-5:4", "3:7:1-3", "3:7:7-13", "3:7:18", "4:1:1-3", "4:2:1-5", "4:2:7-5:3", "4:6:6-9", "4:7:1-5", "5:1:3-2:2", "5:2:5-7", "5:3:5-5:3", "6:1:1-7", "6:2:1-3:1", "6:3:4-5:3", "6:6:7-8:4", "7:2:1-6", "7:3:5-4:2", "7:5:3-11", "8:1:1-2:1", "8:3:2-5:4", "8:7:1-8:5"],
  "Demai": ["1:1:1-5", "1:1:10-2:1", "1:2:4-5", "1:3:6-16", "1:3:21-4:1", "1:4:7-8", "2:1:1-3", "2:1:6-12", "2:1:19-2:4", "2:3:4-4:2", "2:4:4-5:4", "3:1:5-7", "3:2:1-4", "3:3:5-4:3", "3:4:5-7", "3:4:9-5:1", "4:1:4-8", "4:2:2-3:4", "4:3:8-5:4", "5:1:2-2:1", "5:2:5-8", "5:3:3-5:1", "5:6:2-8:4", "5:8:8-11", "6:1:1-6", "6:1:9-2:5", "6:2:9-3:1", "6:5:3-6", "6:8:1-7", "7:1:4-2:4", "7:4:2-4", "7:4:5-6:1", "7:6:6-7:1", "7:8:1-3"],
  "Kilayim": ["1:1:1-4", "1:2:1-4:3", "1:6:3-7:3", "1:7:6-9:2", "1:9:4-5", "2:1:1-5", "2:1:9-11", "2:3:2-4", "2:3:4-4:3", "2:5:3-6:2", "2:6:5-7:1", "2:8:2-7", "3:1:1-2", "3:1:2-3", "3:1:6-2:3", "3:3:1-4:1", "3:4:3-5:1", "3:6:1-6", "4:1:2-5", "4:1:7-8", "4:2:4-9", "4:3:2-5:1", "4:6:3-5", "5:1:4-5", "5:1:5-2:2", "5:3:1-4:1", "5:5:2-6:3", "6:1:1-3", "6:1:4-2:2", "6:2:5-3:4", "6:4:4-9", "7:1:3-2:3", "7:2:6-3:2", "7:3:4-4:2", "7:6:2-5", "8:1:3-4", "8:1:6-8", "8:2:1-3:2", "8:3:6-4:5", "9:1:2-7", "9:1:12-2:5", "9:3:3-8", "9:3:13-4:5", "9:5:2-6:3"],
  "Sheviit": ["1:1:1-2:2", "1:2:4-3:6", "2:1:1-2", "2:2:2-3:2", "2:4:6-5:3", "2:5:8-7:6", "3:1:3-2:3", "3:3:4-4:5", "3:6:2-7:4", "4:1:6-2:4", "4:2:10-4:4", "4:6:3-7:1", "5:1:1-4", "5:2:3-9", "5:3:3-4:3", "6:1:4-10", "6:1:17-2:4", "6:4:1-7", "7:1:9-15", "7:2:3-5", "7:2:5-7", "8:1:4-2:3", "8:4:3-5:3", "8:7:1-8:4", "9:1:5-12", "9:2:9-5:1", "9:6:1-5", "10:1:5-9", "10:1:16-2:1", "10:3:2-10", "10:4:6"],
  "Terumot": ["1:1:1-4", "1:1:8-12", "1:1:15-16", "1:1:19-21", "1:1:23-2:3", "1:3:1-4:3", "1:5:1-3", "1:5:5-9", "2:1:3-9", "2:1:12-13", "2:1:15-17", "2:1:19-21", "2:2:2-4", "2:3:2-6", "3:1:4-2:2", "3:2:3-8", "3:3:5-11", "4:1:1-2", "4:1:4-2:3", "4:3:3-7", "4:4:3-6", "4:5:2-7:3", "4:7:6-10", "4:8:1-4", "5:1:1-2", "5:1:4-8", "5:1:10-12", "5:1:14-2:3", "5:2:3-4", "5:2:6-3:2", "6:1:1-5", "6:1:10", "6:2:2", "6:2:5-3:3", "7:1:3-7", "7:1:10-12", "7:2:2-6", "7:3:4-6", "8:1:2", "8:1:3", "8:1:6-9", "8:2:2-3:6", "8:3:15-21", "8:3:29-36", "8:4:3-4", "8:4:6-7", "8:4:11-15", "9:1:11-14", "9:2:1-3", "9:2:7-3:4", "10:1:6-2:2", "10:2:6-4:2", "10:5:2-6:1", "10:6:4-12", "11:1:6-2:4", "11:2:7-3:3", "11:4:5-9", "11:5:2-5", "11:5:12-13"],
  "Maasrot": ["1:1:1-3", "1:1:5-9", "1:2:5-13", "1:3:4-4:2", "1:4:6-7", "1:4:10-5:3", "2:1:1-4", "2:1:6-8", "2:1:9-2:2", "2:3:2-4", "2:3:8-4:5", "2:4:10-14", "3:1:3-4", "3:1:6-10", "3:1:12-2:1", "3:2:4-3:2", "3:4:1-7", "3:4:10-14", "4:1:5-2:3", "4:3:1-4:4", "5:1:1-3", "5:1:5-7", "5:2:1-5", "5:2:6-3:1", "5:3:4", "5:3:8-11"],
  "Maaser Sheni": ["1:1:1-3", "1:1:5-10", "1:1:13-16", "1:1:19-20", "1:2:2-5", "1:2:8-3:1", "1:3:2-4", "2:1:1-2", "2:1:8-10", "2:1:14-16", "2:2:3-6", "2:3:2-6", "2:3:9-4:1", "3:1:1-4", "3:2:2-5", "3:2:6-3:1", "3:3:7-9", "3:4:3-5:3", "3:5:7-6:4", "3:6:5-9", "4:1:4-7", "4:1:10-2:3", "4:2:7-3:4", "4:3:8-4:2", "4:4:6-5:1", "4:5:2-6:1", "4:6:5-9", "5:1:1-4", "5:1:10-2:1", "5:2:9-3:1", "5:3:5-9", "5:4:5-5:1", "5:5:8-12"],
  "Challah": ["1:1:1-3", "1:1:9-13", "1:1:16-20", "1:1:21-25", "1:1:27-2:2", "1:3:4-7", "1:3:12-16", "1:4:2-5:1", "1:5:6-6:1", "2:1:1-3", "2:1:5-7", "2:1:8-12", "2:2:1-3:2", "2:3:4-7", "3:1:2-5", "3:1:8", "3:2:2-4:2", "3:4:6-7", "3:5:2-3", "3:5:4-5", "3:5:8-9", "3:5:11-13", "4:1:4-2:2", "4:2:5-3:2", "4:3:4-4:1", "4:4:5-6", "4:4:9-15", "4:5:1-7"],
  "Orlah": ["1:1:1-6", "1:1:10-14", "1:1:18-2:2", "1:2:7-9", "1:3:3-6", "1:3:9-13", "1:4:1-6", "1:5:2-9", "2:1:4-6", "2:1:10-14", "2:1:19-21", "2:2:2", "2:3:5-4:2", "2:4:5-5:4", "2:6:2-7:4", "2:9:1-4", "3:1:6-12", "3:1:16-2:3", "3:3:1-5:2", "3:6:4-7:7"],
  "Bikkurim": ["1:1:1-4", "1:2:2-3", "1:3:6-4:3", "1:5:5-8", "1:6:4-7:1", "1:8:1-9:3", "2:1:9-15", "2:2:2-8", "2:2:10-3:2", "2:4:2-6:2", "3:1:4-3:8", "3:3:20-4:10", "3:6:1-4"],
  "Shabbat": ["1:1:1-2", "1:1:3-7", "1:1:9-10", "1:1:14-17", "1:1:20-23", "1:1:26-2:2", "1:2:6-11", "1:3:3-7", "1:3:11-4:4", "1:4:6-9", "1:4:15-5:1", "1:5:4-7:3", "1:8:3-10:2", "1:11:2-8", "2:1:9-13", "2:1:17-2:1", "2:3:3-6", "2:5:1-6", "2:5:8-6:1", "2:6:9-7:3", "3:1:1-8", "3:1:10-13", "3:3:2-6", "3:3:8-14", "3:4:4-6:2", "3:7:2-6", "3:7:9-13", "4:1:1-2", "4:1:3-7", "4:2:4-9", "5:1:1-7", "5:2:5-4:2", "6:1:1-2", "6:1:7-10", "6:2:2-8", "6:2:11-3:2", "6:4:4-5:3", "6:6:2-8:2", "6:9:6-14", "7:1:1-3", "7:1:4-6", "7:1:7-9", "7:1:12-15", "7:2:1-6", "7:2:9-12", "7:2:14-16", "7:2:17-19", "7:2:20-22", "7:2:27-32", "7:2:35-37", "7:2:41-45", "7:2:49-54", "7:2:59-4:2", "8:1:1-5", "8:1:9-2:3", "8:3:5-6:1", "9:1:1-2", "9:1:4", "9:2:3-3:2", "9:3:4-4:2", "9:6:2-7:7", "10:2:1-3", "10:4:2-5:2", "10:5:4-6:2", "11:1:3-7", "11:2:3-3:2", "11:5:2-6", "12:1:1-4", "12:1:7-3:2", "12:3:5-4:3", "13:1:1-2", "13:1:4-3:3", "13:5:1-3", "14:1:1-2", "14:2:3-3:5", "14:4:2-6", "15:1:1-2", "15:2:3-3:3", "16:1:2-4", "16:1:9-3:3", "16:5:1-7:2", "17:1:1-6", "17:2:4-5:1", "18:1:1-5", "18:1:6-2:1", "19:1:1-3", "19:1:8-2:1", "19:3:1-4:2", "19:4:2-5:2", "19:5:2-6:3", "20:1:4-3:2", "23:1:1"],
  "Eruvin": ["1:1:1-2", "1:1:2-4", "1:1:7-9", "1:1:12-13", "1:1:14-18", "1:1:22-26", "1:2:3-3:4", "1:4:4-5:4", "1:6:3-6", "1:7:4-8:3", "1:9:3-5", "1:10:2-3", "1:10:5-6", "2:1:3-4", "2:1:6-8", "2:2:2-4:2", "2:5:2-6:1", "3:1:1-2", "3:1:5-7", "3:1:10-2:3", "3:3:1-2", "3:3:4-4:1", "3:4:4-5", "3:5:2-4", "3:7:1-3", "3:8:3-9:3", "4:1:2-4", "4:1:7-3:3", "4:5:3-7:1", "4:9:2-10:2", "5:1:4-5", "5:1:10-13", "5:1:15-17", "5:2:1-3", "5:3:3-4:2", "5:5:2-7:1", "5:7:4-8:2", "6:1:1-2:2", "6:2:5-3:2", "6:4:1-4", "6:5:2-6:3", "6:7:2-3", "6:8:2-6", "6:8:8-10:1", "7:1:1-3", "7:1:5-2:1", "7:2:4-3:1", "7:5:1-6:1", "7:6:3-7:2", "7:10:1-4", "8:1:2-2:3", "8:3:3-7", "8:4:3-6:4", "8:8:1-3", "8:8:6-9:2", "9:1:1-3", "9:1:8-3:2", "9:4:4-5:3", "10:1:3-6", "10:2:1-3:2", "10:5:1-6:2", "10:7:1-8:4", "10:9:2-10:3", "10:12:2-13:3", "10:14:2-5"],
  "Pesachim": ["1:1:1-4", "1:1:9-12", "1:1:17-2:2", "1:3:4-4:4", "1:4:6-5:2", "1:5:5-6:2", "1:7:2-8:2", "1:8:3-6", "1:8:7-9", "1:8:12-13", "2:1:4-7", "2:1:11-16", "2:2:2-9", "2:2:12-13", "2:2:16-3:1", "2:3:4-6", "2:4:4-9", "2:4:10-5:4", "2:7:3-6", "3:1:11-12", "3:2:3-3:2", "3:3:5-9", "3:4:3-6:3", "3:7:4-8:3", "4:1:1-4", "4:1:10-13", "4:3:2-5", "4:4:1-4", "4:8:1-9:1", "4:9:5-9", "5:1:2-6", "5:2:1-6", "5:2:8-10", "5:3:1-3", "5:3:7-4:1", "5:4:5-9", "5:4:12-6:1", "5:7:2-8:3", "6:1:1-4", "6:1:8-13", "6:1:15-19", "6:2:2-3:3", "6:4:4-5:2", "6:5:4-5", "6:5:5-6:2", "7:1:1-5", "7:1:7-2:3", "7:2:8-4:3", "7:5:4-6", "7:6:2", "7:6:5-7:4", "7:7:5-8", "7:8:2-9:3", "7:10:1-2", "7:11:2-5", "7:12:2-13:2", "7:13:4-7", "8:1:2-5", "8:1:7-10", "8:3:2-3", "8:4:3-5:2", "8:6:4-8:3", "8:8:6-9", "9:1:4-2:1", "9:3:2-4:3", "9:6:1-6", "9:7:1-9:1", "10:1:1-2", "10:1:7-14", "10:3:1-4:1", "10:5:4-7:1"],
  "Beitzah": ["1:1:1-3", "1:1:5-7", "1:1:9-11", "1:3:2-3", "1:3:5-4:2", "1:5:1-4", "1:6:3-8:1", "1:9:3-10:3", "1:11:2-12:4", "2:1:3-7", "2:3:2-4:5", "2:6:1-8:1", "3:1:1-2", "3:3:1-4:2", "3:5:1-6:3", "4:1:1-2", "4:1:6-3:1", "4:3:10-4:5", "5:1:1-6", "5:2:2-7", "5:2:12-16", "5:4:3-7:2"],
  "Rosh Hashanah": ["1:1:1-2", "1:1:3-5", "1:1:8", "1:1:10-11", "1:1:12-15", "1:2:1-4", "1:2:6-3:4", "1:3:6-4:3", "1:7:1-6", "1:8:4", "2:1:3-7", "2:1:8-4:1", "2:4:6-5:3", "2:6:1-8:4", "3:1:3-5", "3:1:10-3:4", "3:5:4-6:2", "4:1:1-2", "4:2:2-4:2", "4:6:3-7:3", "4:8:3-10:2", "4:10:5"],
  "Yoma": ["1:1:1-4", "1:1:5-8", "1:1:11-13", "1:1:13-16", "1:1:20-25", "1:2:2-5", "1:4:1-5:5", "2:1:1-3", "2:1:5-8", "2:1:10-16", "2:2:2-3", "2:2:4-8", "2:4:1-4", "3:2:1-3:1", "3:3:4-4:3", "3:5:3-6:2", "3:6:4-6", "3:7:1-5", "3:8:3-9", "4:1:1-4", "4:1:7-9", "4:2:1-3:4", "4:4:9-5:5", "4:6:3-6", "5:1:3-5", "5:1:7-9", "5:2:2-4:1", "5:4:5-8", "5:5:1-2", "5:6:3-7", "5:6:9-7:2", "6:1:1-7", "6:1:13-3:2", "6:4:1-5:2", "6:6:3-5", "6:6:7-7:1", "7:1:4-2:3", "7:3:2-6", "8:1:3-9", "8:3:2-11", "8:3:15-5:2", "8:6:3-7:4"],
  "Sukkah": ["1:1:1-2", "1:1:4-5", "1:1:7-10", "1:1:14-2:1", "1:3:2-4:3", "1:5:4-7:2", "1:8:2-10:2", "2:1:1-2", "2:2:2-4:2", "2:4:5-5:6", "2:7:2-8:3", "3:1:1-4", "3:1:8-3:2", "3:4:2-3", "3:6:2-7:2", "3:9:2-10:4", "3:11:2-12:1", "4:1:2-2:2", "4:3:4-4:2", "4:5:4-6:2", "4:6:5-6", "5:1:1-2", "5:1:3-2:2", "5:3:4-5:1", "5:6:2-7:1", "5:8:1-6"],
  "Taanit": ["1:1:1-2", "1:1:5-9", "1:1:13-17", "1:2:4-3:3", "1:3:8-4:6", "1:5:1-6:4", "1:6:9-8:2", "2:1:2-8", "2:1:13-2:3", "2:2:11-3:2", "2:6:2-10:1", "2:11:4-12:3", "2:13:2-14:2", "3:1:3-3:1", "3:4:3-5:2", "3:7:1-9:3", "3:10:3-11:4", "4:1:2-6", "4:1:10-15", "4:2:3-8", "4:2:14-3:2", "4:3:4-4:2", "4:5:2-6", "4:5:9-13", "4:5:16-22", "4:6:4-7:2"],
  "Shekalim": ["1:1:1-4", "1:1:6-8", "1:1:14-2:3", "1:3:1-4", "1:4:1-4", "1:4:5-7", "1:4:7", "2:1:3-2:1", "2:2:4-3:2", "2:4:1-3", "2:5:3-6", "3:1:3-4", "3:2:2-6", "3:2:10-3:4", "4:1:1-3", "4:2:1-3", "4:2:6-3:1", "4:3:3-4:1", "4:4:2-5", "4:4:6-10", "5:1:1-6", "5:1:12-21", "5:3:1-4:1", "6:1:1-5", "6:1:9-14", "6:2:3-7", "6:3:3-4:2", "6:4:5-7", "7:1:3-2:6", "7:3:1-3", "7:3:8-10", "8:1:2-2:1", "8:3:2-4:4"],
  "Megillah": ["1:1:1-2", "1:1:4", "1:1:8-10", "1:3:2-3", "1:4:2-6", "1:4:9-12", "1:5:3-7", "1:6:3-5", "1:7:3-8:3", "1:8:4-9:4", "1:9:6-9", "1:9:10-12", "1:9:17-10:1", "1:10:4-8", "1:11:3-5", "1:11:6-7", "1:12:3-4", "2:1:1-3", "2:2:1-6", "2:3:2-4:4", "2:5:2-6:1", "2:7:2-5", "3:1:3-5", "3:1:10-2:5", "3:3:1-4:3", "3:5:3-7:1", "3:7:3-6", "4:1:4-8", "4:1:11-13", "4:2:2-4:1", "4:4:6-5:2", "4:5:6-7:2", "4:10:3-11:2", "4:12:3-6"],
  "Chagigah": ["1:1:1-3", "1:1:8-9", "1:1:9-18", "1:1:20-2:3", "1:2:4-4:2", "1:6:2-7:3", "1:8:4-10", "2:1:1-2", "2:1:6-9", "2:1:11-15", "2:2:4-6", "2:3:3-4:3", "2:5:2-5", "2:6:3-7:3", "3:1:1-3", "3:1:4-7", "3:2:4-5", "3:2:7", "3:2:10-3:3", "3:4:1-3", "3:5:1-7:1", "3:8:2-4"],
  "Moed Katan": ["1:1:1-2", "1:1:4-2:2", "1:2:3-3:1", "1:4:4-5:2", "1:5:2-4", "1:7:2-8:1", "1:9:2-10:5", "2:1:5-2:3", "2:3:3-4:3", "3:1:1-6", "3:1:10-14", "3:1:16-3:1", "3:5:1-4", "3:5:6-10", "3:5:14-16", "3:5:19-23", "3:6:1-7:5", "3:7:12-17", "3:8:3-9:2"],
  "Yevamot": ["1:1:1-6", "1:1:7-10", "1:1:14-17", "1:1:18-20", "1:1:21-24", "1:2:2-5", "1:2:10-5:2", "1:6:2-5", "1:6:8-9", "2:1:6-2:3", "2:2:4-3:1", "2:4:2-7", "2:4:10-6:5", "2:8:3-10:3", "2:11:2-12:2", "3:1:3-4", "3:1:5-6", "3:1:8-10", "3:2:1-3:2", "3:3:4-4:3", "3:8:2-9:4", "4:1:1-2", "4:1:4-6", "4:2:3-4", "4:2:7-4:2", "4:7:3-8:3", "4:11:1-4", "4:11:6-8", "4:12:3-15:3", "5:1:1-5", "5:1:7-10", "5:2:3-4:1", "5:4:3-6:1", "5:8:1-2", "6:1:3-7", "6:3:1-2", "6:4:5-5:2", "6:6:3-6", "7:1:3-4", "7:1:8-3:2", "7:3:3-5", "7:4:2-5:4", "8:1:1-2", "8:1:6-8", "8:1:12-15", "8:1:18-2:2", "8:2:4-6", "8:2:9-12", "8:3:5-8", "8:4:1-6:2", "9:1:1-2:2", "9:4:4-5:1", "10:1:1-2", "10:1:5-11", "10:1:12-2:2", "10:3:2-4", "10:5:3-6:4", "10:6:7-7:3", "10:7:6-8", "11:1:1-2", "11:1:5-7", "11:1:11-2:2", "11:2:6-3:1", "11:5:5-6:3", "11:7:3-8", "12:1:8-14", "12:1:17-2:4", "12:2:6-4:2", "12:6:1-6", "13:1:2-6", "13:1:13-2:6", "13:2:8-9", "13:6:1-4", "13:7:3-8:2", "13:14:1-3", "14:1:4-2:3", "15:1:1-4", "15:2:2-3:7", "15:3:9-4:4", "15:5:2-4", "15:8:2-9:3", "16:1:2-2:3", "16:3:5-4:2", "16:5:5-6:4", "16:9:2"],
  "Ketubot": ["1:1:1-4", "1:1:6-9", "1:1:14-17", "1:2:5-3:1", "1:3:5-4:5", "1:5:3-6:3", "1:8:2-9:3", "1:10:3-4", "2:1:1-4", "2:2:1-4", "2:2:4-3:3", "2:4:5-6", "2:5:4-7:2", "2:7:4-9:4", "2:10:3-8", "3:1:4-7", "3:1:12-13", "3:1:16-18", "3:3:3-5:1", "3:5:4-6:2", "3:6:3-7:2", "3:8:1-9:3", "4:1:1-4", "4:1:6-2:1", "4:2:3-3:2", "4:4:3-7", "4:4:8-9", "4:4:12-7:1", "4:8:4-12", "4:9:1-11:3", "4:12:2-14:3", "5:1:3-4", "5:1:6-2:2", "5:3:1-4:1", "5:5:2-3", "5:5:4-6:3", "5:6:5-7:5", "5:8:3-10:1", "6:1:2-3", "6:3:2-4:2", "6:5:2-6:3", "6:7:1-4", "7:1:1-3", "7:2:1-5:1", "7:6:6-7", "7:7:3-5", "7:8:2-9:3", "8:2:2-4:2", "8:6:2-9:1", "8:10:3", "9:1:1-2", "9:1:5-7", "9:1:12", "9:3:1-4:2", "9:5:3-6:2", "9:7:6-8:1", "9:9:1-10:1", "10:1:1-6", "10:2:3-4:1", "10:4:4-5:2", "11:1:1-5", "11:2:4-3:2", "11:4:2-6:2", "11:7:1-8", "12:2:2-3:3", "12:3:8-10", "12:3:14-5:2", "13:1:2-5", "13:2:3-3:1", "13:3:4-4:3", "13:7:1-8:2", "13:10:2-11:3"],
  "Sotah": ["1:1:1-6", "1:1:9-10", "1:2:1-5", "1:2:7-10", "1:3:2-4:3", "1:5:1-6:1", "1:7:4-8:5", "1:8:11-10:4", "2:1:2-4", "2:1:9-2:5", "2:2:9-4:1", "2:5:1-5", "2:5:6-6:1", "3:1:4-2:1", "3:3:2-4:1", "3:4:6-11", "3:5:3-6:5", "3:6:6-8:2", "4:1:3-2:2", "4:4:1-5:3", "5:1:5", "5:2:3-5", "5:2:6-8", "5:2:11-3:2", "5:4:3-5:6", "6:1:1-2", "6:2:4-3:1", "6:3:2-4:4", "7:1:1-5", "7:2:2-3:2", "7:4:4-7", "7:4:9-5:3", "7:5:6-6:3", "8:1:1-2", "8:2:2-3:3", "8:3:6-9", "8:3:12-4:3", "8:5:5-8:1", "8:9:2-10:1", "9:1:2-6", "9:2:1-7", "9:4:2-5:4", "9:5:7-6:3", "9:8:1-11:2", "9:11:8-13:2", "9:14:1-15:6", "9:16:1-4"],
  "Nedarim": ["1:1:1-3", "1:1:7-10", "1:1:14-2:2", "1:3:1-9", "2:1:1-2", "2:2:2-3:2", "2:4:2-4", "3:1:2-4", "3:2:1-5", "3:2:9-3:2", "3:4:3-5:3", "3:7:1-9:1", "4:1:1-3", "4:2:4-3:3", "4:5:2-7:2", "4:10:2-3", "5:1:1-2", "5:1:5-3:3", "5:5:1-6:1", "6:1:2-2:2", "6:4:2-3", "6:8:1-6", "6:8:10-14", "7:1:1-5", "7:3:2-6:2", "8:1:1-5", "8:2:2-4:2", "8:6:1-7:3", "9:1:2-6", "9:2:3-4:2", "9:5:2-8:1", "10:1:3-4", "10:2:3-4:2", "10:6:1-7:2", "10:8:4-9", "11:1:2-4", "11:1:8-2:3", "11:3:5-4:3", "11:7:1-11:1", "11:12:6"],
  "Nazir": ["1:1:1-3", "1:1:7-9", "1:2:5-7", "1:2:9-3:2", "2:1:1-2", "2:1:4-2:2", "2:4:1-5:1", "2:5:3-7:2", "2:9:1-2", "2:10:2-3", "3:1:1-3", "3:2:2", "3:4:1-2", "3:5:3-5", "3:5:7-6:1", "4:1:1-2", "4:2:2-3:5", "4:4:3-7", "4:5:1-6:1", "5:1:1-3", "5:1:6-7", "5:1:9-12", "5:2:3-3:3", "6:1:1-2", "6:1:4-6", "6:1:7-9", "6:1:11-14", "6:2:5-3:2", "6:3:5-4:3", "6:6:2-7:2", "6:9:1-5", "6:9:9-11:2", "7:1:2-6", "7:1:11-20", "7:2:1-4", "7:2:7-11", "7:3:4-6", "7:4:2-3", "8:1:2-3", "8:1:5-9", "8:2:2-8", "9:1:1-3", "9:1:4-6", "9:2:3-6", "9:2:10-3:2", "9:3:7-4:2", "9:5:2-6:1"],
  "Gittin": ["1:1:1-3", "1:1:3-4", "1:1:5-6", "1:1:7-8", "1:2:2-5", "1:3:2-4:1", "1:4:3-5", "1:5:2-4", "2:1:1-2", "2:1:4-6", "2:2:2-3:1", "2:3:3-7", "2:3:8-4:3", "2:6:1-7:3", "3:1:3-6", "3:2:2-3:1", "3:4:1-5:3", "3:6:3-7:2", "3:8:1-4", "4:1:2-2:3", "4:2:5-3:1", "4:3:4-4:2", "4:4:5-6", "4:4:7-6:2", "4:7:1-8:3", "5:1:1-5", "5:1:7-11", "5:3:3-6", "5:4:1-4", "5:5:2-4", "5:6:4-7:2", "5:7:5-9:2", "5:9:6-10:3", "6:1:1-5", "6:1:6-9", "6:2:3-4", "6:4:2-5:4", "6:6:2-7:2", "7:1:3-7", "7:1:10-3:2", "7:3:4-6", "7:4:2-5", "7:5:1-6:3", "8:1:1-3", "8:1:3-2:1", "8:3:3-9", "8:4:3-6:2", "8:8:2-10:2", "8:10:4-6", "9:1:4-6", "9:3:2-5", "9:5:2-6:2", "9:7:2-4", "9:8:5-11:1"],
  "Kiddushin": ["1:1:1-7", "1:1:13-18", "1:1:18-19", "1:1:21-25", "1:1:30-2:1", "1:2:3-6", "1:2:7", "1:2:10-13", "1:2:15-20", "1:2:23-24", "1:2:27-29", "1:3:1-6", "1:3:8-11", "1:3:13-4:3", "1:4:6-9", "1:4:11-5:3", "1:5:8-11", "1:5:14-6:3", "1:6:4-7:2", "1:7:4-8", "1:7:14-18", "1:8:2-6", "2:1:1-2", "2:1:5-8", "2:1:10-11", "2:1:14-2:1", "2:4:2-5", "2:5:2-6:3", "2:7:4-7", "2:7:9-8:3", "3:1:1-4", "3:1:6-8", "3:1:11-2:1", "3:2:5-6", "3:3:2-3", "3:4:4-7", "3:5:3-7", "3:6:3-8:1", "3:8:4-10:1", "3:12:1-5", "3:12:9-13:3", "4:1:4-7", "4:1:8-12", "4:2:3-3:3", "4:4:2-5:1", "4:6:3-7:1", "4:8:1-11:1", "4:11:3-12:2"],
  "Bava Kamma": ["1:1:1", "1:1:3-7", "1:1:8", "1:1:10-2:2", "1:2:3-4", "1:2:5-3:1", "2:1:1-2", "2:1:5-2:2", "2:2:2-3:2", "2:4:2-5:3", "2:5:3-6:3", "3:1:2-4", "3:1:7-2:2", "3:3:4-4:4", "3:4:5-5:2", "3:6:2-9:1", "3:10:1-11:2", "4:1:2-5", "4:1:6-2:3", "4:4:3-5", "4:5:2-3", "4:5:3-6:3", "5:1:1-2", "5:2:1-5:1", "5:6:1-7:1", "5:7:6-8:3", "6:1:3-2:4", "6:2:5-4:2", "6:5:2-7:2", "7:1:1-2", "7:2:1-3:2", "7:3:2-4:1", "7:4:3-5:2", "8:1:1-4", "8:2:2-3:3", "8:5:1-6:1", "8:8:1-2", "9:1:3-3:1", "9:5:1-4", "9:5:5-6:2", "9:8:1-9:2", "10:1:1-2", "10:1:5-2:3", "10:6:1-8:2"],
  "Bava Metzia": ["1:1:1-2", "1:1:3-3:2", "1:4:2", "1:5:1-6:2", "1:6:3-7:3", "2:1:1-3", "2:3:2-4:3", "2:5:2-7", "2:8:2-10:2", "3:1:1-2", "3:2:1-3:2", "3:4:2-6:2", "3:7:1-9:3", "4:1:2-5", "4:2:1-4", "4:2:7-3:2", "4:3:4-5:1", "4:6:1-7:2", "5:1:3-7", "5:2:2-3:1", "5:3:7-8", "5:4:7-5:4", "5:5:9-6:2", "5:6:4-7:1", "6:1:1-3", "6:2:2-3:3", "6:4:2-6:2", "7:1:4-3:1", "7:6:1-7:2", "8:2:1-3:2", "8:4:2-7:1", "9:1:1-3:1", "9:5:2-7:2", "9:8:2-10:2", "9:12:2-13:2", "10:2:1-4:1", "10:5:2-6:3"],
  "Bava Batra": ["1:1:1-2", "1:3:2-4:2", "1:5:3-6", "2:1:4-2:2", "2:3:5-4:2", "2:5:2-7:1", "2:10:1-11:2", "3:1:3-5", "3:1:6-3:2", "3:4:1-5:1", "3:5:6-8:1", "3:8:4-10:2", "4:1:1-2:1", "4:4:2-8:1", "4:8:4", "5:1:3-4", "5:1:7-4:1", "6:1:1-2", "6:1:6-2:1", "7:1:1-2", "7:2:2-4:2", "8:1:2-2:1", "8:2:7-4:1", "8:5:2-3", "8:7:1-4", "8:8:3-5", "9:1:4-5", "9:3:1-4:1", "9:5:3-6:3", "9:7:2-9:1", "10:1:6-9", "10:4:1-5:1", "10:6:4-9:2", "10:10:2-4"],
  "Shevuot": ["1:1:1-2", "1:1:3-5", "1:1:5-2:1", "1:2:3-7", "1:3:2-4:2", "1:4:3-5", "1:6:3-8", "1:7:2-3", "2:1:4-7", "2:1:9-11", "2:3:2-5:1", "3:1:2-3", "3:2:2-3:2", "3:4:2-4", "3:4:8-5:2", "3:5:3-7:2", "3:7:7-8:4", "3:8:9-9:5", "4:1:1-20", "4:2:3-3:1", "4:3:4-5:2", "4:7:1-9:2", "5:1:1-2", "5:1:4-2:4", "5:3:4-4:2", "5:4:4", "5:5:1-6:1", "6:1:2-4", "6:1:7-2:4", "6:3:2-4:2", "6:5:1-3", "6:6:3-7:2", "6:8:4", "7:1:3-4", "7:1:6-8", "7:2:4-4:2", "7:5:4-6:2", "7:7:2-4", "7:7:9-8:3", "8:1:2-5", "8:1:9", "8:1:12-2:3", "8:3:2-4", "8:3:5-6"],
  "Makkot": ["1:1:1-4", "1:2:2-4", "1:3:2-4:2", "1:6:2-7:3", "2:1:1-3:1", "2:5:1-6:1", "2:6:7-11", "3:1:1-3:1", "3:7:1-11:1"],
  "Sanhedrin": ["1:1:1-6", "1:1:11-17", "1:1:29-2:1", "1:2:8-13", "1:2:19-26", "1:2:33-38", "1:2:45-3:4", "1:3:7-4:2", "1:4:7-10", "2:1:3-6", "2:2:4-3:7", "2:4:2-5:3", "2:6:4-12", "3:2:1-3:2", "3:4:2-5:4", "3:5:7-11", "3:6:3-7:1", "3:9:1-11", "3:9:19-21", "3:10:2-12:1", "4:1:2-2:2", "4:5:2-7:1", "4:7:6-9:1", "5:1:1-8", "5:2:3-4", "5:3:4-4:2", "6:1:1-2", "6:3:2-5:2", "6:6:5-7:3", "7:1:1-2", "7:1:4-2:4", "7:5:2-3", "7:5:5-6", "7:6:3-5", "7:6:6-7:1", "7:7:4-8:2", "7:8:7-9:3", "7:9:7-10:2", "7:10:4-8", "7:11:2-12:1", "7:13:3-7", "8:2:4-3:4", "8:6:5-7:1", "8:8:3-9:3", "9:1:5-9", "9:1:14-2:1", "9:3:2-3", "9:5:1-6:3", "10:1:1-8", "10:1:13-22", "10:2:3-7", "10:2:15-19", "10:2:23-4:2", "10:6:1-7:2", "11:1:2-3:2", "11:4:3-4", "11:5:4-6:2"],
  "Avodah Zarah": ["1:1:1-3", "1:1:8-11", "1:2:3-9", "1:3:3-4:2", "1:4:3-5:1", "1:6:1-5", "1:7:1-9:1", "1:9:5-10:2", "2:1:2-5", "2:1:11-2:4", "2:2:9-14", "2:3:7-15", "2:3:19-4:3", "2:4:10-7:1", "2:7:3-10", "2:8:4-10", "2:9:2-4", "3:1:1-9", "3:2:2-3:3", "3:4:2-5:3", "3:5:5-8", "3:6:2-4", "3:6:4-7:2", "3:8:4-11:2", "4:1:1-3", "4:1:7-3:1", "4:4:4-9", "4:5:2-7:3", "4:8:3-9:1", "4:10:1-11:2", "5:1:1-3", "5:1:5-3:1", "5:3:5-4:3", "5:4:8-7:1", "5:8:3-10:4", "5:11:4-12:1", "5:13:2-15:1"],
  "Horayot": ["1:1:1-3", "1:1:4-7", "1:1:8-2:1", "1:2:3-5", "1:2:8-3:3", "1:4:2-6:2", "1:6:2-8:2", "2:1:1-2", "2:2:2-4:2", "2:4:2-5:4", "2:7:1-3", "3:1:2-2:3", "3:2:7-11", "3:2:11-13", "3:2:15-19", "3:2:25-30", "3:2:35-3:4", "3:4:3-9", "3:5:7-9"],
  "Niddah": ["1:1:1-4", "1:1:7-2:2", "1:3:4-7", "1:4:5-5:2", "1:5:4-6:2", "2:1:1-5", "2:2:3-4:2", "2:6:1-7:2", "3:1:1-2:1", "3:2:5-9", "3:4:1-5", "3:4:7-5:3"]
};

// node_modules/@hebcal/learning/dist/esm/YerushalmiYomiEvent.js
var vilnaMap = yerushalmiVilnaMap_json_default;
var YerushalmiYomiEvent = class extends DailyLearningEvent {
  daf;
  get category() {
    return "Yerushalmi Yomi";
  }
  constructor(date, daf) {
    super(date, `${daf.name} ${daf.blatt}`, flags.YERUSHALMI_YOMI);
    this.daf = daf;
  }
  /**
   * Returns name of tractate and page (e.g. "Yerushalmi Beitzah 21").
   * @param [locale] Optional locale name (defaults to empty locale).
   */
  render(locale) {
    const prefix = Locale.gettext("Yerushalmi", locale);
    return prefix + " " + this.renderBrief(locale);
  }
  /**
   * Returns name of tractate and page (e.g. "Beitzah 21").
   * @param [locale] Optional locale name (defaults to empty locale).
   */
  renderBrief(locale) {
    const name = Locale.gettext(this.daf.name, locale);
    if (Locale.isHebrewLocale(locale)) {
      return name + " \u05D3\u05E3 " + gematriyaNN(this.daf.blatt);
    }
    return name + " " + this.daf.blatt;
  }
  /**
   * Returns a link to sefaria.org
   */
  url() {
    const daf = this.daf;
    if (daf.ed !== "vilna") {
      return void 0;
    }
    const tractate = daf.name;
    const pageMap = vilnaMap[tractate];
    if (!Array.isArray(pageMap)) {
      return void 0;
    }
    const idx = daf.blatt - 1;
    const verses0 = pageMap[idx];
    if (typeof verses0 !== "string") {
      return void 0;
    }
    const name0 = "Jerusalem Talmud " + tractate;
    const verses = verses0.replaceAll(":", ".");
    return sefariaUrl(name0, verses);
  }
  getCategories() {
    return ["yerushalmi", this.daf.ed];
  }
};

// node_modules/@hebcal/learning/dist/esm/yerushalmiYomi.js
wrapSchedule("yerushalmi-vilna", vilna.startAbs, (hd) => {
  const daf = yerushalmiYomi(hd, vilna);
  return daf === null ? null : new YerushalmiYomiEvent(hd, daf);
});
wrapSchedule("yerushalmi-schottenstein", schottenstein.startAbs, (hd) => {
  const daf = yerushalmiYomi(hd, schottenstein);
  return daf === null ? null : new YerushalmiYomiEvent(hd, daf);
});

// node_modules/@hebcal/learning/dist/esm/929Base.js
var tanakhBooks = Object.entries(tanakhNumChap_json_default);
function chapterToBookAndVerse(chapter) {
  let remaining = chapter;
  for (const [book, numChapters2] of tanakhBooks) {
    if (remaining <= numChapters2) {
      return { book, bookChap: remaining };
    }
    remaining -= numChapters2;
  }
  throw new Error(`Chap ${chapter} out of range (max ${TOTAL_929_CHAPTERS})`);
}
var startDate9 = new Date(2014, 11, 21);
var nine29Start = greg2abs(startDate9);
var nine29EndCycle1 = greg2abs(new Date(2018, 3, 18));
var nine29StartCycle2 = greg2abs(new Date(2018, 6, 15));
var TOTAL_929_CHAPTERS = 929;
function skipDay3(abs) {
  const dow = abs % 7;
  return dow === 5 || dow === 6;
}
var LAST_CHAPTER_OFFSET = 1298;
var CYCLE_DAYS = LAST_CHAPTER_OFFSET + 4;
function chaptersInDays(days) {
  return Math.floor(days / 7) * 5 + Math.min(days % 7, 5);
}
function calculate929(date) {
  const abs = getAbsDate(date);
  checkTooEarly(abs, nine29Start, "929");
  let cycleNumber;
  let cycleStart;
  if (abs < nine29StartCycle2) {
    cycleNumber = 1;
    cycleStart = nine29Start;
  } else {
    const elapsed = Math.floor((abs - nine29StartCycle2) / CYCLE_DAYS);
    cycleNumber = 2 + elapsed;
    cycleStart = nine29StartCycle2 + elapsed * CYCLE_DAYS;
  }
  if (skipDay3(abs)) {
    return null;
  }
  const effectiveCycleEnd = cycleNumber === 1 ? nine29EndCycle1 : cycleStart + LAST_CHAPTER_OFFSET;
  if (abs > effectiveCycleEnd) {
    return null;
  }
  const chapterNum = chaptersInDays(abs - cycleStart) + 1;
  const { book, bookChap } = chapterToBookAndVerse(chapterNum);
  return {
    cycleChap: chapterNum,
    cycleNum: cycleNumber,
    book,
    bookChap
  };
}

// node_modules/@hebcal/learning/dist/esm/929Event.js
var Nine29Event = class extends DailyLearningEvent {
  reading;
  constructor(date, reading) {
    super(date, `${reading.book} ${reading.bookChap} (${reading.cycleChap})`);
    this.reading = reading;
  }
  /**
   * Returns the name of the reading, e.g. "Deuteronomy 34 (187)".
   * In Hebrew the chapter is rendered with gematriya: "דברים ל״ד (187)".
   * @param [locale] Optional locale name (defaults to empty locale).
   */
  render(locale) {
    return `${this.renderBrief(locale)} (${this.reading.cycleChap})`;
  }
  /**
   * Returns a brief description without the day-number suffix,
   * e.g. "Deuteronomy 34".
   */
  renderBrief(locale) {
    const { book, bookChap } = this.reading;
    const bookName = Locale.gettext(book, locale);
    const chapStr = Locale.isHebrewLocale(locale) ? gematriya(bookChap) : String(bookChap);
    return `${bookName} ${chapStr}`;
  }
  /**
   * Returns a link to sefaria.org for the current chapter,
   * e.g. https://www.sefaria.org/Deuteronomy.34?lang=bi
   */
  url() {
    return sefariaUrl(this.reading.book, this.reading.bookChap);
  }
  getCategories() {
    return ["929"];
  }
  /**
   * Category name used as the location field in iCalendar event feeds.
   */
  get category() {
    return "929";
  }
};

// node_modules/@hebcal/learning/dist/esm/929.js
wrapSchedule("929", nine29Start, (hd) => {
  const reading = calculate929(hd);
  return reading === null ? null : new Nine29Event(hd, reading);
});
export {
  bavli_json_default as BAVLI,
  DailyLearning,
  HDate,
  Locale,
  mishnayot_json_default as MISHNAYOT,
  mishnehTorah_json_default as RAMBAM,
  tanakhNumChap_json_default as TANACH
};
