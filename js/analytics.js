/* 측정 뼈대 (GA4 · Meta Pixel) — ID를 채우기 전에는 아무것도 로드·전송하지 않는다(no-op).
   개인정보 원칙: 생년월일·시간·성별·이름·메일·원국 글자(일간 포함)는 어떤 경우에도 보내지 않는다.
   - 이벤트 이름과 파라미터 키는 아래 허용 목록에 있는 것만 나가고, 값은 짧은 영문 소문자 토큰만 통과한다.
   - UTM(utm_source·medium·campaign·content·term)은 이 탭의 sessionStorage에만 두고 이벤트에 붙인다.
   - GA4 측정 ID는 2026-12-25 시우명리 웹 스트림(G-C4ZR0T04N9)으로 연결했다. Meta Pixel ID는 1440720574538539로 연결했다(2026-12-25).
   - 개인정보 처리방침(web/ko/privacy.html 2·5·6·11절, web/privacy.html)에 GA4 고지를 함께 넣었다.
   - EU/UK GDPR·ePrivacy 대응(2026-12-25, 클로드 #54): GA4 Consent Mode v2 기본 거부 — gtag('js')·gtag('config')보다 먼저
     consent default에서 저장 4종(ad_storage·ad_user_data·ad_personalization·analytics_storage)을 모두 'denied'로 둔다.
   - 동의 배너(2026-12-25): 이 파일이 화면 아래에 띠를 직접 그린다(HTML 수정 없음). 고른 값이 없을 때만 보이고,
     고른 값은 localStorage의 'siu_consent'('granted' | 'denied')에 남겨 다시 묻지 않는다. /ko/* 는 한국어, 그 밖은 영어.
     '동의' → SiuAnalytics.setConsent(true) → setMarketingConsent(true): fbevents.js 로드·init·PageView 즉시 전송 +
     GA4 consent update(analytics_storage 포함 저장 4종 granted).
     '거부' → analytics_storage denied 유지, Pixel(fbevents.js)은 불러오지 않는다.
   - Meta Pixel(2026-12-25, 클로드 #51): META_PIXEL_ID가 비어 있으면 코드는 있어도 아무것도 로드하지 않는다. ID가 있어도
     마케팅 동의(setMarketingConsent(true))가 오기 전에는 fbevents.js를 불러오지 않는다.
     커머스 훅 3종: SiuAnalytics.commerce("ViewContent"|"InitiateCheckout"|"Purchase", {placement, product, value, currency}).
   사용: SiuAnalytics.track("iljin_share_card", { format: "9x16" }) */
