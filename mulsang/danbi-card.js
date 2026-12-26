/* ============================================================================
   danbi-card.js — Season Spirit card renderer (Canvas, offline) — v2
   Siu Myeongri · 2027

   v2 (2026-12-22 review pass):
     - pfp (1080×1080): face-centred crop — the head fills ~60% of the disc
       width (jeong 56% so the flame tip stays inside the circle);
       feed / story / buddy keep the full body
     - day-master atmosphere (sky, aura ring, key light) separates the
       overlapping pairs: gyeong deep slate vs gye dawn sky · gap deep forest
       vs eul lavender vs gi terracotta · byeong amber sunset vs mu deep ochre ·
       sin rose gold on dusty rose
     - jeong is drawn at 94% scale, top anchored, so its eye line matches the
       other nine; the other figures keep the full-body fit
     - particles never cover face or body: a backlight behind the hood plus
       2–4 particles at the left/right margins only
     - text colours (ink / paper / accent) are chosen from the rendered pixels,
       and a soft scrim is added only when needed, so every card keeps 4.5:1

   Tracks (always drawn at the full 1080px width, shown scaled on screen):
     pfp   1080×1080  1:1 profile pic — no text inside the circle
     feed  1080×1350  4:5 feed card
     story 1080×1920  9:16 story card — link sticker slot kept empty
     buddy 1080×1350  friend chemistry card — no score, no rank
   Also: pairIndex / buddyLine — the 7,260 unordered pairs, a pure function.
   ============================================================================ */
