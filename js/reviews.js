/* 상단 후기 슬롯 — 실사용 후기만, 0건이면 슬롯 전체를 숨긴다(빈 박스·가짜 후기 금지).
   후기를 넣는 법: 아래 REVIEWS에 {text, name} 한 줄씩 추가. 조건은 모두 충족해야 한다.
   - 실제 신청자가 남긴 한줄평이고, 별명·이니셜 공개에 동의한 건만(본명·메일·생일 금지).
   - 무료 제공 후기는 카드에 '무료 제공 후기'가 자동 표기된다(free: false로 두면 표기 생략 — 유료 구매자일 때만).
   - 3건 이상 모이면 보여 주기를 권장하지만, 1~2건도 사실이면 그대로 노출한다. 최대 10건. */
(function (global) {
  "use strict";
  var REVIEWS = [
    // { text: "일간 설명이 제 얘기 같아서 놀랐어요.", name: "ㅎ**", free: true }
  ];
  var MAX = 10;

  function clean(list) {
    var out = [];
    (Array.isArray(list) ? list : []).forEach(function (r) {
      if (!r || typeof r.text !== "string" || typeof r.name !== "string") return;
      var t = r.text.trim().slice(0, 120), n = r.name.trim().slice(0, 12);
      if (t && n && out.length < MAX) out.push({ text: t, name: n, free: r.free !== false });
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
      var li = d.createElement("li"), q = d.createElement("p"), w = d.createElement("p");
      li.className = "review-slot-card"; q.className = "review-slot-text"; w.className = "review-slot-who";
      q.textContent = "“" + r.text + "”";
      w.textContent = "— " + r.name + (r.free ? " · 무료 제공 후기" : "");
      li.appendChild(q); li.appendChild(w); box.appendChild(li);
    });
    slot.hidden = false;
    return items.length;
  }

  global.SiuReviews = { render: render, clean: clean, REVIEWS: REVIEWS };
  if (global.document) {
    if (global.document.readyState === "loading") global.document.addEventListener("DOMContentLoaded", function () { render(REVIEWS); });
    else render(REVIEWS);
  }
})(typeof window !== "undefined" ? window : globalThis);