(function (global) {
  "use strict";

  var GA4_MEASUREMENT_ID = "G-C4ZR0T04N9"; // 시우명리 웹 스트림(2026-12-25 연결) — 비어 있으면 로드하지 않는다(no-op)
  var META_PIXEL_ID = "1440720574538539"; // 시우명리 Meta 픽셀(2026-12-25 연결) — 비어 있으면 로드하지 않는다

  var EVENTS = {
    view_iljin: "ViewContent", iljin_select_stem: "CustomizeProduct", iljin_share_card: "Share",
    iljin_copy_link: "Share", view_mulsang: "ViewContent", generate_lead: "Lead",
    // 2026-12-24 최소 4이벤트: 물상 결과 확인 · 일진 이동 · 신청폼 시작 · 신청 제출(파라미터는 placement 하나뿐)
    mulsang_complete: "CompleteRegistration", iljin_click: "ViewContent", form_start: "InitiateCheckout", form_submit: "SubmitApplication",
    // 2026-12-28 /ko/order/ 주문서 단계(값은 placement 하나뿐): 시작 · 단계 이동 · 주문 정보 복사 · 리틀리로 이동
    order_start: "InitiateCheckout", order_step: "ViewContent", order_copy: "AddPaymentInfo", littly_click: "InitiateCheckout"
  };
  var PARAM_KEYS = { method: 1, format: 1, placement: 1, product: 1, utm_source: 1, utm_medium: 1, utm_campaign: 1, utm_content: 1, utm_term: 1 };
  var UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];
  // Meta 표준 이벤트 3종 ↔ GA4 권장 이벤트 이름. 이 밖의 이름은 commerce()가 거부한다.
  var COMMERCE = { ViewContent: "view_item", InitiateCheckout: "begin_checkout", Purchase: "purchase" };
  var CURRENCIES = { krw: "KRW", usd: "USD" };
  var SS_KEY = "siu_utm";
  var CONSENT_KEY = "siu_consent"; // "granted" | "denied" — 고른 값이 없으면 배너를 띄운다
  var BANNER_ID = "siu-consent-banner";
  var BANNER_CSS =
    "#siu-consent-banner{position:fixed;left:0;right:0;bottom:0;z-index:75;" +
    "display:flex;align-items:center;gap:8px;max-width:620px;margin:0 auto;padding:6px 12px calc(6px + env(safe-area-inset-bottom,0px)) 16px;" +
    "background:#FFFDF9;color:#1F1E1C;border:1px solid #D9C9AC;border-bottom:0;border-radius:14px 14px 0 0;" +
    "box-shadow:0 -8px 24px -14px rgba(23,21,15,.38);box-sizing:border-box;text-align:left;" +
    "font-family:'Pretendard','Apple SD Gothic Neo','Noto Sans KR','Malgun Gothic',Arial,sans-serif;font-size:12.5px;line-height:1.35;}" +
    "#siu-consent-banner .siu-consent-text{flex:1 1 auto;min-width:0;margin:0;padding:0;color:#2B261C;font-family:inherit;font-size:12.5px;line-height:1.35;font-weight:500;word-break:keep-all;overflow-wrap:anywhere;}" +
    "#siu-consent-banner .siu-consent-btn{flex:0 0 auto;min-height:36px;margin:0;padding:0 12px;border-radius:999px;font-family:inherit;font-size:13px;font-weight:700;line-height:1;white-space:nowrap;cursor:pointer;-webkit-appearance:none;appearance:none;}" +
    "#siu-consent-banner .siu-consent-deny{background:transparent;color:#57503F;border:1px solid #D9C9AC;}" +
    "#siu-consent-banner .siu-consent-allow{background:#A82E24;color:#FFFDF9;border:1px solid #A82E24;}" +
    "#siu-consent-banner .siu-consent-btn:focus-visible{outline:2px solid #A9824E;outline-offset:2px;}" +
    "html.siu-consent-on body{padding-bottom:56px !important;}" +
    "html.siu-consent-on{scroll-padding-bottom:64px;}" +
    "@media (min-width:700px){#siu-consent-banner{padding:8px 16px 8px 20px;gap:10px;}#siu-consent-banner .siu-consent-text{font-size:13px;}}" +
    "@media (max-width:420px){#siu-consent-banner{padding:5px 8px calc(5px + env(safe-area-inset-bottom,0px)) 10px;gap:6px;border-radius:10px 10px 0 0;}#siu-consent-banner .siu-consent-text{font-size:12px;}#siu-consent-banner .siu-consent-btn{min-height:34px;padding:0 10px;font-size:12.5px;}}" +
    "@media (max-width:360px){#siu-consent-banner .siu-consent-text{font-size:11px;}#siu-consent-banner .siu-consent-btn{padding:0 8px;font-size:12px;}}";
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
      // gtag('js')·gtag('config')보다 반드시 먼저 불러야 한다. 배너에서 '동의'를 누르면 setConsent(true)가 consented update로 바꾼다.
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

  // 광고·마케팅 동의 진입점(기존 테스트·commerce 훅 호환). true=광고 3종 granted + Pixel 로드, false=철회.
  // 배너의 '동의'/'거부'는 아래 setConsent()가 이 함수를 부른다.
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

  // 저장된 선택(localStorage 'siu_consent')을 읽고 쓴다. 저장소가 막힌 환경은 선택을 남기지 못하므로 배너가 매번 뜬다.
  function readConsentChoice() {
    try { var v = global.localStorage.getItem(CONSENT_KEY); return v === "granted" || v === "denied" ? v : ""; }
    catch (e) { return ""; }
  }
  function saveConsentChoice(v) { try { global.localStorage.setItem(CONSENT_KEY, v); } catch (e) {} }

  function removeBanner() {
    var d = global.document;
    if (!d || !d.getElementById) return;
    var el = d.getElementById(BANNER_ID);
    if (el && el.parentNode) el.parentNode.removeChild(el);
    if (d.documentElement && d.documentElement.classList) d.documentElement.classList.remove("siu-consent-on");
  }

  // 동의 배너·저장된 선택이 부르는 단일 진입점. true=전체 동의(GA4 저장 + 마케팅), false=거부.
  // '동의'면 setMarketingConsent(true)가 fbevents.js를 불러 init·PageView를 바로 보낸다.
  function setConsent(granted) {
    granted = granted === true;
    saveConsentChoice(granted ? "granted" : "denied");
    removeBanner();
    setMarketingConsent(granted);
    try {
      if (global.gtag && GA4_MEASUREMENT_ID) global.gtag("consent", "update", { analytics_storage: granted ? "granted" : "denied" });
    } catch (e) { /* 측정 실패가 화면을 막지 않는다 */ }
    return granted;
  }

  function injectBannerCss() {
    var d = global.document;
    if (d.getElementById("siu-consent-css")) return;
    var st = d.createElement("style");
    st.id = "siu-consent-css";
    st.textContent = BANNER_CSS;
    (d.head || d.body).appendChild(st);
  }

  function makeConsentButton(d, cls, label, granted) {
    var b = d.createElement("button");
    b.type = "button";
    b.className = "siu-consent-btn " + cls;
    b.textContent = label;
    b.addEventListener("click", function () { setConsent(granted); });
    return b;
  }

  // 고른 값이 없을 때만 화면 아래에 한 줄 띠를 띄운다. /ko/* 는 한국어, 그 밖은 영어.
  function showBanner() {
    var d = global.document;
    if (!d || !d.body || !d.getElementById || d.getElementById(BANNER_ID)) return;
    if (!enabled || dntOn() || readConsentChoice()) return;
    var ko = /^\/ko(\/|$)/.test(String((global.location && global.location.pathname) || ""));
    injectBannerCss();
    var el = d.createElement("div");
    el.id = BANNER_ID;
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-label", ko ? "쿠키 사용 동의" : "Cookie consent");
    el.setAttribute("aria-describedby", "siu-consent-text");
    var p = d.createElement("p");
    p.id = "siu-consent-text";
    p.className = "siu-consent-text";
    p.textContent = ko ? "방문 통계와 맞춤 안내에 쿠키를 씁니다." : "We use cookies for analytics & ad measurement.";
    el.appendChild(p);
    el.appendChild(makeConsentButton(d, "siu-consent-deny", ko ? "거부" : "Decline", false));
    el.appendChild(makeConsentButton(d, "siu-consent-allow", ko ? "동의" : "Accept", true));
    d.body.appendChild(el);
    // 띠가 떠 있는 동안에는 문서 끝 여백을 56px 늘려 꼬리말이 띠에 가리지 않게 한다(첫 화면 배치는 그대로).
    if (d.documentElement && d.documentElement.classList) d.documentElement.classList.add("siu-consent-on");
  }

  // 페이지를 열면 공식 gtag.js를 곧바로 불러 consent default(거부) → js → config(page_view) 순서로 보낸다.
  // ID가 없거나 추적 거부(Do Not Track)면 enabled=false라 아무것도 로드하지 않는다. Node 테스트(document 없음)에서는 건너뛴다.
  if (enabled && global.document) load();

  // 저장해 둔 선택 복원: '동의'면 이번 방문에서도 곧바로 Pixel을 불러 PageView를 보내고, '거부'면 Pixel 없이 둔다.
  if (enabled && global.document && readConsentChoice() === "granted") setConsent(true);

  function initConsentUi() {
    if (!enabled || !global.document) return;
    if (readConsentChoice()) return; // 이미 고른 값이 있으면 배너를 다시 띄우지 않는다
    showBanner();
  }
  if (global.document) {
    if (global.document.readyState === "loading") global.document.addEventListener("DOMContentLoaded", initConsentUi);
    else initConsentUi();
  }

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
    // form_start: /ko/ 무료 사주 입력(#cast)에서 처음 입력칸을 만졌을 때 한 번(2026-12-28: #order-prep에는 입력칸이 없다)
    var cast = /^\/ko\/?(index\.html)?$/.test(path) ? d.getElementById("cast") : null;
    if (cast) {
      var started = false;
      cast.addEventListener("focusin", function (ev) {
        var t = ev.target && ev.target.tagName;
        if (started || !(t === "INPUT" || t === "TEXTAREA" || t === "SELECT")) return;
        started = true;
        track("form_start", { placement: "cast" });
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

  global.SiuAnalytics = { commerce: commerce, setMarketingConsent: setMarketingConsent, setConsent: setConsent, consent: function () { return readConsentChoice(); }, pixelLoaded: function () { return pixelLoaded; }, track: track, sanitize: sanitize, utm: function () { return utm; }, enabled: function () { return enabled; }, EVENTS: EVENTS };
})(typeof window !== "undefined" ? window : globalThis);