(function (global) {
  'use strict';

  var DD = global.DANBI_DATA;
  var TAU = Math.PI * 2;

  var TRACKS = {
    pfp:   { w: 1080, h: 1080 },
    feed:  { w: 1080, h: 1350 },
    story: { w: 1080, h: 1920 },
    buddy: { w: 1080, h: 1350 }
  };

  var FONT = {
    serif: '"Bodoni Moda", "Didot", "Playfair Display", Georgia, "Times New Roman", serif',
    hanja: 'Hahmlet, "Noto Serif CJK KR", "Nanum Myeongjo", Batang, serif',
    sans: 'Pretendard, "Apple SD Gothic Neo", "Noto Sans CJK KR", "Helvetica Neue", Arial, sans-serif',
    mono: '"JetBrains Mono", "SF Mono", Menlo, Consolas, monospace'
  };

  /* measured on the ten 768px art files: character height and centre / image height */
  var CHAR_H = 0.766;
  var CHAR_CY = 0.52;

  var INK = '#2B2A28';
  var PAPER = '#F8F3E6';
  var RED = '#A82E24';
  var GOLD = '#C9A45C';

  /* ------------------------------------------------------------------ v2: face metrics (source px on the 768 art) */
  /* eye  : eye line y
     hw   : head width at the eye line
     hood : [cx, cy, rx, ry] hood bounding ellipse (backlight + backdrop tint)
     body : [cx, cy, rx, ry] whole-figure bounding ellipse (backdrop tint)
     pfp  : head width as a fraction of the disc diameter in the 1:1 crop
     k    : full-body draw scale (>1 not used; jeong 0.94 aligns the eye line) */
  var FACE = {
    gap:    { eye: 351, hw: 293, hood: [384, 283, 147, 182], body: [384, 400, 147, 299], pfp: 0.60 },
    eul:    { eye: 351, hw: 293, hood: [384, 283, 147, 182], body: [384, 400, 147, 299], pfp: 0.60 },
    byeong: { eye: 351, hw: 293, hood: [384, 283, 147, 182], body: [384, 400, 147, 299], pfp: 0.60 },
    jeong:  { eye: 369, hw: 266, hood: [384, 290, 133, 175], body: [384, 392, 133, 277], pfp: 0.56, k: 0.94 },
    mu:     { eye: 351, hw: 293, hood: [384, 283, 147, 182], body: [384, 400, 147, 299], pfp: 0.60 },
    gi:     { eye: 351, hw: 294, hood: [384, 283, 147, 182], body: [384, 400, 147, 299], pfp: 0.60 },
    gyeong: { eye: 351, hw: 293, hood: [384, 283, 147, 182], body: [384, 400, 147, 299], pfp: 0.60 },
    sin:    { eye: 351, hw: 293, hood: [384, 283, 147, 182], body: [384, 400, 147, 299], pfp: 0.60 },
    im:     { eye: 351, hw: 293, hood: [384, 283, 147, 182], body: [384, 400, 147, 299], pfp: 0.60 },
    gye:    { eye: 351, hw: 293, hood: [384, 283, 147, 182], body: [384, 400, 147, 299], pfp: 0.60 }
  };
  /* pfp crop: eye line sits 54.5% down from the top of the visible window */
  var PFP_EYE = 0.545;

  /* ------------------------------------------------------------------ v2: day-master atmosphere */
  /* ring   [light, deep]  — the aura ring gradient (metal: add a chrome sheen)
     sky    [top, bottom]  — the field behind the card
     tint                  — the backdrop behind the figure inside the medallion
     light / lightA        — key light from the upper left
     back                  — strength of the backlight behind the hood */
  var STEM = {
    gap:    { ring: ['#6FB48A', '#1B4E32'], sky: ['#2C6042', '#1B442E'], tint: '#24543A', light: '#EDF9DC', lightA: 0.34, back: 0.56 },
    eul:    { ring: ['#D9C8F7', '#8B72C6'], sky: ['#EFE5FC', '#C3AEE9'], tint: '#CDBBF3', light: '#FBF3FF', lightA: 0.50, back: 0.36 },
    byeong: { ring: ['#FFD07C', '#E1831A'], sky: ['#FFE8BE', '#F8B65A'], tint: '#FFD696', light: '#FFF8E0', lightA: 0.62, back: 0.42 },
    jeong:  { ring: ['#F4AC8A', '#C4623F'], sky: ['#FFE2CD', '#EC9C74'], tint: '#F5BA95', light: '#FFEFD2', lightA: 0.52, back: 0.42 },
    mu:     { ring: ['#C08A50', '#5C3818'], sky: ['#7A4E22', '#3F2610'], tint: '#6B4620', light: '#F6DCA8', lightA: 0.36, back: 0.50 },
    gi:     { ring: ['#D08A60', '#8E4A2B'], sky: ['#F2DCC6', '#C4926E'], tint: '#D2A17C', light: '#FCEDDD', lightA: 0.46, back: 0.36 },
    gyeong: { ring: ['#F7FAFE', '#7F8CA1'], sky: ['#40506B', '#1D293D'], tint: '#1F2C3F', light: '#C9D8F0', lightA: 0.42, back: 0.58, metal: true },
    sin:    { ring: ['#F7C6B4', '#B96F6C'], sky: ['#F0D4D9', '#C494A3'], tint: '#CE9CA8', light: '#FFE9E1', lightA: 0.46, back: 0.42, metal: true },
    im:     { ring: ['#A6C8EE', '#4A76AC'], sky: ['#33497B', '#15234A'], tint: '#172850', light: '#B4D0F4', lightA: 0.40, back: 0.55 },
    gye:    { ring: ['#A6E2F8', '#2F8FC2'], sky: ['#D8EFFC', '#86C6E7'], tint: '#A4D7F0', light: '#FFFFFF', lightA: 0.62, back: 0.46, spark: { kind: 'drop', color: '#FFFFFF' } }
  };
  var STEM_KEYS = ['gap', 'eul', 'byeong', 'jeong', 'mu', 'gi', 'gyeong', 'sin', 'im', 'gye'];
  for (var _si = 0; _si < STEM_KEYS.length; _si++) STEM[STEM_KEYS[_si]].key = STEM_KEYS[_si];
  function stemOf(row) { return STEM[DD.stems[row.s]] || STEM.gap; }

  /* 60 day-pillar keys — same order as the saju engine's day.index (0 = 甲子 … 59 = 癸亥).
     2026-12-26: the 60-day-pillar artwork (danbi-60-pure) now feeds the card art.
     When a day pillar is known its own figure is drawn; without one (friend relay) or on a load
     failure the card falls back to the ten day-master figures. */
  var BRANCH_KEYS = ['ja', 'chuk', 'in', 'myo', 'jin', 'sa', 'o', 'mi', 'sin', 'yu', 'sul', 'hae'];
  var ILJU_KEYS = [];
  for (var _ij = 0; _ij < 60; _ij++) ILJU_KEYS.push(STEM_KEYS[_ij % 10] + BRANCH_KEYS[_ij % 12]);
  function iljuKeyOf(idx) {
    return (typeof idx === 'number' && idx >= 0 && idx < 60 && Math.floor(idx) === idx) ? ILJU_KEYS[idx] : null;
  }
  /* one shared folder (web/mulsang/assets/ilju/) serves both /mulsang/ and /ko/mulsang/ */
  var ILJU_BASE = (typeof global.DANBI_ILJU_BASE === 'string' && global.DANBI_ILJU_BASE) || 'assets/ilju/';
  var ILJU_BUNDLE = (typeof global.DANBI60_BUNDLE === 'string' && global.DANBI60_BUNDLE) || 'danbi-assets-60.js';
  var ILJU_V = '?v=20261226_60';
  var OPAQUE_ORIGIN = (function () {
    try {
      if (typeof location === 'undefined') return false;
      if (location.protocol === 'file:') return true;
      return !location.origin || location.origin === 'null' || location.origin === 'undefined';
    } catch (e) { return false; }
  })();

  /* ------------------------------------------------------------------ geometry (px on the 1080 canvas) */
  /* the art files are RGB (a soft studio backdrop, not transparent), so the square
     is drawn slightly larger than the circle (1.08 × diameter) to fill the porcelain disc
     edge to edge; the character inside it is 0.766 of the square. */
  function med(cx, cy, auraR, auraLw, discR) {
    var S = 2 * discR * 1.08;
    return {
      cx: cx, cy: cy, auraR: auraR, auraLw: auraLw, discR: discR,
      charH: CHAR_H * S,
      charCY: cy - discR * 0.02
    };
  }

  var GEO = {
    pfp: {
      med: med(540, 540, 498, 36, 452),
      badge: { x: 272, y: 770, r: 54 },
      sigSeal: { x: 920, y: 966, size: 44 },
      sigDrop: { cx: 1004, top: 970, s: 34 },
      band: [468, 532]
    },
    feed: {
      med: med(540, 478, 354, 26, 320),
      badge: { x: 254, y: 722, r: 46 },
      noX: 72, noY: 84, tagX: 1008, tagY: 84,
      titleY: 986, copyY: 1094, divY: 1142,
      seal: { x: 72, y: 1168, size: 64 },
      domainX: 1008, domainY: 1212
    },
    story: {
      med: med(540, 760, 390, 30, 352),
      badge: { x: 238, y: 1014, r: 50 },
      seal: { x: 72, y: 262, size: 60 },
      labelY: 308,
      hook1Y: 1300, hook2Y: 1400, domainY: 1482,
      sticker: { x: 290, y: 1540, w: 500, h: 120 }
    },
    buddy: {
      L: med(318, 470, 194, 16, 176),
      R: med(762, 470, 194, 16, 176),
      drop: { cx: 540, cy: 470, w: 30, h: 42 },
      labelY: 92, numY: 738, nameY: 782,
      chemTop: 862, chemH: 138,
      divY: 1036,
      seal: { x: 72, y: 1072, size: 60 },
      domainX: 1008, domainY: 1114
    }
  };

  /* ------------------------------------------------------------------ colour + rng helpers */
  function hexA(hex, a) {
    var h = String(hex).replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }
  function hexRgb(hex) {
    var h = String(hex).replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function cssOf(rgb, a) {
    return (a === undefined || a >= 1) ? 'rgb(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ')'
      : 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',' + a + ')';
  }
  function shade(hex, f) {
    var c = hexRgb(hex);
    return 'rgb(' + Math.round(c[0] * f) + ',' + Math.round(c[1] * f) + ',' + Math.round(c[2] * f) + ')';
  }
  function rng(seed) {
    var s = (seed >>> 0) || 1;
    return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }
  function seedOf(row, salt) { return (parseInt(row.no, 10) * 2654435761 + (salt || 0) * 97) >>> 0; }

  /* ------------------------------------------------------------------ text helpers */
  function setFont(ctx, weight, size, family) { ctx.font = weight + ' ' + size + 'px ' + family; }
  function setLS(ctx, v) { try { ctx.letterSpacing = v; } catch (e) {} }
  function fitSize(ctx, text, weight, family, max, min, maxW, step) {
    var s = max;
    for (;;) {
      setFont(ctx, weight, s, family);
      if (ctx.measureText(text).width <= maxW || s <= min) break;
      s = Math.max(min, s - (step || 2));
    }
    return s;
  }
  function wrapText(ctx, text, maxW) {
    var words = String(text).split(/\s+/), lines = [], cur = '';
    for (var i = 0; i < words.length; i++) {
      var t = cur ? cur + ' ' + words[i] : words[i];
      if (!cur || ctx.measureText(t).width <= maxW) { cur = t; }
      else { lines.push(cur); cur = words[i]; }
    }
    if (cur) lines.push(cur);
    return lines;
  }
  function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  /* ------------------------------------------------------------------ v2: backdrop (day-master sky + season light) */
  /* v2: backdrop (day-master sky + season light).
     Light day masters take the season as a colour wash (source-over) so the 12
     months stay readable; dark day masters only get a gentle screen light so
     the field keeps enough contrast for paper text without a scrim. */
  function drawBackdrop(ctx, W, H, sea, st) {
    var skyL = (lumOf(hexRgb(st.sky[0])) + lumOf(hexRgb(st.sky[1]))) / 2;
    var dark = skyL < 0.18;
    /* 1. day-master sky — light day masters carry half the season gradient in the sky itself */
    var g = ctx.createLinearGradient(0, 0, 0, H);
    if (dark) { g.addColorStop(0, st.sky[0]); g.addColorStop(1, st.sky[1]); }
    else { g.addColorStop(0, mixHex(st.sky[0], sea.top, 0.5)); g.addColorStop(1, mixHex(st.sky[1], sea.bottom, 0.5)); }
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.globalCompositeOperation = dark ? 'screen' : 'source-over';
    /* 2. season light from the left — the figures are lit from the left */
    var lx = W * 0.16, ly = H * 0.40, lr = Math.max(W, H) * 0.80;
    var lg = ctx.createRadialGradient(lx, ly, 0, lx, ly, lr);
    lg.addColorStop(0, hexA(sea.bottom, dark ? 0.126 : 0.46));
    lg.addColorStop(0.42, hexA(sea.bottom, dark ? 0.052 : 0.17));
    lg.addColorStop(1, hexA(sea.bottom, 0));
    ctx.fillStyle = lg; ctx.fillRect(0, 0, W, H);
    /* season glow pool a little above the light source */
    var pg = ctx.createRadialGradient(lx, H * 0.34, 0, lx, H * 0.34, Math.max(W, H) * 0.42);
    pg.addColorStop(0, hexA(sea.glow, dark ? 0.074 : 0.30));
    pg.addColorStop(1, hexA(sea.glow, 0));
    ctx.fillStyle = pg; ctx.fillRect(0, 0, W, H);
    /* 3. season horizon at the bottom */
    var hg = ctx.createLinearGradient(0, H * 0.46, 0, H);
    hg.addColorStop(0, hexA(sea.top, 0));
    hg.addColorStop(1, hexA(sea.top, dark ? 0.088 : 0.52));
    ctx.fillStyle = hg; ctx.fillRect(0, 0, W, H);
    ctx.restore();

    /* 4. day-master key light from the upper left */
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    var kx = W * 0.08, ky = H * 0.10, kr = Math.max(W, H) * 0.62;
    var ka = dark ? 0.075 : st.lightA * 0.8;
    var kg = ctx.createRadialGradient(kx, ky, 0, kx, ky, kr);
    kg.addColorStop(0, hexA(st.light, ka));
    kg.addColorStop(0.5, hexA(st.light, ka * 0.35));
    kg.addColorStop(1, hexA(st.light, 0));
    ctx.fillStyle = kg; ctx.fillRect(0, 0, W, H);
    ctx.restore();

    /* 5. the longest night (zi): dim the field toward a night blue, measured per card */
    if (sea.key === 'zi') applyNightVeil(ctx, W, H, [[W * 0.25, H * 0.15], [W * 0.5, H * 0.6], [W * 0.25, H * 0.85]]);
  }

  /* multiply the field down to a night luminance (about 0.085) and let the stem hue show through */
  function applyNightVeil(ctx, W, H, pts) {
    var s = sampleRGB(ctx, pts);
    var lum = 0, cnt = 0;
    for (var i = 0; i < s.length; i++) if (s[i]) { lum += lumOf(s[i]); cnt++; }
    lum = cnt ? lum / cnt : 0.4;
    var f = Math.pow(0.085 / Math.max(lum, 0.03), 1 / 2.2);
    f = Math.max(0.20, Math.min(0.95, f));
    var vT = [Math.round(255 * Math.min(1, f * 0.86)), Math.round(255 * Math.min(1, f * 0.92)), Math.round(255 * Math.min(1, f * 1.02))];
    var vB = [Math.round(255 * Math.min(1, f * 0.58)), Math.round(255 * Math.min(1, f * 0.64)), Math.round(255 * Math.min(1, f * 0.80))];
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    var ng = ctx.createLinearGradient(0, 0, 0, H);
    ng.addColorStop(0, cssOf(vT)); ng.addColorStop(1, cssOf(vB));
    ctx.fillStyle = ng; ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  function drawParticle(ctx, kind, x, y, r, color, alpha, rot) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color; ctx.strokeStyle = color;
    if (kind === 'petal' || kind === 'maple' || kind === 'leaf' || kind === 'seed') {
      ctx.translate(x, y); ctx.rotate(rot);
      ctx.beginPath(); ctx.ellipse(0, 0, r * 1.15, r * 0.6, 0, 0, TAU); ctx.fill();
    } else if (kind === 'sparkle' || kind === 'star') {
      var k = r * 0.26;
      ctx.translate(x, y); ctx.rotate(rot * 0.15);
      ctx.beginPath();
      ctx.moveTo(0, -r); ctx.lineTo(k, -k); ctx.lineTo(r, 0); ctx.lineTo(k, k);
      ctx.lineTo(0, r); ctx.lineTo(-k, k); ctx.lineTo(-r, 0); ctx.lineTo(-k, -k);
      ctx.closePath(); ctx.fill();
    } else if (kind === 'wind') {
      ctx.lineWidth = Math.max(1.6, r * 0.34); ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - r * 2.6, y);
      ctx.quadraticCurveTo(x, y - r * 0.9, x + r * 2.6, y + r * 0.1);
      ctx.stroke();
    } else if (kind === 'flake') {
      ctx.translate(x, y);
      ctx.lineWidth = Math.max(1.2, r * 0.30); ctx.lineCap = 'round';
      for (var i = 0; i < 3; i++) {
        ctx.rotate(Math.PI / 3);
        ctx.beginPath(); ctx.moveTo(-r * 0.72, 0); ctx.lineTo(r * 0.72, 0); ctx.stroke();
      }
    } else {
      /* drop · dust · shimmer */
      ctx.beginPath(); ctx.arc(x, y, r * 0.72, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }

  function scatter(ctx, sea, seed, count, rmin, rmax, region) {
    var r = rng(seed);
    var x0 = region.x0, y0 = region.y0, x1 = region.x1, y1 = region.y1;
    for (var i = 0; i < count; i++) {
      var x = x0 + r() * (x1 - x0);
      var y = y0 + r() * (y1 - y0);
      var rr = rmin + r() * (rmax - rmin);
      var rot = r() * TAU;
      var alpha = 0.34 + r() * 0.46;
      drawParticle(ctx, sea.kind, x, y, rr, sea.pcolor, alpha, rot);
    }
  }

  function scatterBand(ctx, sea, seed, cx, cy, r0, r1, count, rmin, rmax) {
    var r = rng(seed);
    for (var i = 0; i < count; i++) {
      var ang = r() * TAU;
      var rad = r0 + r() * (r1 - r0);
      var x = cx + Math.cos(ang) * rad, y = cy + Math.sin(ang) * rad;
      var rr = rmin + r() * (rmax - rmin);
      var rot = r() * TAU;
      var alpha = 0.34 + r() * 0.46;
      drawParticle(ctx, sea.kind, x, y, rr, sea.pcolor, alpha, rot);
    }
  }

  /* v2: 2–4 season particles in the left/right margins of the medallion only —
     never over the face or the body. A day master may add an accent particle. */
  function marginParticles(ctx, sea, seed, cx, cy, R, count, st) {
    var r = rng(seed || 1);
    var half = Math.ceil(count / 2);
    for (var i = 0; i < count; i++) {
      var side = i < half ? -1 : 1;
      var ang = (side > 0 ? 0 : Math.PI) + (r() - 0.5) * 0.95;
      var rad = R * (0.80 + r() * 0.13);
      var x = cx + Math.cos(ang) * rad, y = cy + Math.sin(ang) * rad;
      var rr = Math.max(4, R * (0.011 + r() * 0.012));
      drawParticle(ctx, sea.kind, x, y, rr, sea.pcolor, 0.42 + r() * 0.26, r() * TAU);
    }
    if (st && st.spark) {
      for (var j = 0; j < 2; j++) {
        var s2 = j === 0 ? -1 : 1;
        var a2 = (s2 > 0 ? 0 : Math.PI) + (r() - 0.5) * 0.7;
        var d2 = R * (0.86 + r() * 0.08);
        drawParticle(ctx, st.spark.kind, cx + Math.cos(a2) * d2, cy + Math.sin(a2) * d2,
          Math.max(5, R * 0.026), st.spark.color, 0.80, r() * TAU);
      }
    }
  }

  /* ------------------------------------------------------------------ aura · medallion · badge · seal */
  function drawAura(ctx, cx, cy, R, lw, st) {
    ctx.save();
    var g = ctx.createLinearGradient(cx - R * 0.9, cy - R * 0.55, cx + R * 0.9, cy + R * 0.55);
    g.addColorStop(0, st.ring[0]); g.addColorStop(0.5, st.ring[1]); g.addColorStop(1, st.ring[0]);
    ctx.globalAlpha = 0.92;
    ctx.strokeStyle = g; ctx.lineWidth = lw;
    ctx.shadowColor = st.ring[0]; ctx.shadowBlur = 24;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke();
    if (st.metal) {
      /* chrome / rose-gold sheen: a bright arc top-left and a deep arc bottom-right */
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 0.72;
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = Math.max(2, lw * 0.18);
      ctx.beginPath(); ctx.arc(cx, cy, R - lw * 0.24, -Math.PI * 0.88, -Math.PI * 0.12); ctx.stroke();
      ctx.strokeStyle = st.ring[1]; ctx.lineWidth = Math.max(2, lw * 0.16);
      ctx.beginPath(); ctx.arc(cx, cy, R + lw * 0.24, Math.PI * 0.08, Math.PI * 0.62); ctx.stroke();
    }
    ctx.restore();
  }

  function drawSilhouette(ctx, m, color) {
    /* porcelain droplet fallback when the art file cannot be loaded */
    var cx = m.cx, cy = m.cy, h = m.charH, w = h * 0.66;
    ctx.save();
    ctx.fillStyle = '#F3EEE4';
    ctx.beginPath();
    ctx.moveTo(cx, cy - h * 0.55);
    ctx.bezierCurveTo(cx + w * 0.22, cy - h * 0.18, cx + w * 0.5, cy + h * 0.02, cx + w * 0.5, cy + h * 0.22);
    ctx.bezierCurveTo(cx + w * 0.5, cy + h * 0.5, cx - w * 0.5, cy + h * 0.5, cx - w * 0.5, cy + h * 0.22);
    ctx.bezierCurveTo(cx - w * 0.5, cy + h * 0.02, cx - w * 0.22, cy - h * 0.18, cx, cy - h * 0.55);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = hexA(color, 0.8); ctx.lineWidth = Math.max(3, h * 0.012); ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.arc(cx - w * 0.15, cy + h * 0.02, w * 0.05, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + w * 0.15, cy + h * 0.02, w * 0.05, 0, TAU); ctx.fill();
    ctx.restore();
  }

  /* v2: day-master tint fills the disc outside the figure (smooth elliptical ramp) */
  function drawTintOutside(ctx, ex, ey, erx, ery, color, aMax) {
    ctx.save();
    ctx.translate(ex, ey);
    ctx.scale(1, ery / erx);
    var g = ctx.createRadialGradient(0, 0, erx * 1.0, 0, 0, erx * 1.55);
    g.addColorStop(0, hexA(color, 0));
    g.addColorStop(0.16, hexA(color, aMax * 0.55));
    g.addColorStop(0.42, hexA(color, aMax * 0.92));
    g.addColorStop(1, hexA(color, aMax));
    ctx.fillStyle = g;
    ctx.fillRect(-4000, -4000, 8000, 8000);
    ctx.restore();
  }

  /* v2: backlight behind the hood — a bright rim just outside the hood edge */
  function drawBacklight(ctx, hx, hy, hrx, hry, color, aMax) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.translate(hx, hy);
    ctx.scale(1, hry / hrx);
    var g = ctx.createRadialGradient(0, 0, hrx * 0.95, 0, 0, hrx * 1.62);
    g.addColorStop(0, hexA(color, 0));
    g.addColorStop(0.10, hexA(color, aMax));
    g.addColorStop(0.46, hexA(color, aMax * 0.42));
    g.addColorStop(1, hexA(color, 0));
    ctx.fillStyle = g;
    ctx.fillRect(-4000, -4000, 8000, 8000);
    ctx.restore();
  }

  function drawMedallion(ctx, m, sea, st, img, opt) {
    opt = opt || {};
    drawAura(ctx, m.cx, m.cy, m.auraR, m.auraLw, st);
    ctx.save();
    ctx.beginPath(); ctx.arc(m.cx, m.cy, m.discR, 0, TAU); ctx.closePath();
    ctx.fillStyle = '#F3EEE4'; ctx.fill();
    ctx.clip();

    var f = FACE[st.key] || FACE.gap;
    var hood = null, body = null;

    if (img && img.naturalWidth) {
      if (opt.zoom) {
        /* 1:1 face-centred crop: head width = f.pfp × disc diameter, eye line at PFP_EYE of the window */
        var S = (f.pfp * 2 * m.discR) * 768 / f.hw;
        var halfSrc = (m.discR / S) * 768;
        var wtSrc = f.eye - PFP_EYE * 2 * halfSrc;
        var cySrc = wtSrc + halfSrc;
        var zx0 = m.cx - S / 2;
        var zy0 = m.cy - cySrc * S / 768;
        ctx.drawImage(img, zx0, zy0, S, S);
        var zk = S / 768;
        hood = [m.cx + (f.hood[0] - 384) * zk, zy0 + f.hood[1] * zk, f.hood[2] * zk, f.hood[3] * zk];
        body = hood;
      } else {
        /* full body; jeong is scaled 0.94 and top anchored so the eye line matches */
        var S2 = m.charH / CHAR_H;
        var kk = f.k || 1;
        var Sk = S2 * kk;
        var bx0 = m.cx - Sk / 2;
        var by0 = m.charCY - S2 * CHAR_CY;
        ctx.drawImage(img, bx0, by0, Sk, Sk);
        var q = Sk / 768;
        hood = [m.cx + (f.hood[0] - 384) * q, by0 + f.hood[1] * q, f.hood[2] * q, f.hood[3] * q];
        body = [m.cx + (f.body[0] - 384) * q, by0 + f.body[1] * q, f.body[2] * q, f.body[3] * q];
      }
    } else {
      drawSilhouette(ctx, m, st.ring[1]);
      body = [m.cx, m.cy + m.charH * 0.04, m.charH * 0.30, m.charH * 0.46];
      hood = [m.cx, m.cy - m.charH * 0.16, m.charH * 0.20, m.charH * 0.22];
    }

    /* day-master backdrop behind the figure */
    if (body) drawTintOutside(ctx, body[0], body[1], body[2], body[3], st.tint, 0.95);
    /* a whisper of season light inside the medallion, from the left */
    ctx.save();
    var slx = m.cx - m.discR * 0.55, sly = m.cy - m.discR * 0.05;
    var sl = ctx.createRadialGradient(slx, sly, 0, slx, sly, m.discR * 1.5);
    sl.addColorStop(0, hexA(sea.bottom, 0.16));
    sl.addColorStop(0.5, hexA(sea.bottom, 0.05));
    sl.addColorStop(1, hexA(sea.bottom, 0));
    ctx.fillStyle = sl; ctx.fillRect(m.cx - m.discR, m.cy - m.discR, m.discR * 2, m.discR * 2);
    ctx.restore();
    /* backlight behind the hood */
    if (hood) drawBacklight(ctx, hood[0], hood[1], hood[2] * 1.06, hood[3] * 1.06, st.light, st.back);
    /* season particles in the left/right margins only */
    if (opt.particles) marginParticles(ctx, sea, opt.pseed, m.cx, m.cy, m.discR, opt.particles, st);
    /* gentle inner shade at the bottom for depth */
    var sg = ctx.createLinearGradient(0, m.cy + m.discR * 0.25, 0, m.cy + m.discR);
    sg.addColorStop(0, 'rgba(46,34,22,0)'); sg.addColorStop(1, 'rgba(46,34,22,0.12)');
    ctx.fillStyle = sg; ctx.fillRect(m.cx - m.discR, m.cy, m.discR * 2, m.discR);
    ctx.restore();

    /* rim */
    ctx.save();
    ctx.strokeStyle = 'rgba(201,164,92,.55)';
    ctx.lineWidth = Math.max(2.5, m.discR * 0.009);
    ctx.beginPath(); ctx.arc(m.cx, m.cy, m.discR, 0, TAU); ctx.stroke();
    ctx.restore();
  }

  function drawBadge(ctx, b, icon, color) {
    if (!icon) return;
    var r = b.r;
    ctx.save();
    ctx.beginPath(); ctx.arc(b.x, b.y, r, 0, TAU);
    ctx.fillStyle = 'rgba(250,246,238,.94)'; ctx.fill();
    var lw = Math.max(3, r * 0.085);
    ctx.strokeStyle = color; ctx.lineWidth = lw;
    ctx.beginPath(); ctx.arc(b.x, b.y, r - lw / 2 - 0.5, 0, TAU); ctx.stroke();
    drawIcon(ctx, icon, b.x, b.y, r * 0.54);
    ctx.restore();
  }

  function drawSeal(ctx, x, y, size) {
    ctx.save();
    ctx.fillStyle = RED;
    roundRect(ctx, x, y, size, size, size * 0.15); ctx.fill();
    ctx.fillStyle = '#F8F5EE';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    setFont(ctx, '700', Math.round(size * 0.40), FONT.hanja);
    ctx.fillText('時', x + size / 2, y + size * 0.30);
    ctx.fillText('雨', x + size / 2, y + size * 0.70);
    ctx.restore();
  }

  function drawDrop(ctx, cx, top, w, h, fill, stroke, lw) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx, top);
    ctx.bezierCurveTo(cx + w * 0.22, top + h * 0.30, cx + w * 0.5, top + h * 0.50, cx + w * 0.5, top + h * 0.72);
    ctx.bezierCurveTo(cx + w * 0.5, top + h, cx - w * 0.5, top + h, cx - w * 0.5, top + h * 0.72);
    ctx.bezierCurveTo(cx - w * 0.5, top + h * 0.50, cx - w * 0.22, top + h * 0.30, cx, top);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 3; ctx.lineJoin = 'round'; ctx.stroke(); }
    ctx.restore();
  }

  /* ------------------------------------------------------------------ the 8 hidden-imagery prop icons (vector, 0 KB) */
  function drawIcon(ctx, name, cx, cy, k) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    var i, a;
    if (name === 'sun') {
      ctx.fillStyle = '#E7A23E';
      ctx.beginPath(); ctx.arc(0, -0.04 * k, 0.36 * k, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#D98A2B'; ctx.lineWidth = 0.10 * k;
      for (i = 0; i < 8; i++) {
        a = i * Math.PI / 4 + 0.2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 0.56 * k, -0.04 * k + Math.sin(a) * 0.56 * k);
        ctx.lineTo(Math.cos(a) * 0.86 * k, -0.04 * k + Math.sin(a) * 0.86 * k);
        ctx.stroke();
      }
    } else if (name === 'sprout') {
      ctx.strokeStyle = '#59845C'; ctx.lineWidth = 0.11 * k;
      ctx.beginPath(); ctx.moveTo(0, 0.82 * k); ctx.lineTo(0, -0.12 * k); ctx.stroke();
      ctx.fillStyle = '#6E9C6B';
      ctx.save(); ctx.translate(-0.30 * k, -0.26 * k); ctx.rotate(-0.62); ctx.beginPath(); ctx.ellipse(0, 0, 0.36 * k, 0.17 * k, 0, 0, TAU); ctx.fill(); ctx.restore();
      ctx.fillStyle = '#59845C';
      ctx.save(); ctx.translate(0.30 * k, -0.40 * k); ctx.rotate(0.62); ctx.beginPath(); ctx.ellipse(0, 0, 0.36 * k, 0.17 * k, 0, 0, TAU); ctx.fill(); ctx.restore();
      ctx.fillStyle = '#7FAF79';
      ctx.beginPath(); ctx.ellipse(0, -0.56 * k, 0.17 * k, 0.26 * k, 0, 0, TAU); ctx.fill();
    } else if (name === 'gem') {
      ctx.fillStyle = '#9FBAD2';
      ctx.beginPath();
      ctx.moveTo(0, -0.84 * k); ctx.lineTo(0.58 * k, -0.22 * k); ctx.lineTo(0.34 * k, 0.78 * k);
      ctx.lineTo(-0.34 * k, 0.78 * k); ctx.lineTo(-0.58 * k, -0.22 * k); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#C9DCEC';
      ctx.beginPath(); ctx.moveTo(0, -0.84 * k); ctx.lineTo(0.58 * k, -0.22 * k); ctx.lineTo(0, -0.06 * k); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#7F9DB8';
      ctx.beginPath(); ctx.moveTo(0, -0.84 * k); ctx.lineTo(-0.58 * k, -0.22 * k); ctx.lineTo(0, -0.06 * k); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#E8F1F8'; ctx.lineWidth = 0.05 * k;
      ctx.beginPath(); ctx.moveTo(-0.58 * k, -0.22 * k); ctx.lineTo(0.58 * k, -0.22 * k); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -0.06 * k); ctx.lineTo(0, 0.78 * k); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.9)';
      ctx.beginPath(); ctx.moveTo(0.5 * k, -0.62 * k); ctx.lineTo(0.58 * k, -0.46 * k); ctx.lineTo(0.74 * k, -0.4 * k); ctx.lineTo(0.58 * k, -0.34 * k); ctx.lineTo(0.5 * k, -0.18 * k); ctx.lineTo(0.42 * k, -0.34 * k); ctx.lineTo(0.26 * k, -0.4 * k); ctx.lineTo(0.42 * k, -0.46 * k); ctx.closePath(); ctx.fill();
    } else if (name === 'campfire') {
      ctx.strokeStyle = '#7A5232'; ctx.lineWidth = 0.16 * k;
      ctx.beginPath(); ctx.moveTo(-0.62 * k, 0.72 * k); ctx.lineTo(0.62 * k, 0.38 * k); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0.62 * k, 0.72 * k); ctx.lineTo(-0.62 * k, 0.38 * k); ctx.stroke();
      ctx.fillStyle = '#E0712C';
      ctx.beginPath();
      ctx.moveTo(0, -0.9 * k);
      ctx.bezierCurveTo(0.42 * k, -0.46 * k, 0.4 * k, -0.02 * k, 0, 0.26 * k);
      ctx.bezierCurveTo(-0.4 * k, -0.02 * k, -0.42 * k, -0.46 * k, 0, -0.9 * k);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#F7C45A';
      ctx.beginPath();
      ctx.moveTo(0, -0.5 * k);
      ctx.bezierCurveTo(0.18 * k, -0.24 * k, 0.18 * k, -0.04 * k, 0, 0.1 * k);
      ctx.bezierCurveTo(-0.18 * k, -0.04 * k, -0.18 * k, -0.24 * k, 0, -0.5 * k);
      ctx.closePath(); ctx.fill();
    } else if (name === 'lantern') {
      ctx.fillStyle = 'rgba(242,196,90,.22)';
      ctx.beginPath(); ctx.arc(0, 0.05 * k, 0.92 * k, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#6B5A44'; ctx.lineWidth = 0.09 * k;
      ctx.beginPath(); ctx.arc(0, -0.42 * k, 0.26 * k, Math.PI, TAU); ctx.stroke();
      ctx.fillStyle = '#8A6B3E';
      roundRect(ctx, -0.34 * k, -0.46 * k, 0.68 * k, 0.16 * k, 0.04 * k); ctx.fill();
      ctx.fillStyle = '#F2C45A';
      roundRect(ctx, -0.42 * k, -0.30 * k, 0.84 * k, 0.86 * k, 0.12 * k); ctx.fill();
      ctx.fillStyle = '#FBE39A';
      roundRect(ctx, -0.27 * k, -0.16 * k, 0.54 * k, 0.58 * k, 0.08 * k); ctx.fill();
      ctx.fillStyle = '#8A6B3E';
      roundRect(ctx, -0.34 * k, 0.56 * k, 0.68 * k, 0.15 * k, 0.04 * k); ctx.fill();
      ctx.fillStyle = '#C0762E';
      ctx.beginPath(); ctx.ellipse(0, 0.13 * k, 0.09 * k, 0.18 * k, 0, 0, TAU); ctx.fill();
    } else if (name === 'boat') {
      ctx.strokeStyle = '#4A3A2A'; ctx.lineWidth = 0.07 * k;
      ctx.beginPath(); ctx.moveTo(0, -0.86 * k); ctx.lineTo(0, 0.3 * k); ctx.stroke();
      ctx.fillStyle = '#F1E6CC';
      ctx.beginPath(); ctx.moveTo(0.05 * k, -0.8 * k); ctx.lineTo(0.05 * k, 0.24 * k); ctx.lineTo(0.6 * k, 0.24 * k); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#DCCBA8';
      ctx.beginPath(); ctx.moveTo(-0.05 * k, -0.56 * k); ctx.lineTo(-0.05 * k, 0.24 * k); ctx.lineTo(-0.48 * k, 0.24 * k); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#6B5A44';
      ctx.beginPath(); ctx.moveTo(-0.72 * k, 0.28 * k); ctx.lineTo(0.72 * k, 0.28 * k); ctx.lineTo(0.48 * k, 0.7 * k); ctx.lineTo(-0.48 * k, 0.7 * k); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#8FA9BF'; ctx.lineWidth = 0.07 * k;
      ctx.beginPath(); ctx.moveTo(-0.6 * k, 0.86 * k); ctx.quadraticCurveTo(-0.3 * k, 0.78 * k, 0, 0.86 * k); ctx.quadraticCurveTo(0.3 * k, 0.94 * k, 0.6 * k, 0.86 * k); ctx.stroke();
    } else if (name === 'lighthouse') {
      ctx.fillStyle = '#E7A23E'; ctx.strokeStyle = '#E7A23E'; ctx.lineWidth = 0.07 * k;
      ctx.beginPath(); ctx.moveTo(-0.34 * k, -0.4 * k); ctx.lineTo(-0.72 * k, -0.5 * k); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0.34 * k, -0.4 * k); ctx.lineTo(0.72 * k, -0.5 * k); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-0.36 * k, -0.28 * k); ctx.lineTo(-0.74 * k, -0.24 * k); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0.36 * k, -0.28 * k); ctx.lineTo(0.74 * k, -0.24 * k); ctx.stroke();
      ctx.fillStyle = '#F0E7D6';
      ctx.beginPath(); ctx.moveTo(-0.3 * k, 0.74 * k); ctx.lineTo(0.3 * k, 0.74 * k); ctx.lineTo(0.2 * k, -0.18 * k); ctx.lineTo(-0.2 * k, -0.18 * k); ctx.closePath(); ctx.fill();
      ctx.save();
      ctx.beginPath(); ctx.moveTo(-0.3 * k, 0.74 * k); ctx.lineTo(0.3 * k, 0.74 * k); ctx.lineTo(0.2 * k, -0.18 * k); ctx.lineTo(-0.2 * k, -0.18 * k); ctx.closePath(); ctx.clip();
      ctx.fillStyle = '#C4553A';
      ctx.fillRect(-0.4 * k, 0.06 * k, 0.8 * k, 0.16 * k);
      ctx.fillRect(-0.4 * k, 0.42 * k, 0.8 * k, 0.16 * k);
      ctx.restore();
      ctx.fillStyle = '#F4C75B';
      ctx.fillRect(-0.24 * k, -0.44 * k, 0.48 * k, 0.26 * k);
      ctx.fillStyle = '#8A6B3E';
      ctx.beginPath(); ctx.moveTo(-0.3 * k, -0.44 * k); ctx.lineTo(0, -0.74 * k); ctx.lineTo(0.3 * k, -0.44 * k); ctx.closePath(); ctx.fill();
    } else if (name === 'spring') {
      drawDrop(ctx, 0, -0.86 * k, 0.62 * k, 0.82 * k, '#7FB0D6', null, 0);
      ctx.fillStyle = 'rgba(255,255,255,.75)';
      ctx.beginPath(); ctx.ellipse(-0.1 * k, -0.28 * k, 0.06 * k, 0.12 * k, 0.4, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#6E9DBF'; ctx.lineWidth = 0.08 * k;
      ctx.beginPath(); ctx.ellipse(0, 0.6 * k, 0.6 * k, 0.14 * k, 0, 0, TAU); ctx.stroke();
      ctx.globalAlpha = 0.6;
      ctx.beginPath(); ctx.ellipse(0, 0.8 * k, 0.86 * k, 0.2 * k, 0, 0, TAU); ctx.stroke();
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  /* ------------------------------------------------------------------ v2: contrast helpers (WCAG) */
  function srgbLin(v) { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
  function lumOf(rgb) { return 0.2126 * srgbLin(rgb[0]) + 0.7152 * srgbLin(rgb[1]) + 0.0722 * srgbLin(rgb[2]); }
  function contrastOf(a, b) { var x = Math.max(a, b), y = Math.min(a, b); return (x + 0.05) / (y + 0.05); }
  var INK_RGB = [43, 42, 40];
  var PAPER_RGB = [248, 243, 230];
  var DARK_ACCENTS = [[122, 30, 23], [138, 36, 28], [100, 24, 18]];
  var LIGHT_ACCENTS = [[240, 185, 154], [244, 178, 106], [247, 201, 138]];

  var SAMPLE_OFFS = [[0, 0], [-9, 0], [9, 0], [0, -9], [0, 9]];
  function sampleRGB(ctx, pts) {
    var out = [];
    for (var i = 0; i < pts.length; i++) {
      var x = pts[i][0], y = pts[i][1];
      try {
        var cand = [];
        for (var k = 0; k < SAMPLE_OFFS.length; k++) {
          var d = ctx.getImageData(x + SAMPLE_OFFS[k][0], y + SAMPLE_OFFS[k][1], 1, 1).data;
          cand.push([d[0], d[1], d[2]]);
        }
        /* median of the five so a stray particle behind the text stays an outlier */
        cand.sort(function (a, b) { return lumOf(a) - lumOf(b); });
        out.push(cand[2]);
      } catch (e) { out.push(null); }
    }
    return out;
  }
  function worstContrast(samples, fg, alpha) {
    var w = 99;
    for (var i = 0; i < samples.length; i++) {
      var bg = samples[i]; if (!bg) continue;
      var r = fg[0] * alpha + bg[0] * (1 - alpha);
      var g = fg[1] * alpha + bg[1] * (1 - alpha);
      var b = fg[2] * alpha + bg[2] * (1 - alpha);
      var c = contrastOf(lumOf([r, g, b]), lumOf(bg));
      if (c < w) w = c;
    }
    return w === 99 ? 9 : w;
  }
  function pickTheme(samples) {
    var cInk = worstContrast(samples, INK_RGB, 1);
    var cPaper = worstContrast(samples, PAPER_RGB, 1);
    var light = cPaper >= cInk;
    var main = light ? PAPER_RGB : INK_RGB;
    var mainC = light ? cPaper : cInk;
    var worstAt = -1, wv = 99;
    for (var i = 0; i < samples.length; i++) {
      var bg = samples[i]; if (!bg) continue;
      var c = contrastOf(lumOf(main), lumOf(bg));
      if (c < wv) { wv = c; worstAt = i; }
    }
    var softA = 0.82;
    if (worstContrast(samples, main, softA) < 4.5) softA = 1;
    var acc = accentFor(samples, light, main, mainC);
    return {
      light: light, main: main, mainC: mainC, softA: softA,
      accent: acc.rgb, accentC: acc.c, worst: mainC, worstAt: worstAt
    };
  }
  function accentFor(samples, light, main, mainC) {
    var cands = light ? LIGHT_ACCENTS : DARK_ACCENTS;
    for (var i = 0; i < cands.length; i++) {
      var c = worstContrast(samples, cands[i], 1);
      if (c >= 4.5) return { rgb: cands[i], c: c };
    }
    return { rgb: main, c: mainC };
  }
  /* v2: the fallback scrim is one smooth top + bottom gradient over the whole field
     (drawn before the medallion, so it never touches the figure or the badge). */
  function scrimFull(ctx, W, H, light, strength) {
    var c = light ? '24,22,20' : '251,246,235';
    ctx.save();
    var topEnd = H * 0.44;
    var g1 = ctx.createLinearGradient(0, 0, 0, topEnd);
    g1.addColorStop(0, 'rgba(' + c + ',' + strength + ')');
    g1.addColorStop(0.35, 'rgba(' + c + ',' + (strength * 0.72) + ')');
    g1.addColorStop(1, 'rgba(' + c + ',0)');
    ctx.fillStyle = g1; ctx.fillRect(0, 0, W, topEnd);
    var botStart = H * 0.52;
    var g2 = ctx.createLinearGradient(0, botStart, 0, H);
    g2.addColorStop(0, 'rgba(' + c + ',0)');
    g2.addColorStop(0.08, 'rgba(' + c + ',' + (strength * 0.45) + ')');
    g2.addColorStop(0.22, 'rgba(' + c + ',' + (strength * 0.90) + ')');
    g2.addColorStop(0.40, 'rgba(' + c + ',' + strength + ')');
    g2.addColorStop(1, 'rgba(' + c + ',' + strength + ')');
    ctx.fillStyle = g2; ctx.fillRect(0, botStart, W, H - botStart);
    ctx.restore();
  }
  /* text plan: sample → pick ink/paper → add a scrim only if the worst sample is under 4.5:1 */
  function planText(ctx, allPts, accentPts, scrimFn) {
    var s = sampleRGB(ctx, allPts);
    var th = pickTheme(s);
    var w0 = th.worst, at0 = th.worstAt, s0 = s;
    var tries = 0;
    var ADD = [0.52, 0.26, 0.26, 0.22];
    var mode = th.light;
    while (th.worst < 4.5 && tries < 4) {
      scrimFn(mode, ADD[tries]);
      s = sampleRGB(ctx, allPts);
      th = pickTheme(s);
      tries++;
    }
    if (accentPts) {
      var acc = accentFor(sampleRGB(ctx, accentPts), th.light, th.main, th.mainC);
      th.accent = acc.rgb; th.accentC = acc.c;
    }
    th.mainCss = cssOf(th.main);
    th.softCss = th.softA >= 1 ? cssOf(th.main) : cssOf(th.main, th.softA);
    th.accentCss = cssOf(th.accent);
    th.tries = tries;
    th.pts = allPts;
    th.samples = s;
    th.worst0 = w0; th.at0 = at0; th.samples0 = s0;
    return th;
  }

  /* ------------------------------------------------------------------ 1:1 profile picture */
  function drawPfp(ctx, row, o) {
    var W = 1080, H = 1080;
    var sea = DD.seasons[row.b];
    var st = stemOf(row);
    var g = GEO.pfp;
    drawBackdrop(ctx, W, H, sea, st);
    scatterBand(ctx, sea, seedOf(row, 2), 540, 540, g.band[0], g.band[1], sea.n, 4, 11);
    drawMedallion(ctx, g.med, sea, st, o.img, { zoom: true, particles: 4, pseed: seedOf(row, 3) });
    drawBadge(ctx, g.badge, o.icon, row.c);

    /* signature outside the circle, bottom-right: 時雨 mini seal + raindrop */
    var sigPts = [[972, 972], [1004, 966], [1030, 972], [1010, 1004], [1036, 996], [986, 1012]];
    var th = planText(ctx, sigPts, null, function (light, str) {
      /* small soft blob behind the signature */
      ctx.save();
      var c = light ? '24,22,20' : '251,246,235';
      var rg = ctx.createRadialGradient(996, 992, 10, 996, 992, 118);
      rg.addColorStop(0, 'rgba(' + c + ',' + str + ')');
      rg.addColorStop(1, 'rgba(' + c + ',0)');
      ctx.fillStyle = rg; ctx.fillRect(860, 860, 220, 220);
      ctx.restore();
    });
    drawSeal(ctx, g.sigSeal.x, g.sigSeal.y, g.sigSeal.size);
    var col = cssOf(th.main, Math.min(0.90, th.softA));
    drawDrop(ctx, g.sigDrop.cx, g.sigDrop.top, g.sigDrop.s, g.sigDrop.s * 1.36, null, col, 3.4);
    ctx.save();
    ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(g.sigDrop.cx, g.sigDrop.top + g.sigDrop.s * 0.78);
    ctx.lineTo(g.sigDrop.cx, g.sigDrop.top + g.sigDrop.s * 1.06);
    ctx.stroke();
    ctx.restore();
    return th;
  }

  /* ------------------------------------------------------------------ 4:5 feed card */
  function drawFeed(ctx, row, o) {
    var W = 1080, H = 1350;
    var sea = DD.seasons[row.b];
    var st = stemOf(row);
    var g = GEO.feed;
    drawBackdrop(ctx, W, H, sea, st);
    scatter(ctx, sea, seedOf(row, 4), sea.n, 4, 10, { x0: 0, y0: 0, x1: W, y1: H });

    /* contrast plan under every text zone (sampled before the medallion: text never overlaps it) */
    var ptsTop = [[84, 70], [170, 70], [260, 70], [340, 70], [850, 74], [930, 74], [1000, 74]];
    var ptsTitle = [[110, 956], [300, 956], [540, 956], [780, 956], [970, 956], [540, 992]];
    var ptsCopy = [[130, 1070], [340, 1070], [540, 1070], [740, 1070], [950, 1070], [540, 1100]];
    var ptsDom = [[790, 1202], [900, 1202], [1000, 1202]];
    var all = ptsTop.concat(ptsTitle, ptsCopy, ptsDom);
    var th = planText(ctx, all, ptsCopy, function (light, str) {
      scrimFull(ctx, W, H, light, str);
    });

    drawMedallion(ctx, g.med, sea, st, o.img, { particles: 4, pseed: seedOf(row, 8) });
    drawBadge(ctx, g.badge, o.icon, row.c);

    /* top row: NO. 047 / 120  ·  DANBI 120 */
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
    setFont(ctx, '500', 30, FONT.mono); setLS(ctx, '2.4px');
    ctx.fillStyle = th.softCss;
    ctx.fillText('NO. ' + row.no + ' / 120', g.noX, g.noY);
    setLS(ctx, '0px');
    ctx.textAlign = 'right';
    setFont(ctx, '500', 24, FONT.mono); setLS(ctx, '1.6px');
    ctx.fillStyle = th.softCss;
    ctx.fillText('DANBI 120', g.tagX, g.tagY);
    setLS(ctx, '0px');

    /* title — auto-shrink to 920px */
    ctx.textAlign = 'center';
    ctx.fillStyle = th.mainCss;
    var ts = fitSize(ctx, row.t, '700', FONT.serif, 84, 36, 920, 2);
    setFont(ctx, '700', ts, FONT.serif);
    ctx.fillText(row.t, 540, g.titleY);

    /* mood copy — auto-shrink to 920px */
    ctx.fillStyle = th.accentCss;
    var cs = fitSize(ctx, row.m, '700', FONT.sans, 36, 22, 920, 2);
    setFont(ctx, '700', cs, FONT.sans);
    ctx.fillText(row.m, 540, g.copyY);

    /* divider */
    ctx.strokeStyle = 'rgba(201,164,92,.55)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(88, g.divY); ctx.lineTo(992, g.divY); ctx.stroke();

    drawSeal(ctx, g.seal.x, g.seal.y, g.seal.size);

    ctx.textAlign = 'right';
    setFont(ctx, '500', 26, FONT.mono); setLS(ctx, '1px');
    ctx.fillStyle = th.softCss;
    ctx.fillText('siumyeongri.com', g.domainX, g.domainY);
    setLS(ctx, '0px');
    return th;
  }

  /* ------------------------------------------------------------------ 9:16 story card */
  function drawStory(ctx, row, o) {
    var W = 1080, H = 1920;
    var sea = DD.seasons[row.b];
    var st = stemOf(row);
    var g = GEO.story;
    drawBackdrop(ctx, W, H, sea, st);
    scatter(ctx, sea, seedOf(row, 5), Math.round(sea.n * 1.25), 5, 13, { x0: 0, y0: 0, x1: W, y1: H });

    var ptsLabel = [[160, 300], [340, 300], [540, 300], [740, 300], [920, 300]];
    var ptsH1 = [[150, 1268], [360, 1268], [540, 1268], [720, 1268], [930, 1268]];
    var ptsH2 = [[150, 1362], [380, 1362], [540, 1362], [700, 1362], [930, 1362]];
    var ptsDom = [[300, 1472], [540, 1472], [780, 1472]];
    var all = ptsLabel.concat(ptsH1, ptsH2, ptsDom);
    var th = planText(ctx, all, ptsH2, function (light, str) {
      scrimFull(ctx, W, H, light, str);
    });

    drawSeal(ctx, g.seal.x, g.seal.y, g.seal.size);

    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    setFont(ctx, '500', 28, FONT.mono); setLS(ctx, '2.8px');
    ctx.fillStyle = th.softCss;
    ctx.fillText('NO. ' + row.no + ' / 120 · SIUMYEONGRI.COM', 540, g.labelY);
    setLS(ctx, '0px');

    drawMedallion(ctx, g.med, sea, st, o.img, { particles: 4, pseed: seedOf(row, 9) });
    drawBadge(ctx, g.badge, o.icon, row.c);

    /* hook line 1 — I got {title} — */
    var h1 = 'I got ' + row.t + ' —';
    var s1 = fitSize(ctx, h1, '700', FONT.serif, 64, 34, 940, 2);
    setFont(ctx, '700', s1, FONT.serif);
    ctx.fillStyle = th.mainCss;
    ctx.fillText(h1, 540, g.hook1Y);

    /* hook line 2 — What's yours? */
    setFont(ctx, '700', 92, FONT.serif);
    ctx.fillStyle = th.accentCss;
    ctx.fillText('What’s yours?', 540, g.hook2Y);

    /* domain */
    setFont(ctx, '500', 30, FONT.mono); setLS(ctx, '1.2px');
    ctx.fillStyle = th.softCss;
    ctx.fillText('siumyeongri.com', 540, g.domainY);
    setLS(ctx, '0px');

    /* link sticker safe slot: g.sticker (290–790 × 1540–1660) stays empty on purpose */
    return th;
  }

  /* ------------------------------------------------------------------ buddy (chemistry) card */
  function drawBuddy(ctx, row, rowB, o) {
    var W = 1080, H = 1350;
    var seaA = DD.seasons[row.b], seaB = DD.seasons[rowB.b];
    var stA = stemOf(row), stB = stemOf(rowB);
    var g = GEO.buddy;

    /* left / right day-master skies, meeting softly down the middle */
    var bg = ctx.createLinearGradient(0, 0, W, 0);
    bg.addColorStop(0, stA.sky[0]); bg.addColorStop(0.36, stA.sky[1]);
    bg.addColorStop(0.5, shade(mixHex(stA.sky[1], stB.sky[1]), 0.9));
    bg.addColorStop(0.64, stB.sky[1]); bg.addColorStop(1, stB.sky[0]);
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    /* season light on each side */
    var gl = ctx.createRadialGradient(W * 0.20, H * 0.30, 0, W * 0.20, H * 0.30, W * 0.56);
    gl.addColorStop(0, hexA(seaA.bottom, 0.55)); gl.addColorStop(1, hexA(seaA.bottom, 0));
    ctx.fillStyle = gl; ctx.fillRect(0, 0, W, H);
    var gr = ctx.createRadialGradient(W * 0.80, H * 0.30, 0, W * 0.80, H * 0.30, W * 0.56);
    gr.addColorStop(0, hexA(seaB.bottom, 0.55)); gr.addColorStop(1, hexA(seaB.bottom, 0));
    ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
    /* day-master key light at the outer top corners */
    var kl = ctx.createRadialGradient(W * 0.05, H * 0.08, 0, W * 0.05, H * 0.08, W * 0.5);
    kl.addColorStop(0, hexA(stA.light, stA.lightA)); kl.addColorStop(1, hexA(stA.light, 0));
    ctx.fillStyle = kl; ctx.fillRect(0, 0, W, H);
    var kr = ctx.createRadialGradient(W * 0.95, H * 0.08, 0, W * 0.95, H * 0.08, W * 0.5);
    kr.addColorStop(0, hexA(stB.light, stB.lightA)); kr.addColorStop(1, hexA(stB.light, 0));
    ctx.fillStyle = kr; ctx.fillRect(0, 0, W, H);
    /* season horizon */
    var hg = ctx.createLinearGradient(0, H * 0.5, 0, H);
    hg.addColorStop(0, hexA(seaA.top, 0)); hg.addColorStop(1, hexA(seaA.top, 0.32));
    ctx.fillStyle = hg; ctx.fillRect(0, 0, W / 2, H);
    ctx.restore();

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    var hg2 = ctx.createLinearGradient(0, H * 0.5, 0, H);
    hg2.addColorStop(0, hexA(seaB.top, 0)); hg2.addColorStop(1, hexA(seaB.top, 0.32));
    ctx.fillStyle = hg2; ctx.fillRect(W / 2, 0, W / 2, H);
    ctx.restore();

    if (seaA.key === 'zi' || seaB.key === 'zi' ||
        (lumOf(hexRgb(stA.sky[0])) + lumOf(hexRgb(stA.sky[1]))) / 2 < 0.18 ||
        (lumOf(hexRgb(stB.sky[0])) + lumOf(hexRgb(stB.sky[1]))) / 2 < 0.18) {
      applyNightVeil(ctx, W, H, [[W * 0.2, H * 0.15], [W * 0.8, H * 0.15], [W * 0.5, H * 0.6], [W * 0.2, H * 0.85], [W * 0.8, H * 0.85]]);
    }

    scatter(ctx, seaA, seedOf(row, 6), Math.round(seaA.n * 0.6), 4, 9, { x0: 0, y0: 0, x1: W / 2, y1: H });
    scatter(ctx, seaB, seedOf(rowB, 7), Math.round(seaB.n * 0.6), 4, 9, { x0: W / 2, y0: 0, x1: W, y1: H });

    /* contrast plan under every text zone (before the medallions) */
    var ptsLabel = [[350, 78], [540, 78], [730, 78]];
    var ptsNum = [[280, 730], [356, 730], [724, 730], [800, 730]];
    var ptsName = [[270, 776], [366, 776], [714, 776], [810, 776]];
    var ptsChem = [[200, 900], [540, 900], [880, 900], [260, 950], [540, 950], [820, 950], [540, 995]];
    var ptsDom = [[790, 1104], [900, 1104], [1000, 1104]];
    var all = ptsLabel.concat(ptsNum, ptsName, ptsChem, ptsDom);
    var th = planText(ctx, all, null, function (light, str) {
      scrimFull(ctx, W, H, light, str);
    });
    var main = th.mainCss, soft = th.softCss;

    drawMedallion(ctx, g.L, seaA, stA, o.img, { particles: 2, pseed: seedOf(row, 11) });
    drawMedallion(ctx, g.R, seaB, stB, o.imgB, { particles: 2, pseed: seedOf(rowB, 12) });

    /* centre droplet */
    drawDrop(ctx, g.drop.cx, g.drop.cy - g.drop.h / 2, g.drop.w, g.drop.h, 'rgba(248,243,229,.92)', 'rgba(201,164,92,.6)', 2.5);

    /* top label: NO. 107 × NO. 047 */
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    setFont(ctx, '500', 32, FONT.mono); setLS(ctx, '2px');
    ctx.fillStyle = soft;
    ctx.fillText('NO. ' + row.no + ' × NO. ' + rowB.no, 540, g.labelY);
    setLS(ctx, '0px');

    /* numbers */
    setFont(ctx, '500', 26, FONT.mono); setLS(ctx, '1.4px');
    ctx.fillStyle = soft;
    ctx.fillText('NO. ' + row.no, g.L.cx, g.numY);
    ctx.fillText('NO. ' + rowB.no, g.R.cx, g.numY);
    setLS(ctx, '0px');

    /* names — one line each, shrunk to 400px */
    ctx.fillStyle = main;
    var ns1 = fitSize(ctx, row.t, '600', FONT.sans, 24, 15, 400, 1);
    setFont(ctx, '600', ns1, FONT.sans); ctx.fillText(row.t, g.L.cx, g.nameY);
    ctx.fillStyle = main;
    var ns2 = fitSize(ctx, rowB.t, '600', FONT.sans, 24, 15, 400, 1);
    setFont(ctx, '600', ns2, FONT.sans); ctx.fillText(rowB.t, g.R.cx, g.nameY);

    /* chemistry line — up to 3 lines, fitted inside the 138px block */
    var line = buddyLine(parseInt(row.no, 10), parseInt(rowB.no, 10));
    var chosen = null;
    for (var fs = 52; fs >= 28; fs--) {
      setFont(ctx, '700', fs, FONT.serif);
      var lines = wrapText(ctx, line, 900);
      var maxLines = fs <= 40 ? 3 : 2;
      if (lines.length <= maxLines && lines.length * fs * 1.3 <= g.chemH + 4) { chosen = { fs: fs, lines: lines }; break; }
    }
    if (!chosen) {
      setFont(ctx, '700', 28, FONT.serif);
      chosen = { fs: 28, lines: wrapText(ctx, line, 900).slice(0, 4) };
    }
    var lh = chosen.fs * 1.3;
    var total = chosen.lines.length * lh;
    var top = g.chemTop + (g.chemH - total) / 2;
    ctx.fillStyle = main;
    setFont(ctx, '700', chosen.fs, FONT.serif);
    for (var i = 0; i < chosen.lines.length; i++) {
      ctx.fillText(chosen.lines[i], 540, top + i * lh + chosen.fs * 0.82);
    }

    /* divider + seal + domain */
    ctx.strokeStyle = 'rgba(201,164,92,.55)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(88, g.divY); ctx.lineTo(992, g.divY); ctx.stroke();
    drawSeal(ctx, g.seal.x, g.seal.y, g.seal.size);
    ctx.textAlign = 'right';
    setFont(ctx, '500', 26, FONT.mono); setLS(ctx, '1px');
    ctx.fillStyle = soft;
    ctx.fillText('siumyeongri.com', g.domainX, g.domainY);
    setLS(ctx, '0px');
    return th;
  }

  function mixHex(a, b, t) {
    if (t === undefined) t = 0.5;
    var A = hexRgb(a), B = hexRgb(b);
    var r = Math.round(A[0] * (1 - t) + B[0] * t);
    var g = Math.round(A[1] * (1 - t) + B[1] * t);
    var bl = Math.round(A[2] * (1 - t) + B[2] * t);
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1);
  }
  function mixColor(a, b) {
    var A = hexRgb(a), B = hexRgb(b);
    var r = Math.round((A[0] + B[0]) / 2), g = Math.round((A[1] + B[1]) / 2), bl = Math.round((A[2] + B[2]) / 2);
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1);
  }

  /* ------------------------------------------------------------------ chemistry (pure functions) */
  function pad3(n) { n = parseInt(n, 10); return (n < 100 ? (n < 10 ? '00' : '0') : '') + n; }
  function pairIndex(a, b) {
    var i = Math.min(a, b), j = Math.max(a, b);
    return (i - 1) * 121 - (i - 1) * i / 2 + (j - i);
  }
  function stemIdx(n) { return Math.floor((n - 1) / 12); }
  function branchIdx(n) { return (n - 1) % 12; }
  var STEM_EL = ['wood', 'wood', 'fire', 'fire', 'earth', 'earth', 'metal', 'metal', 'water', 'water'];
  var EL_ORDER = ['wood', 'fire', 'earth', 'metal', 'water'];
  function elemKey(sa, sb) {
    var a = STEM_EL[sa], b = STEM_EL[sb];
    if (EL_ORDER.indexOf(a) > EL_ORDER.indexOf(b)) { var t = a; a = b; b = t; }
    return a + '|' + b;
  }
  function buddyLine(a, b) {
    var rows = DD.rows, ra = rows[a - 1], rb = rows[b - 1];
    if (!ra || !rb) return '';
    if (a === b) return DD.chem.twin[branchIdx(a)];
    var key = (a < b ? pad3(a) + '-' + pad3(b) : pad3(b) + '-' + pad3(a));
    if (ra.match === pad3(b) || rb.match === pad3(a)) return DD.match[key];
    var sa = stemIdx(a), sb = stemIdx(b), ba = branchIdx(a), bb = branchIdx(b);
    var d = Math.abs(ba - bb); d = Math.min(d, 12 - d);
    var cat = d === 1 ? '1' : (d <= 3 ? '2' : (d <= 5 ? '4' : '6'));
    var tail = DD.chem.dist[cat];
    if (sa === sb) return DD.chem.stem[sa] + ' ' + tail;
    var opener = DD.chem.elem[elemKey(sa, sb)];
    if (ba === bb) return opener + ' ' + cap(DD.chem.branch[ba]);
    return opener + ' ' + cap(tail);
  }
  function buddyKind(a, b) {
    if (a === b) return 'twin';
    var ra = DD.rows[a - 1], rb = DD.rows[b - 1];
    if (ra.match === pad3(b) || rb.match === pad3(a)) return 'match';
    if (stemIdx(a) === stemIdx(b)) return 'stem';
    if (branchIdx(a) === branchIdx(b)) return 'branch';
    return 'general';
  }

  /* ------------------------------------------------------------------ fonts + images */
  var imgCache = {};
  function loadImageOnce(src) {
    return new Promise(function (resolve) {
      if (typeof Image === 'undefined') { resolve(null); return; }
      var img = new Image();
      img.onload = function () { resolve(img.naturalWidth ? img : null); };
      img.onerror = function () { resolve(null); };
      img.src = src;
    });
  }
  /* ten day-master figures (v3) — default before a day pillar is known, and fallback */
  function loadStemCharacter(stemIdx) {
    var key = DD.stems[stemIdx];
    if (Object.prototype.hasOwnProperty.call(imgCache, key)) return Promise.resolve(imgCache[key]);
    return new Promise(function (resolve) {
      if (typeof Image === 'undefined') { resolve(null); return; }
      /* data URL bundle (danbi-assets.js) first — never taints the canvas on file:// / opaque-origin WebViews */
      var cands = [];
      if (global.DANBI_ASSETS && typeof global.DANBI_ASSETS[key] === 'string' && global.DANBI_ASSETS[key]) cands.push(global.DANBI_ASSETS[key]);
      cands.push('assets/danbi_' + key + '.jpg');
      cands.push('assets/danbi_' + key + '.jpg?r=3');
      var i = 0;
      function tryNext() {
        if (i >= cands.length) { imgCache[key] = null; resolve(null); return; }
        var img = new Image();
        img.onload = function () { if (img.naturalWidth) { imgCache[key] = img; resolve(img); } else { i++; tryNext(); } };
        img.onerror = function () { i++; tryNext(); };
        img.src = cands[i];
      }
      tryNext();
    });
  }
  /* 60 day-pillar figures — over https the ~45KB file is fetched on demand; the data URL bundle
     (danbi-assets-60.js) is loaded only for file:// / opaque-origin WebViews or if the file fails. */
  var iljuBundlePromise = null;
  function loadIljuBundle() {
    if (global.DANBI60_ASSETS) return Promise.resolve(global.DANBI60_ASSETS);
    if (iljuBundlePromise) return iljuBundlePromise;
    iljuBundlePromise = new Promise(function (resolve) {
      try {
        if (typeof document === 'undefined') { resolve(null); return; }
        var s = document.createElement('script');
        s.async = true;
        s.onload = function () { resolve(global.DANBI60_ASSETS || null); };
        s.onerror = function () { resolve(null); };
        s.src = ILJU_BUNDLE + ILJU_V;
        (document.head || document.documentElement).appendChild(s);
      } catch (e) { resolve(null); }
    });
    return iljuBundlePromise;
  }
  function loadIljuCharacter(key) {
    var ck = '60:' + key;
    if (Object.prototype.hasOwnProperty.call(imgCache, ck)) return Promise.resolve(imgCache[ck]);
    function fromBundle() {
      return loadIljuBundle().then(function (B) {
        if (!B || typeof B[key] !== 'string' || !B[key]) return null;
        return loadImageOnce(B[key]);
      });
    }
    function fromUrl() { return loadImageOnce(ILJU_BASE + 'danbi_60_' + key + '.jpg' + ILJU_V); }
    var p = OPAQUE_ORIGIN ? fromBundle() : fromUrl().then(function (img) {
      if (img) return img;
      return fromBundle();
    });
    return p.then(function (img) {
      imgCache[ck] = (img && img.naturalWidth) ? img : null;
      return imgCache[ck];
    });
  }
  function loadCharacter(stemIdx, iljuIdx) {
    var ikey = iljuKeyOf(iljuIdx);
    if (ikey) {
      return loadIljuCharacter(ikey).then(function (img) {
        return img || loadStemCharacter(stemIdx);
      });
    }
    return loadStemCharacter(stemIdx);
  }
  function fontsReady() {
    if (typeof document === 'undefined' || !document.fonts) return Promise.resolve();
    var wants = [
      '700 64px "Bodoni Moda"', '400 40px "Bodoni Moda"',
      '700 36px Pretendard', '600 24px Pretendard',
      '500 28px "JetBrains Mono"', '700 26px Hahmlet'
    ];
    var ps = [];
    for (var i = 0; i < wants.length; i++) {
      try { ps.push(document.fonts.load(wants[i])); } catch (e) { /* noop */ }
    }
    return Promise.all(ps).then(function () { return document.fonts.ready; }).catch(function () {});
  }

  /* ------------------------------------------------------------------ public draw / export */
  function draw(canvas, row, track, opts) {
    opts = opts || {};
    var dim = TRACKS[track];
    if (!dim) return Promise.reject(new Error('unknown track ' + track));
    canvas.width = dim.w; canvas.height = dim.h;
    var ctx = canvas.getContext('2d');
    if (!ctx) return Promise.reject(new Error('no 2d context'));
    var buddy = opts.buddy || null;
    var need = [loadCharacter(row.s, row.ilju)];
    if (buddy) need.push(loadCharacter(buddy.s, buddy.ilju));
    return fontsReady().then(function () { return Promise.all(need); }).then(function (imgs) {
      ctx.clearRect(0, 0, dim.w, dim.h);
      var o = {
        img: imgs[0] || null,
        imgB: imgs[1] || null,
        icon: opts.icon || null
      };
      if (track === 'pfp') return drawPfp(ctx, row, o);
      if (track === 'feed') return drawFeed(ctx, row, o);
      if (track === 'story') return drawStory(ctx, row, o);
      if (track === 'buddy') return drawBuddy(ctx, row, buddy, o);
      return null;
    });
  }

  var exportCanvas = null;
  function dataURLToBlob(url) {
    var bin = atob(String(url).split(',')[1]), arr = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return new Blob([arr], { type: 'image/png' });
  }
  /* toBlob: cut off when the callback returns null or never arrives (some Android WebViews) */
  function canvasToBlob(canvas, timeoutMs) {
    return new Promise(function (resolve, reject) {
      var settled = false;
      var timer = setTimeout(function () { finish(reject, new Error('toBlob timeout')); }, timeoutMs || 6000);
      function finish(fn, v) { if (settled) return; settled = true; clearTimeout(timer); fn(v); }
      try {
        if (!canvas.toBlob) { finish(reject, new Error('toBlob unavailable')); return; }
        canvas.toBlob(function (b) { if (b) finish(resolve, b); else finish(reject, new Error('toBlob returned null')); }, 'image/png');
      } catch (e) { finish(reject, e); }
    });
  }
  function exportPNG(row, track, opts) {
    if (!exportCanvas && typeof document !== 'undefined') exportCanvas = document.createElement('canvas');
    return draw(exportCanvas, row, track, opts).then(function () {
      return canvasToBlob(exportCanvas, 6000).catch(function (err1) {
        /* toBlob failed → try toDataURL once (keep both reasons in the message) */
        try {
          return dataURLToBlob(exportCanvas.toDataURL('image/png'));
        } catch (err2) {
          throw new Error('toBlob: ' + (err1 && err1.message ? err1.message : err1) + ' / toDataURL: ' + (err2 && err2.message ? err2.message : err2));
        }
      });
    });
  }
  function fileName(row, track, buddy) {
    if (track === 'pfp') return 'danbi-pfp-' + row.no + '.png';
    if (track === 'story') return 'danbi-story-' + row.no + '.png';
    if (track === 'feed') return 'danbi-feed-' + row.no + '.png';
    if (track === 'buddy') return 'danbi-buddy-' + row.no + 'x' + (buddy ? buddy.no : '000') + '.png';
    return 'danbi-' + row.no + '.png';
  }

  global.DANBI_CARD = {
    TRACKS: TRACKS,
    GEO: GEO,
    FONT: FONT,
    FACE: FACE,
    STEM: STEM,
    rowOf: function (n) { return DD.rows[n - 1] || null; },
    seasonOf: function (row) { return DD.seasons[row.b]; },
    propFor: function (hpKey) { return DD.prop[hpKey] || null; },
    pad3: pad3,
    pairIndex: pairIndex,
    stemIdx: stemIdx,
    branchIdx: branchIdx,
    elemKey: elemKey,
    buddyLine: buddyLine,
    buddyKind: buddyKind,
    ILJU_KEYS: ILJU_KEYS,
    iljuKeyOf: iljuKeyOf,
    loadCharacter: loadCharacter,
    loadIljuCharacter: loadIljuCharacter,
    fontsReady: fontsReady,
    draw: draw,
    exportPNG: exportPNG,
    fileName: fileName
  };
})(typeof window !== 'undefined' ? window : this);
