/* ============================================================================
   Siu Myeongri · 사주팔자 — page behaviour
   - 4기둥은 전통 표기대로 왼쪽부터 시주·일주·월주·년주(오른쪽부터 년·월·일·시)
   - 양력 기본 + 음력(윤달) 입력, 결과에 양력·음력 병기 (js/lunar-kr.js, 1900~2050)
   - EN | 한국어 전환 (js/i18n.js, js/content_ko.js)
   ========================================================================== */
(function () {
  "use strict";

  // 결제·샘플 링크는 화면 언어에 따라 갈린다 (한국어 → 한국어판 상품·한국어 샘플 PDF).
  var LINKS = {
    en: {
      checkout: "https://siumyeongri.gumroad.com/l/saju-master-report",
      sample: "sample_master_report.pdf",
      guide: "https://siumyeongri.gumroad.com/l/saju-2027-guide"
    },
    ko: {
      checkout: "https://siumyeongri.gumroad.com/l/saju-master-report-kr",
      sample: "sample_master_report_ko.pdf",
      guide: "https://siumyeongri.gumroad.com/l/saju-2027-guide-kr"
    }
  };
  function links() { return LINKS[I.lang()] || LINKS.en; }

  // 샘플 PDF 같은 사이트 안 파일은 사이트 맨 위(이 파일이 있는 js/의 한 단계 위)를 기준으로 잡는다.
  // 그래야 / 와 /ko/ 어느 페이지에서도 같은 파일을 가리킨다.
  var SITE_ROOT = document.currentScript && document.currentScript.src
    ? new URL("../", document.currentScript.src).href : "";
  function siteFile(p) { return SITE_ROOT ? new URL(p, SITE_ROOT).href : p; }

  var C_EN = window.SAJU_CONTENT;
  var C_KO = window.SAJU_CONTENT_KO;
  var S = window.Saju;
  var LUN = window.KoreanLunar;
  var I = window.SiuI18n;
  var N = I.NAMES;
  var t = I.t, hz = I.hz;

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  var monthNames = ["January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"];

  function ko() { return I.lang() === "ko"; }
  function C() { return ko() ? C_KO : C_EN; }

  // 한국어 조사: 받침 있는 오행(목·금)과 없는 오행(화·토·수)
  var BATCHIM = { wood: true, metal: true, fire: false, earth: false, water: false };
  function josa(e, withB, withoutB) { return BATCHIM[e] ? withB : withoutB; }

  // 오행 이름: EN "Metal" / KO "금(金)"
  function elName(e) { return ko() ? N.elementKo[e] + "(" + hz(S.ELEMENT_HAN[e]) + ")" : S.ELEMENT_EN[e]; }
  function elPlain(e) { return ko() ? N.elementKo[e] + "(" + S.ELEMENT_HAN[e] + ")" : S.ELEMENT_EN[e]; }
  function termName(term) { return ko() ? N.termKo[term.deg] + "(" + hz(term.han) + ")" : term.en; }
  function seasonName(s) { return ko() ? N.seasonKo[s.name] : s.name; }
  function pillarRoman(pi) { return ko() ? N.stemKo[pi.stem] + N.branchKo[pi.branch] : pi.roman; }

  // ---------------------------------------------------------------- form

  var form = $("#chart-form");
  var dateInput = $("#birth-date");
  var dateLabel = $("#birth-date-label");
  var timeInput = $("#birth-time");
  var unknownBox = $("#time-unknown");
  var tzSelect = $("#tz");
  var errorBox = $("#form-error");
  var lunarBox = $("#date-lunar");
  var leapBox = $("#date-leap");
  var leapWrap = $("#date-leap-wrap");
  var lunarPick = $("#lunar-pick");
  var lunarY = $("#lunar-y"), lunarM = $("#lunar-m"), lunarD = $("#lunar-d");

  var lastChart = null, lastDates = null, lastErr = null;

  function setTimeHint() {
    $("#time-hint").textContent = t(unknownBox.checked ? "timeHintUnknown" : "timeHintKnown");
  }

  unknownBox.addEventListener("change", function () {
    timeInput.disabled = unknownBox.checked;
    timeInput.parentElement.classList.toggle("is-muted", unknownBox.checked);
    setTimeHint();
  });

  // ---- 음력 선택: 연(1900~2050) · 월(1~12) · 일(그달 29/30일)
  function fillOptions(sel, from, to, key, name) {
    var keep = sel.value;
    var html = "";
    for (var v = from; v <= to; v++) {
      var o = {}; o[name] = v;
      html += '<option value="' + v + '">' + t(key, o) + "</option>";
    }
    sel.innerHTML = html;
    if (keep && +keep >= from && +keep <= to) sel.value = keep;
  }

  function syncLeap() {
    var y = +lunarY.value, m = +lunarM.value;
    var can = LUN.leapMonth(y) === m && m > 0;
    if (!can) leapBox.checked = false;
    leapBox.disabled = !can;
  }

  function syncDays() {
    var y = +lunarY.value, m = +lunarM.value;
    var len = LUN.monthLength(y, m, leapBox.checked) || 30;
    fillOptions(lunarD, 1, len, "lunarDayOpt", "d");
  }

  function fillLunarSelects() {
    var first = !lunarY.options.length;
    fillOptions(lunarY, LUN.FIRST, LUN.LAST, "lunarYearOpt", "y");
    if (first) lunarY.value = "1990";
    fillOptions(lunarM, 1, 12, "lunarMonthOpt", "m");
    syncLeap();
    syncDays();
  }

  function setLunarMode(on) {
    var wasLunar = !lunarPick.hidden;
    if (on === wasLunar) return;
    lunarPick.hidden = !on;
    dateInput.hidden = on;
    leapWrap.hidden = !on;
    var lunarHint = $("#lunar-hint");
    if (lunarHint) lunarHint.hidden = !on;
    dateLabel.setAttribute("for", on ? "lunar-y" : "birth-date");
    leapBox.checked = false;   // 토글할 때마다 평달에서 시작한다(윤달은 사용자가 직접 체크)
    if (on) {
      // 양력 칸에 적힌 연·월·일 숫자를 그대로 음력 칸으로 옮긴다 (환산하지 않는다)
      var p = dateInput.value ? dateInput.value.split("-").map(Number) : null;
      if (p && p[0] >= LUN.FIRST && p[0] <= LUN.LAST) {
        lunarY.value = String(p[0]);
        lunarM.value = String(p[1]);
        syncLeap();
        syncDays();
        var len = LUN.monthLength(p[0], p[1], false) || 30;   // 그 음력 달의 실제 일수
        lunarD.value = String(Math.min(p[2], len));           // 달 길이를 넘으면 말일로 클램프
      } else { syncLeap(); syncDays(); }
    } else {
      // 음력 칸에 고른 연·월·일 숫자를 그대로 양력 칸에 넣는다 (환산하지 않는다)
      var ly = +lunarY.value, lm = +lunarM.value, ld = +lunarD.value;
      var solarLen = new Date(ly, lm, 0).getDate();           // 그 양력 달의 실제 일수
      dateInput.value = ly + "-" + pad(lm) + "-" + pad(Math.min(ld, solarLen));
    }
  }

  lunarBox.addEventListener("change", function () { setLunarMode(lunarBox.checked); });
  lunarY.addEventListener("change", function () { syncLeap(); syncDays(); });
  lunarM.addEventListener("change", function () { leapBox.checked = false; syncLeap(); syncDays(); });
  leapBox.addEventListener("change", syncDays);

  $$("[data-sample]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      lunarBox.checked = false;
      setLunarMode(false);
      dateInput.value = btn.getAttribute("data-sample");
      timeInput.value = "14:30";
      unknownBox.checked = false;
      timeInput.disabled = false;
      timeInput.parentElement.classList.remove("is-muted");
      setTimeHint();
      tzSelect.value = "9";
      form.dispatchEvent(new Event("submit", { cancelable: true }));
      $("#cast").scrollIntoView({ behavior: "smooth" });
    });
  });

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    errorBox.hidden = true;
    lastErr = null;

    var y, m, d, basis = "solar", lunar = null;
    if (lunarBox.checked) {
      basis = "lunar";
      var ly = +lunarY.value, lm = +lunarM.value, ld = +lunarD.value, leap = leapBox.checked;
      if (!(ly >= LUN.FIRST && ly <= LUN.LAST)) return fail("errLunarRange");
      var s = LUN.lunarToSolar(ly, lm, ld, leap);
      if (!s) return fail("errLunarMissing");
      y = s.year; m = s.month; d = s.day;
      lunar = { year: ly, month: lm, day: ld, leap: leap };
    } else {
      var raw = dateInput.value;
      if (!raw) return fail("errNoDate");
      var p = raw.split("-").map(Number);
      y = p[0]; m = p[1]; d = p[2];
      lunar = LUN.solarToLunar(y, m, d);   // 1900~2050 밖이면 null
    }

    var hour = null, minute = null;
    var unknown = unknownBox.checked;
    if (!unknown) {
      if (!timeInput.value) return fail("errNoTime");
      var tt = timeInput.value.split(":").map(Number);
      hour = tt[0]; minute = tt[1];
    }

    var gender = ($('input[name="gender"]:checked') || {}).value || "female";
    var tz = parseFloat(tzSelect.value);

    var chart;
    try {
      chart = S.compute({
        year: y, month: m, day: d,
        hour: hour === null ? 0 : hour,
        minute: minute === null ? 0 : minute,
        hourUnknown: unknown,
        tz: tz,
        gender: gender
      });
    } catch (err) {
      return fail("errCalc");
    }

    lastChart = chart;
    lastDates = { basis: basis, solar: { year: y, month: m, day: d }, lunar: lunar };
    render();

    var results = $("#results");
    results.hidden = false;
    setTimeout(function () {
      results.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  });

  function fail(key) {
    lastErr = key;
    errorBox.textContent = t(key);
    errorBox.hidden = false;
    return false;
  }

  // ---------------------------------------------------------------- render

  function elementClass(e) { return "el-" + e; }

  function render() {
    if (!lastChart) return;
    var chart = lastChart;
    renderHead(chart);
    renderDates();
    renderPillars(chart);
    renderDayMaster(chart);
    renderElements(chart);
    renderSeason(chart);
    renderYearAhead(chart);
    renderChapters();
    wireLinks();
  }

  function fmtDate(dd) {
    return ko() ? dd.year + "년 " + dd.month + "월 " + dd.day + "일"
                : dd.day + " " + monthNames[dd.month - 1] + " " + dd.year;
  }

  function renderHead(chart) {
    var i = chart.input;
    var timeLine = i.hourUnknown
      ? (ko() ? "출생시간 미상" : "birth time unknown")
      : pad(i.hour) + ":" + pad(i.minute) + " (UTC" + (i.tz >= 0 ? "+" : "−") + fmtTz(i.tz) + ")";
    $("#result-title").textContent = fmtDate(i);
    $("#result-sub").innerHTML = ko()
      ? timeLine + " · " + hz(chart.pillars.year.han) + "년 · " + termName(chart.monthTerm) + "월 · 아래 네 기둥"
      : timeLine + " · " + hz(chart.pillars.year.han) + " year · " +
        hz(chart.monthTerm.han) + " (" + chart.monthTerm.en + ") month · four pillars below";
    $("#result-eyebrow").textContent = t("eyebrow");
  }

  // 양력·음력 병기: EN "Solar: 1990-06-15 | Lunar: 1990-05-23" / KO "양력 1990.06.15 · 음력 1990.05.23"
  function renderDates() {
    var D = lastDates, s = D.solar, l = D.lunar;
    var sep = ko() ? "." : "-";
    var solarTxt = s.year + sep + pad(s.month) + sep + pad(s.day);
    var lunarTxt;
    if (!l) lunarTxt = t("lunarOut");
    else if (ko()) lunarTxt = l.year + "." + (l.leap ? "윤" + l.month : pad(l.month)) + "." + pad(l.day);
    else lunarTxt = l.year + "-" + pad(l.month) + "-" + pad(l.day) + (l.leap ? " " + t("leap") : "");
    var html = ko()
      ? "양력 " + solarTxt + ' <span class="db-sep">·</span> 음력 ' + lunarTxt
      : "Solar: " + solarTxt + ' <span class="db-sep">|</span> Lunar: ' + lunarTxt;
    if (D.basis === "lunar") html += ' <span class="db-note">' + t("enteredLunar") + "</span>";
    $("#result-dates").innerHTML = html;
  }

  function termStamp(d) {
    return ko() ? d.year + "년 " + d.month + "월 " + d.day + "일 " + pad(d.hour) + ":" + pad(d.minute)
                : d.day + " " + monthNames[d.month - 1] + " " + d.year + ", " + pad(d.hour) + ":" + pad(d.minute);
  }

  function fmtTz(tz) {
    var whole = Math.trunc(Math.abs(tz));
    var half = Math.abs(tz) % 1 ? ":30" : "";
    return whole + half;
  }
  function pad(n) { return (n < 10 ? "0" : "") + n; }

  var PILLAR_TXT = {
    en: { hour: ["Hour", "children, late life, what is private"],
          day: ["Day", "you, and the partner you build a life with"],
          month: ["Month", "parents, career, the season of your birth"],
          year: ["Year", "ancestry, the era you were born into"],
          dayLabel: "Day master", open: "held open", noTime: "no birth time", stem: "stem" },
    ko: { hour: ["시주", "자녀, 말년, 사적인 것"],
          day: ["일주", "나, 그리고 함께 살아갈 인연"],
          month: ["월주", "부모, 직업, 태어난 계절"],
          year: ["년주", "조상, 태어난 시대"],
          dayLabel: "일주 · 일간", open: "비워 둠", noTime: "출생시간 없음", stem: "천간" }
  };

  function renderPillars(chart) {
    var P = PILLAR_TXT[ko() ? "ko" : "en"];
    // 전통 표기: 오른쪽부터 년·월·일·시 → 왼쪽부터 시주·일주·월주·년주
    var order = ["hour", "day", "month", "year"];
    var html = order.map(function (k) {
      var pi = chart.pillars[k], label = P[k][0];
      if (!pi) {
        return '<div class="pillar pillar-open">' +
          '<span class="pillar-label">' + label + '</span>' +
          '<span class="pillar-han">—</span>' +
          '<span class="pillar-roman">' + P.open + '</span>' +
          '<div class="pillar-el">' + P.noTime + '</div></div>';
      }
      var isDay = k === "day";
      var meta = ko() ? N.animalKo[pi.branch] + " · " + elName(pi.branchElement)
                      : pi.animal + " · " + S.ELEMENT_EN[pi.branchElement];
      var stemTxt = ko() ? elName(pi.stemElement) + " " + P.stem : S.ELEMENT_EN[pi.stemElement] + " " + P.stem;
      return '<div class="pillar el-' + pi.stemElement + (isDay ? " is-day" : "") + '" title="' + P[k][1] + '">' +
        '<span class="pillar-label">' + (isDay ? P.dayLabel : label) + '</span>' +
        '<span class="pillar-han notranslate" translate="no"><span class="st">' + pi.stemHan + '</span><span class="br">' + pi.branchHan + '</span></span>' +
        '<span class="pillar-roman">' + pillarRoman(pi) + '</span>' +
        '<span class="pillar-meta">' + meta + '</span>' +
        '<span class="pillar-el"><i class="dot ' + elementClass(pi.stemElement) + '"></i><span>' + stemTxt + '</span></span>' +
        '</div>';
    }).join("");
    var notes = [];
    if (chart.solarYear !== chart.input.year) {
      notes.push(ko()
        ? "입춘(" + hz("立春") + ", " + termStamp(chart.lichun.date) + ") 전에 태어나 년주는 아직 " + hz(chart.pillars.year.han) +
          ", " + chart.solarYear + "년의 기둥입니다. 사주의 해는 2월 입춘에 바뀝니다."
        : 'Born before ' + hz("立春") + ' (' + termStamp(chart.lichun.date) + '), the year pillar is still ' +
          hz(chart.pillars.year.han) + ' — the pillar of ' + chart.solarYear + '. The solar year turns in February, not on 1 January.');
    }
    if (chart.input.hourUnknown) {
      notes.push(ko()
        ? "출생시간 기록이 없어 세 기둥으로 읽습니다. 한국 명리가들은 늘 이렇게 읽어 왔고, 풀이에서 사적이고 집안 쪽인 4분의 1이 빠집니다."
        : 'Born without a recorded hour, the chart is read as three pillars. Korean readers have always ' +
          'done this; it costs the private, domestic quarter of the reading.');
      if (chart.termOnBirthDay) {
        var tb = chart.termOnBirthDay;
        notes.push(ko()
          ? "주의: 이날 " + pad(tb.date.hour) + ":" + pad(tb.date.minute) + "에 " + termName(tb.term) +
            " 절기가 바뀝니다. 출생시간이 없으면 월주가 절기 앞뒤 어느 쪽에 놓일지 정하지 못합니다."
          : 'A caution: ' + hz(tb.term.han) + ' (' + tb.term.en + ') turns on this date at ' +
            pad(tb.date.hour) + ':' + pad(tb.date.minute) + '. Without a birth time the month pillar could sit either side of it.');
      }
    }
    if (notes.length) {
      html += '<p class="pillar-note">' + notes.join('<br>') + '</p>';
    }
    $("#pillars").innerHTML = html;
  }

  function renderDayMaster(chart) {
    var dm = chart.dayMaster;
    var a = C().ARCHETYPES[dm.stem];
    var head, glyphEl, gTitle, cTitle;
    if (ko()) {
      glyphEl = (dm.yang ? "양(" + hz("陽") + ")" : "음(" + hz("陰") + ")") + " " + elName(dm.element) + " · " + hz(a.han);
      head = N.stemKo[dm.stem] + N.elementKo[dm.element] + "(" + hz(a.han) + ") 일간 · " + a.name;
      gTitle = "타고난 힘"; cTitle = "조심할 점";
    } else {
      var elN = S.ELEMENT_EN[dm.element];
      glyphEl = (dm.yang ? "Yang" : "Yin") + " " + elN + " · " + hz(a.han);
      head = dm.roman + ", " + (dm.yang ? "Yang" : "Yin") + " " + elN + " — " + a.name;
      gTitle = "What it gives you"; cTitle = "What to watch";
    }
    $("#daymaster").innerHTML =
      '<div class="dm-glyph">' +
        '<div class="han notranslate" translate="no">' + dm.han + '</div>' +
        '<div class="el">' + glyphEl + '</div>' +
      '</div>' +
      '<div class="dm-body">' +
        '<p class="eyebrow">' + (ko() ? "일간" : "Day master") + '</p>' +
        '<h3>' + head + '</h3>' +
        '<span class="metaphor">' + a.metaphor + '</span>' +
        '<p>' + a.body + '</p>' +
        '<div class="dm-grid">' +
          '<div><h5>' + gTitle + '</h5><ul>' + a.gifts.map(function (g) { return '<li>' + g + '</li>'; }).join("") + '</ul></div>' +
          '<div><h5>' + cTitle + '</h5><ul>' + a.cautions.map(function (g) { return '<li>' + g + '</li>'; }).join("") + '</ul></div>' +
        '</div>' +
      '</div>';
  }

  function renderElements(chart) {
    var vis = chart.elements.visible;
    var hid = chart.elements.hidden;
    var total = chart.elements.total; // 8 (or 6 without an hour pillar)
    var maxHidden = 0;
    S.ELEMENTS.forEach(function (e) { maxHidden = Math.max(maxHidden, hid[e]); });
    var rootTitle = ko() ? "지장간으로 본 뿌리 깊이" : "rootedness from hidden stems";

    // 오행 비율 합이 100이 되도록(반올림 오차 보정, largest remainder)
    var pctMap = {};
    (function () {
      var raw = S.ELEMENTS.map(function (e) { return { e: e, v: total ? vis[e] / total * 100 : 0 }; });
      var parts = raw.map(function (x) { return { e: x.e, n: Math.floor(x.v), rem: x.v - Math.floor(x.v) }; });
      var sum = parts.reduce(function (a, x) { return a + x.n; }, 0);
      var order = parts.slice().sort(function (a, b) { return b.rem - a.rem; });
      for (var i = 0; total && sum < 100 && i < order.length; i++) { order[i].n += 1; sum += 1; }
      parts.forEach(function (x) { pctMap[x.e] = x.n; });
    })();

    var rows = S.ELEMENTS.map(function (e) {
      var n = vis[e];
      var pct = pctMap[e];
      var rootPct = maxHidden ? Math.min(100, (hid[e] / maxHidden) * 100) : 0;
      return '<div class="el-row">' +
        '<div class="el-name"><span class="han notranslate" translate="no">' + S.ELEMENT_HAN[e] + '</span>' +
        '<span class="en">' + (ko() ? N.elementKo[e] : S.ELEMENT_EN[e]) + '</span></div>' +
        '<div class="el-track"><div class="el-fill ' + elementClass(e) + '" style="width:' + (total ? n / total * 100 : 0) + '%"></div>' +
        '<div class="el-root" style="left:' + rootPct.toFixed(1) + '%" title="' + rootTitle + '"></div></div>' +
        '<div class="el-count">' + n + ' · ' + pct + '%</div>' +
        '</div>';
    }).join("");

    var missing = chart.elements.missing;
    var strongest = chart.elements.dominant;
    var weakest = chart.elements.weakest;
    var CC = C();

    var balance = [];
    if (ko()) {
      balance.push("<strong>" + elName(strongest) + "</strong>" + josa(strongest, "이", "가") + " 드러난 글자 " + total + "자 가운데 " +
        vis[strongest] + "자를 차지하며 사주를 이끕니다. " + CC.ELEMENTS[strongest].key + "의 기운입니다.");
      if (missing.length === 0) {
        balance.push("오행 다섯이 모두 있어 읽기 쉽고 쉽게 기울지 않는 사주입니다.");
      } else {
        var last = missing[missing.length - 1];
        balance.push("드러난 글자에 <strong>" + missing.map(elName).join("·") + "</strong>" + josa(last, "이", "가") +
          " 없습니다. 빠진 오행은 흠이 아닙니다. 물려받지 못한 삶의 한 영역이라 일부러 갖춰 가야 한다는 뜻입니다. " +
          CC.ELEMENTS[missing[0]].body);
      }
      if (missing.length === 0 && vis[weakest] === 1) {
        balance.push("<strong>" + elName(weakest) + "</strong>" + josa(weakest, "은", "는") + " 한 글자뿐이라 힘을 대부분 다른 데서 빌려 옵니다.");
      }
    } else {
      balance.push("<strong>" + S.ELEMENT_EN[strongest] + "</strong> carries the chart with " +
        vis[strongest] + " of " + total + " characters — " + CC.ELEMENTS[strongest].key + ".");
      if (missing.length === 0) {
        balance.push("All five elements are present, which makes a chart easier to read and harder to unbalance.");
      } else {
        balance.push("Nothing visible is <strong>" + missing.map(function (e) { return S.ELEMENT_EN[e]; }).join(" or ") +
          "</strong>. A missing element is not a defect: it is a department of life that has to be arranged on purpose rather than inherited. " +
          CC.ELEMENTS[missing[0]].body);
      }
      if (missing.length === 0 && vis[weakest] === 1) {
        balance.push("<strong>" + S.ELEMENT_EN[weakest] + "</strong> stands alone and borrows most of its strength from elsewhere.");
      }
    }

    var legend = ko()
      ? "막대는 드러난 글자 " + total + "자를 셉니다. 가는 표시는 각 오행이 지지 속 지장간에 얼마나 깊이 뿌리내렸는지 보여 줍니다. " +
        "정밀 리포트는 이것들을 사주 전체와 견주어 실제로 필요한 오행, 용신(" + hz("用神") + ")을 고릅니다. 가장 짧은 막대를 채우는 방식은 쓰지 않습니다."
      : "Bars count the " + total + " visible characters. The thin mark shows how deeply each " +
        "element is rooted in the hidden stems of your branches. The full report weighs these against the whole chart " +
        "to choose the element you actually need (yongsin, " + hz("用神") + "), rather than simply topping up the smallest bar.";

    $("#element-chart").innerHTML = rows;
    $("#element-note").innerHTML = '<span class="balance">' + balance.join(" ") + '</span>' +
      '<span class="el-legend">' + legend + '</span>';
  }

  function renderSeason(chart) {
    var dmEl = chart.dayMaster.element;
    var seasonEl = chart.season.element;
    var kind;
    if (seasonEl === dmEl) kind = "same";
    else if (S.GENERATES[seasonEl] === dmEl) kind = "generated";
    else if (S.GENERATES[dmEl] === seasonEl) kind = "generating";
    else if (S.CONTROLS[dmEl] === seasonEl) kind = "controlling";
    else kind = "controlled";

    var sName = seasonName(chart.season);
    var seasonLine = C().SEASON_RELATION[kind].replace("{season}", ko() ? sName : sName.toLowerCase());
    var P = PILLAR_TXT[ko() ? "ko" : "en"];

    var rooted = [];
    ["year", "month", "day", "hour"].forEach(function (k) {
      var pi = chart.pillars[k];
      if (!pi) return;
      var has = pi.hidden.some(function (si) { return S.STEMS[si].element === dmEl; });
      if (has) rooted.push((ko() ? P[k][0] : P[k][0].split(" ")[0]) + " " + hz(pi.han));
    });

    var luck = chart.luck;
    var dir = ko() ? (luck.forward ? "순행" : "역행") : (luck.forward ? "forward" : "backward");
    var luckTxt = ko()
      ? hz(luck.pillars[0].han) + " 대운, " + luck.startAge + "세부터 · " + dir +
        (chart.input.hourUnknown ? " (세 기둥 사주라 출생시각에 따라 시작 나이가 달라짐)" : "")
      : "first cycle " + hz(luck.pillars[0].han) + " — from age " + luck.startAge + ", running " + dir +
        (chart.input.hourUnknown ? " (a three-pillar chart; the hour may shift it)" : "");

    var L = ko()
      ? { mb: "월지", se: "계절", ds: "일간과 계절", ro: "뿌리 내린 곳", fl: "첫 대운",
          month: hz(chart.pillars.month.han) + " · " + termName(chart.monthTerm) + "월",
          season: sName + " · " + elName(seasonEl) + " 기운",
          rootYes: " · 일간의 오행을 속에 품은 지지",
          rootNo: "일간의 오행을 품은 지지가 없어, 힘을 타고나기보다 스스로 벌어 가는 사주입니다." }
      : { mb: "Month branch", se: "Season", ds: "Day master and season", ro: "Rooted in", fl: "First luck cycle",
          month: hz(chart.pillars.month.han) + " · the month of the " + chart.monthTerm.en,
          season: sName + " · element " + S.ELEMENT_EN[seasonEl],
          rootYes: " — the branches that privately carry your element",
          rootNo: "no branch carries your element, so your strength is earned rather than given" };

    $("#season-body").innerHTML =
      '<dl class="strength">' +
        '<div class="strength-row"><dt>' + L.mb + '</dt><dd>' + L.month + '</dd></div>' +
        '<div class="strength-row"><dt>' + L.se + '</dt><dd>' + L.season + '</dd></div>' +
        '<div class="strength-row"><dt>' + L.ds + '</dt><dd>' + seasonLine + '</dd></div>' +
        '<div class="strength-row"><dt>' + L.ro + '</dt><dd>' +
          (rooted.length ? rooted.join(", ") + L.rootYes : L.rootNo) + '</dd></div>' +
        '<div class="strength-row"><dt>' + L.fl + '</dt><dd>' + luckTxt + '</dd></div>' +
      '</dl>';
  }

  function relationOf(yearEl, dmEl) {
    if (yearEl === dmEl) return "self";
    if (S.GENERATES[dmEl] === yearEl) return "output";
    if (S.CONTROLS[dmEl] === yearEl) return "wealth";
    if (S.CONTROLS[yearEl] === dmEl) return "power";
    return "resource";
  }

  function renderYearAhead(chart) {
    var CC = C();
    var y = CC.YEAR_2027;
    var dmEl = chart.dayMaster.element;
    var stemRel = CC.RELATIONS[relationOf(y.stem.element, dmEl)];
    var branchRel = CC.RELATIONS[relationOf(y.branch.element, dmEl)];
    var paragraph, small, stemEm, branchEm;

    if (ko()) {
      paragraph =
        "2027년은 <strong>정미(" + hz("丁未") + "), 붉은 양</strong>의 해입니다. 위에는 음의 불, 아래에는 흙이 있습니다. " +
        "2026년 병오(" + hz("丙午") + ")의 활짝 핀 불길 뒤에 오는 양띠 해는 더 조용하고 안으로 향합니다. " +
        "두 번째 막, 꾸준히 손보는 일, 드러내지 않는 솜씨의 해입니다. " +
        "<strong>" + elName(dmEl) + "</strong> 일간에게 그해의 불은 <strong>" + stemRel.name + "</strong>(" + hz(stemRel.han) + ")입니다. " +
        stemRel.stem + ". 그해의 흙은 <strong>" + branchRel.name + "</strong>(" + hz(branchRel.han) + ")입니다. " + branchRel.branch + ". " +
        "그해의 기운은 불과 흙의 달(" + hz("巳·午·未") + ", 5~7월)에 가장 세게 기울고, 금과 수가 돌아오는 가을과 겨울 달(" +
        hz("申·酉·亥·子") + ", 8~12월)에 다시 열립니다.";
      small = "정밀 리포트는 그해 열두 달을 모두 내 사주에 대어 읽고, 나에게 압박이 가장 큰 두 달도 짚습니다.";
      stemEm = y.stem.roman + " · " + elName(y.stem.element);
      branchEm = y.branch.roman + " · " + y.branch.animal;
    } else {
      paragraph =
        "2027 is <strong>" + hz("丁未") + ", the Fire Goat</strong> — yin fire above, earth below. After the open blaze of " + hz("丙午") + " in 2026, " +
        "the Goat year is quieter and more interior: a year for the second act, the maintained thing, the craft that does not " +
        "announce itself. For a <strong>" + S.ELEMENT_EN[dmEl] + "</strong> day master, the year's fire is your " +
        "<strong>" + stemRel.name + "</strong> (" + hz(stemRel.han) + ") — " + stemRel.stem + "; and its earth is your " +
        "<strong>" + branchRel.name + "</strong> (" + hz(branchRel.han) + ") — " + branchRel.branch + ". " +
        "The year leans hardest in the fire and earth months (" + hz("巳·午·未") + ", May to July), where the Goat's own element is strongest, " +
        "and opens again as metal and water return in the autumn and winter months (" + hz("申·酉·亥·子") + ", August to December).";
      small = "The full report reads all twelve months of the year against your chart, including the two that carry the most pressure for you.";
      stemEm = y.stem.roman + " · " + S.ELEMENT_EN[y.stem.element];
      branchEm = y.branch.roman + " · " + y.branch.animal;
    }

    $("#year-ahead-body").innerHTML =
      '<div class="split">' +
        '<div class="year-char">' +
          '<div class="yc"><span class="notranslate" translate="no">' + y.stem.han + '</span><em>' + stemEm + '</em></div>' +
          '<div class="yc"><span class="notranslate" translate="no">' + y.branch.han + '</span><em>' + branchEm + '</em></div>' +
        '</div>' +
        '<div><p>' + paragraph + '</p>' +
        '<p class="small" style="color:rgba(246,241,231,.6)">' + small + '</p></div>' +
      '</div>';
  }

  function renderChapters() {
    $("#chapter-list").innerHTML = C().CHAPTERS.map(function (ch, i) {
      return '<li><span class="num">' + pad(i + 1) + '</span><span><span class="ch-title">' + ch.title +
        '</span><span class="ch-blurb">' + ch.blurb + '</span></span></li>';
    }).join("");
  }

  function wireLinks() {
    var L = links();
    var btn = $("#checkout");
    var sample = $(".sample-link");
    if (btn) {
      btn.href = L.checkout;
      btn.target = "_blank";
      btn.rel = "noopener";
    }
    if (sample) {
      sample.href = siteFile(L.sample);
      sample.target = "_blank";
      sample.rel = "noopener";
    }
    $$("[data-guide]").forEach(function (a) {
      a.href = L.guide;
      a.target = "_blank";
      a.rel = "noopener";
    });
  }

  // ---------------------------------------------------------------- 언어 전환
  I.onChange(function () {
    wireLinks();          // 언어가 바뀌면 결제·샘플 링크도 함께 바뀐다
    setTimeHint();
    fillLunarSelects();
    if (lastErr) errorBox.textContent = t(lastErr);
    renderChapters();
    render();
  });

  I.init();   // 이 페이지 언어(/ = 영어, /ko/ = 한국어)로 고정 문구를 입히고 위 onChange가 화면을 맞춘다
  wireLinks(); // 사주를 세우기 전 첫 화면에서도 가이드·결제 링크를 언어에 맞춘다
})();
