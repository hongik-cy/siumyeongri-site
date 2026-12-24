/* ============================================================================
   Siu Myeongri — Four Pillars (Saju) calculation engine
   Pure client-side JavaScript. No network, no dependencies.

   Method
   ------
   * Solar longitude: VSOP87D (Earth, heliocentric longitude), truncated to the
     180 largest terms, plus nutation in longitude and annual aberration.
     Checked against the full VSOP87D series for 1900-2100: max error 0.09
     arcsec (about 2 seconds of time).
   * Solar terms (節氣, jeolgi) are solved from the apparent longitude of the
     Sun, so year and month pillars change on the astronomical instant, not on a
     fixed calendar day.
   * Year pillar changes at 立春 (Lichun, solar longitude 315°).
   * Month pillar: 寅 (Tiger) month begins at 立春; each month is one 30° step of
     solar longitude (the twelve 節).
   * Time correction (Korea, tz = 9): wall clock -> UTC using the historical
     Korean clock (UTC+8:30 in 1908-1911 and 1954-1961, summer time 1948-51,
     1955-60, 1987-88) -> Seoul mean solar time (126.98°E) -> true solar time
     (equation of time). Overseas (tz != 9) is left as the clock reads unless
     a longitude is given. Solar terms use the real instant, not solar time.
   * Day pillar: continuous 60-day cycle counted from Julian Day Number.
     The day changes at midnight of the corrected (true solar) time.
   * Hour pillar: 子 hour runs 23:00-00:59 of the corrected time. In the late-子
     hour (23:00-23:59) the day pillar stays, and the hour stem is taken from the
     NEXT day's stem (myeongribogam rule; ziRule "same" keeps the same day's stem).
   * ΔT (TT-UT) from the Espenak & Meeus polynomials.
   ========================================================================== */
