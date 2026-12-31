/* /ko/ 공개 후기 — 공개에 동의한 실제 후기만 web/ko/reviews.json 에서 읽어 카드로 그린다.
   0건이거나 파일을 못 읽으면 칸을 통째로 숨긴다(빈 박스·가짜 후기 금지).
   후기를 넣는 법: reviews.json 에 {"name", "date", "type", "text"} 한 항목을 더한다. 조건은 모두 충족해야 한다.
   - 실제 신청자·구매자가 남긴 글이고, 이니셜 공개에 동의한 건만. 본명·메일·연락처·생년월일·주문번호·금액은 적지 않는다.
   - type "free" = '무료 제공 후기', "paid" = '실제 구매 후기'(리포트를 사서 받아 본 손님의 글일 때만).
   - 본문은 받은 글자 그대로. date 는 YYYY-MM-DD. 화면에는 앞에서부터 최대 10건. */
(function (global) {
  "use strict";
  var BADGE = { free: "무료 제공 후기", paid: "실제 구매 후기" };
  var MAX = 10;

  function str(v) { return typeof v === "string" ? v.trim() : ""; }

  // 네 항목이 다 갖춰진 것만 남긴다. 구분을 알 수 없는 글은 싣지 않는다(무료 제공이 구매 후기로 보이지 않게).
  function clean(list) {
    var out = [];
    (Array.isArray(list) ? list : []).forEach(function (r) {
      if (!r || out.length >= MAX) return;
      var name = str(r.name), date = str(r.date), text = str(r.text);
      if (name && text && /^\d{4}-\d{2}-\d{2}$/.test(date) && Object.prototype.hasOwnProperty.call(BADGE, r.type)) {
        out.push({ name: name, date: date, type: r.type, text: text });
      }
    });
    return out;
  }

  function render(list, d) {
    d = d || global.document;
    var slot = d && d.getElementById("review-slot");
    if (!slot) return 0;
    var items = clean(list), box = d.getElementById("review-slot-list");
    if (!items.length || !box) { slot.hidden = true; return 0; }
    while (box.firstChild) box.removeChild(box.firstChild);
    items.forEach(function (r) {
      var li = d.createElement("li");
      li.className = "review-slot-card";
      [["review-slot-badge", BADGE[r.type]], ["review-slot-text", "“" + r.text + "”"], ["review-slot-who", r.name + " 님 · " + r.date]].forEach(function (pair) {
        var p = d.createElement("p");
        p.className = pair[0];
        p.textContent = pair[1];
        li.appendChild(p);
      });
      box.appendChild(li);
    });
    slot.hidden = false;
    return items.length;
  }

  function load(d, fetchFn) {
    var slot = d && d.getElementById("review-slot");
    if (!slot || !fetchFn) return;
    fetchFn(slot.getAttribute("data-src") || "reviews.json", { cache: "no-cache" })
      .then(function (res) { return res.ok ? res.json() : []; })
      .then(function (list) { render(list, d); })
      .catch(function () { render([], d); });
  }

  global.SiuReviews = { render: render, clean: clean, load: load };
  if (global.document) {
    var start = function () { load(global.document, global.fetch && global.fetch.bind(global)); };
    if (global.document.readyState === "loading") global.document.addEventListener("DOMContentLoaded", start);
    else start();
  }
})(typeof window !== "undefined" ? window : globalThis);
