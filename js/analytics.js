/* 측정 뼈대 (GA4 · Meta Pixel) — ID를 채우기 전에는 아무것도 로드·전송하지 않는다(no-op).
   개인정보 원칙: 생년월일·시간·성별·이름·메일·원국 글자(일간 포함)는 어떤 경우에도 보내지 않는다.
   - 이벤트 이름과 파라미터 키는 아래 허용 목록에 있는 것만 나가고, 값은 짧은 영문 소문자 토큰만 통과한다.
   - UTM(utm_source·medium·campaign·content·term)은 이 탭의 sessionStorage에만 두고 이벤트에 붙인다.
   - GA4 측정 ID는 2026-12-25 시우명리 웹 스트림(G-C4ZR0T04N9)으로 연결했다. Meta Pixel ID는 빈 값(미연결).
   - 개인정보 처리방침(web/ko/privacy.html 2·5·6·11절, web/privacy.html)에 GA4 고지를 함께 넣었다.
   - EU/UK GDPR·ePrivacy 대응(2026-12-25, 클로드 #54): GA4 Consent Mode v2 기본 거부 — gtag('js')·gtag('config')보다 먼저
     consent default에서 저장 4종(ad_storage·ad_user_data·ad_personalization·analytics_storage)을 모두 'denied'로 둔다.
     동의 배너는 아직 없으므로 저장은 늘 denied로 남고, 쿠키 없는 집계 신호(cookieless ping)만 나간다.
   - Meta Pixel(2026-12-25 설계, 클로드 #51): META_PIXEL_ID가 비어 있으면 코드는 있어도 아무것도 로드하지 않는다. ID를 채워도
     마케팅 동의(setMarketingConsent(true))가 오기 전에는 fbevents.js를 불러오지 않는다. 동의 배너는 아직 없으므로 지금은 늘 꺼져 있다.
     커머스 훅 3종: SiuAnalytics.commerce("ViewContent"|"InitiateCheckout"|"Purchase", {placement, product, value, currency}).
   사용: SiuAnalytics.track("iljin_share_card", { format: "9x16" }) */