(function (global) {
  "use strict";

  var DEG = Math.PI / 180;

  var STEMS = [
    { han: "甲", roman: "Jia", element: "wood", yang: true },
    { han: "乙", roman: "Yi", element: "wood", yang: false },
    { han: "丙", roman: "Bing", element: "fire", yang: true },
    { han: "丁", roman: "Ding", element: "fire", yang: false },
    { han: "戊", roman: "Wu", element: "earth", yang: true },
    { han: "己", roman: "Ji", element: "earth", yang: false },
    { han: "庚", roman: "Geng", element: "metal", yang: true },
    { han: "辛", roman: "Xin", element: "metal", yang: false },
    { han: "壬", roman: "Ren", element: "water", yang: true },
    { han: "癸", roman: "Gui", element: "water", yang: false }
  ];

  var BRANCHES = [
    { han: "子", roman: "Zi", animal: "Rat", element: "water", hidden: [9] },
    { han: "丑", roman: "Chou", animal: "Ox", element: "earth", hidden: [5, 9, 7] },
    { han: "寅", roman: "Yin", animal: "Tiger", element: "wood", hidden: [0, 2, 4] },
    { han: "卯", roman: "Mao", animal: "Rabbit", element: "wood", hidden: [1] },
    { han: "辰", roman: "Chen", animal: "Dragon", element: "earth", hidden: [4, 1, 9] },
    { han: "巳", roman: "Si", animal: "Snake", element: "fire", hidden: [2, 6, 4] },
    { han: "午", roman: "Wu", animal: "Horse", element: "fire", hidden: [3, 5] },
    { han: "未", roman: "Wei", animal: "Goat", element: "earth", hidden: [5, 3, 1] },
    { han: "申", roman: "Shen", animal: "Monkey", element: "metal", hidden: [6, 8, 4] },
    { han: "酉", roman: "You", animal: "Rooster", element: "metal", hidden: [7] },
    { han: "戌", roman: "Xu", animal: "Dog", element: "earth", hidden: [4, 7, 3] },
    { han: "亥", roman: "Hai", animal: "Pig", element: "water", hidden: [8, 0] }
  ];

  // Ten gods: the relation of another stem to the day master.
  // BI 比肩 JIE 劫財 SI 食神 SH 傷官 PC 偏財 ZC 正財 QS 七殺 ZG 正官 PY 偏印 ZY 正印
  var TEN_GOD_HAN = { BI: "比肩", JIE: "劫財", SI: "食神", SH: "傷官", PC: "偏財",
                      ZC: "正財", QS: "七殺", ZG: "正官", PY: "偏印", ZY: "正印" };
  var TEN_GOD_EN = { BI: "Friend", JIE: "Rob Wealth", SI: "Eating God", SH: "Hurting Officer",
                     PC: "Indirect Wealth", ZC: "Direct Wealth", QS: "Seven Killings",
                     ZG: "Direct Officer", PY: "Indirect Resource", ZY: "Direct Resource" };

  function tenGod(dayStem, otherStem) {
    var dEl = STEMS[dayStem].element, oEl = STEMS[otherStem].element;
    var same = STEMS[dayStem].yang === STEMS[otherStem].yang;
    if (oEl === dEl) return same ? "BI" : "JIE";
    if (GENERATES[dEl] === oEl) return same ? "SI" : "SH";
    if (CONTROLS[dEl] === oEl) return same ? "PC" : "ZC";
    if (CONTROLS[oEl] === dEl) return same ? "QS" : "ZG";
    return same ? "PY" : "ZY";
  }

  // weight of the hidden stems of one branch (main qi first)
  function hiddenWeights(n) {
    if (n >= 3) return [0.6, 0.25, 0.15];
    if (n === 2) return [0.7, 0.3];
    return [1.0];
  }

  // 空亡: the two branches a sexagenary decade leaves empty
  function voidBranches(index) {
    var head = ((index - index % 10) % 60 + 60) % 60, filled = {}, out = [];
    for (var k = 0; k < 10; k++) filled[(head + k) % 12] = true;
    for (var b = 0; b < 12; b++) if (!filled[b]) out.push(b);
    return out;
  }

  var ELEMENTS = ["wood", "fire", "earth", "metal", "water"];
  var ELEMENT_HAN = { wood: "木", fire: "火", earth: "土", metal: "金", water: "水" };
  var ELEMENT_EN = { wood: "Wood", fire: "Fire", earth: "Earth", metal: "Metal", water: "Water" };
  // 生 (generates) and 剋 (controls) cycles
  var GENERATES = { wood: "fire", fire: "earth", earth: "metal", metal: "water", water: "wood" };
  var CONTROLS = { wood: "earth", fire: "metal", earth: "water", metal: "wood", water: "fire" };

  // Solar terms: degree -> name, and a rough calendar anchor for the solver
  var TERMS = [
    { deg: 285, han: "小寒", roman: "Sohan", en: "Minor Cold", m: 1, d: 6 },
    { deg: 300, han: "大寒", roman: "Daehan", en: "Major Cold", m: 1, d: 20 },
    { deg: 315, han: "立春", roman: "Ipchun", en: "Start of Spring", m: 2, d: 4 },
    { deg: 330, han: "雨水", roman: "Usu", en: "Rain Water", m: 2, d: 19 },
    { deg: 345, han: "驚蟄", roman: "Gyeongchip", en: "Awakening of Insects", m: 3, d: 6 },
    { deg: 0, han: "春分", roman: "Chunbun", en: "Spring Equinox", m: 3, d: 21 },
    { deg: 15, han: "淸明", roman: "Cheongmyeong", en: "Clear and Bright", m: 4, d: 5 },
    { deg: 30, han: "穀雨", roman: "Gogu", en: "Grain Rain", m: 4, d: 20 },
    { deg: 45, han: "立夏", roman: "Ipha", en: "Start of Summer", m: 5, d: 6 },
    { deg: 60, han: "小滿", roman: "Soman", en: "Grain Buds", m: 5, d: 21 },
    { deg: 75, han: "芒種", roman: "Mangjong", en: "Grain in Ear", m: 6, d: 6 },
    { deg: 90, han: "夏至", roman: "Haji", en: "Summer Solstice", m: 6, d: 21 },
    { deg: 105, han: "小暑", roman: "Soseo", en: "Minor Heat", m: 7, d: 7 },
    { deg: 120, han: "大暑", roman: "Daeseo", en: "Major Heat", m: 7, d: 23 },
    { deg: 135, han: "立秋", roman: "Ipchu", en: "Start of Autumn", m: 8, d: 8 },
    { deg: 150, han: "處暑", roman: "Cheoseo", en: "End of Heat", m: 8, d: 23 },
    { deg: 165, han: "白露", roman: "Baengno", en: "White Dew", m: 9, d: 8 },
    { deg: 180, han: "秋分", roman: "Chubun", en: "Autumn Equinox", m: 9, d: 23 },
    { deg: 195, han: "寒露", roman: "Hanro", en: "Cold Dew", m: 10, d: 8 },
    { deg: 210, han: "霜降", roman: "Sanggang", en: "Frost Descent", m: 10, d: 23 },
    { deg: 225, han: "立冬", roman: "Ipdong", en: "Start of Winter", m: 11, d: 7 },
    { deg: 240, han: "小雪", roman: "Soseol", en: "Minor Snow", m: 11, d: 22 },
    { deg: 255, han: "大雪", roman: "Daeseol", en: "Major Snow", m: 12, d: 7 },
    { deg: 270, han: "冬至", roman: "Dongji", en: "Winter Solstice", m: 12, d: 22 }
  ];

  // ---------------------------------------------------------------- astronomy

  function jdFromCivil(y, m, d, h, mi, tzHours) {
    var day = d + (h + mi / 60) / 24 - (tzHours || 0) / 24; // to UT
    var yy = y, mm = m;
    if (mm <= 2) { yy -= 1; mm += 12; }
    var A = Math.floor(yy / 100);
    var B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (yy + 4716)) + Math.floor(30.6001 * (mm + 1)) + day + B - 1524.5;
  }

  function jdn(y, m, d) {
    var a = Math.floor((14 - m) / 12), yy = y + 4800 - a, mm = m + 12 * a - 3;
    return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) -
      Math.floor(yy / 100) + Math.floor(yy / 400) - 32045;
  }

  function deltaT(y) {
    var t;
    if (y < 1900) {
      t = (y - 1860) / 20;
      return 7.62 + 0.5737 * t - 0.251754 * t * t + 0.01680668 * Math.pow(t, 3) -
        0.0004473624 * Math.pow(t, 4) + Math.pow(t, 5) / 233174;
    }
    if (y < 1920) {
      t = (y - 1900) / 20;
      return -2.79 + 1.494119 * t - 0.0598939 * t * t + 0.0061966 * Math.pow(t, 3) - 0.000197 * Math.pow(t, 4);
    }
    if (y < 1941) {
      t = (y - 1920) / 20;
      return 21.20 + 0.84493 * t - 0.0761 * t * t + 0.0020936 * Math.pow(t, 3);
    }
    if (y < 1961) {
      t = y - 1950;
      return 29.07 + 0.407 * t - t * t / 233 + Math.pow(t, 3) / 2547;
    }
    if (y < 1986) {
      t = y - 1975;
      return 45.45 + 1.067 * t - t * t / 260 - Math.pow(t, 3) / 718;
    }
    if (y < 2005) {
      t = y - 2000;
      return 63.86 + 0.3345 * t - 0.060374 * t * t + 0.0017275 * Math.pow(t, 3) +
        0.000651814 * Math.pow(t, 4) + 0.00002373599 * Math.pow(t, 5);
    }
    if (y < 2050) {
      t = y - 2000;
      return 62.92 + 0.32217 * t + 0.005589 * t * t;
    }
    if (y < 2150) {
      return -20 + 32 * Math.pow((y - 1820) / 100, 2) - 0.5628 * (2150 - y);
    }
    return -20 + 32 * Math.pow((y - 1820) / 100, 2);
  }

  function earthLongitude(tau) {
    var total = 0;
    for (var p = 0; p < VSOP87_EARTH_L.length; p++) {
      var terms = VSOP87_EARTH_L[p], s = 0;
      for (var i = 0; i < terms.length; i++) {
        s += terms[i][0] * Math.cos(terms[i][1] + terms[i][2] * tau);
      }
      total += s * Math.pow(tau, p);
    }
    return total; // radians
  }

  function norm360(x) { x = x % 360; return x < 0 ? x + 360 : x; }

  // Apparent geocentric ecliptic longitude of the Sun (degrees), equinox of date
  function sunLongitude(jdUT) {
    var yearGuess = 2000 + (jdUT - 2451545.0) / 365.25;
    var jdTT = jdUT + deltaT(yearGuess) / 86400;
    var T = (jdTT - 2451545.0) / 36525;
    var tau = (jdTT - 2451545.0) / 365250;
    var L = earthLongitude(tau) / DEG + 180;
    // nutation in longitude (main terms, 0.5" accuracy)
    var Om = (125.04452 - 1934.136261 * T + 30.0 * T * T / 86400) * DEG;
    var Ls = (280.4665 + 36000.7698 * T) * DEG;
    var Lm = (218.3165 + 481267.8813 * T) * DEG;
    var dpsi = (-17.20 * Math.sin(Om) - 1.32 * Math.sin(2 * Ls) -
      0.23 * Math.sin(2 * Lm) + 0.21 * Math.sin(2 * Om)) / 3600;
    // annual aberration
    var M = (357.52772 + 35999.05034 * T - 0.0001603 * T * T) * DEG;
    var e = 0.016708634 - 0.000042037 * T;
    var R = 1.000001018 * (1 - e * e) / (1 + e * Math.cos(M));
    var aber = -20.4898 / R / 3600;
    return norm360(L + dpsi + aber);
  }

  function wrap180(x) { x = norm360(x); return x > 180 ? x - 360 : x; }

  // Instant (JD, UT) at which the Sun reaches `degree`, near the anchor date
  function solveTerm(year, degree, nearJD) {
    var term = TERMS.filter(function (t) { return t.deg === degree; })[0];
    var jd = nearJD;
    if (jd === undefined) {
      var m = term ? term.m : 2, d = term ? term.d : 4;
      jd = jdFromCivil(year, m, d, 12, 0, 0);
    }
    for (var i = 0; i < 8; i++) {
      var diff = wrap180(sunLongitude(jd) - degree);
      jd -= diff / 0.9856473;
      if (Math.abs(diff) < 1e-7) break;
    }
    return jd;
  }

  function jdToDate(jd, tzHours) {
    var x = jd + (tzHours || 0) / 24 + 0.5;
    var Z = Math.floor(x), F = x - Z;
    var A = Z;
    if (Z >= 2299161) {
      var alpha = Math.floor((Z - 1867216.25) / 36524.25);
      A = Z + 1 + alpha - Math.floor(alpha / 4);
    }
    var B = A + 1524, C = Math.floor((B - 122.1) / 365.25), D = Math.floor(365.25 * C);
    var E = Math.floor((B - D) / 30.6001);
    var day = B - D - Math.floor(30.6001 * E) + F;
    var month = E < 14 ? E - 1 : E - 13;
    var year = month > 2 ? C - 4716 : C - 4715;
    var dInt = Math.floor(day), frac = day - dInt;
    var secs = frac * 86400;
    return {
      year: year, month: month, day: dInt,
      hour: Math.floor(secs / 3600), minute: Math.floor((secs % 3600) / 60),
      second: Math.round(secs % 60)
    };
  }

  // ------------------------------------------------------------ pillars

  function pillar(stemIdx, branchIdx, dayStem) {
    var s = STEMS[stemIdx], b = BRANCHES[branchIdx];
    var idx = -1;
    for (var i = 0; i < 60; i++) { if (i % 10 === stemIdx && i % 12 === branchIdx) { idx = i; break; } }
    var main = b.hidden[0];            // main qi — the qi a branch is named for
    return {
      stem: stemIdx,
      branch: branchIdx,
      index: idx,
      han: s.han + b.han,
      stemHan: s.han, branchHan: b.han,
      stemRoman: s.roman, branchRoman: b.roman,
      roman: s.roman + " " + b.roman,
      stemElement: s.element,
      branchElement: b.element,
      animal: b.animal,
      yang: s.yang,
      // the day stem is the reader itself, never a god of its own
      stemGod: dayStem === undefined ? null : (stemIdx === dayStem ? "DM" : tenGod(dayStem, stemIdx)),
      branchGod: dayStem === undefined ? null : tenGod(dayStem, main),
      branchGodStem: main,
      void: idx < 0 ? [] : voidBranches(idx).map(function (x) { return BRANCHES[x].han; }),
      hidden: b.hidden.slice()
    };
  }

  function elementCounts(pillars) {
    var v = { wood: 0, fire: 0, earth: 0, metal: 0, water: 0 };
    var h = { wood: 0, fire: 0, earth: 0, metal: 0, water: 0 };
    var list = [pillars.year, pillars.month, pillars.day, pillars.hour].filter(Boolean);
    list.forEach(function (p) {
      v[p.stemElement] += 1;
      v[p.branchElement] += 1;
      // hidden stems in the branch, main qi weighs most
      var w = hiddenWeights(p.hidden.length);
      p.hidden.forEach(function (si, i) {
        h[STEMS[si].element] += w[Math.min(i, w.length - 1)];
      });
    });
    return { visible: v, hidden: h, totalVisible: list.length * 2, pillarCount: list.length };
  }

  var SEASONS = [
    { branches: [2, 3, 4], name: "Spring", han: "春", element: "wood" },
    { branches: [5, 6, 7], name: "Summer", han: "夏", element: "fire" },
    { branches: [8, 9, 10], name: "Autumn", han: "秋", element: "metal" },
    { branches: [11, 0, 1], name: "Winter", han: "冬", element: "water" }
  ];

  function seasonOf(branchIdx) {
    for (var i = 0; i < SEASONS.length; i++) {
      if (SEASONS[i].branches.indexOf(branchIdx) >= 0) return SEASONS[i];
    }
    return SEASONS[0];
  }

  // Luck cycles (daewoon): direction and starting age
  function luckCycles(yearPillar, monthPillar, gender, jdUT, lambda, tz) {
    var yangYear = yearPillar.yang;
    var forward = (gender === "male") ? yangYear : !yangYear;
    // distance to the boundary 節 in the relevant direction
    var boundaryDeg;
    var k = Math.floor(norm360(lambda - 15) / 30);
    var prevDeg = 15 + 30 * k, nextDeg = 15 + 30 * (k + 1);
    boundaryDeg = forward ? norm360(nextDeg) : norm360(prevDeg);
    var guess = jdUT + wrap180(boundaryDeg - lambda) / 0.9856473;
    var boundaryJD = solveTerm(0, boundaryDeg, guess);
    var days = Math.abs(boundaryJD - jdUT);
    // 3 days = 1 year on a continuous scale (San Ming Tong Hui / exact daewoon).
    // 10d 12h -> 3.50 years -> the first luck pillar starts 3 years 182 days after birth.
    var exactYears = days / 3;
    var startYears = exactYears;
    var startAge = Math.floor(startYears);
    var startMonths = Math.round((startYears - startAge) * 12);
    if (startMonths === 12) { startAge += 1; startMonths = 0; }
    var daewoonSu = Math.round(startYears * 10) / 10;
    // the whole years count as 365 days each, the remainder as a solar-year fraction
    // (10d 12h -> 3 years + 182 days 15 hours after birth, as classical tables print it)
    var startJD = jdUT + startAge * 365 + (startYears - startAge) * 365.2425;
    // sexagenary index of the month pillar
    var mIndex = -1;
    for (var i = 0; i < 60; i++) {
      if (i % 10 === monthPillar.stem && i % 12 === monthPillar.branch) { mIndex = i; break; }
    }
    var firstIdx = ((mIndex + (forward ? 1 : -1)) % 60 + 60) % 60;
    var pillars = [];
    for (var n = 0; n < 8; n++) {
      var ix = ((firstIdx + n * (forward ? 1 : -1)) % 60 + 60) % 60;
      var pJD = startJD + n * 10 * 365.2425;
      var pDate = jdToDate(pJD, tz === undefined ? 9 : tz);
      pillars.push({ index: ix, stem: ix % 10, branch: ix % 12,
                     startAge: startAge + n * 10, startAgeExact: Math.round((startYears + n * 10) * 10) / 10,
                     startYear: pDate.year, startDate: pDate,
                     han: STEMS[ix % 10].han + BRANCHES[ix % 12].han });
    }
    return {
      forward: forward, startAge: startAge, startMonths: startMonths,
      startYears: Math.round(startYears * 1000) / 1000, daewoonSu: daewoonSu,
      boundaryDays: Math.round(days * 100) / 100, exactYears: Math.round(exactYears * 100) / 100,
      startJD: startJD, startDate: jdToDate(startJD, tz === undefined ? 9 : tz),
      monthIndex: mIndex, firstIndex: firstIdx,
      boundary: TERMS.filter(function (t) { return t.deg === boundaryDeg; })[0] || null,
      boundaryJD: boundaryJD, pillars: pillars
    };
  }

  // ------------------------------------------------------------ time correction (Korean clock history, summer time, longitude, equation of time)
  // One rule set. The report generator calls this engine as is (saju_report/engine.py),
  // and the expected values in report-gen/tests/time_cases.json and dst_cases.json are read by both Python and JS.
  //
  //   wall clock -> UTC (historical standard time, summer time undone) -> mean solar time at the birthplace (longitude) -> true solar time (equation of time)
  //
  // The Korean clock history matches tzdata (Asia/Seoul), except that 1908 follows the Myeongribogam date (1908-02-01).
  // Rows are [transition UTC, clock offset in minutes]. Offsets 600 and 570 are summer time (standard + 60).
  var KR_TZ_TABLE = [
    ["1908-01-31T15:00", 510], ["1911-12-31T15:30", 540],
    ["1948-05-31T15:00", 600], ["1948-09-12T14:00", 540],
    ["1949-04-02T15:00", 600], ["1949-09-10T14:00", 540],
    ["1950-03-31T15:00", 600], ["1950-09-09T14:00", 540],
    ["1951-05-05T15:00", 600], ["1951-09-08T14:00", 540],
    ["1954-03-20T15:00", 510],
    ["1955-05-04T15:30", 570], ["1955-09-08T14:30", 510],
    ["1956-05-19T15:30", 570], ["1956-09-29T14:30", 510],
    ["1957-05-04T15:30", 570], ["1957-09-21T14:30", 510],
    ["1958-05-03T15:30", 570], ["1958-09-20T14:30", 510],
    ["1959-05-02T15:30", 570], ["1959-09-19T14:30", 510],
    ["1960-04-30T15:30", 570], ["1960-09-17T14:30", 510],
    ["1961-08-09T15:30", 540],
    ["1987-05-09T17:00", 600], ["1987-10-10T17:00", 540],
    ["1988-05-07T17:00", 600], ["1988-10-08T17:00", 540]
  ];
  var KR_PERIODS = (function () {
    var out = [], prevStart = -Infinity, prevOff = 540;
    KR_TZ_TABLE.forEach(function (r) {
      var s = Date.parse(r[0] + ":00Z") / 60000;
      out.push({ start: prevStart, end: s, off: prevOff });
      prevStart = s; prevOff = r[1];
    });
    out.push({ start: prevStart, end: Infinity, off: prevOff });
    out.forEach(function (p) {
      p.dst = (p.off === 600 || p.off === 570);
      p.std = p.dst ? p.off - 60 : p.off;      // standard-time offset of that period (minutes)
    });
    return out;
  })();

  var SEOUL_LON = 126.98;                         // Seoul longitude (°E); gives the −32 min of Myeongribogam 'Seoul area'

  // Korean wall clock (minute value) -> UTC. already = the clock value already has summer time removed.
  // returns: { utcMin, period, status } status: none | applied | ambiguous | nonexistent
  function krClockToUtc(wallMin, already) {
    var hits = [], i, p, u;
    for (i = 0; i < KR_PERIODS.length; i++) {
      p = KR_PERIODS[i];
      u = wallMin - (already ? p.std : p.off);
      if (u >= p.start && u < p.end) hits.push({ u: u, p: p });
    }
    if (!hits.length) {
      // nonexistent clock time: converted with the previous offset (not used for a chart)
      for (i = 0; i < KR_PERIODS.length; i++) {
        if (wallMin - KR_PERIODS[i].off < KR_PERIODS[i].start) break;
      }
      p = KR_PERIODS[Math.max(0, i - 1)];
      return { utcMin: wallMin - p.off, period: p, status: "nonexistent" };
    }
    hits.sort(function (a, b) { return a.u - b.u; });
    var h0 = hits[0];
    var status = "none";
    if (!already && h0.p.dst) status = hits.length > 1 ? "ambiguous" : "applied";
    return { utcMin: h0.u, period: h0.p, status: status };
  }

  function dstPad(n) { return (n < 10 ? "0" : "") + n; }

  function minToParts(min) {
    var d = new Date(min * 60000);
    return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(),
             h: d.getUTCHours(), mi: d.getUTCMinutes() };
  }

  // Equation of time (minutes); positive = true solar time runs ahead of mean time. Meeus approximation (a few seconds).
  function equationOfTime(jd) {
    var T = (jd - 2451545) / 36525;
    var L0 = (280.46646 + 36000.76983 * T) * DEG, M = (357.52911 + 35999.05029 * T) * DEG;
    var e = 0.016708634 - 0.000042037 * T;
    var eps = (23.439291 - 0.0130042 * T) * DEG, yy = Math.tan(eps / 2) * Math.tan(eps / 2);
    var E = yy * Math.sin(2 * L0) - 2 * e * Math.sin(M) + 4 * e * yy * Math.sin(M) * Math.cos(2 * L0)
          - 0.5 * yy * yy * Math.sin(4 * L0) - 1.25 * e * e * Math.sin(2 * M);
    return E / DEG * 4;
  }

  // returns: { y, m, d, h, mi, status }. status: none | applied | ambiguous | nonexistent
  // Undoes summer time only (wall clock − 60 min). 1987-88 results equal the old krDstAdjust.
  function krDstAdjust(y, m, d, h, mi, tz, already) {
    var out = { y: y, m: m, d: d, h: h, mi: mi, status: "none" };
    if (already || tz !== 9) return out;
    var wall = Date.UTC(y, m - 1, d, h, mi) / 60000;
    var r = krClockToUtc(wall, false);
    if (r.status === "nonexistent") { out.status = "nonexistent"; return out; }
    if (r.status === "applied" || r.status === "ambiguous") {
      var s = minToParts(wall - 60);
      out.y = s.y; out.m = s.m; out.d = s.d; out.h = s.h; out.mi = s.mi; out.status = r.status;
    }
    return out;
  }

  // Full birth-time correction. opts: { tz, already, longitude, solar (false skips longitude and EoT) }
  // The returned fields let the page and the report print their basis as is.
  function timeCorrection(y, m, d, h, mi, opts) {
    opts = opts || {};
    var tz = (opts.tz === undefined || opts.tz === null) ? 9 : opts.tz;
    var wall = Date.UTC(y, m - 1, d, h, mi) / 60000;
    var lon = (opts.longitude === undefined || opts.longitude === null || opts.longitude === "") ? null : Number(opts.longitude);
    var r = { dstStatus: "none", utcMin: wall - tz * 60, stdOffMin: tz * 60, meridian: tz * 15,
              basis: "none", lonMin: 0, eotMin: 0, offsetMin: 0 };
    var stdWall = wall;
    if (tz === 9) {
      var k = krClockToUtc(wall, !!opts.already);
      if (k.status === "nonexistent") { r.dstStatus = "nonexistent"; return r; }
      r.dstStatus = k.status; r.utcMin = k.utcMin; r.stdOffMin = k.period.std; r.meridian = k.period.std / 4;
      stdWall = k.utcMin + k.period.std;
      if (lon === null) lon = SEOUL_LON;
      r.basis = "seoul";
      if (opts.longitude !== undefined && opts.longitude !== null && opts.longitude !== "") r.basis = "longitude";
    } else if (lon !== null) {
      r.basis = "longitude";
    }
    r.stdWall = stdWall;
    r.corrWall = stdWall;
    if (opts.solar !== false && lon !== null) {
      r.lonMin = (lon - r.meridian) * 4;
      var jd = r.utcMin / 1440 + 2440587.5;
      r.eotMin = equationOfTime(jd);
      r.corrWall = Math.floor(stdWall + r.lonMin + r.eotMin);
    } else if (opts.solar === false) {
      r.basis = "none";
    }
    r.offsetMin = r.corrWall - wall;
    return r;
  }

  function fmtParts(p) { return p.y + "-" + dstPad(p.m) + "-" + dstPad(p.d); }

  // ------------------------------------------------------------ main API

  function compute(input) {
    var y = input.year, m = input.month, d = input.day;
    var h = input.hour || 0, mi = input.minute || 0;
    var tz = (input.tz === undefined || input.tz === null) ? 9 : input.tz;
    var hourUnknown = !!input.hourUnknown;
    var ziRule = input.ziRule || "next";          // next: the 23:00 hour keeps the day pillar, hour stem from the next day's stem (Myeongribogam) · same: that day's stem

    var dstInfo = { status: "none", standard: null, standardDate: null };
    var corr = {
      status: "none", basis: "none", clock: null, clockDate: null,
      standard: null, standardDate: null, corrected: null, correctedDate: null,
      offsetMin: 0, lonMin: 0, eotMin: 0, meridian: tz * 15, lon: null, dayShift: 0, zi: "none", ziRule: ziRule
    };
    var utcMin, py = y, pm = m, pd = d, ph = h, pmi = mi, stdOffMin = tz * 60;
    var sy = y, sm = m, sd = d;                    // date on the standard clock of that period (for solar-term checks)

    if (!hourUnknown) {
      var c = timeCorrection(y, m, d, h, mi, { tz: tz, already: !!input.dstAlreadyStandard,
                                               longitude: input.longitude, solar: input.solarTime });
      if (c.dstStatus === "nonexistent") {
        var gapErr = new Error("That clock time does not exist");
        gapErr.code = "DST_NONEXISTENT";
        throw gapErr;
      }
      var stdP = minToParts(c.stdWall), corP = minToParts(c.corrWall);
      var noDst = c.dstStatus === "none";
      dstInfo = { status: c.dstStatus,
                  standard: dstPad(stdP.h) + ":" + dstPad(stdP.mi), standardDate: fmtParts(stdP) };
      // dst.standard is the time after summer-time removal; without summer time it is the input as given.
      if (noDst) { dstInfo.standard = dstPad(h) + ":" + dstPad(mi); dstInfo.standardDate = y + "-" + dstPad(m) + "-" + dstPad(d); }
      utcMin = c.utcMin; stdOffMin = c.stdOffMin;
      sy = stdP.y; sm = stdP.m; sd = stdP.d;
      py = corP.y; pm = corP.m; pd = corP.d; ph = corP.h; pmi = corP.mi;
      var clockDayMs = Date.UTC(y, m - 1, d);
      corr = {
        status: (c.corrWall === Date.UTC(y, m - 1, d, h, mi) / 60000) ? "none" : "applied",
        basis: c.basis,
        clock: dstPad(h) + ":" + dstPad(mi), clockDate: y + "-" + dstPad(m) + "-" + dstPad(d),
        dst: c.dstStatus,
        standard: dstPad(stdP.h) + ":" + dstPad(stdP.mi), standardDate: fmtParts(stdP),
        corrected: dstPad(corP.h) + ":" + dstPad(corP.mi), correctedDate: fmtParts(corP),
        offsetMin: c.corrWall - Date.UTC(y, m - 1, d, h, mi) / 60000,
        lonMin: Math.round(c.lonMin * 10) / 10, eotMin: Math.round(c.eotMin * 10) / 10,
        meridian: c.meridian, lon: c.basis === "none" ? null : (input.longitude !== undefined && input.longitude !== null && input.longitude !== "" ? Number(input.longitude) : SEOUL_LON),
        dayShift: Math.round((Date.UTC(py, pm - 1, pd) - clockDayMs) / 86400000),
        zi: "none", ziRule: ziRule
      };
    } else {
      utcMin = Date.UTC(y, m - 1, d, 12, 0) / 60000 - tz * 60;
    }

    var jdUT = utcMin / 1440 + 2440587.5;
    var lambda = sunLongitude(jdUT);

    // --- year pillar: changes at 立春 (315°). Solar terms are real instants (UTC), so longitude and EoT are not used.
    var lichun = solveTerm(sy, 315);
    var solarYear = jdUT < lichun ? sy - 1 : sy;
    var yearIdx = ((solarYear - 4) % 60 + 60) % 60;
    var yearPillar = pillar(yearIdx % 10, yearIdx % 12);

    // --- month pillar: 寅 month starts at 立春
    var offset = norm360(lambda - 315);
    var monthStep = Math.floor(offset / 30);            // 0 = 寅
    var monthBranch = (2 + monthStep) % 12;
    var monthStem = (yearPillar.stem * 2 + 2 + monthStep) % 10;
    var monthPillar = pillar(monthStem, monthBranch);
    var monthTerm = TERMS.filter(function (t) { return Math.round(t.deg) === Math.round(norm360(315 + monthStep * 30)); })[0];

    // --- day pillar: changes at midnight of the corrected time
    var dayIdx = ((jdn(py, pm, pd) + 49) % 60 + 60) % 60;
    var dayPillar = pillar(dayIdx % 10, dayIdx % 12);

    // --- hour pillar
    var hourPillar = null;
    if (!hourUnknown) {
      var hb = Math.floor(((ph + pmi / 60 + 1) % 24) / 2);
      var stemDay = dayPillar.stem;
      if (ph === 23 && ziRule !== "same") { stemDay = (stemDay + 1) % 10; corr.zi = "late"; }
      var hs = (stemDay * 2 + hb) % 10;
      hourPillar = pillar(hs, hb);
    }

    var pillars = { year: yearPillar, month: monthPillar, day: dayPillar, hour: hourPillar };
    // every stem is read against the day master; the day stem is the reader itself
    var dmStem = dayPillar.stem;
    ["year", "month", "day", "hour"].forEach(function (k) {
      var p = pillars[k];
      if (!p) return;
      p.stemGod = (k === "day") ? "DM" : tenGod(dmStem, p.stem);
      p.branchGod = tenGod(dmStem, p.branchGodStem);
    });
    var counts = elementCounts(pillars);
    var vis = counts.visible;
    var maxE = ELEMENTS[0], minE = ELEMENTS[0];
    ELEMENTS.forEach(function (e) {
      if (vis[e] > vis[maxE]) maxE = e;
      if (vis[e] < vis[minE]) minE = e;
    });
    var missing = ELEMENTS.filter(function (e) { return vis[e] === 0; });

    var dm = dayPillar.stem;
    var dmElement = STEMS[dm].element;
    var season = seasonOf(monthBranch);
    var resource = ELEMENTS.filter(function (e) { return GENERATES[e] === dmElement; })[0];
    var output = GENERATES[dmElement];
    var wealth = CONTROLS[dmElement];
    var power = ELEMENTS.filter(function (e) { return CONTROLS[e] === dmElement; })[0];

    var luck = luckCycles(yearPillar, monthPillar, input.gender || "male", jdUT, lambda, tz);

    // does a solar term turn inside this local civil day?
    var termOnBirthDay = null;
    for (var ti = 0; ti < TERMS.length; ti++) {
      var guess = jdUT + wrap180(TERMS[ti].deg - lambda) / 0.9856473;
      if (Math.abs(guess - jdUT) > 3) continue;
      var tj = solveTerm(0, TERMS[ti].deg, guess);
      var td = jdToDate(tj, stdOffMin / 60);
      if (td.year === sy && td.month === sm && td.day === sd) {
        termOnBirthDay = { term: TERMS[ti], jd: tj, date: td };
        break;
      }
    }

    return {
      input: {
        year: input.year, month: input.month, day: input.day,
        hour: hourUnknown ? null : (input.hour || 0), minute: hourUnknown ? null : (input.minute || 0),
        hourUnknown: hourUnknown, tz: tz, gender: input.gender || null
      },
      dst: dstInfo,
      timeCorrection: corr,
      julianDayUT: jdUT,
      sunLongitude: lambda,
      solarYear: solarYear,
      lichun: { jd: lichun, date: jdToDate(lichun, tz), term: TERMS.filter(function (t) { return t.deg === 315; })[0] },
      pillars: pillars,
      dayMaster: {
        stem: dm,
        han: STEMS[dm].han,
        roman: STEMS[dm].roman,
        element: dmElement,
        yang: STEMS[dm].yang
      },
      elements: {
        visible: vis,
        hidden: counts.hidden,
        total: counts.totalVisible,
        dominant: maxE,
        weakest: minE,
        missing: missing,
        relations: { resource: resource, output: output, wealth: wealth, power: power, self: dmElement }
      },
      season: season,
      monthTerm: monthTerm,
      monthCommand: (function () {
        var main = BRANCHES[monthBranch].hidden[0];
        return { stem: main, han: STEMS[main].han, roman: STEMS[main].roman,
                 element: STEMS[main].element, god: tenGod(dmStem, main) };
      })(),
      voids: ["year", "day"].map(function (k) {
        var p = pillars[k];
        return { pillar: k, han: p.han, branches: p.void };
      }),
      tenGodHan: TEN_GOD_HAN, tenGodEn: TEN_GOD_EN,
      termOnBirthDay: termOnBirthDay,
      luck: luck
    };
  }

  var api = {
    compute: compute,
    krDstAdjust: krDstAdjust,
    timeCorrection: timeCorrection,
    krClockToUtc: krClockToUtc,
    equationOfTime: equationOfTime,
    KR_TZ_TABLE: KR_TZ_TABLE,
    SEOUL_LON: SEOUL_LON,
    sunLongitude: sunLongitude,
    solveTerm: solveTerm,
    jdFromCivil: jdFromCivil,
    jdToDate: jdToDate,
    jdn: jdn,
    deltaT: deltaT,
    tenGod: tenGod,
    voidBranches: voidBranches,
    STEMS: STEMS, BRANCHES: BRANCHES, ELEMENTS: ELEMENTS, TERMS: TERMS,
    ELEMENT_HAN: ELEMENT_HAN, ELEMENT_EN: ELEMENT_EN,
    GENERATES: GENERATES, CONTROLS: CONTROLS
  };

  if (typeof module !== "undefined" && module.exports) module.exports = api;
  global.Saju = api;
})(typeof window !== "undefined" ? window : globalThis);
