/* ============================================================================
   단비 카드 렌더러 (danbi-card.js) — 《내 사주의 계절》 2030 프사 바이럴 카드
   설계 정본: documents/siu_danbi_pfp_spec_20261222.md §2 · §4 · §5
   · 트랙 4종: pfp 1080×1080 / feed 1080×1350 / story 1080×1920 / buddy 1080×1350
   · 외부 요청 0 — 글꼴은 기기에 있는 이름(Hahmlet · Pretendard · JetBrains Mono · Bodoni Moda)만 부른다
   · 서버 0 · 저장 0 · 점수 0 — 모든 그림은 이 파일 안에서 결정적으로 그려진다
   ========================================================================== */
(function (global) {
  'use strict';

  var STEM_KEYS = ['gap', 'eul', 'byeong', 'jeong', 'mu', 'gi', 'gyeong', 'sin', 'im', 'gye'];

  /* 60갑자 일주 키 — 사주 엔진 day.index(0=甲子 … 59=癸亥)와 같은 순서.
     2026-12-26: 순수 단비 60일주 원본(danbi-60-pure)을 웹에 연동.
     일주(일간+일지)가 계산되면 그 일주의 그림을 쓰고, 없거나 로딩에 실패하면 기존 일간 10종으로 떨어진다. */
  var BRANCH_KEYS = ['ja', 'chuk', 'in', 'myo', 'jin', 'sa', 'o', 'mi', 'sin', 'yu', 'sul', 'hae'];
  var ILJU_KEYS = [];
  for (var _ij = 0; _ij < 60; _ij++) ILJU_KEYS.push(STEM_KEYS[_ij % 10] + BRANCH_KEYS[_ij % 12]);
  function iljuKeyOf(idx) {
    return (typeof idx === 'number' && idx >= 0 && idx < 60 && Math.floor(idx) === idx) ? ILJU_KEYS[idx] : null;
  }
  /* 60일주 에셋 — web/mulsang/assets/ilju/ 한 벌을 두 페이지가 공유한다(/ko/mulsang/은 ../ 경로) */
  var ILJU_BASE = (typeof global.DANBI_ILJU_BASE === 'string' && global.DANBI_ILJU_BASE) || '../../mulsang/assets/ilju/';
  var ILJU_BUNDLE = (typeof global.DANBI60_BUNDLE === 'string' && global.DANBI60_BUNDLE) || '../../mulsang/danbi-assets-60.js';
  var ILJU_V = '?v=20261226_60';
  var OPAQUE_ORIGIN = (function () {
    try {
      if (typeof location === 'undefined') return false;
      if (location.protocol === 'file:') return true;
      return !location.origin || location.origin === 'null' || location.origin === 'undefined';
    } catch (e) { return false; }
  })();

  var SERIF = 'Hahmlet, "Noto Serif CJK KR", "Nanum Myeongjo", Batang, serif';
  var SANS = 'Pretendard, "Apple SD Gothic Neo", "Noto Sans CJK KR", sans-serif';
  var MONO = '"JetBrains Mono", "D2Coding", "Courier New", monospace';
  var WATERMARK = 'siumyeongri.com/ko/mulsang/';
  var LATIN = '"Bodoni Moda", "Times New Roman", Georgia, serif';

  var INK = '#2B2A28';       /* 먹 */
  var PAPER = '#F8F3E6';     /* 백자(어두운 계절 글자) */
  var PORCELAIN = '#F3EEE4';
  var GOLD = '#C9A45C';
  var SEAL_RED = '#A82E24';
  var SEAL_TXT = '#F8F5EE';

  /* ---------- 트랙 표 ---------- */
  var TRACKS = {
    pfp:   { w: 1080, h: 1080 },
    feed:  { w: 1080, h: 1350 },
    story: { w: 1080, h: 1920 },
    buddy: { w: 1080, h: 1350 }
  };

  /* ---------- 12월지 계절 배경 · 파티클 (§3.7) — branchIdx 0..11 = 寅 卯 辰 巳 午 未 申 酉 戌 亥 子 丑 ---------- */
  var SEASONS = [
    { name: '寅', top: '#EAF3EC', bottom: '#CFE0D8', glow: '#F7F3E6', p: { kind: 'drop',    n: 10, color: '#FFFFFF' }, dark: false },
    { name: '卯', top: '#FDEFF0', bottom: '#F4C6CC', glow: '#FFF6F0', p: { kind: 'petal',   n: 8,  color: '#FFFFFF' }, dark: false },
    { name: '辰', top: '#E7F0D2', bottom: '#CBDDA0', glow: '#FBF8E8', p: { kind: 'leaf',    n: 8,  color: '#F4F7E4' }, dark: false },
    { name: '巳', top: '#CFE6C8', bottom: '#8DBF8B', glow: '#F4F9E7', p: { kind: 'sparkle', n: 8,  color: '#F8FFE9' }, dark: false },
    { name: '午', top: '#FFE6B8', bottom: '#F6B65A', glow: '#FFF6DA', p: { kind: 'dust',    n: 12, color: '#FFF9E8' }, dark: false },
    { name: '未', top: '#BFE6DF', bottom: '#5FA9A0', glow: '#ECFBF5', p: { kind: 'shimmer', n: 6,  color: '#F2FFFA' }, dark: false },
    { name: '申', top: '#DCE9F5', bottom: '#A9C4DD', glow: '#F7FBFF', p: { kind: 'wind',    n: 10, color: '#FFFFFF' }, dark: false },
    { name: '酉', top: '#FFE0B0', bottom: '#E0A04E', glow: '#FFF4DE', p: { kind: 'seed',    n: 8,  color: '#FFF2D6' }, dark: false },
    { name: '戌', top: '#F2C4A8', bottom: '#C76B4A', glow: '#FFE9D8', p: { kind: 'maple',   n: 8,  color: '#FFE8D6' }, dark: true },
    { name: '亥', top: '#D5D6E8', bottom: '#8E90B5', glow: '#F4F2FF', p: { kind: 'snow',    n: 8,  color: '#FFFFFF' }, dark: true },
    { name: '子', top: '#4A5D91', bottom: '#2C3A63', glow: '#9FB6E8', p: { kind: 'star',    n: 18, color: '#E8F0FF' }, dark: true },
    { name: '丑', top: '#F2F7FC', bottom: '#DDE6F0', glow: '#FFFFFF', p: { kind: 'snow',    n: 14, color: '#FFFFFF' }, dark: false }
  ];

  /* ---------- 좌표표 (§2) — 그리는 자리도 전부 이 상수에서만 읽는다 ---------- */
  var COORD = {
    pfp: {
      aura: { cx: 540, cy: 540, r: 498, lw: 36, blur: 22 },
      disc: { cx: 540, cy: 540, r: 452 },
      ringIn: 462, ringOut: 538,                       /* 파티클은 460 < r ≤ 540 바깥 띠에만 */
      char: { cx: 540, top: 140, h: 660 },             /* 도자 그림 실루엣 높이 660 · y 140~800 */
      badge: { x: 254, y: 800, r: 54 },
      sig: { x: 1000, y: 1000, dropH: 24, textSize: 24 }   /* 원 밖 우하단 4~5% 미니 서명 */
    },
    feed: {
      no:     { x: 72,  y: 84, size: 30, ls: 2.4 },
      mark:   { x: 1008, y: 84, size: 24 },
      med:    { cx: 540, cy: 478, R: 384 },
      aura:   { r: 354, lw: 26 },
      disc:   { r: 320 },
      char:   { cx: 540, top: 170, h: 600 },
      badge:  { x: 272, y: 748, r: 48 },
      title:  { cx: 540, y: 986,  size: 84, min: 56, maxW: 920 },
      titleEn:{ cx: 540, y: 1034, size: 30, ls: 0.6, maxW: 920 },
      mood:   { cx: 540, y: 1094, size: 36, min: 26, maxW: 920 },
      gold:   { y: 1142, x0: 88, x1: 992, lw: 2 },
      seal:   { x: 72, y: 1168, size: 64 },
      domain: { x: 1008, y: 1212, size: 26, ls: 1.04 }
    },
    story: {
      seal:   { x: 72, y: 262, size: 60 },
      top:    { cx: 540, y: 308, size: 28, ls: 2.8 },
      med:    { cx: 540, cy: 760, R: 420 },
      aura:   { r: 390, lw: 30 },
      disc:   { r: 352 },
      char:   { cx: 540, top: 425, h: 660 },
      badge:  { x: 238, y: 1062, r: 54 },
      hook1:  { cx: 540, y: 1300, size: 68, min: 48, maxW: 940 },
      hook1b: { y1: 1244, y2: 1322 },
      hook2:  { cx: 540, y: 1400, ySplit: 1424, size: 88, text: '너는 뭐 나와?' },
      domain: { cx: 540, y: 1482, size: 30 },
      sticker:{ x0: 290, x1: 790, y0: 1540, y1: 1660 }  /* 인스타 링크 스티커 자리 — 비워 둔다 */
    },
    buddy: {
      label:  { cx: 540, y: 92, size: 32 },
      left:   { cx: 318, cy: 470, R: 212 },
      right:  { cx: 762, cy: 470, R: 212 },
      aura:   { r: 194, lw: 16 },
      disc:   { r: 176 },
      char:   { top: 302, h: 330 },
      drop:   { cx: 540, cy: 470, h: 32 },
      num:    { y: 738, size: 26 },
      name:   { y: 782, size: 24, min: 18, maxW: 400 },
      chem:   { y0: 862, y1: 1000, size: 54, min: 40, maxW: 900, lh: 1.32 },
      gold:   { y: 1036, x0: 88, x1: 992, lw: 2 },
      seal:   { x: 72, y: 1072, size: 60 },
      domain: { x: 1008, y: 1114, size: 26 }
    }
  };

  /* 도자 그림 원본(1024 정사각) 안의 실루엣 기준 상자 — 열 종이 같은 좌표계를 쓴다 */
  var SRC = { size: 1024, cx: 512, top: 135, bottom: 905 };

  /* ---------- 일간 10종 실측 기하 (원본 1024 기준, 2026-12-22) ----------
     eyeY: 점눈 중심 높이(다른 9종 467 · 04 정화만 491로 얼굴이 낮다)
     headW/headRow: 머리(후드·장식 포함) 가장 넓은 폭과 그 높이
     top/bottom: 장식 꼭대기 ~ 발끝  */
  var STEM_GEO = [
    { top: 135, eyeY: 467, bottom: 926, headW: 378, headRow: 424 }, /* 01 甲 */
    { top: 136, eyeY: 467, bottom: 925, headW: 355, headRow: 464 }, /* 02 乙 */
    { top: 137, eyeY: 467, bottom: 926, headW: 359, headRow: 348 }, /* 03 丙 */
    { top: 150, eyeY: 491, bottom: 884, headW: 355, headRow: 496 }, /* 04 丁 — 촛불이 꼭대기, 얼굴이 낮고 88% 크기 */
    { top: 137, eyeY: 467, bottom: 926, headW: 360, headRow: 340 }, /* 05 戊 */
    { top: 135, eyeY: 467, bottom: 925, headW: 370, headRow: 396 }, /* 06 己 */
    { top: 137, eyeY: 467, bottom: 925, headW: 355, headRow: 468 }, /* 07 庚 */
    { top: 138, eyeY: 467, bottom: 925, headW: 365, headRow: 328 }, /* 08 辛 */
    { top: 135, eyeY: 467, bottom: 928, headW: 379, headRow: 412 }, /* 09 壬 */
    { top: 138, eyeY: 467, bottom: 925, headW: 355, headRow: 464 }  /* 10 癸 */
  ];

  /* ---------- 1:1 프사 전용 '얼굴 중심 크롭' (1080×1080 · 원판 r 452) ----------
     머리~금빛 목선·인주 레드 펜던트까지. 머리 폭 = 원 지름의 59%(≈533px).
     s: 원본→캔버스 배율, eyeY: 점눈을 앉히는 캔버스 높이(모든 종 같은 크기로 얼굴을 맞춤) */
  var PFP_CROP = [
    { s: 1.411, eyeY: 602 }, /* 01 甲 */
    { s: 1.502, eyeY: 604 }, /* 02 乙 */
    { s: 1.486, eyeY: 598 }, /* 03 丙 */
    { s: 1.502, eyeY: 624 }, /* 04 丁 — 촛불까지 원 안에 들어오도록 눈높이를 20px 내림 */
    { s: 1.482, eyeY: 598 }, /* 05 戊 */
    { s: 1.442, eyeY: 603 }, /* 06 己 */
    { s: 1.502, eyeY: 603 }, /* 07 庚 */
    { s: 1.461, eyeY: 596 }, /* 08 辛 */
    { s: 1.407, eyeY: 602 }, /* 09 壬 */
    { s: 1.502, eyeY: 603 }  /* 10 癸 */
  ];

  /* ---------- 일간 10종 색 분리 (2026-12-22 5곳 실물 품평회 TOP 3 반영) ----------
     ring: 아우라 링 색 [밝은 배경용, 어두운 배경용] · ringGrad: 금속 광택용 그라데이션
     back: 후드 뒤 은은한 백라이트(3겹의 둘째 빛) · tint: 바깥 띠/표구 배경을 가르는 기운
     07 庚 = 딥슬레이트·차콜 푸른 톤 + 차가운 크롬 실버 링
     10 癸 = 맑은 여명 하늘빛 + 물방울 반짝임
     01 甲 = 짙은 포레스트 그린 링 · 02 乙 = 라벤더/연보라 광원 · 06 己 = 따뜻한 테라코타·밀크티 코코아 링
     03 丙 = 밝은 앰버 선셋 광원 · 05 戊 = 깊은 황토·브론즈 대비
     08 辛 = 로즈골드 링 + 더스티 로즈 배경 대비(흰 두건 위 투명 왕관이 살도록) */
  var STEM_STYLE = [
    { ring: ['#2E6B4A', '#6FBF95'], back: '#E4F3D6', backA: 0.30, tint: '#3C7B52', tintA: 0.16 },               /* 01 甲 */
    { ring: ['#8A76CC', '#C3B2F2'], back: '#EBDEFF', backA: 0.42, tint: '#9C86D8', tintA: 0.18 },               /* 02 乙 */
    { ring: ['#D9691F', '#FFB25E'], back: '#FFE0A6', backA: 0.46, tint: '#EE9A4A', tintA: 0.15 },               /* 03 丙 */
    { ring: ['#C94E2C', '#F58B63'], back: '#FFE6BC', backA: 0.44, tint: '#E4823F', tintA: 0.15 },               /* 04 丁 */
    { ring: ['#855520', '#D2A15E'], back: '#EBC98C', backA: 0.30, tint: '#7E5220', tintA: 0.24 },               /* 05 戊 */
    { ring: ['#B06F49', '#D9A078'], back: '#F6E3CE', backA: 0.32, tint: '#B97C52', tintA: 0.22 },               /* 06 己 */
    { ring: ['#4E5C72', '#C9D2DE'], ringGrad: ['#2F3641', '#D5DADF', '#59616D'], back: '#4F5F7A', backA: 0.10, tint: '#1C2638', tintA: 0.50 }, /* 07 庚 — 딥슬레이트·차콜 + 크롬 실버 */
    { ringGrad: ['#B4806F', '#F4D4C2', '#BE8E7D'], back: '#E9B4BB', backA: 0.36, tint: '#B87F8C', tintA: 0.30 }, /* 08 辛 — 로즈골드 */
    { ring: ['#3573A8', '#7FB6E2'], back: '#C2E2F6', backA: 0.30, tint: '#3F6F9E', tintA: 0.18 },               /* 09 壬 */
    { ring: ['#4E9BCE', '#9AD3F4'], back: '#F0F8FF', backA: 0.72, tint: '#93D0F0', tintA: 0.14, spark: true }  /* 10 癸 — 여명 하늘빛 */
  ];
  function styleOf(stemIdx) { return STEM_STYLE[stemIdx] || STEM_STYLE[0]; }

  /* ---------- 숨은 물상 이름 → 소품 아이콘 8종 (§3.6) ---------- */
  var ICON_BY_NAME = {
    '등불 켠 겨울 바다의 만선': 'boat',
    '겨울 바다 위의 아침 햇살': 'sun', '겨울 가지 위의 봄볕': 'sun', '눈 녹이는 양지 언덕': 'sun',
    '봄 숲을 깨우는 봄볕': 'sun', '봄 강을 반짝이는 볕': 'sun', '봄 들판을 데우는 볕': 'sun',
    '봄 서리 녹이는 봄볕': 'sun', '단풍 든 가을 숲의 햇살': 'sun', '가을 들판을 데우는 볕': 'sun',
    '가을 강을 반짝이는 볕': 'sun',
    '겨울 숲의 모닥불': 'campfire', '바람 막아 주는 장작을 품은 불꽃': 'campfire',
    '가을 서리 벼리는 화롯불': 'campfire', '장작을 얻은 가을 화롯불': 'campfire',
    '화롯가에서 달궈진 쇠': 'campfire',
    '뜨거운 한낮을 식히는 단비와 강물': 'spring', '한여름 목마름을 적시는 샘물과 숲': 'spring',
    '오아시스를 품은 여름 들판': 'spring', '마르지 않는 수원(샘)을 품은 여름 강': 'spring',
    '마르지 않는 봄 샘': 'spring', '봄꽃을 적시는 봄비': 'spring', '가을 숲을 적시는 가을비': 'spring',
    '가을 들판을 적시는 단비': 'spring',
    '곧게 다듬어진 봄 숲': 'sprout', '봄비 머금은 새순': 'sprout', '봄비로 촉촉해진 밭': 'sprout',
    '가을 들판에 뿌리내린 나무': 'sprout', '가을 물가에 선 나무': 'sprout',
    '봄비에 씻긴 보석': 'gem', '가을 보석을 씻는 맑은 물': 'gem', '가을 칼을 씻는 맑은 물': 'gem',
    '가을 보석을 빛내는 햇살': 'gem', '나뭇가지 위의 가을 보석': 'gem', '단단한 자루를 얻은 가을 칼': 'gem',
    '화롯가에서 달궈진 옥석': 'gem',
    '시원한 계곡물에 씻겨 빛나는 보석': 'gem', '시원한 계곡물에 씻겨 빛나는 원석': 'gem',
    '가을 등불 곁의 맑은 물결': 'lamp'
  };
  function iconForHidden(name) {
    if (!name) return null;
    if (ICON_BY_NAME[name]) return ICON_BY_NAME[name];
    if (name.indexOf('등대') >= 0) return 'lighthouse';
    if (name.indexOf('만선') >= 0) return 'boat';
    if (name.indexOf('등불') >= 0) return 'lamp';
    if (name.indexOf('모닥불') >= 0 || name.indexOf('화롯') >= 0 || name.indexOf('불꽃') >= 0) return 'campfire';
    if (name.indexOf('햇살') >= 0 || name.indexOf('볕') >= 0 || name.indexOf('언덕') >= 0) return 'sun';
    if (name.indexOf('샘') >= 0 || name.indexOf('단비') >= 0 || name.indexOf('봄비') >= 0 || name.indexOf('가을비') >= 0) return 'spring';
    if (name.indexOf('새순') >= 0 || name.indexOf('숲') >= 0 || name.indexOf('나무') >= 0 || name.indexOf('밭') >= 0) return 'sprout';
    if (name.indexOf('보석') >= 0 || name.indexOf('원석') >= 0 || name.indexOf('칼') >= 0 || name.indexOf('옥석') >= 0) return 'gem';
    return null;
  }

  /* ---------- 작은 유틸 ---------- */
  function pad3(n) { n = n | 0; return (n < 10 ? '00' : (n < 100 ? '0' : '')) + n; }
  function hexRgb(hex) {
    hex = String(hex || '#000000').replace('#', '');
    if (hex.length === 3) hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
    return [parseInt(hex.slice(0, 2), 16) || 0, parseInt(hex.slice(2, 4), 16) || 0, parseInt(hex.slice(4, 6), 16) || 0];
  }
  function rgba(hex, a) { var c = hexRgb(hex); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }
  function mixHex(a, b, t) {
    var x = hexRgb(a), y = hexRgb(b);
    function m(i) { return Math.round(x[i] + (y[i] - x[i]) * t); }
    return 'rgb(' + m(0) + ',' + m(1) + ',' + m(2) + ')';
  }
  function rng(seed) {
    var s = seed >>> 0;
    return function () {
      s = (s + 0x6D2B79F5) >>> 0;
      var t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- 글꼴 ---------- */
  function setFont(ctx, weight, size, family, ls) {
    ctx.font = weight + ' ' + size + 'px ' + family;
    try { ctx.letterSpacing = (ls || 0) + 'px'; } catch (e) {}
  }
  function measure(ctx, text) { return ctx.measureText(text).width; }
  function fitSize(ctx, text, weight, family, maxSize, minSize, maxW, ls) {
    var size = maxSize;
    setFont(ctx, weight, size, family, ls);
    while (size > minSize && measure(ctx, text) > maxW) {
      size -= 4;
      setFont(ctx, weight, size, family, ls);
    }
    /* 하한에서도 넘치면 더 줄인다(넘침 0 보장) */
    while (size > 12 && measure(ctx, text) > maxW) {
      size -= 2;
      setFont(ctx, weight, size, family, ls);
    }
    return size;
  }

  var fontsPromise = null;
  function fontsReady() {
    if (fontsPromise) return fontsPromise;
    fontsPromise = (function () {
      try {
        if (!document.fonts || !document.fonts.load) return Promise.resolve();
        var reqs = ['700 84px Hahmlet', '800 88px Hahmlet', '700 36px Pretendard', '600 24px Pretendard',
          '500 30px "JetBrains Mono"', '700 30px "Bodoni Moda"'];
        var ps = [];
        for (var i = 0; i < reqs.length; i++) {
          try { ps.push(document.fonts.load(reqs[i], '가A')); } catch (e) { ps.push(Promise.resolve()); }
        }
        return Promise.all(ps).then(function () { return document.fonts.ready; }).catch(function () {});
      } catch (e) { return Promise.resolve(); }
    })();
    return fontsPromise;
  }

  /* ---------- 캐릭터 그림 로딩 (실패 시 조용한 재시도 1회) ---------- */
  var imgCache = {};
  function loadImageOnce(src) {
    return new Promise(function (resolve) {
      if (typeof Image === 'undefined') { resolve(null); return; }
      var im = new Image();
      im.onload = function () { resolve(im); };
      im.onerror = function () { resolve(null); };
      im.src = src;
    });
  }
  /* 일간 10종 data URL 번들(danbi-assets.js, 1.2MB)은 첫 화면에서 받지 않는다. file://·opaque origin 웹뷰이거나
     그림 파일을 못 읽을 때만 읽는다(2026-12-28: 첫 결과 3초). */
  var stemBundlePromise = null;
  function loadStemBundle() {
    if (global.DANBI_ASSETS) return Promise.resolve(global.DANBI_ASSETS);
    if (stemBundlePromise) return stemBundlePromise;
    stemBundlePromise = new Promise(function (resolve) {
      try {
        if (typeof document === 'undefined') { resolve(null); return; }
        var s = document.createElement('script');
        s.async = true;
        s.onload = function () { resolve(global.DANBI_ASSETS || null); };
        s.onerror = function () { resolve(null); };
        s.src = 'danbi-assets.js?v=20261226v3';
        (document.head || document.documentElement).appendChild(s);
      } catch (e) { resolve(null); }
    });
    return stemBundlePromise;
  }
  /* 일간 10종(v3) — 일주 계산 전 기본값이자 60일주 로딩 실패 시 폴백 */
  function loadStemCharacter(stemIdx) {
    var key = STEM_KEYS[stemIdx] || STEM_KEYS[0];
    var c = imgCache[key];
    if (c && c.status === 'ok') return Promise.resolve(c.img);
    if (c && c.status === 'fail') return Promise.resolve(null);
    function fromBundle() {
      return loadStemBundle().then(function (B) {
        if (!B || typeof B[key] !== 'string' || !B[key]) return null;
        return loadImageOnce(B[key]);
      });
    }
    function fromUrl() {
      return loadImageOnce('assets/danbi_' + key + '.jpg').then(function (im) {
        if (im && im.naturalWidth) return im;
        return loadImageOnce('assets/danbi_' + key + '.jpg?r=3');
      });
    }
    var first = OPAQUE_ORIGIN ? fromBundle : fromUrl, second = OPAQUE_ORIGIN ? fromUrl : fromBundle;
    return first().then(function (im) {
      if (im && im.naturalWidth) return im;
      return second();
    }).then(function (im) {
      if (im && im.naturalWidth) { imgCache[key] = { status: 'ok', img: im }; return im; }
      imgCache[key] = { status: 'fail' }; return null;
    });
  }

  /* 일주 60종 그림 — https에서는 파일(assets/ilju, ~45KB)을 지연 로딩하고,
     file://·opaque origin 웹뷰에서만 필요할 때 data URL 번들(danbi-assets-60.js)을 동적으로 읽는다. */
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
    var c = imgCache[ck];
    if (c && c.status === 'ok') return Promise.resolve(c.img);
    if (c && c.status === 'fail') return Promise.resolve(null);
    function fromBundle() {
      return loadIljuBundle().then(function (B) {
        if (!B || typeof B[key] !== 'string' || !B[key]) return null;
        return loadImageOnce(B[key]);
      });
    }
    function fromUrl() {
      return loadImageOnce(ILJU_BASE + 'danbi_60_' + key + '.jpg' + ILJU_V);
    }
    var p = OPAQUE_ORIGIN ? fromBundle() : fromUrl().then(function (im) {
      if (im && im.naturalWidth) return im;
      return fromBundle();
    });
    return p.then(function (im) {
      if (im && im.naturalWidth) { imgCache[ck] = { status: 'ok', img: im }; return im; }
      imgCache[ck] = { status: 'fail' }; return null;
    });
  }
  function loadCharacter(stemIdx, iljuIdx) {
    var ikey = iljuKeyOf(iljuIdx);
    if (ikey) {
      return loadIljuCharacter(ikey).then(function (im) {
        return im || loadStemCharacter(stemIdx);
      });
    }
    return loadStemCharacter(stemIdx);
  }

  /* ---------- 빗방울 모양 ---------- */
  function dropPath(ctx, x, y, h) {
    var r = h * 0.36, cy = y + h * 0.14;
    ctx.beginPath();
    ctx.moveTo(x, y - h * 0.5);
    ctx.bezierCurveTo(x + h * 0.06, y - h * 0.28, x + r, y - h * 0.02, x + r, cy);
    ctx.arc(x, cy, r, 0, Math.PI, false);
    ctx.bezierCurveTo(x - r, y - h * 0.02, x - h * 0.06, y - h * 0.28, x, y - h * 0.5);
    ctx.closePath();
  }

  /* ---------- 배경 ---------- */
  function drawBg(ctx, W, H, S, seed, opts) {
    opts = opts || {};
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, S.top); g.addColorStop(1, S.bottom);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (opts.glow) {
      var gc = opts.glow.c, gr = opts.glow.r;
      var rg = ctx.createRadialGradient(gc[0], gc[1], 0, gc[0], gc[1], gr);
      rg.addColorStop(0, rgba(S.glow, 0.35)); rg.addColorStop(0.55, rgba(S.glow, 0.14)); rg.addColorStop(1, rgba(S.glow, 0));
      ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
    }
    /* 일간 고유의 바탕 기운 — 같은 계절이라도 10종이 다른 빛으로 보이게 */
    if (opts.style) {
      var st = opts.style;
      var ac = opts.ac || [W / 2, H * 0.42];
      var R = Math.max(W, H) * 0.80;
      var sg = ctx.createRadialGradient(ac[0], ac[1], R * 0.10, ac[0], ac[1], R);
      sg.addColorStop(0, rgba(st.back, st.backA * 0.55));
      sg.addColorStop(0.55, rgba(st.tint, st.tintA * 0.55));
      sg.addColorStop(1, rgba(st.tint, st.tintA * 1.15));
      ctx.fillStyle = sg; ctx.fillRect(0, 0, W, H);
    }
  }
  function drawScrim(ctx, W, H, y0, dark, strength) {
    var c1 = dark ? 'rgba(14,13,26,' + strength + ')' : 'rgba(255,255,255,' + strength + ')';
    var c0 = dark ? 'rgba(14,13,26,0)' : 'rgba(255,255,255,0)';
    var g = ctx.createLinearGradient(0, y0, 0, H);
    g.addColorStop(0, c0); g.addColorStop(1, c1);
    ctx.fillStyle = g; ctx.fillRect(0, y0, W, H - y0);
  }

  /* ---------- 파티클 ---------- */
  function particleShape(ctx, kind, x, y, s, rot, color, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color; ctx.strokeStyle = color;
    switch (kind) {
      case 'drop':
        ctx.translate(x, y); ctx.rotate((rot - 0.5) * 0.5);
        dropPath(ctx, 0, 0, s * 1.9); ctx.fill(); break;
      case 'petal':
        ctx.translate(x, y); ctx.rotate(rot);
        ctx.beginPath(); ctx.ellipse(0, 0, s * 0.8, s * 0.4, 0, 0, Math.PI * 2); ctx.fill(); break;
      case 'leaf':
        ctx.translate(x, y); ctx.rotate(rot);
        ctx.beginPath(); ctx.moveTo(-s * 0.9, 0); ctx.quadraticCurveTo(0, -s * 0.55, s * 0.9, 0);
        ctx.quadraticCurveTo(0, s * 0.55, -s * 0.9, 0); ctx.closePath(); ctx.fill(); break;
      case 'sparkle':
      case 'star':
        ctx.translate(x, y); ctx.rotate(rot * 0.15);
        ctx.beginPath(); ctx.moveTo(0, -s); ctx.quadraticCurveTo(s * 0.16, -s * 0.16, s, 0);
        ctx.quadraticCurveTo(s * 0.16, s * 0.16, 0, s); ctx.quadraticCurveTo(-s * 0.16, s * 0.16, -s, 0);
        ctx.quadraticCurveTo(-s * 0.16, -s * 0.16, 0, -s); ctx.fill();
        if (kind === 'star') { ctx.beginPath(); ctx.arc(0, 0, s * 0.2, 0, Math.PI * 2); ctx.fill(); }
        break;
      case 'dust':
        ctx.beginPath(); ctx.arc(x, y, s * 0.55, 0, Math.PI * 2); ctx.fill(); break;
      case 'shimmer':
        ctx.translate(x, y); ctx.rotate(rot);
        ctx.beginPath(); ctx.ellipse(0, 0, s * 1.15, s * 0.28, 0, 0, Math.PI * 2); ctx.fill(); break;
      case 'wind':
        ctx.translate(x, y); ctx.rotate((rot - 0.5) * 0.3);
        ctx.lineWidth = Math.max(1.5, s * 0.24); ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-s * 1.3, 0);
        ctx.bezierCurveTo(-s * 0.4, -s * 0.7, s * 0.4, s * 0.7, s * 1.3, 0); ctx.stroke(); break;
      case 'seed':
        ctx.translate(x, y); ctx.rotate(rot);
        ctx.beginPath(); ctx.ellipse(0, 0, s * 0.62, s * 0.3, 0, 0, Math.PI * 2); ctx.fill(); break;
      case 'maple':
        ctx.translate(x, y); ctx.rotate(rot);
        ctx.beginPath(); ctx.moveTo(0, -s); ctx.lineTo(s * 0.34, -s * 0.22); ctx.lineTo(s * 0.9, 0);
        ctx.lineTo(s * 0.28, s * 0.24); ctx.lineTo(s * 0.42, s * 0.78); ctx.lineTo(0, s * 0.42);
        ctx.lineTo(-s * 0.42, s * 0.78); ctx.lineTo(-s * 0.28, s * 0.24); ctx.lineTo(-s * 0.9, 0);
        ctx.lineTo(-s * 0.34, -s * 0.22); ctx.closePath(); ctx.fill(); break;
      case 'snow':
      default:
        ctx.beginPath(); ctx.arc(x, y, s * 0.5, 0, Math.PI * 2); ctx.fill(); break;
    }
    ctx.restore();
  }
  var KIND_SIZE = { drop: 11, petal: 11, leaf: 12, sparkle: 9, dust: 7, shimmer: 12, wind: 10, seed: 10, maple: 11, snow: 8, star: 8 };

  /* 좌우 여백에만 2개씩(총 4개) — 얼굴·몸체 위를 덮지 않는다 (5곳 품평회 반영) */
  function drawMarginParticles(ctx, W, H, S, seed, yLo, yHi, sizeMul) {
    var r = rng(seed), kind = S.p.kind, base = (KIND_SIZE[kind] || 9) * (sizeMul || 1);
    for (var i = 0; i < 4; i++) {
      var left = (i % 2) === 0;
      var x = left ? (34 + r() * 74) : (W - 34 - r() * 74);
      var y = yLo + r() * (yHi - yLo);
      var s = base * (0.55 + r() * 0.55);
      var rot = r() * Math.PI * 2;
      var a = 0.22 + r() * 0.22;
      particleShape(ctx, kind, x, y, s, rot, S.p.color, a);
    }
  }
  /* 1:1 — 좌우 가장자리 띠(460 < r ≤ 538)에만 2개씩. 10 癸(여명 하늘빛)는 물방울 반짝임 */
  function drawMarginParticlesRing(ctx, W, H, S, seed, rin, rout, style) {
    var spark = !!(style && style.spark);
    var kind = spark ? 'drop' : S.p.kind;
    var r = rng(seed), base = spark ? 9.5 : (KIND_SIZE[kind] || 9) * 0.95;
    var cx = W / 2, cy = H / 2;
    for (var i = 0; i < 4; i++) {
      var left = i < 2;
      var ang = (left ? Math.PI : 0) + (left ? 1 : -1) * (0.14 + r() * 0.44);
      var rad = rin + 6 + r() * (rout - rin - 12);
      var x = cx + Math.cos(ang) * rad, y = cy + Math.sin(ang) * rad;
      var s = base * (0.55 + r() * 0.5);
      var rot = r() * Math.PI * 2;
      var a = spark ? (0.5 + r() * 0.25) : (0.22 + r() * 0.22);
      particleShape(ctx, kind, x, y, s, rot, spark ? '#FFFFFF' : S.p.color, a);
    }
  }

  /* ---------- 오행 아우라 링 (일간 10종 색 분리) ---------- */
  function auraStroke(ctx, cx, cy, r, stemIdx, color, dark) {
    var st = styleOf(stemIdx);
    if (st.ringGrad) {
      var g = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
      g.addColorStop(0, st.ringGrad[0]); g.addColorStop(0.45, st.ringGrad[1]); g.addColorStop(1, st.ringGrad[2]);
      return g;
    }
    if (st.ring) return rgba(dark ? st.ring[1] : st.ring[0], 0.88);
    return rgba(color, 0.88);
  }
  function drawAura(ctx, cx, cy, r, lw, stemIdx, color, dark) {
    var st = styleOf(stemIdx);
    var shadow = st.ringGrad ? st.ringGrad[0] : ((st.ring && st.ring[0]) || color);
    ctx.save();
    ctx.lineWidth = lw;
    ctx.strokeStyle = auraStroke(ctx, cx, cy, r, stemIdx, color, dark);
    ctx.shadowColor = rgba(shadow, 0.50);
    ctx.shadowBlur = 22;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
    /* 도자 유약 한 줄 — 링 안쪽에 옅은 하이라이트 */
    ctx.save();
    ctx.lineWidth = Math.max(2, lw * 0.1);
    ctx.strokeStyle = 'rgba(255,255,255,.34)';
    ctx.beginPath(); ctx.arc(cx, cy, r - lw * 0.32, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  /* ---------- 도자 원판 + 단비 그림 (원형 마스크 · 점눈 기준 정렬) ---------- */
  function paintStemAmbient(ctx, cx, ey, r, st) {
    /* 3겹: 후드 뒤 은은한 백라이트 + 바깥 띠 일간 기운 (얼굴 안쪽은 건드리지 않는다) */
    var g = ctx.createRadialGradient(cx, ey, r * 0.46, cx, ey, r * 1.02);
    g.addColorStop(0, rgba(st.back, 0));
    g.addColorStop(0.50, rgba(st.back, st.backA * 0.42));
    g.addColorStop(0.82, rgba(st.back, st.backA * 0.82));
    g.addColorStop(1, rgba(st.tint, st.tintA));
    ctx.fillStyle = g;
    ctx.fillRect(cx - r, ey - r * 1.1, r * 2, r * 2.2);
  }
  function drawMaskedArt(ctx, img, cx, cy, clipR, stemIdx, s, eyeY, color) {
    var geo = STEM_GEO[stemIdx] || STEM_GEO[0];
    var st = styleOf(stemIdx);
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, clipR, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = rgba(PORCELAIN, 0.95); ctx.fillRect(cx - clipR, cy - clipR, clipR * 2, clipR * 2);
    if (img && img.naturalWidth) {
      ctx.drawImage(img, cx - SRC.cx * s, eyeY - geo.eyeY * s, SRC.size * s, SRC.size * s);
    } else {
      drawFallbackDanbi(ctx, cx, eyeY - (geo.eyeY - geo.top) * s, (geo.bottom - geo.top) * s, color);
    }
    paintStemAmbient(ctx, cx, eyeY, clipR, st);
    ctx.restore();
    /* 금선 한 줄 */
    ctx.save();
    ctx.lineWidth = 3; ctx.strokeStyle = rgba(GOLD, 0.5);
    ctx.beginPath(); ctx.arc(cx, cy, clipR, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  /* 그림 로딩 실패 시 도자 실루엣 — 빈 카드 금지 */
  function drawFallbackDanbi(ctx, cx, topY, h, color) {
    var s = h / 660;
    ctx.save();
    ctx.translate(cx, topY);
    ctx.fillStyle = PORCELAIN; ctx.strokeStyle = 'rgba(43,42,40,.22)'; ctx.lineWidth = 3 * s;
    /* 몸통 */
    ctx.beginPath(); ctx.ellipse(0, h * 0.76, 120 * s, 130 * s, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = rgba(color, 0.55);
    ctx.beginPath(); ctx.ellipse(0, h * 0.78, 96 * s, 104 * s, 0, 0, Math.PI * 2); ctx.fill();
    /* 두 발 */
    ctx.fillStyle = PORCELAIN;
    ctx.beginPath(); ctx.ellipse(-56 * s, h * 0.96, 40 * s, 26 * s, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(56 * s, h * 0.96, 40 * s, 26 * s, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    /* 빗방울 후드 */
    ctx.fillStyle = PORCELAIN;
    dropPath(ctx, 0, h * 0.36, h * 0.72); ctx.fill(); ctx.stroke();
    /* 얼굴 */
    ctx.fillStyle = 'rgba(43,42,40,.82)';
    ctx.beginPath(); ctx.arc(-42 * s, h * 0.42, 12 * s, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(42 * s, h * 0.42, 12 * s, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(43,42,40,.72)'; ctx.lineWidth = 4 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, h * 0.46, 26 * s, 0.25, Math.PI - 0.25); ctx.stroke();
    ctx.fillStyle = 'rgba(232,165,152,.55)';
    ctx.beginPath(); ctx.arc(-70 * s, h * 0.46, 12 * s, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(70 * s, h * 0.46, 12 * s, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  /* ---------- 숨은 물상 소품 배지 + 아이콘 8종 (Canvas 벡터) ---------- */
  function drawBadge(ctx, cx, cy, r, color, icon) {
    ctx.save();
    ctx.shadowColor = 'rgba(30,24,18,.28)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 3;
    ctx.fillStyle = 'rgba(248,245,238,.94)';
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.lineWidth = 4; ctx.strokeStyle = rgba(color, 0.92);
    ctx.beginPath(); ctx.arc(cx, cy, r - 2, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
    ctx.save();
    ctx.translate(cx, cy);
    drawIcon(ctx, icon, r * 0.58, color);
    ctx.restore();
  }
  function drawIcon(ctx, icon, s, color) {
    var ink = 'rgba(43,42,40,.80)';
    ctx.save();
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    function P(x, y) { return [x * s, y * s]; }
    switch (icon) {
      case 'boat': { /* 배 — 등불 켠 겨울 바다의 만선 */
        ctx.strokeStyle = ink; ctx.lineWidth = s * 0.09;
        ctx.fillStyle = rgba(color, 0.9);
        ctx.beginPath(); ctx.moveTo(-1.0 * s, 0.28 * s); ctx.lineTo(1.0 * s, 0.28 * s);
        ctx.quadraticCurveTo(0.72 * s, 0.86 * s, 0, 0.86 * s); ctx.quadraticCurveTo(-0.72 * s, 0.86 * s, -1.0 * s, 0.28 * s);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, -0.95 * s); ctx.lineTo(0, 0.24 * s); ctx.stroke();
        ctx.fillStyle = PORCELAIN;
        ctx.beginPath(); ctx.moveTo(0.08 * s, -0.9 * s); ctx.lineTo(0.08 * s, -0.1 * s); ctx.lineTo(0.72 * s, -0.1 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = rgba(color, 0.65);
        ctx.beginPath(); ctx.moveTo(-0.08 * s, -0.62 * s); ctx.lineTo(-0.08 * s, -0.1 * s); ctx.lineTo(-0.5 * s, -0.1 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
        break;
      }
      case 'lighthouse': { /* 등대 */
        ctx.strokeStyle = ink; ctx.lineWidth = s * 0.09; ctx.fillStyle = PORCELAIN;
        ctx.beginPath(); ctx.moveTo(-0.34 * s, 0.9 * s); ctx.lineTo(-0.22 * s, -0.36 * s); ctx.lineTo(0.22 * s, -0.36 * s); ctx.lineTo(0.34 * s, 0.9 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = rgba(color, 0.9);
        ctx.beginPath(); ctx.moveTo(-0.29 * s, 0.22 * s); ctx.lineTo(-0.25 * s, -0.1 * s); ctx.lineTo(0.25 * s, -0.1 * s); ctx.lineTo(0.29 * s, 0.22 * s); ctx.closePath(); ctx.fill();
        ctx.fillStyle = rgba(color, 0.95);
        ctx.beginPath(); ctx.rect(-0.28 * s, -0.72 * s, 0.56 * s, 0.36 * s); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-0.34 * s, -0.72 * s); ctx.lineTo(0, -1.0 * s); ctx.lineTo(0.34 * s, -0.72 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0.34 * s, -0.54 * s); ctx.lineTo(0.95 * s, -0.74 * s); ctx.moveTo(0.34 * s, -0.44 * s); ctx.lineTo(0.95 * s, -0.3 * s); ctx.stroke();
        break;
      }
      case 'sun': { /* 해 */
        ctx.fillStyle = rgba(color, 0.95); ctx.strokeStyle = color; ctx.lineWidth = s * 0.14;
        ctx.beginPath(); ctx.arc(0, 0, 0.4 * s, 0, Math.PI * 2); ctx.fill();
        for (var i = 0; i < 8; i++) {
          var a = i * Math.PI / 4;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * 0.58 * s, Math.sin(a) * 0.58 * s);
          ctx.lineTo(Math.cos(a) * 0.94 * s, Math.sin(a) * 0.94 * s); ctx.stroke();
        }
        break;
      }
      case 'spring': { /* 샘물 — 빗방울과 물결 */
        ctx.fillStyle = rgba(color, 0.95);
        dropPath(ctx, 0, -0.18 * s, 1.15 * s); ctx.fill();
        ctx.strokeStyle = rgba(color, 0.95); ctx.lineWidth = s * 0.12;
        ctx.beginPath(); ctx.moveTo(-0.8 * s, 0.62 * s); ctx.quadraticCurveTo(-0.4 * s, 0.42 * s, 0, 0.62 * s);
        ctx.quadraticCurveTo(0.4 * s, 0.82 * s, 0.8 * s, 0.62 * s); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-0.55 * s, 0.86 * s); ctx.quadraticCurveTo(-0.2 * s, 0.72 * s, 0.15 * s, 0.86 * s); ctx.stroke();
        break;
      }
      case 'sprout': { /* 새싹 */
        ctx.strokeStyle = ink; ctx.lineWidth = s * 0.12; ctx.fillStyle = rgba(color, 0.95);
        ctx.beginPath(); ctx.moveTo(0, 0.92 * s); ctx.quadraticCurveTo(0.05 * s, 0.2 * s, 0, -0.1 * s); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, 0.05 * s); ctx.quadraticCurveTo(-0.95 * s, -0.1 * s, -0.85 * s, -0.75 * s); ctx.quadraticCurveTo(-0.25 * s, -0.6 * s, 0, 0.05 * s); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, -0.1 * s); ctx.quadraticCurveTo(0.9 * s, -0.3 * s, 0.82 * s, -0.92 * s); ctx.quadraticCurveTo(0.25 * s, -0.75 * s, 0, -0.1 * s); ctx.fill(); ctx.stroke();
        break;
      }
      case 'gem': { /* 원석 */
        ctx.strokeStyle = ink; ctx.lineWidth = s * 0.09; ctx.fillStyle = rgba(color, 0.95);
        ctx.beginPath(); ctx.moveTo(0, -0.9 * s); ctx.lineTo(0.78 * s, -0.3 * s); ctx.lineTo(0.46 * s, 0.86 * s);
        ctx.lineTo(-0.46 * s, 0.86 * s); ctx.lineTo(-0.78 * s, -0.3 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.5)';
        ctx.beginPath(); ctx.moveTo(0, -0.9 * s); ctx.lineTo(0.78 * s, -0.3 * s); ctx.lineTo(0, 0.02 * s); ctx.lineTo(-0.78 * s, -0.3 * s); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(0, 0.02 * s); ctx.lineTo(0.46 * s, 0.86 * s); ctx.moveTo(0, 0.02 * s); ctx.lineTo(-0.46 * s, 0.86 * s); ctx.stroke();
        break;
      }
      case 'campfire': { /* 모닥불 */
        ctx.fillStyle = rgba(color, 0.95); ctx.strokeStyle = ink; ctx.lineWidth = s * 0.1;
        ctx.beginPath(); ctx.moveTo(0, -0.95 * s); ctx.bezierCurveTo(0.55 * s, -0.3 * s, 0.6 * s, 0.1 * s, 0, 0.38 * s);
        ctx.bezierCurveTo(-0.6 * s, 0.1 * s, -0.5 * s, -0.3 * s, 0, -0.95 * s); ctx.fill(); ctx.stroke();
        ctx.fillStyle = SEAL_RED; ctx.globalAlpha = 0.26;
        ctx.beginPath(); ctx.moveTo(0, -0.3 * s); ctx.bezierCurveTo(0.24 * s, 0.02 * s, 0.24 * s, 0.2 * s, 0, 0.36 * s);
        ctx.bezierCurveTo(-0.24 * s, 0.2 * s, -0.24 * s, 0.02 * s, 0, -0.3 * s); ctx.fill(); ctx.globalAlpha = 1;
        ctx.strokeStyle = ink; ctx.lineWidth = s * 0.16;
        ctx.beginPath(); ctx.moveTo(-0.72 * s, 0.86 * s); ctx.lineTo(0.72 * s, 0.44 * s); ctx.moveTo(0.72 * s, 0.86 * s); ctx.lineTo(-0.72 * s, 0.44 * s); ctx.stroke();
        break;
      }
      case 'lamp': { /* 등불 */
        ctx.strokeStyle = ink; ctx.lineWidth = s * 0.09; ctx.fillStyle = rgba(color, 0.95);
        ctx.beginPath(); ctx.rect(-0.46 * s, -0.34 * s, 0.92 * s, 0.98 * s); ctx.fill(); ctx.stroke();
        ctx.fillStyle = PORCELAIN;
        ctx.beginPath(); ctx.rect(-0.26 * s, -0.14 * s, 0.52 * s, 0.58 * s); ctx.fill(); ctx.stroke();
        ctx.fillStyle = rgba(color, 0.85);
        ctx.beginPath(); ctx.rect(-0.56 * s, -0.5 * s, 1.12 * s, 0.18 * s); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.rect(-0.3 * s, 0.62 * s, 0.6 * s, 0.14 * s); ctx.fill();
        ctx.beginPath(); ctx.arc(0, -0.76 * s, 0.26 * s, Math.PI, 0); ctx.stroke();
        break;
      }
      default: {
        ctx.fillStyle = rgba(color, 0.9);
        ctx.beginPath(); ctx.arc(0, 0, 0.5 * s, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
  }

  /* ---------- 時雨 인장 ---------- */
  function roundRectPath(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }
  function drawSeal(ctx, x, y, size) {
    ctx.save();
    ctx.fillStyle = SEAL_RED;
    roundRectPath(ctx, x, y, size, size, size * 0.15); ctx.fill();
    ctx.strokeStyle = 'rgba(248,245,238,.80)';
    ctx.lineWidth = Math.max(1.5, size * 0.025);
    roundRectPath(ctx, x + size * 0.085, y + size * 0.085, size * 0.83, size * 0.83, size * 0.09); ctx.stroke();
    ctx.fillStyle = SEAL_TXT;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    setFont(ctx, '700', Math.round(size * 0.41), SERIF, 0);
    ctx.fillText('時', x + size / 2, y + size * 0.305);
    ctx.fillText('雨', x + size / 2, y + size * 0.70);
    ctx.restore();
  }

  /* ---------- 1:1 원 밖 우하단 미니 서명 — 빗방울 + 時雨 (4~5%) ---------- */
  function drawSignature(ctx, x, y, dark) {
    var col = dark ? PAPER : INK, a = dark ? 0.82 : 0.70;
    var dropH = 24, txSize = 24;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    dropPath(ctx, x, y - 14, dropH); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 1.5, y - 17.5); ctx.lineTo(x - 2.5, y - 8.5); ctx.stroke();
    ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    setFont(ctx, '700', txSize, SERIF, 0);
    ctx.fillText('時雨', x, y + 24);
    ctx.restore();
  }

  /* ---------- ① 1:1 프사용 1080×1080 — 원 안 글자 0자 · 머리~펜던트 얼굴 중심 크롭 ---------- */
  function drawPfp(ctx, img, result) {
    var C = COORD.pfp, S = SEASONS[result.branch], st = styleOf(result.stem);
    var crop = PFP_CROP[result.stem] || PFP_CROP[0];
    drawBg(ctx, 1080, 1080, S, result.no, { style: st, ac: [540, 430] });
    /* 방사형 글로우 — 중심 (540,420) r 560 */
    var g = ctx.createRadialGradient(540, 420, 0, 540, 420, 560);
    g.addColorStop(0, rgba(S.glow, 0.35)); g.addColorStop(0.6, rgba(S.glow, 0.12)); g.addColorStop(1, rgba(S.glow, 0));
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1080);
    /* 좌우 여백 4개만 — 얼굴·몸체를 덮지 않는다 */
    drawMarginParticlesRing(ctx, 1080, 1080, S, result.no * 7919 + result.branch * 131 + 7, C.ringIn, C.ringOut, st);
    /* 오행 아우라 링 (일간 10종 색 분리) */
    drawAura(ctx, C.aura.cx, C.aura.cy, C.aura.r, C.aura.lw, result.stem, result.color, S.dark);
    /* 도자 원판 + 단비 — 얼굴 중심 확대 크롭 (점눈 10종 같은 크기·높이) */
    drawMaskedArt(ctx, img, C.disc.cx, C.disc.cy, C.disc.r, result.stem, crop.s, crop.eyeY, result.color);
    /* 숨은 물상 소품 배지 (안전영역 안, 왼쪽 아래) */
    if (result.hidden && result.hidden.icon) drawBadge(ctx, C.badge.x, C.badge.y, C.badge.r, result.color, result.hidden.icon);
    /* 원 밖 우하단 미니 서명 */
    drawSignature(ctx, C.sig.x, C.sig.y, S.dark);
  }

  /* ---------- ② 4:5 피드 카드 1080×1350 (전신 구도 유지) ---------- */
  function drawFeed(ctx, img, result, layout) {
    var C = COORD.feed, S = SEASONS[result.branch], dark = S.dark, st = styleOf(result.stem);
    var ink = dark ? PAPER : INK;
    var red = dark ? '#F0B99A' : '#8A241C';
    /* 전신 구도 — 점눈 420 기준, 04 정화만 4% 키우고 4px 내려 다른 9종과 눈높이·머리 크기를 맞춘다 */
    var fit = artFit(result.stem, 'feed', 0.7614, 420);
    drawBg(ctx, 1080, 1350, S, result.no, { glow: { c: [540, 478], r: 780 }, style: st, ac: [540, 478] });
    drawMarginParticles(ctx, 1080, 1350, S, result.no * 7919 + result.branch * 131 + 11, 90, 800, 1.0);
    drawScrim(ctx, 1080, 1350, 900, dark, 0.26);

    /* 상단 좌 — NO. 107 / 120 */
    ctx.save();
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    setFont(ctx, '500', C.no.size, MONO, C.no.ls);
    ctx.fillStyle = rgba(ink, dark ? 0.70 : 0.65);
    ctx.fillText('NO. ' + pad3(result.no) + ' / 120', C.no.x, C.no.y);
    /* 상단 우 — 단비 120 */
    ctx.textAlign = 'right';
    setFont(ctx, '500', C.mark.size, MONO, 0);
    ctx.fillStyle = rgba(ink, 0.55);
    ctx.fillText('단비 120', C.mark.x, C.mark.y);
    ctx.restore();

    /* 메달리온 — 아우라 링 r 354 lw 26 · 도자 원판 r 320 */
    drawAura(ctx, C.med.cx, C.med.cy, C.aura.r, C.aura.lw, result.stem, result.color, dark);
    drawMaskedArt(ctx, img, C.med.cx, C.med.cy, C.disc.r, result.stem, fit.s, fit.eyeY, result.color);
    if (result.hidden && result.hidden.icon) drawBadge(ctx, C.badge.x, C.badge.y, C.badge.r, result.color, result.hidden.icon);

    /* 시적 네이밍 국문 — Hahmlet 700 84→56, 폭 920 */
    ctx.save();
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    var ts = fitSize(ctx, result.titleKr, '700', SERIF, C.title.size, C.title.min, C.title.maxW, 0);
    ctx.fillStyle = ink;
    setFont(ctx, '700', ts, SERIF, 0);
    ctx.fillText(result.titleKr, C.title.cx, C.title.y);
    layout.title = { size: ts, width: measure(ctx, result.titleKr) };

    /* 영문 이름 — Bodoni Moda 700 30 · 60% */
    var es = fitSize(ctx, result.titleEn, '700', LATIN, C.titleEn.size, 18, C.titleEn.maxW, C.titleEn.ls);
    ctx.fillStyle = rgba(ink, 0.60);
    setFont(ctx, '700', es, LATIN, C.titleEn.ls);
    ctx.fillText(result.titleEn, C.titleEn.cx + C.titleEn.ls / 2, C.titleEn.y);
    layout.titleEn = { size: es, width: measure(ctx, result.titleEn) };

    /* 한 줄 자기긍정 카피 — Pretendard 700 36→26 */
    var ms = fitSize(ctx, result.moodKr, '700', SANS, C.mood.size, C.mood.min, C.mood.maxW, 0);
    ctx.fillStyle = red;
    setFont(ctx, '700', ms, SANS, 0);
    ctx.fillText(result.moodKr, C.mood.cx, C.mood.y);
    layout.mood = { size: ms, width: measure(ctx, result.moodKr) };
    ctx.restore();

    /* 구분 금선 */
    ctx.save();
    ctx.strokeStyle = rgba(GOLD, 0.55); ctx.lineWidth = C.gold.lw;
    ctx.beginPath(); ctx.moveTo(C.gold.x0, C.gold.y); ctx.lineTo(C.gold.x1, C.gold.y); ctx.stroke();
    ctx.restore();

    /* 時雨 미니 인장 64×64 */
    drawSeal(ctx, C.seal.x, C.seal.y, C.seal.size);

    /* siumyeongri.com — 우측 */
    ctx.save();
    ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic';
    setFont(ctx, '500', C.domain.size, MONO, C.domain.ls);
    ctx.fillStyle = rgba(ink, dark ? 0.75 : 0.70);
    ctx.fillText(WATERMARK, C.domain.x, C.domain.y);
    ctx.restore();
  }

  /* ---------- ③ 9:16 스토리 1080×1920 (전신 구도 유지) ---------- */
  function drawStory(ctx, img, result, layout) {
    var C = COORD.story, S = SEASONS[result.branch], dark = S.dark, st = styleOf(result.stem);
    var ink = dark ? PAPER : INK;
    var hook2Col = dark ? '#F4B26A' : SEAL_RED;
    var fit = artFit(result.stem, 'story', 0.8376, 700);
    drawBg(ctx, 1080, 1920, S, result.no, { glow: { c: [540, 760], r: 900 }, style: st, ac: [540, 760] });
    drawMarginParticles(ctx, 1080, 1920, S, result.no * 7919 + result.branch * 131 + 23, 380, 1240, 1.3);
    drawScrim(ctx, 1080, 1920, 1220, dark, 0.24);

    /* 좌상 時雨 인장 60 */
    drawSeal(ctx, C.seal.x, C.seal.y, C.seal.size);

    /* NO. ??? / 120 · SIUMYEONGRI.COM — 가운데 baseline 308 */
    ctx.save();
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    setFont(ctx, '500', C.top.size, MONO, C.top.ls);
    ctx.fillStyle = rgba(ink, dark ? 0.75 : 0.70);
    var topTxt = 'NO. ' + pad3(result.no) + ' / 120 · SIUMYEONGRI.COM';
    ctx.fillText(topTxt, C.top.cx + C.top.ls / 2, C.top.y);
    layout.top = { width: measure(ctx, topTxt) };
    ctx.restore();

    /* 아트 원 — 중심 (540,760) R 420 · 아우라 r 390 lw 30 · 원판 r 352 */
    drawAura(ctx, C.med.cx, C.med.cy, C.aura.r, C.aura.lw, result.stem, result.color, dark);
    drawMaskedArt(ctx, img, C.med.cx, C.med.cy, C.disc.r, result.stem, fit.s, fit.eyeY, result.color);
    if (result.hidden && result.hidden.icon) drawBadge(ctx, C.badge.x, C.badge.y, C.badge.r, result.color, result.hidden.icon);

    /* 바이럴 훅 1행 — 나는 {title}{이래/래}, */
    var ir = withIrae(result.titleKr);
    var suffix = ir.slice(result.titleKr.length);               /* '이래' 또는 '래' */
    var hook1 = '나는 ' + ir + ',';
    ctx.save();
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    /* ① 68 → 48px 자동 축소 ② 그래도 940px 를 넘으면 두 줄 */
    var h1s = C.hook1.size;
    setFont(ctx, '700', h1s, SERIF, 0);
    while (h1s > C.hook1.min && measure(ctx, hook1) > C.hook1.maxW) {
      h1s -= 2; setFont(ctx, '700', h1s, SERIF, 0);
    }
    if (measure(ctx, hook1) <= C.hook1.maxW) {
      ctx.fillStyle = ink;
      ctx.fillText(hook1, C.hook1.cx, C.hook1.y);
      layout.hook1 = { size: h1s, lines: [hook1], width: measure(ctx, hook1) };
      layout.hook2Y = C.hook2.y;
    } else {
      /* 두 줄 — 나는 {title} / {이래/래}, (줄 간격 1.18) */
      var l1 = '나는 ' + result.titleKr, l2 = suffix + ',';
      var s1 = fitSize(ctx, l1, '700', SERIF, C.hook1.size, C.hook1.min, C.hook1.maxW, 0);
      var s2 = fitSize(ctx, l2, '700', SERIF, C.hook1.size, C.hook1.min, C.hook1.maxW, 0);
      ctx.fillStyle = ink;
      setFont(ctx, '700', s1, SERIF, 0); ctx.fillText(l1, C.hook1.cx, C.hook1b.y1);
      var w1 = measure(ctx, l1);
      setFont(ctx, '700', s2, SERIF, 0); ctx.fillText(l2, C.hook1.cx, C.hook1b.y2);
      var w2 = measure(ctx, l2);
      layout.hook1 = { size: Math.min(s1, s2), lines: [l1, l2], width: Math.max(w1, w2) };
      layout.hook2Y = C.hook2.ySplit;
    }

    /* 바이럴 훅 2행 — 너는 뭐 나와? Hahmlet 800 88 */
    ctx.fillStyle = hook2Col;
    setFont(ctx, '800', C.hook2.size, SERIF, 0);
    ctx.fillText(C.hook2.text, C.hook2.cx, layout.hook2Y);
    layout.hook2 = { size: C.hook2.size, width: measure(ctx, C.hook2.text) };

    /* 하단 도메인 — baseline 1482 */
    setFont(ctx, '500', C.domain.size, MONO, 0);
    ctx.fillStyle = rgba(ink, 0.70);
    ctx.fillText(WATERMARK, C.domain.cx, C.domain.y);
    layout.domain = { width: measure(ctx, WATERMARK) };
    ctx.restore();
    /* 링크 스티커 안전 슬롯 (290–790 × 1540–1660) 은 그리지 않는다 */
  }

  /* ---------- ④ 친구 카드 (케미) 1080×1350 ---------- */
  function splitChem(text) {
    var i = text.indexOf(' — ');
    if (i > 0 && i < text.length - 4) return [text.slice(0, i + 2).trim(), text.slice(i + 3).trim()];
    var mid = text.length / 2, cut = -1, best = 1e9;
    for (var k = 0; k < text.length - 1; k++) {
      var two = text.slice(k, k + 2);
      if (two === ', ' || text.charAt(k) === ' ') {
        var d = Math.abs(k - mid);
        if (d < best) { best = d; cut = k; }
      }
    }
    if (cut < 0) cut = Math.floor(mid);
    var l1 = text.slice(0, cut).trim();
    var l2 = text.slice(cut).replace(/^,?\s*/, '').trim();
    if (!l2) return [text];
    return [l1, l2];
  }
  function layoutChem(ctx, text, spec) {
    var size = spec.size;
    setFont(ctx, '700', size, SERIF, 0);
    while (size > spec.min && measure(ctx, text) > spec.maxW) { size -= 2; setFont(ctx, '700', size, SERIF, 0); }
    if (measure(ctx, text) <= spec.maxW) return { size: size, lines: [text] };
    var lines = splitChem(text);
    size = spec.size;
    setFont(ctx, '700', size, SERIF, 0);
    function maxLine(sz) {
      setFont(ctx, '700', sz, SERIF, 0);
      var mx = 0;
      for (var i = 0; i < lines.length; i++) mx = Math.max(mx, measure(ctx, lines[i]));
      return mx;
    }
    while (size > spec.min && maxLine(size) > spec.maxW) size -= 2;
    while (size > 20 && maxLine(size) > spec.maxW) size -= 2;
    return { size: size, lines: lines };
  }

  /* 전신 트랙(4:5·9:16·친구)의 점눈 앵커 — 04 정화만 얼굴 높이·크기 보정 */
  function artFit(stemIdx, track, baseS, baseEye) {
    if (stemIdx === 3) {
      /* 04 정화 — 머리 위 촛불이 꼭대기라 얼굴이 88% 크기·24px 낮다. 눈높이를 맞추고 얼굴을 키운다 */
      if (track === 'buddy') return { s: baseS * 1.08, eyeY: baseEye + 12 };
      return { s: baseS * 1.04, eyeY: baseEye + 4 };
    }
    return { s: baseS, eyeY: baseEye };
  }

  function drawBuddy(ctx, imgA, resA, imgB, resB, layout) {
    var C = COORD.buddy;
    var SA = SEASONS[resA.branch], SB = SEASONS[resB.branch];
    var dark = SA.dark || SB.dark;
    var ink = dark ? PAPER : INK;

    /* 배경 — 좌→우 A bottom → B bottom 블렌드 */
    var lg = ctx.createLinearGradient(0, 0, 1080, 0);
    lg.addColorStop(0, SA.bottom); lg.addColorStop(0.5, mixHex(SA.bottom, SB.bottom, 0.5)); lg.addColorStop(1, SB.bottom);
    ctx.fillStyle = lg; ctx.fillRect(0, 0, 1080, 1350);
    /* 위쪽 밝은 결 */
    var vg = ctx.createLinearGradient(0, 0, 0, 1350);
    vg.addColorStop(0, 'rgba(255,255,255,.20)'); vg.addColorStop(0.5, 'rgba(255,255,255,0)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, 1080, 1350);
    /* 좌우 글로우 */
    var gl = ctx.createRadialGradient(270, 470, 0, 270, 470, 560);
    gl.addColorStop(0, rgba(SA.glow, 0.30)); gl.addColorStop(1, rgba(SA.glow, 0));
    ctx.fillStyle = gl; ctx.fillRect(0, 0, 1080, 1350);
    var gr = ctx.createRadialGradient(810, 470, 0, 810, 470, 560);
    gr.addColorStop(0, rgba(SB.glow, 0.30)); gr.addColorStop(1, rgba(SB.glow, 0));
    ctx.fillStyle = gr; ctx.fillRect(0, 0, 1080, 1350);
    /* 파티클 — 좌우 여백에만 2개씩(두 계절 반반) — 얼굴·몸체 위를 덮지 않는다 */
    var seed = pairIndex(resA.no, resB.no) * 31 + 5;
    drawMarginParticles(ctx, 1080, 1350, SA, seed, 150, 1050, 1.0);
    drawMarginParticles(ctx, 1080, 1350, SB, seed + 17, 150, 1050, 1.0);
    drawScrim(ctx, 1080, 1350, 800, dark, 0.26);

    /* 상단 라벨 — NO. 107 × NO. 101 */
    ctx.save();
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    setFont(ctx, '500', C.label.size, MONO, 0);
    ctx.fillStyle = rgba(ink, dark ? 0.78 : 0.72);
    ctx.fillText('NO. ' + pad3(resA.no) + ' × NO. ' + pad3(resB.no), C.label.cx, C.label.y);
    ctx.restore();

    /* 두 원 — 왼쪽 A · 오른쪽 B */
    var circles = [
      { x: C.left.cx, res: resA, img: imgA },
      { x: C.right.cx, res: resB, img: imgB }
    ];
    for (var k = 0; k < 2; k++) {
      var cc = circles[k];
      var fitC = artFit(cc.res.stem, 'buddy', 0.4188, 440);
      drawAura(ctx, cc.x, C.left.cy, C.aura.r, C.aura.lw, cc.res.stem, cc.res.color, dark);
      drawMaskedArt(ctx, cc.img, cc.x, C.left.cy, C.disc.r, cc.res.stem, fitC.s, fitC.eyeY, cc.res.color);
    }
    /* 가운데 빗방울 32×32 — 백자 85% */
    ctx.save();
    ctx.shadowColor = 'rgba(30,24,18,.22)'; ctx.shadowBlur = 10;
    ctx.fillStyle = rgba(PORCELAIN, 0.92);
    dropPath(ctx, C.drop.cx, C.drop.cy, C.drop.h); ctx.fill();
    ctx.restore();

    /* 번호 · 이름 */
    ctx.save();
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    for (var m = 0; m < 2; m++) {
      var cr = circles[m];
      setFont(ctx, '500', C.num.size, MONO, 0);
      ctx.fillStyle = rgba(ink, dark ? 0.78 : 0.72);
      ctx.fillText('NO. ' + pad3(cr.res.no), cr.x, C.num.y);
      var ns = fitSize(ctx, cr.res.titleKr, '600', SANS, C.name.size, C.name.min, C.name.maxW, 0);
      setFont(ctx, '600', ns, SANS, 0);
      ctx.fillStyle = rgba(ink, dark ? 0.92 : 0.88);
      ctx.fillText(cr.res.titleKr, cr.x, C.name.y);
      layout['name' + m] = { size: ns, width: measure(ctx, cr.res.titleKr) };
    }
    ctx.restore();

    /* 케미 한 줄 — Hahmlet 700 54→40 · 폭 900 · 최대 2줄 · 줄 간격 1.32 */
    var chem = buddyLine(resA.no, resB.no);
    var chemLayout = layoutChem(ctx, chem, C.chem);
    ctx.save();
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    setFont(ctx, '700', chemLayout.size, SERIF, 0);
    ctx.fillStyle = ink;
    var yc = (C.chem.y0 + C.chem.y1) / 2;
    var lh = chemLayout.size * C.chem.lh;
    var maxW = 0;
    if (chemLayout.lines.length === 1) {
      ctx.fillText(chemLayout.lines[0], 540, yc + chemLayout.size * 0.35);
      maxW = measure(ctx, chemLayout.lines[0]);
    } else {
      var b1 = yc - lh / 2 + chemLayout.size * 0.35;
      ctx.fillText(chemLayout.lines[0], 540, b1);
      ctx.fillText(chemLayout.lines[1], 540, b1 + lh);
      maxW = Math.max(measure(ctx, chemLayout.lines[0]), measure(ctx, chemLayout.lines[1]));
    }
    ctx.restore();
    layout.chem = { size: chemLayout.size, lines: chemLayout.lines, width: maxW, text: chem };

    /* 구분 금선 */
    ctx.save();
    ctx.strokeStyle = rgba(GOLD, 0.55); ctx.lineWidth = C.gold.lw;
    ctx.beginPath(); ctx.moveTo(C.gold.x0, C.gold.y); ctx.lineTo(C.gold.x1, C.gold.y); ctx.stroke();
    ctx.restore();

    /* 時雨 인장 · 도메인 */
    drawSeal(ctx, C.seal.x, C.seal.y, C.seal.size);
    ctx.save();
    ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic';
    setFont(ctx, '500', C.domain.size, MONO, 0);
    ctx.fillStyle = rgba(ink, dark ? 0.78 : 0.72);
    ctx.fillText(WATERMARK, C.domain.x, C.domain.y);
    ctx.restore();
  }

  /* ---------- 공개 API ---------- */
  var lastLayout = {};

  function drawDanbi(canvas, result, track, opts) {
    opts = opts || {};
    var t = TRACKS[track];
    if (!t) return Promise.reject(new Error('unknown track: ' + track));
    return fontsReady().then(function () {
      return loadCharacter(result.stem, result.ilju);
    }).then(function (img) {
      var needB = (track === 'buddy') && opts.buddy ? loadCharacter(opts.buddy.stem, opts.buddy.ilju) : Promise.resolve(null);
      return Promise.all([img, needB]);
    }).then(function (imgs) {
      canvas.width = t.w; canvas.height = t.h;
      var ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('no 2d context');
      var lay = {};
      ctx.save();
      if (track === 'pfp') drawPfp(ctx, imgs[0], result);
      else if (track === 'feed') drawFeed(ctx, imgs[0], result, lay);
      else if (track === 'story') drawStory(ctx, imgs[0], result, lay);
      else if (track === 'buddy') drawBuddy(ctx, imgs[0], result, imgs[1], opts.buddy, lay);
      ctx.restore();
      lastLayout[track] = lay;
      return true;
    });
  }

  var exportCanvas = null;
  function dataURLToBlob(url) {
    var bin = atob(String(url).split(',')[1]);
    var arr = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return new Blob([arr], { type: 'image/png' });
  }
  /* toBlob: 콜백이 null을 주거나 영영 오지 않으면(일부 Android WebView) 타임아웃으로 끊는다 */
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
  function exportDanbiBlob(result, track, opts) {
    if (!exportCanvas && typeof document !== 'undefined') exportCanvas = document.createElement('canvas');
    return drawDanbi(exportCanvas, result, track, opts).then(function () {
      return canvasToBlob(exportCanvas, 6000).catch(function (err1) {
        /* toBlob 실패 → toDataURL 로 한 번 더 시도(원인 메시지는 합쳐서 남긴다) */
        try {
          return dataURLToBlob(exportCanvas.toDataURL('image/png'));
        } catch (err2) {
          var e = new Error('toBlob: ' + (err1 && err1.message ? err1.message : err1) + ' / toDataURL: ' + (err2 && err2.message ? err2.message : err2));
          throw e;
        }
      });
    });
  }
  function exportDanbiDataURL(result, track, opts) {
    if (!exportCanvas && typeof document !== 'undefined') exportCanvas = document.createElement('canvas');
    return drawDanbi(exportCanvas, result, track, opts).then(function () { return exportCanvas.toDataURL('image/png'); });
  }
  function filenameFor(track, a, b) {
    if (track === 'pfp') return 'danbi-pfp-' + pad3(a) + '.png';
    if (track === 'feed') return 'danbi-feed-' + pad3(a) + '.png';
    if (track === 'story') return 'danbi-story-' + pad3(a) + '.png';
    if (track === 'buddy') return 'danbi-buddy-' + pad3(a) + 'x' + pad3(b) + '.png';
    return 'danbi-' + track + '-' + pad3(a) + '.png';
  }

  /* ---------- 친구 번호 릴레이 (§4) ---------- */
  function stemIdxOf(no) { return Math.floor((no - 1) / 12); }
  function branchIdxOf(no) { return (no - 1) % 12; }
  function pairIndex(a, b) {
    var i = Math.min(a, b), j = Math.max(a, b);
    return (i - 1) * 121 - (i - 1) * i / 2 + (j - i);
  }
  var EL_ORDER = ['wood', 'fire', 'earth', 'metal', 'water'];
  function elemKeyOf(a, b) {
    var D = global.DANBI_DATA;
    var ea = D.rows[a - 1].element, eb = D.rows[b - 1].element;
    if (EL_ORDER.indexOf(ea) > EL_ORDER.indexOf(eb)) { var t = ea; ea = eb; eb = t; }
    return ea + '|' + eb;
  }
  function buddyLine(a, b) {
    var D = global.DANBI_DATA;
    if (a === b) return D.twin[branchIdxOf(a)];
    var sa = stemIdxOf(a), sb = stemIdxOf(b), ba = branchIdxOf(a), bb = branchIdxOf(b);
    if (sa === sb && Math.abs(ba - bb) === 6) return D.rows[a - 1].bestLine;
    var d = Math.min(Math.abs(ba - bb), 12 - Math.abs(ba - bb));
    var cat = d === 1 ? '1' : (d <= 3 ? '2' : (d <= 5 ? '3' : '6'));
    if (sa === sb) return D.stemOpener[sa] + ' ' + D.distTail[cat];
    var e = elemKeyOf(a, b);
    if (ba === bb) return D.elemOpener[e] + ' ' + D.branchTail[ba];
    return D.elemOpener[e] + ' ' + D.distTail[cat];
  }
  function withIrae(title) {
    var c = title.charCodeAt(title.length - 1);
    var hasBatchim = (c >= 0xAC00 && c <= 0xD7A3) && ((c - 0xAC00) % 28) !== 0;
    return title + (hasBatchim ? '이래' : '래');
  }

  global.DanbiCard = {
    TRACKS: TRACKS,
    SEASONS: SEASONS,
    COORD: COORD,
    SRC: SRC,
    STEM_GEO: STEM_GEO,
    PFP_CROP: PFP_CROP,
    STEM_STYLE: STEM_STYLE,
    ICON_BY_NAME: ICON_BY_NAME,
    iconForHidden: iconForHidden,
    drawDanbi: drawDanbi,
    exportDanbiBlob: exportDanbiBlob,
    exportDanbiDataURL: exportDanbiDataURL,
    filenameFor: filenameFor,
    buddyLine: buddyLine,
    pairIndex: pairIndex,
    withIrae: withIrae,
    pad3: pad3,
    ILJU_KEYS: ILJU_KEYS,
    iljuKeyOf: iljuKeyOf,
    loadCharacter: loadCharacter,
    loadIljuCharacter: loadIljuCharacter,
    lastLayout: lastLayout
  };
})(typeof window !== 'undefined' ? window : this);