(function (global) {
  "use strict";

  var GA4_MEASUREMENT_ID = "G-C4ZR0T04N9"; // 시우명리 웹 스트림(2026-12-25 연결) — 비어 있으면 로드하지 않는다(no-op)
  var META_PIXEL_ID = ""; // 예: "1234567890123456" — 비어 있으면 로드하지 않는다

  var EVENTS = {
    view_iljin: "ViewContent", iljin_select_stem: "CustomizeProduct", iljin_share_card: "Share",
    iljin_copy_link: "Share", view_mulsang: "ViewContent", generate_lead: "Lead",
    // 2026-12-24 최소 4이벤트: 물상 결과 확인 · 일진 이동 · 신청폼 시작 · 신청 제출(파라미터는 placement 하나뿐)
    mulsang_complete: "CompleteRegistration", iljin_click: "ViewContent", form_start: "InitiateCheckout", form_submit: "SubmitApplication"
  };
  var PARAM_KEYS = { method: 1, format: 1, placement: 1, product: 1, utm_source: 1, utm_medium: 1, utm_campaign: 1, utm_content: 1, utm_term: 1 };
  var UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];
  // Meta 표준 이벤트 3종 ↔ GA4 권장 이벤트 이름. 이 밖의 이름은 commerce()가 거부한다.
  var COMMERCE = { ViewContent: "view_item", InitiateCheckout: "begin_checkout", Purchase: "purchase" };
  var CURRENCIES = { krw: "KRW", usd: "USD" };
  var SS_KEY = "siu_utm";
  var TOKEN = /^[a-z0-9_.\-]{1,40}$/;

  function clean(v) {
    var s = String(v == null ? "" : v).toLowerCase();
    // 날짜·연도·긴 숫자처럼 생년월일이 섞일 수 있는 값은 토큰 모양이어도 막는다.
    if (/\d{3,}|\d{2}[-_.]\d{2}/.test(s)) return null;
    return TOKEN.test(s) ? s : null;
  }

  function captureUtm() {
    var got = {}, any = false;
    try {
      var q = new URLSearchParams(global.location.search);
      UTM_KEYS.forEach(function (k) { var v = clean(q.get(k)); if (v) { got[k] = v; any = true; } });
      if (any) global.sessionStorage.setItem(SS_KEY, JSON.stringify(got));
      else { var s = global.sessionStorage.getItem(SS_KEY); if (s) got = JSON.parse(s) || {}; }
    } catch (e) { /* 저장소 차단 환경은 UTM 없이 진행 */ }
    return got;
  }

  var utm = captureUtm();
  // Do Not Track: 브라우저마다 "1" 또는 "yes"로 보내고, navigator가 아닌 window에 두는 곳도 있다.
  function dntOn() {
    var n = global.navigator || {};
    var v = n.doNotTrack;
    if (v == null) v = global.doNotTrack;
    if (v == null) v = n.msDoNotTrack;
    return v === "1" || v === "yes";
  }
  var enabled = !!(GA4_MEASUREMENT_ID || META_PIXEL_ID) && !dntOn();
  var loaded = false;

  function load() {
    if (loaded || !enabled) return;
    loaded = true;
    var d = global.document;
    if (!d) return; // Node 테스트처럼 화면이 없는 환경
    if (GA4_MEASUREMENT_ID) {
      var s = d.createElement("script");
      s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(GA4_MEASUREMENT_ID);
      d.head.appendChild(s);
      global.dataLayer = global.dataLayer || [];
      global.gtag = function () { global.dataLayer.push(arguments); };
      // GA4 Consent Mode v2 기본 거부: 동의하기 전에는 광고·분석 저장을 모두 'denied'로 시작한다(쿠키 없는 측정만).
      // gtag('js')·gtag('config')보다 반드시 먼저 불러야 한다. 지금은 동의 배너가 없어 이 거부 상태가 그대로 유지된다.
      global.gtag("consent", "default", {
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied",
        analytics_storage: "denied",
        wait_for_update: 500
      });
      global.gtag("js", new Date());
      // page_location은 해시(#saju=…)를 뺀 주소만 보낸다 — 물상→사주 자동 전달 해시에 생년월일이 담길 수 있다.
      var pageLoc = String(global.location && global.location.href || "").split("#")[0];
      if (pageLoc) global.gtag("config", GA4_MEASUREMENT_ID, { page_location: pageLoc });
      else global.gtag("config", GA4_MEASUREMENT_ID);
    }
  }

  // Meta Pixel: ID가 있고 마케팅 동의가 있을 때만 불러온다(동의 전 로딩 금지). 동의 전에는 fbq 함수 자체가 없다.
  var marketingConsent = false;
  var pixelLoaded = false;
  function loadPixel() {
    var d = global.document;
    if (pixelLoaded || !META_PIXEL_ID || !marketingConsent || dntOn() || !d) return;
    pixelLoaded = true;
    if (!global.fbq) {
      var n = global.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      n.push = n; n.loaded = true; n.version = "2.0"; n.queue = [];
      var t = d.createElement("script");
      t.async = true; t.src = "https://connect.facebook.net/en_US/fbevents.js";
      d.head.appendChild(t);
    }
    global.fbq("consent", "grant");
    global.fbq("init", META_PIXEL_ID);
    global.fbq("track", "PageView");
  }

  // 동의 배너(추후)가 부르는 단일 진입점. true=광고·마케팅 동의, false=철회.
  function setMarketingConsent(granted) {
    marketingConsent = granted === true;
    try {
      if (global.gtag && GA4_MEASUREMENT_ID) {
        var v = marketingConsent ? "granted" : "denied";
        global.gtag("consent", "update", { ad_storage: v, ad_user_data: v, ad_personalization: v });
      }
      if (marketingConsent) loadPixel();
      else if (global.fbq) global.fbq("consent", "revoke");
    } catch (e) { /* 측정 실패가 화면을 막지 않는다 */ }
    return marketingConsent;
  }

  // 페이지를 열면 공식 gtag.js를 곧바로 불러 consent default(거부) → js → config(page_view) 순서로 보낸다.
  // ID가 없거나 추적 거부(Do Not Track)면 enabled=false라 아무것도 로드하지 않는다. Node 테스트(document 없음)에서는 건너뛴다.
  if (enabled && global.document) load();

  // 허용 목록을 통과한 파라미터만 남긴다(테스트에서도 쓰도록 노출).
  function sanitize(params) {
    var out = {}, k, v;
    params = params || {};
    for (k in params) {
      if (!Object.prototype.hasOwnProperty.call(params, k) || !PARAM_KEYS[k]) continue;
      v = clean(params[k]);
      if (v) out[k] = v;
    }
    for (k in utm) if (!out[k]) out[k] = utm[k];
    return out;
  }

  function track(name, params) {
    if (!EVENTS[name]) return false;
    var p = sanitize(params);
    if (!enabled) return false;
    load();
    try {
      if (GA4_MEASUREMENT_ID && global.gtag) global.gtag("event", name, p);
      if (META_PIXEL_ID && global.fbq && marketingConsent) global.fbq(name === "generate_lead" ? "track" : "trackCustom", name === "generate_lead" ? "Lead" : name, p);
    } catch (e) { /* 측정 실패가 화면을 막지 않는다 */ }
    return true;
  }

  // 실제 UI 동선 연결. 이벤트에는 placement 토큰만 실린다(이름·메일·생일·시각·원국은 값으로 넘기지 않는다).
  function wireUi() {
    var d = global.document, loc = global.location;
    if (!d || !loc) return;
    var path = String(loc.pathname || "");
    var page = path.indexOf("/mulsang") >= 0 ? "mulsang" : (path.indexOf("/iljin") >= 0 ? "iljin" : "ko_home");
    // iljin_click: /ko/mulsang/ · /ko/ 에서 /ko/iljin/ 으로 가는 링크(일진 페이지 안의 이동은 제외)
    if (page !== "iljin") {
      d.addEventListener("click", function (ev) {
        var a = ev.target && ev.target.closest ? ev.target.closest("a[href]") : null;
        if (!a) return;
        var p = "";
        try { p = new URL(a.getAttribute("href"), loc.href).pathname; } catch (e) { return; }
        if (/\/ko\/iljin(\/|$)/.test(p)) track("iljin_click", { placement: page });
      }, true);
    }
    // form_start: 무료 신청 섹션(#order-prep) 안에서 처음 입력칸을 만졌을 때 한 번
    var prep = d.getElementById("order-prep");
    if (prep) {
      var started = false;
      prep.addEventListener("focusin", function (ev) {
        var t = ev.target && ev.target.tagName;
        if (started || !(t === "INPUT" || t === "TEXTAREA" || t === "SELECT")) return;
        started = true;
        track("form_start", { placement: "order_prep" });
      });
    }
  }
  if (global.document) {
    if (global.document.readyState === "loading") global.document.addEventListener("DOMContentLoaded", wireUi);
    else wireUi();
  }

  // 커머스 훅: Meta 표준 이벤트(ViewContent·InitiateCheckout·Purchase). GA4에는 같은 뜻의 권장 이벤트로 나간다.
  // 값은 placement·product 토큰, 금액(0~1,000,000 정수), 통화(krw|usd)만 통과한다. 개인정보는 받을 자리가 없다.
  function commerce(name, params) {
    if (!COMMERCE[name] || !enabled) return false;
    var p = sanitize(params), raw = params || {};
    var extra = {};
    var cur = CURRENCIES[String(raw.currency || "").toLowerCase()];
    var val = Number(raw.value);
    if (cur) extra.currency = cur;
    if (isFinite(val) && val >= 0 && val <= 1000000) extra.value = Math.round(val);
    load();
    try {
      if (GA4_MEASUREMENT_ID && global.gtag) global.gtag("event", COMMERCE[name], Object.assign({}, p, extra));
      if (META_PIXEL_ID && global.fbq && marketingConsent) {
        var fp = extra; if (p.product) fp.content_name = p.product;
        global.fbq("track", name, fp);
      }
    } catch (e) { /* 측정 실패가 화면을 막지 않는다 */ }
    return true;
  }

  global.SiuAnalytics = { commerce: commerce, setMarketingConsent: setMarketingConsent, pixelLoaded: function () { return pixelLoaded; }, track: track, sanitize: sanitize, utm: function () { return utm; }, enabled: function () { return enabled; }, EVENTS: EVENTS };
})(typeof window !== "undefined" ? window : globalThis);
