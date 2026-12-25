/* ============================================================================
   Siu Myeongri · 사주팔자 — /ko/ 크리스마스 무료 신청 폼 · 한줄평 후기 (2026-12-24)

   - 위 무료 만세력(#chart-form)에서 이미 계산된 사주를 읽어, 고객이 다시 입력하지 않아도 되게
     읽기 전용 요약(성별 · 양력/음력/윤달 · 생년월일 · 출생시간/모름 · 출생지 시간대 ·
     만세력 4주 · 사주 한 줄 요약)으로 고정 표시한다.
   - 고객이 추가로 넣는 것은 3가지뿐: ① 이름(리포트 표지) ② 받을 이메일(오타 방지 확인 포함)
     ③ (필수) 개인정보 90일 보관 후 파기 동의.
   - 버튼 "크리스마스 무료 리포트 신청하기" → Google Form formResponse로 숨은 iframe POST.
     공개 HTML·JS에는 개인 메일 주소를 박지 않는다(접수처는 Google Forms 응답에만 남는다).
   - 톤(2026-12-24 대표님 지시): "테스트 기간 무료로 보내드려요. 받아 보시고 편하게 후기 남겨주세요!"
     후기(한줄평)는 의무 조건이 아니라 선택 — 별명/이니셜(선택) + 한줄평 + [후기 남기기].
   - 이 파일은 /ko/index.html 끝에서만 불린다(영문 / 페이지는 부르지 않는다).
   ========================================================================== */
