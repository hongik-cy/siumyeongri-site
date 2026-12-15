/* ============================================================================
   Siu Myeongri · 사주팔자 — page behaviour
   ========================================================================== */
(function () {
  "use strict";

  // Paste the live checkout link here at launch (Lemon Squeezy or Gumroad).
  // While it is empty the call-to-action shows a launch note instead of leaving the site.
  var CHECKOUT_URL = "https://siumyeongri.gumroad.com/l/saju-master-report";

  var C = window.SAJU_CONTENT;
  var S = window.Saju;

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  var monthNames = ["January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"];

  // ---------------------------------------------------------------- form

  var form = $("#chart-form");
  var dateInput = $("#birth-date");
  var timeInput = $("#birth-time");
  var unknownBox = $("#time-unknown");
  var tzSelect = $("#tz");
  var errorBox = $("#form-error");

  unknownBox.addEventListener("change", function () {
    timeInput.disabled = unknownBox.checked;
    timeInput.parentElement.classList.toggle("is-muted", unknownBox.checked);
    $("#time-hint").textContent = unknownBox.checked
      ? "Reading three pillars. The hour is held open, and the report will say so."
      : "The hour pillar needs the clock time. Without it we read three pillars and hold the fourth open.";
  });

  $$("[data-sample]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var parts = btn.getAttribute("data-sample").split("-");
      dateInput.value = btn.getAttribute("data-sample");
      timeInput.value = "14:30";
      unknownBox.checked = false;
      timeInput.disabled = false;
      tzSelect.value = "9";
      form.dispatchEvent(new Event("submit", { cancelable: true }));
      $("#cast").scrollIntoView({ behavior: "smooth" });
    });
  });

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    errorBox.hidden = true;

    var raw = dateInput.value;
    if (!raw) {
      return fail("Add your birth date first.");
    }
    var p = raw.split("-").map(Number);
    var y = p[0], m = p[1], d = p[2];

    var hour = null, minute = null;
    var unknown = unknownBox.checked;
    if (!unknown) {
      if (!timeInput.value) return fail("Add a birth time, or tick \"I don't know my birth time\".");
      var t = timeInput.value.split(":").map(Number);
      hour = t[0]; minute = t[1];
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
      return fail("That date could not be calculated. Please check the day and month.");
    }

    render(chart);

    var results = $("#results");
    results.hidden = false;
    setTimeout(function () {
      results.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  });

  function fail(msg) {
    errorBox.textContent = msg;
    errorBox.hidden = false;
    return false;
  }

  // ---------------------------------------------------------------- render

  function elementClass(e) { return "el-" + e; }

  function render(chart) {
    renderHead(chart);
    renderPillars(chart);
    renderDayMaster(chart);
    renderElements(chart);
    renderSeason(chart);
    renderYearAhead(chart);
    renderChapters();
    wireCheckout();
  }

  function renderHead(chart) {
    var i = chart.input;
    var dateLine = i.day + " " + monthNames[i.month - 1] + " " + i.year;
    var timeLine = i.hourUnknown
      ? "birth time unknown"
      : pad(i.hour) + ":" + pad(i.minute) + " (UTC" + (i.tz >= 0 ? "+" : "−") + fmtTz(i.tz) + ")";
    $("#result-title").textContent = dateLine;
    $("#result-sub").textContent = timeLine + " · " + chart.pillars.year.han + " year · " +
      chart.monthTerm.han + " (" + chart.monthTerm.en + ") month · four pillars below";
    $("#result-eyebrow").textContent = "Your chart";
  }

  function termStamp(d) {
    return d.day + " " + monthNames[d.month - 1] + " " + d.year + ", " + pad(d.hour) + ":" + pad(d.minute);
  }

  function fmtTz(tz) {
    var whole = Math.trunc(Math.abs(tz));
    var half = Math.abs(tz) % 1 ? ":30" : "";
    return whole + half;
  }
  function pad(n) { return (n < 10 ? "0" : "") + n; }

  function renderPillars(chart) {
    var order = [
      ["Year", chart.pillars.year, "ancestry, the era you were born into"],
      ["Month", chart.pillars.month, "parents, career, the season of your birth"],
      ["Day", chart.pillars.day, "you, and the partner you build a life with"],
      ["Hour", chart.pillars.hour, "children, late life, what is private"]
    ];
    var html = order.map(function (row, idx) {
      var label = row[0], pi = row[1];
      if (!pi) {
        return '<div class="pillar pillar-open">' +
          '<span class="pillar-label">' + label + '</span>' +
          '<span class="pillar-han">—</span>' +
          '<span class="pillar-roman">held open</span>' +
          '<div class="pillar-el">no birth time</div></div>';
      }
      var isDay = label === "Day";
      return '<div class="pillar el-' + pi.stemElement + (isDay ? " is-day" : "") + '" title="' + row[2] + '">' +
        '<span class="pillar-label">' + (isDay ? "Day · day master" : label) + '</span>' +
        '<span class="pillar-han"><span class="st">' + pi.stemHan + '</span><span class="br">' + pi.branchHan + '</span></span>' +
        '<span class="pillar-roman">' + pi.roman + '</span>' +
        '<span class="pillar-meta">' + pi.animal + ' · ' + S.ELEMENT_EN[pi.branchElement] + '</span>' +
        '<span class="pillar-el"><i class="dot ' + elementClass(pi.stemElement) + '"></i>' +
        S.ELEMENT_EN[pi.stemElement] + ' stem</span>' +
        '</div>';
    }).join("");
    var notes = [];
    if (chart.solarYear !== chart.input.year) {
      notes.push('Born before 立春 (' + termStamp(chart.lichun.date) + '), the year pillar is still ' +
        chart.pillars.year.han + ' — the pillar of ' + chart.solarYear + '. The solar year turns in February, not on 1 January.');
    }
    if (chart.input.hourUnknown) {
      notes.push('Born without a recorded hour, the chart is read as three pillars. Korean readers have always ' +
        'done this; it costs the private, domestic quarter of the reading.');
      if (chart.termOnBirthDay) {
        notes.push('A caution: ' + chart.termOnBirthDay.term.han + ' (' + chart.termOnBirthDay.term.en +
          ') turns on this date at ' + pad(chart.termOnBirthDay.date.hour) + ':' + pad(chart.termOnBirthDay.date.minute) +
          '. Without a birth time the month pillar could sit either side of it.');
      }
    }
    if (notes.length) {
      html += '<p class="pillar-note">' + notes.join('<br>') + '</p>';
    }
    $("#pillars").innerHTML = html;
  }

  function renderDayMaster(chart) {
    var dm = chart.dayMaster;
    var a = C.ARCHETYPES[dm.stem];
    var elName = S.ELEMENT_EN[dm.element];
    $("#daymaster").innerHTML =
      '<div class="dm-glyph">' +
        '<div class="han">' + dm.han + '</div>' +
        '<div class="el">' + (dm.yang ? "Yang" : "Yin") + ' ' + elName + ' · ' + a.han + '</div>' +
      '</div>' +
      '<div class="dm-body">' +
        '<p class="eyebrow">Day master</p>' +
        '<h3>' + dm.roman + ', ' + (dm.yang ? "Yang" : "Yin") + ' ' + elName + ' — ' + a.name + '</h3>' +
        '<span class="metaphor">' + a.metaphor + '</span>' +
        '<p>' + a.body + '</p>' +
        '<div class="dm-grid">' +
          '<div><h5>What it gives you</h5><ul>' + a.gifts.map(function (g) { return '<li>' + g + '</li>'; }).join("") + '</ul></div>' +
          '<div><h5>What to watch</h5><ul>' + a.cautions.map(function (g) { return '<li>' + g + '</li>'; }).join("") + '</ul></div>' +
        '</div>' +
      '</div>';
  }

  function renderElements(chart) {
    var vis = chart.elements.visible;
    var hid = chart.elements.hidden;
    var total = chart.elements.total; // 8 (or 6 without an hour pillar)
    var maxHidden = 0;
    S.ELEMENTS.forEach(function (e) { maxHidden = Math.max(maxHidden, hid[e]); });

    var rows = S.ELEMENTS.map(function (e) {
      var n = vis[e];
      var pct = total ? Math.round(n / total * 100) : 0;
      var rootPct = maxHidden ? Math.min(100, (hid[e] / maxHidden) * 100) : 0;
      return '<div class="el-row">' +
        '<div class="el-name"><span class="han">' + S.ELEMENT_HAN[e] + '</span>' +
        '<span class="en">' + S.ELEMENT_EN[e] + '</span></div>' +
        '<div class="el-track"><div class="el-fill ' + elementClass(e) + '" style="width:' + (total ? n / total * 100 : 0) + '%"></div>' +
        '<div class="el-root" style="left:' + rootPct.toFixed(1) + '%" title="rootedness from hidden stems"></div></div>' +
        '<div class="el-count">' + n + ' · ' + pct + '%</div>' +
        '</div>';
    }).join("");

    var missing = chart.elements.missing;
    var strongest = chart.elements.dominant;
    var weakest = chart.elements.weakest;

    var balance = [];
    balance.push("<strong>" + S.ELEMENT_EN[strongest] + "</strong> carries the chart with " +
      vis[strongest] + " of " + total + " characters — " + C.ELEMENTS[strongest].key + ".");
    if (missing.length === 0) {
      balance.push("All five elements are present, which makes a chart easier to read and harder to unbalance.");
    } else {
      balance.push("Nothing visible is <strong>" + missing.map(function (e) { return S.ELEMENT_EN[e]; }).join(" or ") +
        "</strong>. A missing element is not a defect: it is a department of life that has to be arranged on purpose rather than inherited. " +
        C.ELEMENTS[missing[0]].body);
    }
    if (missing.length === 0 && vis[weakest] === 1) {
      balance.push("<strong>" + S.ELEMENT_EN[weakest] + "</strong> stands alone and borrows most of its strength from elsewhere.");
    }

    $("#element-chart").innerHTML = rows;
    $("#element-note").innerHTML = '<span class="balance">' + balance.join(" ") + '</span>' +
      '<span class="el-legend">Bars count the ' + total + ' visible characters. The thin mark shows how deeply each ' +
      'element is rooted in the hidden stems of your branches. The full report weighs these against the whole chart ' +
      'to choose the element you actually need (yongsin, 用神), rather than simply topping up the smallest bar.</span>';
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

    var seasonName = chart.season.name;
    var seasonLine = C.SEASON_RELATION[kind].replace("{season}", seasonName.toLowerCase());

    var rooted = [];
    ["year", "month", "day", "hour"].forEach(function (k) {
      var pi = chart.pillars[k];
      if (!pi) return;
      var has = pi.hidden.some(function (si) { return S.STEMS[si].element === dmEl; });
      if (has) rooted.push(k + " " + pi.han);
    });

    $("#season-body").innerHTML =
      '<dl class="strength">' +
        '<div class="strength-row"><dt>Month branch</dt><dd>' + chart.pillars.month.han +
          ' · the month of ' + chart.monthTerm.en.toLowerCase() + '</dd></div>' +
        '<div class="strength-row"><dt>Season</dt><dd>' + seasonName + ' · element ' +
          S.ELEMENT_EN[seasonEl] + '</dd></div>' +
        '<div class="strength-row"><dt>Day master and season</dt><dd>' + seasonLine + '</dd></div>' +
        '<div class="strength-row"><dt>Rooted in</dt><dd>' +
          (rooted.length
            ? rooted.join(", ") + " — the branches that privately carry your element"
            : "no branch carries your element, so your strength is earned rather than given") +
        '</dd></div>' +
        '<div class="strength-row"><dt>First luck cycle</dt><dd>' +
          (chart.input.hourUnknown
            ? "begins at " + chart.luck.pillars[0].han + ", from age " + chart.luck.startAge +
              " · direction " + (chart.luck.forward ? "forward" : "backward") + " (a three-pillar chart; the hour may shift it)"
            : "begins at " + chart.luck.pillars[0].han + ", from age " + chart.luck.startAge +
              " · direction " + (chart.luck.forward ? "forward" : "backward")) +
        '</dd></div>' +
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
    var y = C.YEAR_2027;
    var dmEl = chart.dayMaster.element;
    var stemRel = C.RELATIONS[relationOf(y.stem.element, dmEl)];
    var branchRel = C.RELATIONS[relationOf(y.branch.element, dmEl)];
    var animal = y.branch.animal;

    var paragraph =
      "2027 is <strong>丁未, the Fire Goat</strong> — yin fire above, earth below. After the open blaze of 丙午 in 2026, " +
      "the Goat year is quieter and more interior: a year for the second act, the maintained thing, the craft that does not " +
      "announce itself. For a <strong>" + S.ELEMENT_EN[dmEl] + "</strong> day master, the year's fire is your " +
      "<strong>" + stemRel.name + "</strong> (" + stemRel.han + ") — " + stemRel.stem + "; and its earth is your " +
      "<strong>" + branchRel.name + "</strong> (" + branchRel.han + ") — " + branchRel.branch + ". " +
      "The year leans hardest in the fire and earth months (巳·午·未, May to July), where the Goat's own element is strongest, " +
      "and opens again as metal and water return in the autumn and winter months (申·酉·亥·子, August to December).";

    $("#year-ahead-body").innerHTML =
      '<div class="split">' +
        '<div class="year-char">' +
          '<div class="yc"><span>' + y.stem.han + '</span><em>' + y.stem.roman + ' · ' + S.ELEMENT_EN[y.stem.element] + '</em></div>' +
          '<div class="yc"><span>' + y.branch.han + '</span><em>' + y.branch.roman + ' · ' + animal + '</em></div>' +
        '</div>' +
        '<div><p>' + paragraph + '</p>' +
        '<p class="small" style="color:rgba(246,241,231,.6)">The full report reads all twelve months of the year against your chart, ' +
        'including the two that carry the most pressure for you.</p></div>' +
      '</div>';
  }

  function renderChapters() {
    $("#chapter-list").innerHTML = C.CHAPTERS.map(function (ch, i) {
      return '<li><span class="num">' + pad(i + 1) + '</span><span><span class="ch-title">' + ch.title +
        '</span><span class="ch-blurb">' + ch.blurb + '</span></span></li>';
    }).join("");
  }

  function wireCheckout() {
    var btn = $("#checkout");
    var note = $("#checkout-note");
    if (CHECKOUT_URL) {
      btn.href = CHECKOUT_URL;
      btn.target = "_blank";
      btn.rel = "noopener";
    } else {
      btn.href = "#checkout-note";
      btn.addEventListener("click", function (ev) {
        ev.preventDefault();
        note.textContent = "Checkout opens with the guide launch — $19, PDF by email within minutes. ";
        note.style.color = "var(--ink-soft)";
      }, { once: true });
    }
  }

  // first paint niceties
  document.addEventListener("DOMContentLoaded", function () {});
  renderChapters();
})();
