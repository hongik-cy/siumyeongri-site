/* ============================================================================
   Siu Myeongri · 사주팔자 — /ko/ 한줄평 후기 접수

   - 2026-12-26 대표님 지시로 12/25 리포트 신청 폼을 닫고, 신청 접수 코드도 걷어 냈다(이전 코드는 git 기록에 있다).
   - 후기는 의무가 아닌 선택이다: 별명/이니셜(선택) + 한줄평 + [후기 남기기] → Google Form으로 숨은 iframe POST.
   - 이 파일은 /ko/index.html 끝에서만 불린다(영문 / 페이지는 부르지 않는다).
   ========================================================================== */
(function () {
  "use strict";

  function $(id) { return document.getElementById(id); }

  // 접수처: Google Form '한줄평 후기' (응답은 Google Forms에서 확인)
  var REVIEW_FORM = {
    action: "https://docs.google.com/forms/d/e/1FAIpQLSfx0fvE2baj5UIVDK7NUsz2QQD-8kRfh_7vH_-xweb2VMZ1ww/formResponse",
    entry: {
      nick: "entry.1281346581",
      text: "entry.264450641",
      consent: "entry.2064103482"
    },
    // Google Form 보기 문구와 글자까지 같아야 접수된다. 화면 문구와 달라도 바꾸지 않는다.
    consentValue: "동의합니다 (별명·이니셜로 소개 · '무료 제공 후기' 표기)"
  };

  // ---------------------------------------------------------------- 요소
  var rvForm = $("review-form");
  var rvNick = $("rv-nick");
  var rvText = $("rv-text");
  var rvConsent = $("rv-consent");
  var rvSubmit = $("rv-submit");
  var rvDone = $("rv-done");
  var rvError = $("rv-error");

  if (!rvForm) return;

  function trim(s) { return String(s == null ? "" : s).replace(/^\s+|\s+$/g, ""); }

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
})();
