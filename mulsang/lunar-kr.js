/* ============================================================================
   Siu Myeongri — Korean lunar calendar (KASI) solar↔lunar conversion, 1900-2050
   Calculated only inside the browser. No external requests.

   Table source: korean-lunar-calendar 0.4.0 (MIT License, Copyright (c) 2022 Jinil Lee) — data based on the Korea Astronomy and Space Science Institute.
   New Year days, leap months and month lengths were extracted from that library to build this table,
   and every date from 1900-01-31 to 2050-12-31 was checked against the original library.
   MIT notice: Permission is hereby granted, free of charge, to any person obtaining a copy
   of this software and associated documentation files (the "Software"), to deal in the
   Software without restriction, including without limitation the rights to use, copy,
   modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and
   to permit persons to whom the Software is furnished to do so, subject to the following
   conditions: The above copyright notice and this permission notice shall be included in
   all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS",
   WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED.
   ========================================================================== */
(function (global) {
  "use strict";

  var FIRST = 1900, LAST = 2050;
  // [days from 1900-01-31 to New Year, leap month (0 = none), bits for 30-day months (regular months 1-12 = bits 0-11, leap month = bit 12)]
  var T = [[0,8,3026],[384,0,1874],[738,0,3749],[1093,5,2858],[1476,0,1611],[1830,0,2715],[2185,4,6822],[2569,0,1386],[2923,0,2905],[3278,2,2986],[3662,0,1874],[4016,6,3493],[4400,0,2853],[4754,0,2635],[5108,5,2395],[5492,0,2733],[5847,0,1386],[6201,2,1461],[6585,0,2985],[6940,7,3538],[7324,0,3474],[7678,0,3365],[8032,5,3373],[8416,0,2390],[8770,0,693],[9124,4,2781],[9509,0,1748],[9863,0,3497],[10218,2,3786],[10602,0,3730],[10956,6,1702],[11339,0,1319],[11693,0,2647],[12048,5,6486],[12432,0,2778],[12787,0,1748],[13141,3,5969],[13525,0,1865],[13879,7,6931],[14263,0,2707],[14617,0,1323],[14971,6,5403],[15355,0,2413],[15710,0,2922],[16065,4,7588],[16449,0,2980],[16803,0,2889],[17157,2,3403],[17541,0,2709],[17895,7,2731],[18279,0,1325],[18633,0,2733],[18988,5,6826],[19372,0,3506],[19727,0,3492],[20081,3,7841],[20465,0,3402],[20819,8,3477],[21203,0,2710],[21557,0,1366],[21911,6,1397],[22295,0,2773],[22650,0,1746],[23004,4,1877],[23388,0,3749],[23743,0,3658],[24097,3,1614],[24480,0,2715],[24835,7,2774],[25219,0,1386],[25573,0,2905],[25928,5,2994],[26312,0,1874],[26666,0,1829],[27020,4,2859],[27404,0,2635],[27758,8,2475],[28142,0,685],[28496,0,1387],[28851,6,5545],[29235,0,3497],[29590,0,3474],[29944,4,3477],[30328,0,3365],[30682,10,3661],[31066,0,2646],[31420,0,694],[31774,6,2797],[32159,0,1748],[32513,0,3497],[32868,5,3794],[33252,0,3730],[33606,0,3366],[33960,3,1326],[34343,0,2647],[34698,8,2486],[35082,0,2906],[35437,0,1748],[35791,5,1897],[36175,0,1865],[36529,0,1683],[36883,4,2711],[37267,0,1323],[37621,0,2651],[37976,2,2734],[38360,0,874],[38714,7,3541],[39099,0,2980],[39453,0,2889],[39807,5,3411],[40191,0,2709],[40545,0,1325],[40899,3,5421],[41283,0,2733],[41638,9,2986],[42022,0,1490],[42376,0,3493],[42731,5,3754],[43115,0,3402],[43469,0,2709],[43823,4,2717],[44207,0,1366],[44561,0,2741],[44916,2,2774],[45300,0,1746],[45654,6,1893],[46038,0,3749],[46393,0,3658],[46747,5,1622],[47130,0,3227],[47485,0,1370],[47839,3,1389],[48223,0,2921],[48578,11,3922],[48962,0,1874],[49316,0,2853],[49670,6,6923],[50054,0,2635],[50408,0,1195],[50762,5,699],[51146,0,1389],[51501,0,2921],[51856,2,3498],[52240,0,3474],[52594,7,3749],[52978,0,3365],[53332,0,2637],[53686,5,6733],[54070,0,694],[54424,0,1461],[54779,3,4817]];
  var BASE = Date.UTC(1900, 0, 31) / 86400000;

  function dayNum(y, m, d) { return Math.round(Date.UTC(y, m - 1, d) / 86400000); }
  function fromDayNum(n) {
    var dt = new Date(n * 86400000);
    return { year: dt.getUTCFullYear(), month: dt.getUTCMonth() + 1, day: dt.getUTCDate() };
  }
  function row(y) { return (y >= FIRST && y <= LAST) ? T[y - FIRST] : null; }

  // the lunar months of that year in order: {month, leap, len}
  function months(y) {
    var r = row(y);
    if (!r) return null;
    var list = [];
    for (var m = 1; m <= 12; m++) {
      list.push({ month: m, leap: false, len: (r[2] >> (m - 1)) & 1 ? 30 : 29 });
      if (r[1] === m) list.push({ month: m, leap: true, len: (r[2] >> 12) & 1 ? 30 : 29 });
    }
    return list;
  }

  function leapMonth(y) { var r = row(y); return r ? r[1] : 0; }

  function monthLength(y, m, leap) {
    var list = months(y);
    if (!list) return 0;
    for (var i = 0; i < list.length; i++) {
      if (list[i].month === m && list[i].leap === !!leap) return list[i].len;
    }
    return 0;
  }

  // lunar → solar. null for a day that does not exist or a date out of range
  function lunarToSolar(y, m, d, leap) {
    var r = row(y);
    if (!r) return null;
    var list = months(y), n = BASE + r[0];
    for (var i = 0; i < list.length; i++) {
      var mo = list[i];
      if (mo.month === m && mo.leap === !!leap) {
        if (d < 1 || d > mo.len) return null;
        var s = fromDayNum(n + d - 1);
        return (s.year > LAST) ? null : s;
      }
      n += mo.len;
    }
    return null;
  }

  // solar → lunar. null when out of range
  function solarToLunar(y, m, d) {
    var n = dayNum(y, m, d);
    if (n < BASE) return null;
    for (var ly = LAST; ly >= FIRST; ly--) {
      var r = row(ly);
      var start = BASE + r[0];
      if (n >= start) {
        var off = n - start, list = months(ly);
        for (var i = 0; i < list.length; i++) {
          if (off < list[i].len) {
            if (y > LAST) return null;
            return { year: ly, month: list[i].month, day: off + 1, leap: list[i].leap };
          }
          off -= list[i].len;
        }
        return null;
      }
    }
    return null;
  }

  global.KoreanLunar = {
    FIRST: FIRST, LAST: LAST,
    lunarToSolar: lunarToSolar,
    solarToLunar: solarToLunar,
    leapMonth: leapMonth,
    monthLength: monthLength
  };
  if (typeof module !== "undefined" && module.exports) module.exports = global.KoreanLunar;
})(typeof window !== "undefined" ? window : globalThis);
