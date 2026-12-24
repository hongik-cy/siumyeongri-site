/* ============================================================================
   Siu Myeongri · 사주팔자 — page behaviour
   - 4기둥은 전통 표기대로 왼쪽부터 시주·일주·월주·년주(오른쪽부터 년·월·일·시)
   - 양력 기본 + 음력(윤달) 입력, 결과에 양력·음력 병기 (js/lunar-kr.js, 1900~2050)
   - EN | 한국어 전환 (js/i18n.js, js/content_ko.js)
   ========================================================================== */
(function () {
  "use strict";

  // 결제·샘플 링크는 화면 언어에 따라 갈린다 (한국어 → 한국어판 상품·한국어 샘플 PDF).
  // 한국어 무료 가이드는 2026-12-21부터 Gumroad($0 결제·영문 확인 메일)를 거치지 않고
  // 사이트가 직접 호스팅하는 5쪽 PDF를 바로 연다(web/ko/siu-saju-2027-free-guide-ko.pdf).
  // 영문 무료 가이드는 그대로 Gumroad다.
  var LINKS = {
    en: {
      checkout: "https://siumyeongri.gumroad.com/l/saju-master-report",
      sample: "sample_master_report.pdf",
      guide: "https://siumyeongri.gumroad.com/l/saju-2027-guide"
    },
    ko: {
      checkout: "https://litt.ly/siumyeongri",
      sample: "sample_master_report_ko.pdf",
      guide: "ko/siu-saju-2027-free-guide-ko.pdf"
    }
  };
  // 가이드 메일 신청 (2026-12-24): 메일 발송 서비스(ESP) 폼 주소. 비워 두면 결과 화면의 이메일 칸은 숨은 채로 있다.
  // 계정을 만들고 주소가 정해지면 여기에 넣는다. 폼의 이메일 칸 이름이 email이 아니면 GUIDE_SIGNUP_FIELD도 그 이름으로 맞춘다.
  // 보내는 값은 이메일 한 칸뿐이다. 생년월일·차트는 이 요청에 넣지 않는다.
  var GUIDE_SIGNUP_URL = "";
  var GUIDE_SIGNUP_FIELD = "email";
  function links() { return LINKS[I.lang()] || LINKS.en; }

  // 2026-12-24 크리스마스 무료 이벤트: /ko/는 리틀리를 거치지 않고 페이지 안 1단계 신청 폼(#order-prep)으로 바로 보낸다.
  // 유료 전환 시 false로 바꾸면 #checkout·결과 CTA가 다시 리틀리(LINKS.ko.checkout)로 간다.
  var KO_FREE_DIRECT_FORM = true;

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
  var dstBox = $("#dst-box"), dstAlready = $("#dst-already"), dstNote = $("#dst-note");
  var errorBox = $("#form-error");
  var lunarBox = $("#date-lunar");
  var leapBox = $("#date-leap");
  var leapWrap = $("#date-leap-wrap");
  var lunarPick = $("#lunar-pick");
  var lunarY = $("#lunar-y"), lunarM = $("#lunar-m"), lunarD = $("#lunar-d");

  var lastChart = null, lastDates = null, lastErr = null, lastErrVars = null;

  function setTimeHint() {
    $("#time-hint").textContent = t(unknownBox.checked ? "timeHintUnknown" : "timeHintKnown");
  }

  // ---- 생년월일·출생시간 빠른 입력 (2026-12-21) ----------------------------
  // #birth-date(YYYY-MM-DD) · #birth-time(HH:MM) 숨은 칸이 지금까지처럼 기준값을 들고 있고(계산 · ko/email-guard.js 주문 문구가 읽는다),
  // 화면에는 숫자로 바로 치는 칸과 연/월/일 · 시/분 셀렉트를 두어 서로 맞춘다.
  // 숫자 8자리(19700512 · 1970.05.12 · 1970/05/12)면 1970-05-12로 바꿔 넣는다. 브라우저 달력창은 띄우지 않는다.
  var dateFast = $("#date-fast");
  var dateText = $("#birth-date-text");
  var dateErrBox = $("#date-error");
  var selY = $("#birth-y"), selM = $("#birth-m"), selD = $("#birth-d");
  var timeFast = $("#time-fast");
  var timeText = $("#birth-time-text");
  var timeErrBox = $("#time-error");
  var selH = $("#birth-h"), selMin = $("#birth-min");
  var genderField = $("#gender-field");
  var genderErrBox = $("#gender-error");
  var DATE_MIN = 1900, DATE_MAX = 2100, YEAR_TOP = 2030;
  var dateErrText = "";

  function daysInMonth(y, m) {
    if (!m) return 31;
    if (!y) return m === 2 ? 29 : (m === 4 || m === 6 || m === 9 || m === 11 ? 30 : 31);
    return new Date(y, m, 0).getDate();
  }

  function showDateError(msg) {
    dateErrText = msg || "";
    dateErrBox.textContent = dateErrText;
    dateErrBox.hidden = !dateErrText;
  }

  function showTimeError(msg) {
    timeErrBox.textContent = msg || "";
    timeErrBox.hidden = !msg;
  }

  function showGenderError(msg) {
    if (!genderErrBox) return;
    genderErrBox.textContent = msg || "";
    genderErrBox.hidden = !msg;
  }

  // 검증에 걸린 칸으로 화면을 부드럽게 옮겨 준다(모바일에서 제출 버튼 아래에 있어도 바로 보이게).
  function scrollToField(el) {
    if (el && el.scrollIntoView) { try { el.scrollIntoView({ behavior: "smooth", block: "center" }); } catch (e) { /* 무시 */ } }
  }

  function emitValue(input, v) {
    input.value = v;
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
  }

  // -- 양력 연·월·일 셀렉트 (연도는 최근 → 오래된 순: 2030 → 1900. 1970년대는 두세 번 넘기면 나온다)
  function rebuildSolarDays(yv, mv, dv) {
    var len = daysInMonth(+yv || 0, +mv || 0);
    var h = '<option value="">' + t("birthDayPh") + "</option>";
    for (var d = 1; d <= len; d++) h += '<option value="' + d + '">' + t("birthDayOpt", { d: d }) + "</option>";
    selD.innerHTML = h;
    selD.value = (dv && +dv >= 1 && +dv <= len) ? String(+dv) : "";
  }

  function buildSolarSelects() {
    var yv = selY.value, mv = selM.value, dv = selD.value;
    var yh = '<option value="">' + t("birthYearPh") + "</option>";
    for (var y = YEAR_TOP; y >= DATE_MIN; y--) yh += '<option value="' + y + '">' + t("birthYearOpt", { y: y }) + "</option>";
    selY.innerHTML = yh;
    var mh = '<option value="">' + t("birthMonthPh") + "</option>";
    for (var m = 1; m <= 12; m++) mh += '<option value="' + m + '">' + t("birthMonthOpt", { m: m }) + "</option>";
    selM.innerHTML = mh;
    rebuildSolarDays(yv, mv, dv);
    selY.value = (yv && selY.querySelector('option[value="' + yv + '"]')) ? yv : "";
    selM.value = (mv && +mv >= 1 && +mv <= 12) ? String(+mv) : "";
  }

  function clearSolarSelects() {
    selY.value = "";
    selM.value = "";
    rebuildSolarDays("", "", "");
    selD.value = "";
  }

  // 서머타임 칸: 한국(UTC+9)에서 서머타임을 쓴 해(1948~1951·1955~1960·1987~1988)에 태어난 경우에만 보인다.
  function syncDstBox() {
    var yy = +(dateInput.value || "").split("-")[0];
    var dstYear = (yy >= 1948 && yy <= 1951) || (yy >= 1955 && yy <= 1960) || yy === 1987 || yy === 1988;
    var show = tzSelect.value === "9" && dstYear;
    dstBox.hidden = !show;
    if (!show) dstAlready.checked = false;
  }
  dateInput.addEventListener("change", syncDstBox);
  tzSelect.addEventListener("change", syncDstBox);
  syncDstBox();

  function syncSolarUI() {
    syncDstBox();
    if (!selY.options.length) buildSolarSelects();
    var v = dateInput.value || "";
    var p = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
    if (!p) { dateText.value = ""; clearSolarSelects(); showDateError(""); return; }
    dateText.value = v;
    selY.value = selY.querySelector('option[value="' + (+p[1]) + '"]') ? String(+p[1]) : "";
    selM.value = String(+p[2]);
    rebuildSolarDays(p[1], p[2], String(+p[3]));
    selD.value = String(+p[3]);
    showDateError("");
  }

  function onSolarSelect() {
    var yv = selY.value, mv = selM.value;
    var keepD = selD.value;
    var len = daysInMonth(+yv || 0, +mv || 0);
    if (keepD && +keepD > len) keepD = String(len);
    rebuildSolarDays(yv, mv, keepD);
    selD.value = keepD;
    var dv = selD.value;
    if (yv && mv && dv) {
      var v = yv + "-" + pad(+mv) + "-" + pad(+dv);
      dateText.value = v;
      showDateError("");
      if (dateInput.value !== v) emitValue(dateInput, v);
    } else {
      dateText.value = "";
      showDateError("");
      if (dateInput.value) emitValue(dateInput, "");
    }
  }

  function digitsOf(s) { return String(s || "").replace(/\D/g, ""); }

  function dateMask(digits) {
    if (digits.length <= 4) return digits;
    if (digits.length <= 6) return digits.slice(0, 4) + "-" + digits.slice(4);
    return digits.slice(0, 4) + "-" + digits.slice(4, 6) + "-" + digits.slice(6, 8);
  }

  function checkSolarDate(digits) {
    var y = +digits.slice(0, 4), m = +digits.slice(4, 6), d = +digits.slice(6, 8);
    if (y < DATE_MIN || y > DATE_MAX) return { ok: false, key: "errDateRange" };
    if (m < 1 || m > 12) return { ok: false, key: "errDateMonth" };
    if (d < 1 || d > daysInMonth(y, m)) return { ok: false, key: "errDateDay" };
    return { ok: true, y: y, m: m, d: d, value: y + "-" + pad(m) + "-" + pad(d) };
  }

  dateText.addEventListener("input", function () {
    var digits = dateText.value.replace(/\D/g, "").slice(0, 8);
    var masked = dateMask(digits);
    if (masked !== dateText.value) dateText.value = masked;
    if (digits.length < 8) {
      showDateError("");
      clearSolarSelects();
      if (dateInput.value) emitValue(dateInput, "");
      return;
    }
    var r = checkSolarDate(digits);
    if (!r.ok) {
      showDateError(t(r.key));
      clearSolarSelects();
      if (dateInput.value) emitValue(dateInput, "");
      return;
    }
    showDateError("");
    selY.value = selY.querySelector('option[value="' + r.y + '"]') ? String(r.y) : "";
    selM.value = String(r.m);
    rebuildSolarDays(r.y, r.m, String(r.d));
    selD.value = String(r.d);
    if (dateInput.value !== r.value) emitValue(dateInput, r.value);
  });

  dateText.addEventListener("blur", function () {
    var digits = dateText.value.replace(/\D/g, "");
    if (digits.length > 0 && digits.length < 8) showDateError(t("errDateIncomplete"));
  });

  // 이미 값이 들어 있는 칸을 다시 눌렀을 때는 전체를 선택해 둔다: 숫자만 치면 그 값이 통째로 바뀐다.
  function selectOnFocus(el) {
    el.addEventListener("focus", function () {
      var at = el.value;
      setTimeout(function () {
        if (el.value === at && document.activeElement === el) { try { el.select(); } catch (e) { /* 무시 */ } }
      }, 0);
    });
  }
  selectOnFocus(dateText);
  selectOnFocus(timeText);

  // 날짜·시간이 이미 다 채워진 채로 한 글자를 더 치면, 앞의 값을 지우고 새 날짜로 다시 쓴다(전체 선택 \u2192 덮어쓰기).
  // 배경 입력 가상키보드가 keydown을 잘 안 보내는 경우까지 beforeinput으로 한 번 더 받는다.
  function overwriteWhenFull(el, max) {
    function fresh() {
      if (digitsOf(el.value).length >= max && el.selectionStart === el.selectionEnd) {
        try { el.select(); } catch (e) { /* 무시 */ }
      }
    }
    el.addEventListener("keydown", function (ev) {
      if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
      if (ev.key && ev.key.length === 1 && /\d/.test(ev.key)) fresh();
    });
    el.addEventListener("beforeinput", function (ev) {
      if (ev.inputType === "insertText" && ev.data && /\d/.test(ev.data)) fresh();
    });
  }
  overwriteWhenFull(dateText, 8);
  overwriteWhenFull(timeText, 4);

  selY.addEventListener("change", onSolarSelect);
  selM.addEventListener("change", onSolarSelect);
  selD.addEventListener("change", onSolarSelect);

  // -- 출생시간 시·분 셀렉트 + 숫자 4자리(1430 → 14:30)
  function buildTimeSelects() {
    var hv = selH.value, mv = selMin.value;
    var h = '<option value="">' + t("birthHourPh") + "</option>";
    for (var i = 0; i < 24; i++) h += '<option value="' + pad(i) + '">' + t("birthHourOpt", { h: pad(i) }) + "</option>";
    selH.innerHTML = h;
    var m = '<option value="">' + t("birthMinPh") + "</option>";
    for (var j = 0; j < 60; j++) m += '<option value="' + pad(j) + '">' + t("birthMinOpt", { m: pad(j) }) + "</option>";
    selMin.innerHTML = m;
    selH.value = hv && selH.querySelector('option[value="' + hv + '"]') ? hv : "";
    selMin.value = mv && selMin.querySelector('option[value="' + mv + '"]') ? mv : "";
  }

  function syncTimeUI() {
    if (!selH.options.length) buildTimeSelects();
    var v = timeInput.value || "";
    var p = /^(\d{2}):(\d{2})/.exec(v);
    if (!p) { timeText.value = ""; selH.value = ""; selMin.value = ""; showTimeError(""); return; }
    timeText.value = v.slice(0, 5);
    selH.value = p[1];
    selMin.value = p[2];
    showTimeError("");
  }

  function timeMask(digits) {
    if (digits.length <= 2) return digits;
    return digits.slice(0, 2) + ":" + digits.slice(2, 4);
  }

  function onTimeSelect() {
    var h = selH.value, mi = selMin.value;
    if (h && mi) {
      var v = h + ":" + mi;
      timeText.value = v;
      showTimeError("");
      if (timeInput.value !== v) emitValue(timeInput, v);
    } else {
      timeText.value = "";
      showTimeError("");
      if (timeInput.value) emitValue(timeInput, "");
    }
  }

  timeText.addEventListener("input", function () {
    var digits = timeText.value.replace(/\D/g, "").slice(0, 4);
    var masked = timeMask(digits);
    if (masked !== timeText.value) timeText.value = masked;
    if (digits.length < 4) {
      showTimeError("");
      selH.value = ""; selMin.value = "";
      if (timeInput.value) emitValue(timeInput, "");
      return;
    }
    var hh = +digits.slice(0, 2), mi = +digits.slice(2, 4);
    if (hh > 23 || mi > 59) {
      showTimeError(t("errTimeRange"));
      selH.value = ""; selMin.value = "";
      if (timeInput.value) emitValue(timeInput, "");
      return;
    }
    var v = pad(hh) + ":" + pad(mi);
    showTimeError("");
    selH.value = v.slice(0, 2);
    selMin.value = v.slice(3, 5);
    if (timeInput.value !== v) emitValue(timeInput, v);
  });

  timeText.addEventListener("blur", function () {
    var digits = timeText.value.replace(/\D/g, "");
    if (digits.length > 0 && digits.length < 4) showTimeError(t("errTimeIncomplete"));
  });

  selH.addEventListener("change", onTimeSelect);
  selMin.addEventListener("change", onTimeSelect);

  function setTimeEnabled() {
    var off = unknownBox.checked;
    timeInput.disabled = off;
    timeText.disabled = off;
    selH.disabled = off;
    selMin.disabled = off;
    timeFast.classList.toggle("is-off", off);
    timeInput.parentElement.classList.toggle("is-muted", off);
    setTimeHint();
  }

  unknownBox.addEventListener("change", function () {
    if (unknownBox.checked) showTimeError("");
    setTimeEnabled();
  });

  // 성별은 기본값 없이 비어 있다(2026-12-21). 고르는 순간 인라인 안내를 지운다.
  $$('#chart-form input[name="gender"]').forEach(function (r) {
    r.addEventListener("change", function () { showGenderError(""); });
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
    dateFast.hidden = on;
    leapWrap.hidden = !on;
    var lunarHint = $("#lunar-hint");
    if (lunarHint) lunarHint.hidden = !on;
    dateLabel.setAttribute("for", on ? "lunar-y" : "birth-date-text");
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
      syncSolarUI();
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
      setTimeEnabled();
      // 성별 기본값을 없앴으므로 예시 버튼이 성별도 함께 채운다(예전 기본값과 같이 '여성').
      var sampleGender = form.querySelector('input[name="gender"][value="female"]');
      if (sampleGender) sampleGender.checked = true;
      showGenderError("");
      syncSolarUI();
      syncTimeUI();
      tzSelect.value = "9";
      updateTzHistNote();
      syncDstBox();
      form.dispatchEvent(new Event("submit", { cancelable: true }));
      $("#cast").scrollIntoView({ behavior: "smooth" });
    });
  });

  // 서머타임이 시작된 날 시계가 건너뛴 구간(예: 1948년 00:00→01:00, 1988년 02:00→03:00)을
  // KR_TZ_TABLE에서 찾아 안내 문구에 넣을 시각을 만든다. 표에 없으면 null.
  function dstGapTimes(y, m, d) {
    var T = S.KR_TZ_TABLE || [];
    function hhmm(min) {
      var q = new Date(min * 60000);
      return pad(q.getUTCHours()) + ":" + pad(q.getUTCMinutes());
    }
    for (var i = 1; i < T.length; i++) {
      var prev = T[i - 1][1], next = T[i][1];
      if (next <= prev) continue;                    // 시계를 되돌리는(가을) 전환은 건너뛰지 않는다
      var tr = Date.parse(T[i][0] + ":00Z") / 60000; // 전환 UTC(분)
      var from = tr + prev, to = tr + next;           // 그때 시계가 건너뛴 구간 [from, to)
      var fd = new Date(from * 60000);
      if (fd.getUTCFullYear() === y && fd.getUTCMonth() + 1 === m && fd.getUTCDate() === d) {
        return { from: hhmm(from), to: hhmm(to), before: hhmm(from - 1), after: hhmm(to) };
      }
    }
    return null;
  }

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
      if (!raw) {
        // 숫자로 친 날짜가 달력에 없거나 덜 찼으면 그 까닭을 그대로 보여 준다(계산은 막는다).
        if (dateErrText) { errorBox.textContent = dateErrText; errorBox.hidden = false; return false; }
        var dDigits = dateText.value.replace(/\D/g, "");
        if (dDigits.length > 0) { showDateError(t("errDateIncomplete")); return fail("errDateIncomplete"); }
        return fail("errNoDate");
      }
      var p = raw.split("-").map(Number);
      y = p[0]; m = p[1]; d = p[2];
      lunar = LUN.solarToLunar(y, m, d);   // 1900~2050 밖이면 null
    }

    var hour = null, minute = null;
    var unknown = unknownBox.checked;
    if (!unknown) {
      if (!timeInput.value) {
        if (!timeErrBox.hidden && timeErrBox.textContent) { errorBox.textContent = timeErrBox.textContent; errorBox.hidden = false; scrollToField(timeFast); return false; }
        var tDigits = timeText.value.replace(/\D/g, "");
        if (tDigits.length > 0) { showTimeError(t("errTimeIncomplete")); scrollToField(timeFast); return fail("errTimeIncomplete"); }
        // 출생시간 기본값(12:00)을 없앴으므로 비어 있으면 알려 주고 막는다(2026-12-21).
        showTimeError(t("errNoTime"));
        scrollToField(timeFast);
        return fail("errNoTime");
      }
      var tt = timeInput.value.split(":").map(Number);
      hour = tt[0]; minute = tt[1];
    }

    // 성별은 미리 골라 두지 않는다(대운 방향이 달라진다). 안 골랐으면 알려 주고 막는다.
    var genderEl = $('input[name="gender"]:checked');
    if (!genderEl) {
      showGenderError(t("errGender"));
      scrollToField(genderField);
      return fail("errGender");
    }
    var gender = genderEl.value;
    var tz = parseFloat(tzSelect.value);

    var chart;
    try {
      chart = S.compute({
        year: y, month: m, day: d,
        hour: hour === null ? 0 : hour,
        minute: minute === null ? 0 : minute,
        hourUnknown: unknown,
        tz: tz,
        gender: gender,
        dstAlreadyStandard: dstAlready.checked
      });
    } catch (err) {
      if (err && err.code === "DST_NONEXISTENT") {
        var gap = dstGapTimes(y, m, d);
        return fail(gap ? "errDstGap" : "errDstGapGeneric", gap);
      }
      return fail("errCalc");
    }

    chart.dstManual = dstAlready.checked && !dstBox.hidden;
    lastChart = chart;
    lastDates = { basis: basis, solar: { year: y, month: m, day: d }, lunar: lunar };
    render();

    var results = $("#results");
    results.hidden = false;
    setTimeout(function () {
      results.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  });

  function fail(key, vars) {
    lastErr = key; lastErrVars = vars || null;
    errorBox.textContent = t(key, vars);
    errorBox.hidden = false;
    return false;
  }

  // ---------------------------------------------------------------- render

  function elementClass(e) { return "el-" + e; }

  // 서머타임 안내: 보정한 날에는 보정한 표준시를, 표준시로 직접 넣었을 때는 그 사실을 적는다.
  function renderDstNote(chart) {
    var d = chart.dst, i = chart.input;
    var msg = "";
    if (d && d.status !== "none") {
      var clockDay = i.year + "-" + pad(i.month) + "-" + pad(i.day);
      var std = (d.standardDate && d.standardDate !== clockDay ? d.standardDate + " " : "") + d.standard;
      msg = t(d.status === "ambiguous" ? "dstAmbiguous" : "dstApplied",
        { clock: pad(i.hour) + ":" + pad(i.minute), std: std });
    } else if (chart.dstManual) {
      msg = t("dstManual");
    }
    // 시간 보정(서울 진태양시): 시계 → 보정 시각과 근거를 한 줄 더 적는다.
    var tc = chart.timeCorrection;
    if (tc && tc.status === "applied" && tc.basis !== "none" && !i.hourUnknown) {
      var zi = chart.pillars.hour ? chart.pillars.hour.branchHan : "";
      var line = t("tcNote", { clock: tc.clock, corr: (tc.correctedDate !== tc.clockDate ? tc.correctedDate + " " : "") + tc.corrected,
        zi: zi, lon: fmtSigned(tc.lonMin), eot: fmtSigned(tc.eotMin) });
      if (tc.zi === "late") line += " " + t("tcZiLate");
      msg = msg ? msg + " " + line : line;
    }
    dstNote.textContent = msg;
    dstNote.hidden = !msg;
  }

  function render() {
    if (!lastChart) return;
    var chart = lastChart;
    renderHead(chart);
    renderDstNote(chart);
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

  function fmtSigned(x) { return (x >= 0 ? "+" : "−") + Math.abs(x).toFixed(1); }

  function renderHead(chart) {
    var i = chart.input, tc = chart.timeCorrection;
    var timeLine = i.hourUnknown
      ? (ko() ? "출생시간 미상" : "birth time unknown")
      : pad(i.hour) + ":" + pad(i.minute) + " (" + utcLabel(i.tz, tc) + ")";
    // 보정이 걸렸으면 보정 시각과 시지를 머리줄에 붙인다. 예: 23:20 (UTC+9) → 보정 22:51 · 亥時
    if (!i.hourUnknown && tc && tc.status === "applied" && tc.basis !== "none" && chart.pillars.hour) {
      var corr = (tc.correctedDate !== tc.clockDate ? tc.correctedDate.slice(5).replace("-", "/") + " " : "") + tc.corrected;
      timeLine += ko()
        ? " → 보정 " + corr + " · " + hz(chart.pillars.hour.branchHan) + "時"
        : " → solar-adjusted " + corr + " · " + chart.pillars.hour.branchRoman + " hour";
    }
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

  // UTC 오프셋 라벨. 보정에 실제로 쓴 표준 자오선(meridian/15)을 따른다: 1954~1961년 한국 시계는 UTC+8:30.
  function utcLabel(tz, tc) {
    var z = (tz === 9 && tc && typeof tc.meridian === "number") ? tc.meridian / 15 : tz;
    return "UTC" + (z >= 0 ? "+" : "−") + fmtTz(z);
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
        '<p class="small year-ahead-note">' + small + '</p></div>' +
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
    if (btn && btn.tagName === "A" && !btn.hasAttribute("data-locked") && btn.getAttribute("aria-disabled") !== "true") {
      // /ko/ #checkout은 2026-12-24 크리스마스 무료 이벤트(정가 30,000원 → 무료 0원) 신청 버튼 <a>다.
      // 무료 이벤트 기간에는 같은 페이지의 1단계 신청 폼(#order-prep)으로 보낸다(유료 전환 시 리틀리 LINKS.ko.checkout).
      // #checkout-premium은 아직 <button disabled>라 여기 걸리지 않는다.
      if (ko() && KO_FREE_DIRECT_FORM) {
        btn.href = "#order-prep";
        btn.removeAttribute("target");
        btn.removeAttribute("rel");
      } else {
        btn.href = L.checkout;
        btn.target = "_blank";
        btn.rel = "noopener";
      }
    }
    // 샘플 PDF 링크는 결과 화면 유료 CTA(2026-12-21)와 리포트 섹션 두 곳에 있다 — 모두 같은 언어의 샘플로 연결한다.
    // 2026-12-24 크리스마스 무료 이벤트: /ko/ 두 곳 모두 <a>로 열려 ../sample_master_report_ko.pdf(오류 0건 새 샘플 19쪽)를 가리킨다.
    $$(".sample-link").forEach(function (a) {
      if (a.tagName !== "A" || a.getAttribute("aria-disabled") === "true") return;
      a.href = siteFile(L.sample);
      a.target = "_blank";
      a.rel = "noopener";
    });
    $$("[data-guide]").forEach(function (a) {
      // 한국어 가이드는 사이트 안 상대 경로(ko/…)라 사이트 루트 기준으로 풀고(/ko/에서도 ../ko/…가 되지 않게),
      // 영문 가이드(Gumroad 절대 주소)는 siteFile()이 그대로 돌려준다.
      a.href = siteFile(L.guide);
      a.target = "_blank";
      a.rel = "noopener";
    });
  }

  // ---------------------------------------------------------------- 가이드 메일 신청 (2026-12-24)
  // GUIDE_SIGNUP_URL이 있을 때만 칸을 보여 주고 제출을 잇는다. no-cors라 ESP 응답은 읽을 수 없어서,
  // 요청 자체가 네트워크에서 실패했을 때만 오류로 본다. 성공 문구는 "확인 링크를 누르라"는 안내다(더블 옵트인 전제).
  function wireGuideSignup() {
    var box = $("#guide-signup");
    var form = $("#guide-signup-form");
    if (!box || !form || !GUIDE_SIGNUP_URL) return;
    var email = $("#guide-signup-email");
    var submit = $("#guide-signup-submit");
    var msg = $("#guide-signup-msg");
    box.hidden = false;
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var body = new URLSearchParams();
      body.append(GUIDE_SIGNUP_FIELD, email.value.trim());
      submit.disabled = true;
      msg.textContent = t("signupSending");
      fetch(GUIDE_SIGNUP_URL, { method: "POST", mode: "no-cors", body: body }).then(function () {
        msg.textContent = t("signupSent");
        form.reset();
      }, function () {
        msg.textContent = t("signupFail");
      }).then(function () {
        submit.disabled = false;
      });
    });
  }

  // ---------------------------------------------------------------- 학위증명서 확대 모달 (2026-12-21)
  // 권위 이력 카드 안의 비공개 처리본 썸네일(.cert-thumb)을 누르면 <dialog>를 뺬운다.
  // 닫기: 닫기 버튼 · ESC(브라우저 기본) · 배경 클릭. showModal을 못 쓰는 브라우저는 새 탭으로 연다.
  // 제목·안내문은 누른 썸네일의 data-cert-title · data-cert-note 키로 고른다(박사·석사·작명사).
  function wireCertModal() {
    var dlg = $("#cert-modal");
    if (!dlg) return;
    var img = $("#cert-modal-img");
    var title = $("#cert-modal-title");
    var note = $("#cert-modal-note");
    var closeBtn = $("#cert-modal-close");
    var lastTrigger = null;
    var downOnBackdrop = false;

    function openCert(btn) {
      var thumb = btn.querySelector("img");
      if (!thumb || !img) return;
      lastTrigger = btn;
      img.src = thumb.currentSrc || thumb.src;
      img.alt = thumb.alt || "";
      if (title) title.textContent = t(btn.getAttribute("data-cert-title") || "certPhdTitle");
      if (note && btn.getAttribute("data-cert-note")) note.textContent = t(btn.getAttribute("data-cert-note"));
      if (typeof dlg.showModal === "function") {
        dlg.showModal();
        document.documentElement.classList.add("cert-modal-open");
      } else {
        window.open(img.src, "_blank", "noopener");
      }
    }
    function closeCert() {
      if (typeof dlg.close === "function" && dlg.open) dlg.close();
    }
    $$(".cert-thumb").forEach(function (btn) {
      btn.addEventListener("click", function () { openCert(btn); });
    });
    if (closeBtn) closeBtn.addEventListener("click", closeCert);
    dlg.addEventListener("pointerdown", function (ev) { downOnBackdrop = (ev.target === dlg); });
    dlg.addEventListener("click", function (ev) { if (ev.target === dlg && downOnBackdrop) closeCert(); });
    dlg.addEventListener("close", function () {
      document.documentElement.classList.remove("cert-modal-open");
      if (lastTrigger && typeof lastTrigger.focus === "function") lastTrigger.focus();
    });
  }

  // ---------------------------------------------------------------- 역사적 한국 표준시·서머타임 안내

  // 1954~1961년(UTC+8:30)·1987~1988년 서머타임 출생이면 안내를 눈에 띄게 표시한다(문구는 늘 보인다).
  var tzHistNote = $("#tz-hist-note");
  function updateTzHistNote() {
    if (!tzHistNote) return;
    var p = /^(\d{4})-/.exec(dateInput.value || "");
    var y = p ? +p[1] : 0;
    var korea = parseFloat(tzSelect.value) === 9;
    var relevant = korea && ((y >= 1908 && y <= 1911) || (y >= 1948 && y <= 1951) || (y >= 1954 && y <= 1961) || y === 1987 || y === 1988);
    tzHistNote.classList.toggle("is-relevant", relevant);
  }
  dateInput.addEventListener("input", updateTzHistNote);
  dateInput.addEventListener("change", updateTzHistNote);
  tzSelect.addEventListener("change", updateTzHistNote);
  updateTzHistNote();

  // ---------------------------------------------------------------- 언어 전환
  I.onChange(function () {
    wireLinks();          // 언어가 바뀌면 결제·샘플 링크도 함께 바뀐다
    setTimeHint();
    fillLunarSelects();
    buildSolarSelects();
    syncSolarUI();
    buildTimeSelects();
    syncTimeUI();
    if (lastErr) errorBox.textContent = t(lastErr, lastErrVars);
    renderChapters();
    render();
  });

  // ---------------------------------------------------------------- 물상 → /ko/ 사주정보 자동 전달 (2026-12-24)
  // /ko/mulsang/에서 '정밀 마스터 리포트 보기 →'를 누르면 입력값을 sessionStorage와
  // URL 해시(#saju=…)로 넘겨준다. 여기서는 그 값을 읽어 입력폼을 모두 채우고
  // 바로 사주를 세워 결과(#results)로 스크롤하며, 해시와 저장값은 읽자마자 지운다.
  // 해시·저장값이 없으면(일반 방문·기존 해시) 아무 일도 하지 않는다.
  var HANDOFF_KEY = "siumyeongri.saju.prefill";

  function b64urlDecode(s) {
    var b = String(s).replace(/-/g, "+").replace(/_/g, "/");
    while (b.length % 4) b += "=";
    var bin = atob(b);
    try { return decodeURIComponent(escape(bin)); } catch (e) { return bin; }
  }

  function readHandoff() {
    var data = null;
    var m = /^#saju=([A-Za-z0-9_-]+)$/.exec(location.hash || "");
    if (m) {
      try { data = JSON.parse(b64urlDecode(m[1])); } catch (e) { data = null; }
      try { history.replaceState(null, "", location.pathname + location.search); } catch (e) { /* 무시 */ }
    }
    var stored = null;
    try {
      stored = window.sessionStorage.getItem(HANDOFF_KEY);
      if (stored) window.sessionStorage.removeItem(HANDOFF_KEY);
    } catch (e) { stored = null; }
    if (!data && stored) { try { data = JSON.parse(stored); } catch (e2) { data = null; } }
    return data;
  }

  // 넘어온 값이 이 폼에서 실제로 계산할 수 있는지 확인한다. 하나라도 어긋나면 null.
  function cleanHandoff(p) {
    if (!p || typeof p !== "object" || p.v !== 1) return null;
    var gender = p.g === "f" ? "female" : p.g === "m" ? "male" : "";
    if (!gender) return null;
    var basis = p.b === "l" ? "lunar" : p.b === "s" ? "solar" : "";
    if (!basis) return null;
    var dm = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(p.d || ""));
    if (!dm) return null;
    var y = +dm[1], mo = +dm[2], da = +dm[3];
    if (y < DATE_MIN || y > DATE_MAX || mo < 1 || mo > 12) return null;
    if (da < 1 || da > daysInMonth(y, mo)) return null;
    var leap = basis === "lunar" && (p.lp === 1 || p.lp === true);
    if (basis === "lunar") {
      if (y < LUN.FIRST || y > LUN.LAST) return null;
      if (leap && LUN.leapMonth(y) !== mo) return null;
      var len = LUN.monthLength(y, mo, leap) || 0;
      if (!len || da > len) return null;
      if (!LUN.lunarToSolar(y, mo, da, leap)) return null;
    }
    var unknown = p.u === 1 || p.u === true;
    var time = "";
    if (!unknown && p.t) {
      var tm = /^(\d{2}):(\d{2})$/.exec(String(p.t));
      if (tm && +tm[1] <= 23 && +tm[2] <= 59) time = tm[1] + ":" + tm[2];
    }
    var tz = "9";
    if (p.z !== undefined && p.z !== null) {
      var z = String(p.z);
      if (tzSelect.querySelector('option[value="' + z + '"]')) tz = z;
    }
    var name = typeof p.n === "string" ? p.n.slice(0, 20) : "";
    return { gender: gender, basis: basis, leap: leap, year: y, month: mo, day: da,
      date: y + "-" + pad(mo) + "-" + pad(da), time: time, unknown: unknown, tz: tz, name: name };
  }

  function applyHandoff(p) {
    // 성별 (여성/남성 라디오)
    $$('#chart-form input[name="gender"]').forEach(function (r) { r.checked = (r.value === p.gender); });
    showGenderError("");

    // 출생지 시간대
    tzSelect.value = p.tz;

    // 생년월일 + 양력/음력(윤달) — 숨은 칸·텍스트 칸·연/월/일 셀렉트를 모두 맞춘다.
    if (p.basis === "lunar") {
      lunarBox.checked = true;
      setLunarMode(true);
      lunarY.value = String(p.year);
      lunarM.value = String(p.month);
      syncLeap();
      syncDays();
      if (p.leap && !leapBox.disabled) {
        leapBox.checked = true;
        syncDays();
      }
      lunarD.value = String(p.day);
      if (lunarD.value !== String(p.day)) return false;
    } else {
      lunarBox.checked = false;
      setLunarMode(false);
      dateInput.value = p.date;
      syncSolarUI();
    }

    // 출생시간 + '출생시간을 몰라요'
    unknownBox.checked = !!p.unknown;
    setTimeEnabled();
    if (p.unknown) {
      timeInput.value = "";
    } else {
      timeInput.value = p.time || "";
    }
    syncTimeUI();

    updateTzHistNote();
    syncDstBox();
    try { form.dispatchEvent(new Event("change", { bubbles: true })); } catch (e) { /* 무시 */ }
    return true;
  }

  function initHandoff() {
    var p = cleanHandoff(readHandoff());
    if (!p) return;
    try { if (!applyHandoff(p)) return; } catch (e) { return; }
    if (p.name) {
      var nameEl = $("#op-name");
      if (nameEl && !nameEl.value) {
        nameEl.value = p.name;
        try { nameEl.dispatchEvent(new Event("input", { bubbles: true })); } catch (e) { /* 무시 */ }
      }
    }
    if (p.unknown || p.time) {
      // 폼이 다 찼으니 바로 계산 — submit 처리가 결과를 그리고 결과 화면으로 스크롤한다.
      setTimeout(function () {
        form.dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
      }, 0);
    } else {
      // 시간이 비어 있으면 결과는 세우지 않고 첫 단계 입력칸까지 보여 준다.
      try { $("#cast").scrollIntoView({ block: "start" }); } catch (e) { /* 무시 */ }
    }
  }

  // 무료 신청 폼(web/js/email-guard.js)이 계산된 사주를 읽기 전용 요약과 접수 내용으로 쓴다.
  window.SiuChart = {
    get: function () { return lastChart; },
    dates: function () { return lastDates; }
  };

  I.init();   // 이 페이지 언어(/ = 영어, /ko/ = 한국어)로 고정 문구를 입히고 위 onChange가 화면을 맞춘다
  wireLinks(); // 사주를 세우기 전 첫 화면에서도 가이드·결제 링크를 언어에 맞춘다
  wireCertModal(); // 학위증명서 썸네일 → 확대 모달
  wireGuideSignup(); // 가이드 메일 신청 칸 (GUIDE_SIGNUP_URL이 있을 때만 보인다)
  initHandoff(); // 물상 페이지에서 넘어온 사주 정보가 있으면 채우고 바로 계산한다
})();