(function () {
  "use strict";

  var root = document.getElementById("order-prep");
  if (!root) return;

  function $(id) { return document.getElementById(id); }
  function $$(sel, r) { return Array.prototype.slice.call((r || document).querySelectorAll(sel)); }

  // ---------------------------------------------------------------- 접수 백엔드 (Google Forms)
  // 두 폼 모두 Google Form 응답으로만 접수된다. (2026-12-24 생성 · 응답은 Google Forms에서 확인)
  //   신청 폼: 시우명리 · 크리스마스 무료 리포트 신청 (테스트 기간)
  //   후기 폼: 시우명리 · 크리스마스 무료 리포트 한줄평 후기
  var APP_FORM = {
    action: "https://docs.google.com/forms/d/e/1FAIpQLSeY-w7JCC2cIDBHe2V5YU6FUd7WeL08jZVJt0IHHnFQPr8NeA/formResponse",
    entry: {
      name: "entry.1403273202",
      email: "entry.956591304",
      gender: "entry.41728022",
      basis: "entry.1003027761",
      date: "entry.1812632080",
      time: "entry.1315793713",
      tz: "entry.1669788277",
      pillars: "entry.697214449",
      summary: "entry.2099412489",
      consent: "entry.1458592957",
      path: "entry.1339340540"
    },
    consentValue: "동의합니다 (개인정보 90일 보관 후 파기)"
  };
  var REVIEW_FORM = {
    action: "https://docs.google.com/forms/d/e/1FAIpQLSfx0fvE2baj5UIVDK7NUsz2QQD-8kRfh_7vH_-xweb2VMZ1ww/formResponse",
    entry: {
      nick: "entry.1281346581",
      text: "entry.264450641",
      consent: "entry.2064103482"
    },
    consentValue: "동의합니다 (별명·이니셜로 소개 · '무료 제공 후기' 표기)"
  };

  // ---------------------------------------------------------------- 요소
  var nameInput = $("op-name");
  var email1 = $("prep-email");
  var consentBox = $("op-consent");
  var applyForm = $("free-apply-form");
  var submitBtn = $("op-submit");
  var applyState = $("op-copy-state");
  var applyError = $("op-apply-error");
  var emailMsg = $("op-email-msg");
  var suggestBox = $("op-email-suggest");
  var bigBox = $("op-big");
  var bigEmail = $("op-big-email");
  var sourceBox = $("order-source");
  var sourceText = $("order-source-text");
  var sfGender = $("sf-gender");
  var sfBasis = $("sf-basis");
  var sfDate = $("sf-date");
  var sfTime = $("sf-time");
  var sfTz = $("sf-tz");
  var sfPillars = $("sf-pillars");
  var sfSummary = $("sf-summary");
  var doneBox = $("op-done");
  var doneMsg = $("op-done-msg");
  var doneEmail = $("op-done-email");
  var chartForm = $("chart-form");
  var tzSelect = $("tz");

  var rvForm = $("review-form");
  var rvNick = $("rv-nick");
  var rvText = $("rv-text");
  var rvConsent = $("rv-consent");
  var rvSubmit = $("rv-submit");
  var rvDone = $("rv-done");
  var rvError = $("rv-error");

  if (!nameInput || !email1 || !consentBox || !applyForm || !submitBtn) return;

  // ---------------------------------------------------------------- 작은 도구

  function pad2(n) { return (n < 10 ? "0" : "") + n; }
  function trim(s) { return String(s == null ? "" : s).replace(/^\s+|\s+$/g, ""); }

  // ---------------------------------------------------------------- 위 만세력의 계산 결과 읽기

  function getChart() {
    try {
      if (window.SiuChart && typeof window.SiuChart.get === "function") return window.SiuChart.get();
    } catch (e) { /* 무시 */ }
    return null;
  }
  function getDates() {
    try {
      if (window.SiuChart && typeof window.SiuChart.dates === "function") return window.SiuChart.dates();
    } catch (e) { /* 무시 */ }
    return null;
  }
  function koName(map, key, fallback) {
    try {
      var N = window.SiuI18n && window.SiuI18n.NAMES;
      if (N && N[map] && N[map][key] !== undefined) return N[map][key];
    } catch (e) { /* 무시 */ }
    return fallback;
  }
  function tzLabel() {
    if (tzSelect && tzSelect.options && tzSelect.selectedIndex >= 0) {
      return trim(tzSelect.options[tzSelect.selectedIndex].textContent || tzSelect.options[tzSelect.selectedIndex].text || "");
    }
    return "";
  }

  // 계산 결과를 화면 요약·접수 항목으로 정리한다. 계산 전이면 has=false.
  function readSummary() {
    var chart = getChart(), dates = getDates();
    if (!chart || !chart.pillars || !chart.input) return { has: false };

    var i = chart.input, p = chart.pillars;
    var gender = i.gender === "male" ? "남성" : i.gender === "female" ? "여성" : "";
    var basis = "양력";
    var dateStr = "";
    if (dates && dates.basis === "lunar" && dates.lunar) {
      basis = dates.lunar.leap ? "음력 윤달" : "음력";
      dateStr = dates.lunar.year + "-" + pad2(dates.lunar.month) + "-" + pad2(dates.lunar.day);
    } else if (dates && dates.solar) {
      dateStr = dates.solar.year + "-" + pad2(dates.solar.month) + "-" + pad2(dates.solar.day);
    } else {
      dateStr = i.year + "-" + pad2(i.month) + "-" + pad2(i.day);
    }
    var timeStr = i.hourUnknown ? "모름" : pad2(i.hour) + ":" + pad2(i.minute);
    var tz = tzLabel();

    var pillars = "년주 " + (p.year ? p.year.han : "—") +
      " · 월주 " + (p.month ? p.month.han : "—") +
      " · 일주 " + (p.day ? p.day.han : "—") +
      " · 시주 " + (p.hour ? p.hour.han : "없음(시간 모름)");

    // 사주 한 줄 요약: 일간 · 월지(계절·오행) · 오행 개수(보이는 글자 기준)
    var summary = "";
    try {
      var dm = chart.dayMaster;
      var order = ["wood", "fire", "earth", "metal", "water"];
      var han = { wood: "木", fire: "火", earth: "土", metal: "金", water: "水" };
      var dmHan = han[dm.element] || dm.element;
      var season = koName("seasonKo", chart.season.name, chart.season.name);
      var sHan = han[chart.season.element] || chart.season.element;
      var vis = chart.elements && chart.elements.visible || {};
      var counts = order.map(function (e) { return han[e] + (vis[e] || 0); }).join(" ");
      summary = "일간 " + dm.han + dmHan + (dm.yang ? "(양)" : "(음)") +
        " · " + p.month.branchHan + "월(" + season + "·" + sHan + ")" +
        " · 오행 " + counts + (i.hourUnknown ? " · 시주 모름" : "");
    } catch (e) {
      summary = "";
    }

    return { has: true, gender: gender, basis: basis, date: dateStr, time: timeStr, tz: tz,
      pillars: pillars, summary: summary || "—" };
  }

  // ---------------------------------------------------------------- 이메일 검사 (오타 방지)

  var KNOWN = {};
  ("gmail.com googlemail.com naver.com daum.net hanmail.net kakao.com hotmail.com outlook.com " +
   "live.com msn.com icloud.com me.com yahoo.com yahoo.co.kr nate.com dreamwiz.com hanmir.com chol.com " +
   "kornet.net freechal.com empal.com hanafos.com proton.me protonmail.com gmx.com mail.com aol.com hey.com " +
   "qq.com 163.com").split(" ").forEach(function (d) { KNOWN[d] = true; });
  var KNOWN_LIST = Object.keys(KNOWN);

  var BASES = {
    gmail: "gmail.com", naver: "naver.com", daum: "daum.net", hanmail: "hanmail.net", kakao: "kakao.com",
    hotmail: "hotmail.com", outlook: "outlook.com", icloud: "icloud.com", nate: "nate.com", yahoo: "yahoo.com",
    dreamwiz: "dreamwiz.com", hanmir: "hanmir.com"
  };

  var FIX = {
    "gamil.com": "gmail.com", "gmial.com": "gmail.com", "gmali.com": "gmail.com", "gmai.com": "gmail.com",
    "gmails.com": "gmail.com", "gmail.con": "gmail.com", "gmail.cm": "gmail.com", "gmail.co": "gmail.com",
    "gmail.co.kr": "gmail.com", "gmail.comm": "gmail.com", "gmail.c0m": "gmail.com", "gmail.vom": "gmail.com",
    "navre.com": "naver.com", "nvaer.com": "naver.com", "navar.com": "naver.com", "naver.con": "naver.com",
    "naver.cm": "naver.com", "naver.co": "naver.com", "naver.co.kr": "naver.com", "naver.net": "naver.com",
    "naver.comm": "naver.com",
    "hanmial.net": "hanmail.net", "hanmial.com": "hanmail.net", "hamail.net": "hanmail.net",
    "hanmal.net": "hanmail.net", "hanmail.com": "hanmail.net", "hanmail.con": "hanmail.net",
    "hanmail.cm": "hanmail.net", "hanmail.co": "hanmail.net", "hanmail.co.kr": "hanmail.net",
    "hanmial.co.kr": "hanmail.net",
    "daum.com": "daum.net", "daum.con": "daum.net", "daum.cm": "daum.net", "daum.co.kr": "daum.net",
    "damu.net": "daum.net",
    "hotmial.com": "hotmail.com", "hotmail.con": "hotmail.com", "hotmail.cm": "hotmail.com",
    "hotmail.co.kr": "hotmail.com",
    "outlok.com": "outlook.com", "outloook.com": "outlook.com",
    "kakao.con": "kakao.com", "kakao.cm": "kakao.com", "kakao.co.kr": "kakao.com",
    "nate.con": "nate.com", "nate.cm": "nate.com", "nate.co.kr": "nate.com",
    "icloud.con": "icloud.com", "icloud.cm": "icloud.com",
    "yahoo.con": "yahoo.com", "yahoo.cm": "yahoo.com"
  };

  var COM_TYPO = { con: 1, cm: 1, comm: 1, cmo: 1, vom: 1, c0m: 1, coml: 1, xom: 1 };

  function lev(a, b) {
    var m = a.length, n = b.length, i, j, prev = [], cur;
    if (!m) return n;
    if (!n) return m;
    for (j = 0; j <= n; j++) prev[j] = j;
    for (i = 1; i <= m; i++) {
      cur = [i];
      for (j = 1; j <= n; j++) {
        var cost = a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1;
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      }
      prev = cur;
    }
    return prev[n];
  }

  function lookDomain(domain) {
    if (KNOWN[domain]) return { state: "ok" };
    if (FIX[domain]) return { state: "typo", to: FIX[domain] };

    var lastDot = domain.lastIndexOf(".");
    if (lastDot < 0) {
      if (BASES[domain]) return { state: "typo", to: BASES[domain] };
      return { state: "caution" };
    }

    var head = domain.slice(0, lastDot), tld = domain.slice(lastDot + 1);

    if (COM_TYPO[tld]) return { state: "typo", to: head + ".com" };
    if (tld === "co" && (BASES[head] || KNOWN[head + ".com"])) return { state: "typo", to: head + ".com" };

    if (domain.slice(-6) === ".co.kr") {
      var base = domain.slice(0, -6);
      if (BASES[base]) return { state: "typo", to: BASES[base] };
      return { state: "caution" };
    }

    var best = null, bestD = 99;
    for (var i = 0; i < KNOWN_LIST.length; i++) {
      var d = lev(domain, KNOWN_LIST[i]);
      if (d < bestD) { bestD = d; best = KNOWN_LIST[i]; }
    }
    if (best && ((domain.length >= 10 && bestD <= 2) || (domain.length >= 8 && bestD <= 1))) {
      return { state: "soft", to: best };
    }
    return { state: "caution" };
  }

  function analyzeCore(s) {
    var at = s.indexOf("@");
    var lastAt = s.lastIndexOf("@");
    if (at < 0) return { state: "error", message: "이메일 형식이 아니에요. 골뱅이(@)와 도메인을 넣어 주세요. 예: hong1984@naver.com" };
    if (at !== lastAt) return { state: "error", message: "골뱅이(@)가 두 개 들어 있어요. 하나만 남겨 주세요." };

    var localRaw = s.slice(0, at), domRaw = s.slice(at + 1);
    if (!localRaw || !domRaw) return { state: "error", message: "이메일 형식이 아니에요. 예: hong1984@naver.com" };

    var local = localRaw.toLowerCase(), domain = domRaw.toLowerCase();

    if (!/^[a-z0-9._%+-]+$/.test(local) || local.charAt(0) === "." || local.charAt(local.length - 1) === "." || local.indexOf("..") >= 0) {
      return { state: "error", message: "아이디 부분에 쓸 수 없는 글자가 있어요. 영문·숫자·점(.)·하이픈(-)·밑줄(_)만 써 주세요." };
    }

    if (domain.indexOf(".") < 0) {
      if (BASES[domain]) {
        var full0 = local + "@" + BASES[domain];
        return {
          state: "typo", value: full0,
          message: "도메인이 덜 적힌 것 같아요. 혹시 \"" + BASES[domain] + "\"인가요?",
          suggestions: [{ label: BASES[domain] + " 으로 고치기", value: full0 }]
        };
      }
      return { state: "error", message: "도메인이 완성되지 않았어요. 점(.) 뒤에 gmail.com처럼 적어 주세요." };
    }

    if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(domain) || domain.indexOf("..") >= 0 || domain.charAt(0) === "-") {
      return { state: "error", message: "도메인 형식이 올바르지 않아요. 점(.)과 영문으로 다시 적어 주세요." };
    }

    var labels = domain.split(".");
    for (var i = 0; i < labels.length; i++) {
      var lb = labels[i];
      if (!lb || lb.length > 63 || lb.charAt(0) === "-" || lb.charAt(lb.length - 1) === "-") {
        return { state: "error", message: "도메인 형식이 올바르지 않아요. 점(.)과 영문으로 다시 적어 주세요." };
      }
    }

    var tld = labels[labels.length - 1];
    if (!/^[a-z]{2,}$/.test(tld)) {
      return { state: "error", message: "이메일 형식이 아니에요. 도메인 끝이 .com·.net처럼 영문으로 끝나야 합니다." };
    }

    var value = local + "@" + domain;
    var look = lookDomain(domain);

    if (look.state === "ok") return { state: "ok", value: value };

    if (look.state === "typo") {
      return {
        state: "typo", value: value,
        message: "오타로 보여요. 혹시 \"" + look.to + "\"인가요? 제안을 누르면 바로 고칩니다.",
        suggestions: [{ label: look.to + " 으로 고치기", value: local + "@" + look.to }]
      };
    }

    if (look.state === "soft") {
      return {
        state: "soft", value: value,
        message: "비슷한 도메인이 있어요: \"" + look.to + "\". 오타가 아닌지 한 번 더 확인해 주세요.",
        suggestions: [{ label: look.to + " 으로 고치기", value: local + "@" + look.to }]
      };
    }

    return { state: "caution", value: value, message: "처음 보는 도메인이에요. 오타가 아닌지 한 번 더 확인해 주세요." };
  }

  function analyzeEmail(raw) {
    var s = String(raw == null ? "" : raw);
    try { s = s.normalize("NFKC"); } catch (e) { /* 무시 */ }
    s = trim(s);

    if (!s) return { state: "empty", message: "" };

    if (/[ㄱ-ㅎㅏ-ㅣ가-힣]/.test(s)) {
      return { state: "error", message: "한글이 섞여 있어요. 한/영 키를 영문으로 바꿔 다시 입력해 주세요." };
    }

    if (/\s/.test(s)) {
      var cleaned = s.replace(/\s+/g, "");
      var sub = analyzeCore(cleaned);
      var sugs = [];
      if (sub.state !== "error") {
        sugs = (sub.suggestions && sub.suggestions.length)
          ? sub.suggestions
          : [{ label: "공백을 뺀 주소로 고치기", value: sub.value || cleaned }];
      }
      return { state: "error", message: "주소 안에 공백이 들어 있어요. 공백을 빼고 다시 적어 주세요.", suggestions: sugs };
    }

    if (/[;,]/.test(s)) {
      var dotted = s.replace(/[;,]/g, ".");
      var sub2 = analyzeCore(dotted);
      var sugs2 = [];
      if (sub2.state !== "error") {
        sugs2 = (sub2.suggestions && sub2.suggestions.length)
          ? sub2.suggestions
          : [{ label: "점(.)으로 고친 주소 쓰기", value: sub2.value || dotted }];
      }
      return { state: "error", message: "쉼표가 들어 있어요. 이메일 주소에서는 점(.)을 써 주세요.", suggestions: sugs2 };
    }

    return analyzeCore(s);
  }

  // ---------------------------------------------------------------- 화면 반영

  function paint(el, base, text, cls) {
    if (!el) return;
    el.textContent = text || "";
    el.className = base + (cls ? " " + cls : "");
    el.hidden = !text;
  }

  var state = { canSubmit: false, src: { has: false }, a: null };
  var lastSig = null;

  function setText(el, v) { if (el) el.textContent = v; }

  function render() {
    var src = readSummary();
    state.src = src;

    // 같은 상태로 다시 그리지 않는다. (입력칸 blur의 change가 제안 버튼을 갈아 치워 클릭을 삼키는 것을 막는다)
    var sig = [email1.value, consentBox.checked ? "1" : "0", nameInput.value,
      src.has ? "1" : "0", src.gender, src.basis, src.date, src.time, src.tz, src.pillars, src.summary].join("\u0001");
    if (sig === lastSig) return;
    lastSig = sig;

    // 읽기 전용 사주 요약
    if (sourceBox) sourceBox.classList.toggle("is-missing", !src.has);
    if (src.has) {
      setText(sfGender, src.gender || "미선택");
      setText(sfBasis, src.basis);
      setText(sfDate, src.date);
      setText(sfTime, src.time);
      setText(sfTz, src.tz || "—");
      setText(sfPillars, src.pillars);
      setText(sfSummary, src.summary);
      if (sourceText) {
        sourceText.textContent = "위 무료 만세력에서 계산된 사주입니다. 입력을 바꾸면 이 요약도 바로 바뀝니다.";
        sourceText.hidden = true;
      }
    } else {
      setText(sfGender, "—"); setText(sfBasis, "—"); setText(sfDate, "—"); setText(sfTime, "—");
      setText(sfTz, "—"); setText(sfPillars, "—"); setText(sfSummary, "—");
      if (sourceText) {
        sourceText.textContent = "먼저 위 무료 만세력에서 생년월일시를 입력해 주세요.";
        sourceText.hidden = false;
      }
    }

    var a = analyzeEmail(email1.value);
    state.a = a;

    var msgCls = "";
    if (a.state === "error" || a.state === "typo") msgCls = "is-error";
    else if (a.state === "soft" || a.state === "caution") msgCls = "is-warn";
    else if (a.state === "ok") msgCls = "is-ok";
    var msgText = a.message || (a.state === "ok" ? "주소 형식과 도메인을 확인했습니다." : "");
    paint(emailMsg, "op-msg", msgText, msgCls);

    // 오타 제안 버튼 (자동 수정 금지 — 누를 때만 교정)
    if (suggestBox) {
      suggestBox.innerHTML = "";
      var sugs = a.suggestions || [];
      suggestBox.hidden = !sugs.length;
      sugs.forEach(function (sg) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "op-suggest-btn";
        b.textContent = sg.label;
        b.addEventListener("click", function () { applySuggestion(sg.value); });
        suggestBox.appendChild(b);
      });
    }

    // 큰 글씨 확인 상자
    var validForm = !!a.value && (a.state === "ok" || a.state === "caution" || a.state === "soft" || a.state === "typo");
    if (bigBox && bigEmail) {
      if (validForm) {
        var parts = a.value.split("@");
        bigBox.hidden = false;
        bigBox.classList.toggle("is-typo", a.state === "typo");
        bigEmail.textContent = "";
        bigEmail.appendChild(document.createTextNode(parts[0] + " "));
        var atSpan = document.createElement("span");
        atSpan.className = "order-big-at";
        atSpan.textContent = "@";
        bigEmail.appendChild(atSpan);
        bigEmail.appendChild(document.createTextNode(" " + parts[1]));
      } else {
        bigBox.hidden = true;
        bigEmail.textContent = "";
      }
    }

    var name = trim(nameInput.value);
    var emailOk = (a.state === "ok" || a.state === "caution" || a.state === "soft");
    var canSubmit = !!(src.has && name && emailOk && consentBox.checked);

    submitBtn.disabled = !canSubmit;

    var hint = "";
    if (!src.has) hint = "위 무료 만세력에서 생년월일시를 입력하면 신청 버튼이 켜집니다.";
    else if (!name) hint = "리포트 표지에 적을 이름을 입력하면 신청 버튼이 켜집니다.";
    else if (a.state === "empty") hint = "받을 이메일을 입력하면 신청 버튼이 켜집니다.";
    else if (a.state === "error") hint = "받을 이메일을 확인한 뒤 다시 적어 주세요.";
    else if (a.state === "typo") hint = "오타 제안을 누르거나 주소를 고치면 신청 버튼이 켜집니다.";
    else if (!consentBox.checked) hint = "'개인정보 90일 보관 후 파기 동의'에 체크하면 신청 버튼이 켜집니다.";
    else hint = "";

    if (applyState) {
      applyState.textContent = hint;
      applyState.hidden = !hint;
    }

    state.canSubmit = canSubmit;
  }

  function applySuggestion(value) {
    email1.value = value;
    if (applyError) applyError.hidden = true;
    render();
    try { email1.focus(); } catch (e) { /* 무시 */ }
  }

  // 도메인 버튼: 누르면 골뱅이(@) 뒤의 도메인을 그 도메인으로 바꾼다.
  function applyDomain(domain) {
    var raw = trim(email1.value);
    var at = raw.indexOf("@");
    var local = trim(at >= 0 ? raw.slice(0, at) : raw).replace(/\s+/g, "");
    email1.value = local ? (local + "@" + domain) : ("@" + domain);
    if (applyError) applyError.hidden = true;
    render();
    try { email1.focus(); } catch (e) { /* 무시 */ }
  }

  $$(".op-domain-btn", root).forEach(function (b) {
    b.addEventListener("click", function () { applyDomain(b.getAttribute("data-domain")); });
  });

  // ---------------------------------------------------------------- Google Form 숨은 제출

  var sinkSeq = 0;

  function submitGoogleForm(action, pairs, cb) {
    sinkSeq += 1;
    var iframeName = "gf-sink-" + sinkSeq + "-" + new Date().getTime();
    var iframe = document.createElement("iframe");
    iframe.name = iframeName;
    iframe.id = iframeName;
    iframe.title = "Google Forms 접수";
    iframe.setAttribute("aria-hidden", "true");
    iframe.tabIndex = -1;
    iframe.style.display = "none";
    document.body.appendChild(iframe);

    var gf = document.createElement("form");
    gf.method = "POST";
    gf.action = action;
    gf.target = iframeName;
    gf.acceptCharset = "UTF-8";
    gf.style.display = "none";
    pairs.forEach(function (pair) {
      if (pair[1] === undefined || pair[1] === null) return;
      var inp = document.createElement("input");
      inp.type = "hidden";
      inp.name = pair[0];
      inp.value = String(pair[1]);
      gf.appendChild(inp);
    });
    document.body.appendChild(gf);

    var finished = false, timer = null;
    function finish() {
      if (finished) return;
      finished = true;
      if (timer) clearTimeout(timer);
      try { cb(true); } catch (e) { /* 무시 */ }
      // Google 응답이 끝날 시간을 넉넉히 둔 뒤 숨은 요소를 치운다.
      setTimeout(function () {
        try { if (gf.parentNode) gf.parentNode.removeChild(gf); } catch (e) { /* 무시 */ }
        try { if (iframe.parentNode) iframe.parentNode.removeChild(iframe); } catch (e) { /* 무시 */ }
      }, 60000);
    }
    iframe.addEventListener("load", function () { setTimeout(finish, 250); });
    timer = setTimeout(finish, 8000);
    try { gf.submit(); } catch (e) { finish(); }
  }

  // ---------------------------------------------------------------- 신청 제출

  var applying = false, applied = false;

  function showApplyError(msg) {
    if (!applyError) return;
    applyError.textContent = msg || "";
    applyError.hidden = !msg;
  }

  function buildAppPairs(src, name, mail) {
    return [
      [APP_FORM.entry.name, name],
      [APP_FORM.entry.email, mail],
      [APP_FORM.entry.gender, src.gender],
      [APP_FORM.entry.basis, src.basis],
      [APP_FORM.entry.date, src.date],
      [APP_FORM.entry.time, src.time],
      [APP_FORM.entry.tz, src.tz],
      [APP_FORM.entry.pillars, src.pillars],
      [APP_FORM.entry.summary, src.summary],
      [APP_FORM.entry.consent, APP_FORM.consentValue],
      [APP_FORM.entry.path, "siumyeongri.com/ko/ 무료 신청 폼"]
    ];
  }

  // 신청 완료 카드: 4기둥 · 키워드 3개 · 입력값 복창 (서버 호출 없이 이미 계산된 결과만 쓴다)
  function fillSummary(src, name, mail) {
    var pl = $("op-sum-pillars"), kw = $("op-sum-keywords"), echo = $("op-sum-echo");
    var chart = getChart();
    if (pl) {
      pl.innerHTML = "";
      var P = chart && chart.pillars || {};
      [["시주", "hour"], ["일주", "day"], ["월주", "month"], ["년주", "year"]].forEach(function (x) {
        var li = document.createElement("li");
        var v = P[x[1]] ? P[x[1]].han : "—";
        li.textContent = x[0] + " " + v;
        pl.appendChild(li);
      });
    }
    if (kw) {
      var words = [];
      try {
        var han = { wood: "木(나무)", fire: "火(불)", earth: "土(흙)", metal: "金(쇠)", water: "水(물)" };
        words.push("일간 " + chart.dayMaster.han + (chart.dayMaster.yang ? " 양" : " 음"));
        words.push("태어난 계절 " + koName("seasonKo", chart.season.name, chart.season.name));
        var vis = chart.elements && chart.elements.visible || {}, top = null;
        Object.keys(han).forEach(function (e) { if (top === null || (vis[e] || 0) > (vis[top] || 0)) top = e; });
        words.push("가장 많은 오행 " + han[top]);
      } catch (e) { words = []; }
      kw.textContent = words.length ? "핵심 키워드: " + words.join(" · ") : "";
    }
    if (echo) {
      echo.textContent = "입력하신 내용: " + name + " · " + mail + " · " + (src.gender || "") + " " +
        src.basis + " " + src.date + " " + src.time + " — 맞는지 확인해 주세요.";
    }
  }

  function showDone(src, name, mail) {
    applied = true;
    applying = false;
    showApplyError("");
    if (doneMsg) {
      doneMsg.innerHTML = "";
      var strong = document.createElement("strong");
      strong.textContent = name;
      doneMsg.appendChild(strong);
      doneMsg.appendChild(document.createTextNode(
        "님 · " + (src.gender || "") + " · " + src.basis + " " + src.date + " " + src.time +
        " · " + src.pillars + " 사주로 19쪽 리포트를 만들어 보내드릴게요."));
    }
    if (doneEmail) doneEmail.textContent = mail;
    fillSummary(src, name, mail);
    applyForm.hidden = true;
    if (doneBox) {
      doneBox.hidden = false;
      try { doneBox.scrollIntoView({ block: "center", behavior: "smooth" }); } catch (e) { /* 무시 */ }
    }
  }

  applyForm.addEventListener("submit", function (ev) {
    ev.preventDefault();
    if (applying || applied) return;
    render();
    if (!state.canSubmit) { render(); return; }
    if (applyError) applyError.hidden = true;

    var src = state.src;
    var name = trim(nameInput.value).replace(/\s+/g, " ").slice(0, 20);
    var mail = state.a.value;
    if (!name) { showApplyError("리포트 표지에 적을 이름을 입력해 주세요."); return; }
    if (!mail) { showApplyError("받을 이메일을 입력해 주세요."); return; }
    if (!consentBox.checked) { showApplyError("개인정보 90일 보관 후 파기에 동의해 주세요."); return; }

    applying = true;
    submitBtn.disabled = true;
    // 측정: 접수 시도 한 번. 이름·메일·사주는 넘기지 않는다(analytics.js는 placement 토큰만 통과시킨다).
    if (window.SiuAnalytics) window.SiuAnalytics.track("form_submit", { placement: "order_prep" });
    submitGoogleForm(APP_FORM.action, buildAppPairs(src, name, mail), function () {
      showDone(src, name, mail);
    });
  });

  // ---------------------------------------------------------------- 한줄평 후기

  function renderReview() {
    if (!rvForm) return;
    var text = trim(rvText ? rvText.value : "");
    if (rvSubmit) rvSubmit.disabled = !text;
  }

  if (rvForm) {
    if (rvText) {
      rvText.addEventListener("input", function () {
        if (rvError) rvError.hidden = true;
        renderReview();
      });
    }
    rvForm.addEventListener("submit", function (ev) {
      ev.preventDefault();
      if (!rvText) return;
      var text = trim(rvText.value).replace(/\s+/g, " ").slice(0, 200);
      var nick = trim(rvNick ? rvNick.value : "").replace(/\s+/g, " ").slice(0, 20);
      if (!text) {
        if (rvError) { rvError.textContent = "한줄평을 한 줄만 적어 주세요."; rvError.hidden = false; }
        return;
      }
      var pairs = [[REVIEW_FORM.entry.nick, nick], [REVIEW_FORM.entry.text, text]];
      if (rvConsent && rvConsent.checked) pairs.push([REVIEW_FORM.entry.consent, REVIEW_FORM.consentValue]);

      if (rvSubmit) rvSubmit.disabled = true;
      submitGoogleForm(REVIEW_FORM.action, pairs, function () {
        if (rvError) rvError.hidden = true;
        if (rvNick) rvNick.value = "";
        if (rvText) rvText.value = "";
        if (rvConsent) rvConsent.checked = false; // 제출 뒤에도 기본은 미체크(명시적 동의는 다음 후기에서 다시 받는다)
        if (rvSubmit) rvSubmit.hidden = true;
        if (rvDone) rvDone.hidden = false;
        try { if (rvDone) rvDone.scrollIntoView({ block: "nearest", behavior: "smooth" }); } catch (e) { /* 무시 */ }
      });
    });
    renderReview();
  }

  // ---------------------------------------------------------------- 입력 연결

  function onEmail1() {
    if (applyError) applyError.hidden = true;
    render();
  }

  email1.addEventListener("input", onEmail1);
  email1.addEventListener("change", onEmail1);
  email1.addEventListener("blur", function () {
    // 대소문자만 정리하지 않고, 검사만 다시 한다(입력칸 글자는 바꾸지 않는다).
    render();
  });

  nameInput.addEventListener("input", function () {
    if (applyError) applyError.hidden = true;
    render();
  });

  consentBox.addEventListener("change", function () {
    if (applyError) applyError.hidden = true;
    render();
  });

  // 위 만세력 입력이 바뀌면(양력/음력·윤달·생년월일·출생시간 모름·성별·시간대) 사주 요약도 다시 읽는다.
  if (chartForm) {
    ["input", "change"].forEach(function (evt) {
      chartForm.addEventListener(evt, function () { render(); });
    });
    chartForm.addEventListener("submit", function () {
      render();
      setTimeout(render, 0);
    });
  }
  // 물상→/ko/ 자동 전달처럼 다른 스크립트가 submit을 보낸 뒤에도 다시 읽는다.
  if (tzSelect) tzSelect.addEventListener("change", render);
  window.addEventListener("load", render);
  setTimeout(render, 0);

  render();

  // 디버그·검사용(화면에는 쓰지 않는다)
  window.SiuEmailGuard = {
    render: render,
    analyze: analyzeEmail,
    summary: function () { return readSummary(); },
    // 테스트에서 같은 항목으로 Google Form에 직접 보낼 때 쓴다(화면에는 노출하지 않는다).
    _forms: { app: APP_FORM, review: REVIEW_FORM }
  };
})();
