/* ============================================================================
   시우명리 — /ko/order/ 주문서 (1 샘플 → 2 대화형 입력 → 3 확인 → 4 복사 · 리틀리 결제)

   개인정보: 입력값은 이 탭의 sessionStorage(DRAFT_KEY)에만 둔다. 주소·측정 이벤트에는 싣지 않는다.
   무료 사주(/ko/) · 단비 · 일진에서 넘어온 값(PREFILL_KEY)은 읽자마자 지우고 주문서에 옮긴다.
   주문 정보 글(orderText)의 모양은 자동 발송 쪽 해석기와 맞춘 약속이다. 줄 이름·순서를 바꾸지 않는다.
   ========================================================================== */
(function (global) {
  "use strict";

  // ------------------------------------------------------------------ 순수 함수 (Node 테스트에서도 쓴다)
  var L = global.KoreanLunar, S = global.Saju;

  // 리포트 쪽수·가격은 여기 한 곳에서만 정한다. build/make_ko_page.js가 읽어 /ko/·/ko/order/에 넣는다.
  // 손님에게 보이는 쪽수는 개인별 맞춤 15~19쪽(PAGE_RANGE). PAGES는 샘플·생성기 기준 쪽수다.
  var PAGES = 16, PAGE_RANGE = "15~19", PRICE = 15000;

  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function oneLine(s, max) {
    return String(s == null ? "" : s).replace(/[\u0000-\u001f\u007f\u2028\u2029\[\]]+/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
  }
  function parseDate(raw) {
    var d = String(raw || "").replace(/\D/g, "");
    if (d.length !== 8) return null;
    return { y: +d.slice(0, 4), m: +d.slice(4, 6), d: +d.slice(6, 8), iso: d.slice(0, 4) + "-" + d.slice(4, 6) + "-" + d.slice(6, 8) };
  }
  // 오류가 없으면 "" · 있으면 화면에 그대로 보여 줄 문장
  function dateError(raw, cal, leap, today) {
    var p = parseDate(raw);
    if (!p) return "생년월일 8자리를 넣어 주세요. 예: 19900615";
    if (p.m < 1 || p.m > 12) return "월은 01~12로 넣어 주세요. 예: 19900615";
    var solar;
    if (cal === "음력") {
      if (p.y < L.FIRST || p.y > L.LAST) return "음력은 1900~2050년만 됩니다.";
      if (leap && L.leapMonth(p.y) !== p.m) return p.y + "년 " + p.m + "월에는 윤달이 없어요.";
      solar = L.lunarToSolar(p.y, p.m, p.d, !!leap);
      if (!solar || p.d < 1 || p.d > L.monthLength(p.y, p.m, !!leap)) return "그 음력 날짜는 없어요. 일을 다시 확인해 주세요.";
      solar = Date.UTC(solar.year, solar.month - 1, solar.day);
    } else {
      if (p.y < 1900) return "1900년 이후 날짜로 넣어 주세요.";
      if (p.d < 1 || p.d > new Date(Date.UTC(p.y, p.m, 0)).getUTCDate()) return "그 달에는 그런 날이 없어요. 일을 다시 확인해 주세요.";
      solar = Date.UTC(p.y, p.m - 1, p.d);
    }
    if (solar > (today || Date.now() + 9 * 3600000)) return "아직 오지 않은 날짜예요. 연도를 다시 확인해 주세요.";
    return "";
  }
  function hasLeap(raw) { var p = parseDate(raw); return !!(p && p.y >= L.FIRST && p.y <= L.LAST && L.leapMonth(p.y) === p.m); }
  function emailOk(s) { return /^[A-Za-z0-9._%+\-]+@[A-Za-z0-9](?:[A-Za-z0-9\-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9\-]+)*\.[A-Za-z]{2,}$/.test(s) && s.indexOf("..") < 0; }
  var TYPO = { "gmial.com": "gmail.com", "gmai.com": "gmail.com", "gmail.co": "gmail.com", "gamil.com": "gmail.com", "gmail.con": "gmail.com",
    "naver.con": "naver.com", "naver.co": "naver.com", "navar.com": "naver.com", "nave.com": "naver.com", "never.com": "naver.com",
    "hanmail.com": "hanmail.net", "daum.com": "daum.net", "kakao.co": "kakao.com" };
  function emailFix(s) { var p = String(s).split("@"); return p.length === 2 && TYPO[p[1].toLowerCase()] ? p[0] + "@" + TYPO[p[1].toLowerCase()] : ""; }

  // 서머타임이 시작된 날처럼 시계에 없던 시각이면 그 까닭을 돌려준다(한국 출생 기준).
  function timeError(d) {
    if (d.time === "모름" || !d.time || !S) return "";
    var p = parseDate(d.date); if (!p) return "";
    var s = { year: p.y, month: p.m, day: p.d };
    if (d.cal === "음력") s = L.lunarToSolar(p.y, p.m, p.d, !!d.leap);
    if (!s) return "";
    try {
      S.compute({ year: s.year, month: s.month, day: s.day, hour: +d.time.slice(0, 2), minute: +d.time.slice(3, 5), hourUnknown: false, tz: 9, gender: d.gender === "남성" ? "male" : "female" });
    } catch (e) {
      if (e && e.code === "DST_NONEXISTENT") return "그날은 서머타임이 시작되어 그 시각이 시계에 없었어요. 시각을 다시 확인해 주세요.";
    }
    return "";
  }

  function orderText(d) {
    return ["[시우명리 주문정보 v1]",
      "이름: " + oneLine(d.name, 20),
      "성별: " + d.gender,
      "달력: " + (d.cal === "음력" ? (d.leap ? "음력(윤달)" : "음력") : "양력"),
      "생년월일: " + parseDate(d.date).iso,
      "출생시각: " + d.time,
      "이메일: " + d.email,
      "고민: " + oneLine(d.worry, 30),
      "일형태: " + oneLine(d.work, 30),
      "궁금한장: " + oneLine(d.chapter, 30),
      "[끝]"].join("\n");
  }

  // 무료 사주에서 넘어온 값 → 주문서 값. 확실한 것만 옮긴다.
  function fromPrefill(p) {
    if (!p || p.v !== 1) return null;
    var o = {};
    if (p.g === "f") o.gender = "여성"; else if (p.g === "m") o.gender = "남성";
    var cal = p.b === "l" ? "음력" : p.b === "s" ? "양력" : "", leap = p.lp === 1;
    if (cal && !dateError(p.d, cal, leap)) { o.cal = cal; o.date = parseDate(p.d).iso; o.leap = leap; }
    if (o.date) {
      if (p.u === 1) o.time = "모름";
      else if (/^([01]\d|2[0-3]):[0-5]\d$/.test(String(p.t || ""))) o.time = p.t;
    }
    if (p.z !== undefined && p.z !== null && String(p.z) !== "9") o.abroad = true;
    if (p.n) { var n = oneLine(p.n, 20); if (n) o.name = n; }
    return o.date || o.gender ? o : null;
  }

  // 한 가지라도 비었거나 어긋나면 그 항목 이름을 돌려준다(없으면 "").
  function firstMissing(d) {
    if (!oneLine(d.name, 20)) return "name";
    if (d.cal !== "양력" && d.cal !== "음력") return "cal";
    if (dateError(d.date, d.cal, d.leap)) return "date";
    if (d.cal === "음력" && hasLeap(d.date) && d.leap === undefined) return "leap";
    if (d.time !== "모름" && !/^([01]\d|2[0-3]):[0-5]\d$/.test(d.time || "")) return "time";
    if (timeError(d)) return "time";
    if (d.gender !== "여성" && d.gender !== "남성") return "gender";
    if (!emailOk(d.email || "")) return "email";
    return "";
  }

  // 물상 등에서 '#saju=…'(base64url JSON)로 넘어온 값. 읽자마자 주소에서 지운다.
  function fromHash(hash) {
    var m = /^#saju=([A-Za-z0-9_-]+)$/.exec(hash || "");
    if (!m) return null;
    try {
      var b = m[1].replace(/-/g, "+").replace(/_/g, "/");
      while (b.length % 4) b += "=";
      return JSON.parse(decodeURIComponent(escape(global.atob(b))));
    } catch (e) { return null; }
  }

  global.SiuOrder = { PAGES: PAGES, PAGE_RANGE: PAGE_RANGE, PRICE: PRICE,orderText: orderText, dateError: dateError, emailOk: emailOk, emailFix: emailFix, fromPrefill: fromPrefill, fromHash: fromHash, firstMissing: firstMissing, timeError: timeError, oneLine: oneLine };
  if (!global.document || !global.document.getElementById("od-chat")) return;

  // ------------------------------------------------------------------ 화면
  var doc = global.document;
  var $ = function (id) { return doc.getElementById(id); };
  var DRAFT_KEY = "siumyeongri.order.draft", PREFILL_KEY = "siumyeongri.saju.prefill";
  var A = global.SiuAnalytics;
  function track(name, placement) { if (A) A.track(name, placement ? { placement: placement } : {}); }

  var CHOICES = {
    worry: ["일·이직", "돈", "연애·결혼", "가족·관계", "공부·시험", "건강·쉼"],
    work: ["직장인", "자영업·사업", "프리랜서", "학생", "구직·휴직", "살림·육아"],
    chapter: ["성격", "용신", "일과 돈", "인연", "2027년 열두 달", "10년 대운"]
  };
  var OPTIONAL = { worry: 1, work: 1, chapter: 1 };

  function store(k, v) { try { if (v === null) global.sessionStorage.removeItem(k); else global.sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* 저장소가 막힌 앱에서는 이 화면이 떠 있는 동안만 유지 */ } }
  function load(k) { try { return JSON.parse(global.sessionStorage.getItem(k) || "null"); } catch (e) { return null; } }

  var draft = load(DRAFT_KEY) || {};
  var hashed = fromHash(global.location.hash);
  if (/^#saju=/.test(global.location.hash)) { try { global.history.replaceState(global.history.state, "", global.location.pathname + global.location.search); } catch (e) { /* 무시 */ } }
  var incoming = fromPrefill(hashed || load(PREFILL_KEY));
  store(PREFILL_KEY, null);
  if (incoming) {
    // 새로 넘어온 사주가 앞선 주문서보다 우선한다. 시각이 비어 왔으면 다시 묻는다.
    if (incoming.date) { delete draft.time; delete draft.leap; delete draft.abroad; }
    Object.keys(incoming).forEach(function (k) { draft[k] = incoming[k]; });
    draft.prefilled = true;
    store(DRAFT_KEY, draft);
  }
  var editing = "";      // 대화에서 '수정'을 누른 항목
  var step = 1;
  function save() { store(DRAFT_KEY, draft); }

  // -- 단계 이동: 주소는 바꾸지 않고 기록(history.state)에 단계 번호만 남긴다. 뒤로 가기는 앞 단계로 돌아온다.
  function show(n, focus) {
    step = n;
    Array.prototype.forEach.call(doc.querySelectorAll(".od-step"), function (el) { el.hidden = +el.getAttribute("data-step") !== n; });
    Array.prototype.forEach.call($("od-bar").children, function (el, i) { el.className = i < n ? "on" : ""; });
    $("od-bar").setAttribute("aria-valuenow", String(n));
    $("od-count").textContent = n + "/4";
    $("od-back").hidden = n === 1;
    $("od-sub").textContent = ["2027 사주 리포트", "주문서 쓰는 중", "확인하기", "결제하기"][n - 1];
    doc.body.setAttribute("data-step", String(n));
    if (n === 2) renderInput();
    if (n === 3) renderSummary();
    if (n === 4) { $("od-text").value = orderText(draft); $("od-copy-msg").textContent = ""; $("od-clear-msg").textContent = ""; markCopied(false); }
    if (n !== 2) global.scrollTo(0, 0);
    if (focus) { var h = $("od-h" + n); if (h && n !== 2) h.focus({ preventScroll: true }); }
  }
  function allowed(n) { return n <= 2 ? n : (firstMissing(draft) ? 2 : (n === 4 && !$("od-consent").checked ? 3 : n)); }
  function go(n) {
    n = allowed(n);
    if (n === step) { show(n, true); return; }
    try { global.history.pushState({ od: n }, ""); } catch (e) { /* 무시 */ }
    if (n > step) track("order_step", "step_" + n);
    show(n, true);
  }
  global.addEventListener("popstate", function (ev) { editing = ""; show(allowed(ev.state && ev.state.od || 1), true); });
  $("od-back").addEventListener("click", function () {
    if (global.history.state && global.history.state.od > 1) global.history.back(); else show(Math.max(1, step - 1), true);
  });

  // -- 1/4
  var swipe = $("od-swipe"), dots = $("od-dots").children;
  swipe.addEventListener("scroll", function () {
    var w = swipe.firstElementChild.offsetWidth + 12, at = Math.round(swipe.scrollLeft / w);
    if (swipe.scrollLeft + swipe.clientWidth >= swipe.scrollWidth - 4) at = dots.length - 1;
    Array.prototype.forEach.call(dots, function (d, i) { d.className = i === at ? "on" : ""; });
  }, { passive: true });
  swipe.addEventListener("keydown", function (ev) {
    if (ev.key !== "ArrowRight" && ev.key !== "ArrowLeft") return;
    ev.preventDefault();
    swipe.scrollBy({ left: (ev.key === "ArrowRight" ? 1 : -1) * (swipe.firstElementChild.offsetWidth + 12), behavior: "smooth" });
  });
  $("od-start").addEventListener("click", function () { track("order_start", "order_page"); go(2); });

  // -- 2/4 대화형
  function el(tag, cls, text) { var e = doc.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
  function fmtTime(t) {
    if (t === "모름") return "시각은 몰라요";
    var h = +t.slice(0, 2);
    return (h < 12 ? "오전 " : "오후 ") + (h % 12 || 12) + "시 " + (+t.slice(3)) + "분 (" + t + ")";
  }
  function fmtDate(d) { var p = parseDate(d); return p.y + "년 " + p.m + "월 " + p.d + "일"; }

  var QS = [
    { k: "name", q: "안녕하세요! 표지에 적을 이름을 알려 주세요.", a: function () { return draft.name; } },
    { k: "cal", q: function () { return draft.name + "님, 반가워요. 생일은 양력인가요, 음력인가요?"; }, chips: ["양력", "음력"], a: function () { return draft.cal; } },
    { k: "date", q: "생년월일 8자리를 적어 주세요.", a: function () { return fmtDate(draft.date); } },
    { k: "leap", when: function () { return draft.cal === "음력" && hasLeap(draft.date); }, q: "그해 그 달에는 윤달이 있었어요. 어느 쪽인가요?", chips: ["평달", "윤달"], a: function () { return draft.leap ? "윤달" : "평달"; } },
    { k: "time", q: "태어난 시각은요? 시계에 찍힌 그대로면 돼요.", a: function () { return fmtTime(draft.time); } },
    { k: "gender", q: "성별을 골라 주세요. 10년 흐름의 방향이 달라져요.", chips: ["여성", "남성"], a: function () { return draft.gender; } },
    { k: "email", q: "PDF를 받을 이메일을 적어 주세요.", a: function () { return draft.email; } },
    { k: "worry", q: "거의 다 됐어요. 요즘 가장 큰 고민은 뭐예요?", chips: CHOICES.worry, skip: 1, a: function () { return draft.worry || "건너뛰기"; } },
    { k: "work", q: "어떤 일을 하고 계세요?", chips: CHOICES.work, skip: 1, a: function () { return draft.work || "건너뛰기"; } },
    { k: "chapter", q: "가장 먼저 읽고 싶은 장은요?", chips: CHOICES.chapter, skip: 1, a: function () { return draft.chapter || "건너뛰기"; } }
  ];
  function answered(q) {
    if (OPTIONAL[q.k]) return draft[q.k] !== undefined;
    if (q.k === "date") return !!draft.date && !dateError(draft.date, draft.cal, draft.leap);
    if (q.k === "time") return !!draft.time && !timeError(draft);
    if (q.k === "email") return emailOk(draft.email || "");
    return draft[q.k] !== undefined && draft[q.k] !== "";
  }
  function active() { return QS.filter(function (q) { return !q.when || q.when(); }); }
  function current() {
    var list = active(), i;
    if (editing) for (i = 0; i < list.length; i++) if (list[i].k === editing) return list[i];
    for (i = 0; i < list.length; i++) if (!answered(list[i])) return list[i];
    return null;
  }

  function bubble(cls, text) { var b = el("p", "od-b " + cls, text); return b; }
  function renderChat(focus) {
    var log = $("od-log"), cur = current();
    log.textContent = "";
    active().some(function (q) {
      if (q !== cur && !answered(q)) return true;
      log.appendChild(bubble("od-q", typeof q.q === "function" ? q.q() : q.q));
      if (q === cur) return !editing;           // 고치는 중이면 아래 답도 계속 보여 준다
      var row = el("div", "od-a"), edit = el("button", "od-edit", "수정");
      edit.type = "button"; edit.setAttribute("aria-label", q.a() + " 수정");
      edit.addEventListener("click", function () { editing = q.k; renderChat(true); });
      row.appendChild(edit); row.appendChild(bubble("od-me", q.a())); log.appendChild(row);
      return false;
    });
    if (!cur) {
      var c = el("div", "od-b od-q od-confirm");
      c.appendChild(el("p", "", "이렇게 받았어요. 맞나요?"));
      c.appendChild(summaryList());
      log.appendChild(c);
    }
    renderDock(cur);
    // 새 질문이 입력칸 바로 위에 오도록 맨 아래로 옮긴다. 고치는 질문이면 그 질문이 보이게 한다.
    var target = cur && editing ? Array.prototype.filter.call(log.querySelectorAll(".od-q"), function (b, i) { return active()[i] === cur; })[0] : null;
    if (target) target.scrollIntoView({ block: "center" });
    else global.scrollTo(0, doc.documentElement.scrollHeight);
    if (focus) { var f = $("od-input").querySelector("input,select,button"); if (f) f.focus({ preventScroll: true }); }
  }

  function setAnswer(k, v) {
    draft[k] = v;
    if (k === "cal") { if (v === "양력") draft.leap = false; else delete draft.leap; }
    if (k === "date" && draft.cal === "음력") { if (hasLeap(v)) delete draft.leap; else draft.leap = false; }
    editing = ""; save(); renderChat(true);
  }

  function timeSelects(ap, h, m) {
    function fill(sel, first, list) { sel.textContent = ""; [["", first]].concat(list).forEach(function (o) { var x = el("option", "", o[1]); x.value = o[0]; sel.appendChild(x); }); }
    var hs = [], ms = [], i;
    for (i = 1; i <= 12; i++) hs.push([String(i), i + "시"]);
    for (i = 0; i < 60; i++) ms.push([String(i), i + "분"]);
    fill(ap, "오전/오후", [["0", "오전"], ["12", "오후"]]); fill(h, "시", hs); fill(m, "분", ms);
    if (draft.time && draft.time !== "모름") { var H = +draft.time.slice(0, 2); ap.value = H < 12 ? "0" : "12"; h.value = String(H % 12 || 12); m.value = String(+draft.time.slice(3)); }
  }
  function readTime(ap, h, m) { return ap.value === "" || h.value === "" || m.value === "" ? "" : pad((+h.value % 12) + (+ap.value)) + ":" + pad(+m.value); }

  function maskDate(input) {
    input.addEventListener("input", function () {
      var d = input.value.replace(/\D/g, "").slice(0, 8);
      input.value = d.length > 6 ? d.slice(0, 4) + "-" + d.slice(4, 6) + "-" + d.slice(6) : d.length > 4 ? d.slice(0, 4) + "-" + d.slice(4) : d;
    });
  }

  function renderDock(cur) {
    var box = $("od-input"), err = el("p", "od-err");
    err.setAttribute("role", "alert"); err.hidden = true;
    box.textContent = ""; box.onsubmit = function (ev) { ev.preventDefault(); };
    function fail(msg) { err.textContent = msg; err.hidden = false; }
    box.appendChild(err);

    if (!cur) {
      var ok = el("button", "btn btn-primary btn-block", "맞아요 · 다음"); ok.type = "button";
      ok.addEventListener("click", function () { go(3); });
      box.appendChild(ok); return;
    }
    if (cur.chips) {
      var row = el("div", "od-chips" + (cur.chips.length === 2 ? " two" : ""));
      cur.chips.forEach(function (c) {
        var b = el("button", "od-chip", c); b.type = "button";
        b.addEventListener("click", function () { setAnswer(cur.k, cur.k === "leap" ? c === "윤달" : c); });
        row.appendChild(b);
      });
      box.appendChild(row);
      if (cur.skip) {
        var tools = el("div", "od-skiprow"), one = el("button", "od-link", "건너뛰기"), all = el("button", "od-link", "질문 모두 건너뛰기");
        one.type = all.type = "button";
        one.addEventListener("click", function () { setAnswer(cur.k, ""); });
        all.addEventListener("click", function () { Object.keys(OPTIONAL).forEach(function (k) { if (draft[k] === undefined) draft[k] = ""; }); if (editing) draft[cur.k] = ""; editing = ""; save(); renderChat(true); });
        tools.appendChild(one); if (cur.k !== "chapter" && !editing) tools.appendChild(all);
        box.appendChild(tools);
      }
      return;
    }
    var line = el("div", "od-line"), send = el("button", "od-send", "보내기"); send.type = "submit";
    if (cur.k === "time") {
      line.className = "od-line od-time";
      var ap = el("select"), h = el("select"), m = el("select");
      ap.setAttribute("aria-label", "오전 오후"); h.setAttribute("aria-label", "시"); m.setAttribute("aria-label", "분");
      timeSelects(ap, h, m);
      [ap, h, m, send].forEach(function (x) { line.appendChild(x); });
      box.appendChild(line);
      var un = el("button", "od-chip od-wide", "태어난 시각을 몰라요"); un.type = "button";
      un.addEventListener("click", function () { setAnswer("time", "모름"); });
      box.appendChild(un);
      box.onsubmit = function (ev) {
        ev.preventDefault();
        var t = readTime(ap, h, m);
        if (!t) return fail("오전·오후, 시, 분을 골라 주세요. 모르면 아래 버튼을 눌러 주세요.");
        var bad = timeError(Object.assign({}, draft, { time: t }));
        if (bad) return fail(bad);
        setAnswer("time", t);
      };
      return;
    }
    var input = el("input");
    input.setAttribute("aria-label", { name: "이름", date: "생년월일 8자리", email: "이메일" }[cur.k]);
    input.value = draft[cur.k] || "";
    if (cur.k === "name") { input.type = "text"; input.maxLength = 20; input.placeholder = "이름"; input.setAttribute("autocomplete", "name"); }
    if (cur.k === "date") { input.type = "text"; input.maxLength = 10; input.inputMode = "numeric"; input.placeholder = "예: 19900615"; maskDate(input); }
    if (cur.k === "email") { input.type = "email"; input.maxLength = 80; input.inputMode = "email"; input.placeholder = "예: haneul@example.com"; input.setAttribute("autocomplete", "email"); }
    line.appendChild(input); line.appendChild(send); box.appendChild(line);
    if (cur.k === "email") {
      var doms = el("div", "od-doms");
      ["naver.com", "gmail.com", "daum.net", "kakao.com"].forEach(function (dn) {
        var b = el("button", "od-dom", "@" + dn); b.type = "button";
        b.addEventListener("click", function () { input.value = input.value.split("@")[0].trim() + "@" + dn; input.focus(); });
        doms.appendChild(b);
      });
      box.appendChild(doms);
    }
    var warned = "";
    box.onsubmit = function (ev) {
      ev.preventDefault();
      var v = input.value.trim();
      if (cur.k === "name") { v = oneLine(v, 20); if (!v) return fail("이름을 적어 주세요. 별명도 괜찮아요."); }
      if (cur.k === "date") { var bad = dateError(v, draft.cal, false) ; if (bad && !(draft.cal === "음력" && hasLeap(v) && !dateError(v, draft.cal, true))) return fail(bad); v = parseDate(v).iso; }
      if (cur.k === "email") {
        if (!emailOk(v)) return fail("이메일 주소를 다시 확인해 주세요. 예: haneul@example.com");
        var fix = emailFix(v);
        if (fix && warned !== v) { warned = v; return fail("혹시 " + fix + " 인가요? 맞게 고치거나, 그대로면 한 번 더 보내기를 눌러 주세요."); }
      }
      setAnswer(cur.k, v);
    };
  }

  // -- 2/4 한 번에 입력
  function radio(name, v) { Array.prototype.forEach.call(doc.querySelectorAll('input[name="' + name + '"]'), function (r) { r.checked = r.value === v; }); }
  function radioVal(name) { var r = doc.querySelector('input[name="' + name + '"]:checked'); return r ? r.value : ""; }
  function syncLeapBox() { var on = radioVal("f-cal") === "음력" && hasLeap($("f-date").value); $("f-leap-wrap").hidden = !on; if (!on) $("f-leap").checked = false; }
  function syncUnknown() { var off = $("f-unknown").checked; ["f-ap", "f-h", "f-m"].forEach(function (i) { $(i).disabled = off; }); }
  function renderForm() {
    $("f-name").value = draft.name || ""; radio("f-gender", draft.gender || ""); radio("f-cal", draft.cal || "양력");
    $("f-date").value = draft.date || ""; $("f-email").value = draft.email || "";
    timeSelects($("f-ap"), $("f-h"), $("f-m"));
    $("f-unknown").checked = draft.time === "모름"; syncUnknown();
    syncLeapBox(); $("f-leap").checked = !!draft.leap;
    Object.keys(CHOICES).forEach(function (k) {
      var s = $("f-" + k); s.textContent = "";
      [""].concat(CHOICES[k]).forEach(function (c) { var o = el("option", "", c || "고르지 않음"); o.value = c; s.appendChild(o); });
      s.value = draft[k] || "";
    });
    $("od-form-err").hidden = true;
  }
  // 대화로 바꾸거나 새로 고쳐도 남도록, 적는 대로 옮겨 둔다(검사는 보낼 때 한다).
  function readForm() {
    draft.name = oneLine($("f-name").value, 20); draft.gender = radioVal("f-gender") || undefined; draft.cal = radioVal("f-cal");
    draft.date = (parseDate($("f-date").value) || {}).iso || ""; draft.leap = $("f-leap").checked;
    draft.time = $("f-unknown").checked ? "모름" : readTime($("f-ap"), $("f-h"), $("f-m"));
    draft.email = $("f-email").value.trim();
    Object.keys(CHOICES).forEach(function (k) { if ($("f-" + k).value || draft[k] !== undefined) draft[k] = $("f-" + k).value; });
    save();
  }
  maskDate($("f-date"));
  $("f-date").addEventListener("input", syncLeapBox);
  $("f-unknown").addEventListener("change", syncUnknown);
  Array.prototype.forEach.call(doc.querySelectorAll('input[name="f-cal"]'), function (r) { r.addEventListener("change", syncLeapBox); });
  $("od-form").addEventListener("change", readForm);
  var formWarned = "";
  $("od-form").addEventListener("submit", function (ev) {
    ev.preventDefault(); readForm();
    var k = firstMissing(draft), err = $("od-form-err"), msg = "";
    if (k) msg = { name: "이름을 적어 주세요.", gender: "성별을 골라 주세요.", cal: "양력인지 음력인지 골라 주세요.", date: dateError(draft.date || $("f-date").value, draft.cal, draft.leap),
      time: timeError(draft) || "태어난 시각을 고르거나 '몰라요'에 체크해 주세요.", email: "이메일 주소를 다시 확인해 주세요. 예: haneul@example.com" }[k];
    else if (emailFix(draft.email) && formWarned !== draft.email) { k = "email"; formWarned = draft.email; msg = "혹시 " + emailFix(draft.email) + " 인가요? 맞게 고치거나, 그대로면 한 번 더 눌러 주세요."; }
    err.textContent = msg; err.hidden = !msg;
    if (msg) { var f = { time: "f-ap", gender: "", cal: "" }[k]; f = f === undefined ? $("f-" + k) : f ? $(f) : doc.querySelector('input[name="f-' + k + '"]'); if (f) f.focus(); return; }
    Object.keys(OPTIONAL).forEach(function (o) { if (draft[o] === undefined) draft[o] = ""; });
    save(); go(3);
  });

  function renderInput(focus) {
    var form = draft.mode === "form";
    $("od-chat").hidden = form; $("od-form").hidden = !form;
    $("od-mode").textContent = form ? "대화로 입력" : "한 번에 입력";
    $("od-mode").setAttribute("aria-pressed", form ? "true" : "false");
    $("od-prefill").hidden = !draft.prefilled;
    if (form) { renderForm(); global.scrollTo(0, 0); } else renderChat(focus !== false);
  }
  $("od-mode").addEventListener("click", function () {
    if (draft.mode === "form") { readForm(); draft.mode = "chat"; if (draft.cal === "음력" && !draft.date) delete draft.leap; } else draft.mode = "form";
    editing = ""; save(); renderInput();
  });

  // -- 3/4
  function rows() {
    var opt = [draft.worry, draft.work, draft.chapter].filter(Boolean).join(", ");
    return [["이름", draft.name + " (" + draft.gender + ")"],
      ["생년월일", (draft.cal === "음력" ? (draft.leap ? "음력 윤달 " : "음력 ") : "양력 ") + fmtDate(draft.date)],
      ["시각", draft.time === "모름" ? "모름 (세 기둥으로 읽어요)" : fmtTime(draft.time)],
      ["이메일", draft.email]].concat(opt ? [["참고", opt]] : []);
  }
  function summaryList() {
    var dl = el("dl", "od-sum");
    rows().forEach(function (r) { var d = el("div"); d.appendChild(el("dt", "", r[0])); d.appendChild(el("dd", "", r[1])); dl.appendChild(d); });
    return dl;
  }
  function renderSummary() {
    var dl = $("od-sum"), s = summaryList(); dl.textContent = "";
    while (s.firstChild) dl.appendChild(s.firstChild);
    $("od-abroad").hidden = !draft.abroad;
    $("od-consent-err").hidden = true;
  }
  $("od-edit").addEventListener("click", function () { go(2); });
  $("od-consent").addEventListener("change", function () { $("od-consent-err").hidden = true; });
  $("od-confirm").addEventListener("click", function () {
    if (!$("od-consent").checked) { $("od-consent-err").hidden = false; $("od-consent-wrap").scrollIntoView({ block: "center" }); $("od-consent").focus({ preventScroll: true }); return; }
    go(4);
  });

  // -- 4/4
  function markCopied(on) { $("od-pay").className = "btn btn-block " + (on ? "btn-primary" : "btn-ghost"); $("od-copy").className = "btn btn-block " + (on ? "btn-ghost" : "btn-primary"); $("od-copy").textContent = on ? "다시 복사하기" : "주문 정보 복사하기"; }
  function copied() { markCopied(true); $("od-copy-msg").className = "od-ok"; $("od-copy-msg").textContent = "복사했어요. 이제 결제 페이지를 여세요."; track("order_copy", "step_4"); }
  function copyFallback() {
    var t = $("od-text"), ok = false; $("od-textbox").open = true;
    t.focus(); t.select(); try { t.setSelectionRange(0, t.value.length); ok = doc.execCommand("copy"); } catch (e) { ok = false; }
    if (ok) return copied();
    $("od-copy-msg").className = "od-err"; $("od-copy-msg").textContent = "자동으로 복사되지 않았어요. 아래 글을 길게 눌러 모두 선택한 뒤 복사해 주세요.";
  }
  $("od-copy").addEventListener("click", function () {
    var text = $("od-text").value;
    if (!text) return;
    if (global.navigator.clipboard && global.navigator.clipboard.writeText) global.navigator.clipboard.writeText(text).then(copied, copyFallback);
    else copyFallback();
  });
  $("od-pay").addEventListener("click", function () {
    track("littly_click", "step_4");
    if (A && A.commerce) A.commerce("InitiateCheckout", { placement: "step_4", product: "master_report", value: PRICE, currency: "krw" });
  });
  $("od-clear").addEventListener("click", function () {
    draft = {}; store(DRAFT_KEY, null); store(PREFILL_KEY, null);
    $("od-text").value = ""; $("od-consent").checked = false; $("od-textbox").open = false; $("od-copy-msg").textContent = "";
    $("od-copy").disabled = true;
    $("od-clear-msg").textContent = "이 브라우저에 있던 정보를 지웠어요. 고맙습니다.";
  });

  // -- 시작: 새로 고침하면 하던 단계로 돌아온다(동의 체크는 다시 받는다).
  var at = global.history.state && global.history.state.od || 1;
  if (at === 1) { try { global.history.replaceState({ od: 1 }, ""); } catch (e) { /* 무시 */ } }
  show(allowed(at), false);
})(typeof window !== "undefined" ? window : globalThis);
