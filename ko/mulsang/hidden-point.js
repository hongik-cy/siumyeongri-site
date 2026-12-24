/* ============================================================================
   숨은 물상 포인트 (v1.2) — 〈내 사주의 계절〉
   일간 × 월지 두 기둥의 120 풍경은 그대로 두고,
   원국 전체(연·월·일·시 천간 + 지지 4자 + 지장간)를 스캔해
   계절의 온도를 조절해 주는 조후·짝 기운이 있으면 한 줄 물상으로 얹는다.

   · 스캔 범위: 천간(연간·월간·시간, 일간 제외) + 지지 4자의 지장간(본기·중기·여기)
   · 판정 순서: 보이는 기운(천간 + 지지 본기) 우선, 없으면 지장간까지
   · 시간 미상: 보이는 세 기둥(연·월·일, 6글자)으로만 판정
   · 화면 표기는 한글만(한자 단독 노출 금지). 이 파일의 한자는 계산용 키.
   ========================================================================== */
(function (global) {
  'use strict';

  var STEM_KO = { '甲': '갑', '乙': '을', '丙': '병', '丁': '정', '戊': '무', '己': '기', '庚': '경', '辛': '신', '壬': '임', '癸': '계' };
  var BRANCH_KO = { '子': '자', '丑': '축', '寅': '인', '卯': '묘', '辰': '진', '巳': '사', '午': '오', '未': '미', '申': '신', '酉': '유', '戌': '술', '亥': '해' };
  var EL_CHAR = { wood: '목', fire: '화', earth: '토', metal: '금', water: '수' };
  var STEM_EL = { '甲': 'wood', '乙': 'wood', '丙': 'fire', '丁': 'fire', '戊': 'earth', '己': 'earth', '庚': 'metal', '辛': 'metal', '壬': 'water', '癸': 'water' };
  var BRANCH_EL = { '子': 'water', '丑': 'earth', '寅': 'wood', '卯': 'wood', '辰': 'earth', '巳': 'fire', '午': 'fire', '未': 'earth', '申': 'metal', '酉': 'metal', '戌': 'earth', '亥': 'water' };
  /* 천간 이름 — 화면에는 정화(촛불)·병화(태양)처럼 부드러운 한글만 */
  var STEM_NOUN = { '甲': '큰 나무', '乙': '덩굴', '丙': '태양', '丁': '촛불', '戊': '산', '己': '밭', '庚': '칼', '辛': '보석', '壬': '바다', '癸': '비안개' };
  /* 지지 이름 — 오화(한여름 불)처럼 계절감을 붙인 짧은 풀이 */
  var BRANCH_NOTE = { '子': '한겨울 물', '丑': '얼어붙은 흙', '寅': '초봄 나무', '卯': '봄 나무', '辰': '젖은 흙', '巳': '초여름 불', '午': '한여름 불', '未': '마른 흙', '申': '초가을 쇠', '酉': '가을 쇠', '戌': '마른 흙', '亥': '초겨울 물' };

  /* 한 글자의 온도 — 따뜻한 쪽(불·나무·마른 흙) / 차가운 쪽(물·쇠·젖은 흙) / 가운데 흙(무·기) */
  var TEMP = {
    '甲': 'warm', '乙': 'warm', '丙': 'warm', '丁': 'warm', '戊': 'mid', '己': 'mid',
    '庚': 'cool', '辛': 'cool', '壬': 'cool', '癸': 'cool',
    '子': 'cool', '丑': 'cool', '寅': 'warm', '卯': 'warm', '辰': 'cool', '巳': 'warm',
    '午': 'warm', '未': 'warm', '申': 'cool', '酉': 'cool', '戌': 'warm', '亥': 'cool'
  };
  var SEASON = { '亥': 'winter', '子': 'winter', '丑': 'winter', '寅': 'spring', '卯': 'spring', '辰': 'spring', '巳': 'summer', '午': 'summer', '未': 'summer', '申': 'autumn', '酉': 'autumn', '戌': 'autumn' };
  var PLACE_STEM = { year: '연간', month: '월간', day: '일간', hour: '시간' };
  var PLACE_BRANCH = { year: '연지', month: '월지', day: '일지', hour: '시지' };

  function stemShort(han) { return STEM_KO[han] + EL_CHAR[STEM_EL[han]]; }
  function stemLabel(han) { return stemShort(han) + '(' + STEM_NOUN[han] + ')'; }
  function branchLabel(han) { return BRANCH_KO[han] + EL_CHAR[BRANCH_EL[han]]; }

  /* ------------------------------------------------------------ 원국 스캔 */
  function scan(chart) {
    var P = chart.pillars;
    var stems = [], branches = [];
    ['year', 'month', 'day', 'hour'].forEach(function (k) {
      var p = P[k];
      if (!p) return;
      var hid = (p.hidden || []).map(function (si) { return Saju.STEMS[si].han; });
      stems.push({ pillar: k, place: PLACE_STEM[k], han: p.stemHan, el: p.stemElement, isDay: (k === 'day') });
      branches.push({ pillar: k, place: PLACE_BRANCH[k], han: p.branchHan, el: p.branchElement, hidden: hid, mainQi: hid[0] || null });
    });
    return { stems: stems, branches: branches };
  }

  /* 기운 존재 표 — shallow: 천간(일간 제외) + 지지 본기 / deep: 지장간 전체까지 */
  function presence(sc, deep) {
    var set = {};
    sc.stems.forEach(function (s) { if (!s.isDay) set[s.han] = true; });
    sc.branches.forEach(function (b) {
      var list = deep ? b.hidden : [b.mainQi];
      list.forEach(function (h) { if (h) set[h] = true; });
    });
    return set;
  }

  function ctxFor(chart, sc, set) {
    return {
      sc: sc,
      dm: chart.dayMaster.han,
      dmEl: chart.dayMaster.element,
      present: function (han) { return !!set[han]; }
    };
  }

  /* ------------------------------------------------------------ 봄·여름·가을·겨울 조후 규칙 */
  function warmYangBranches(c) {
    var out = [];
    c.sc.branches.forEach(function (b) {
      if (TEMP[b.han] === 'warm' && (b.el === 'fire' || b.el === 'earth')) out.push(b.han);
    });
    return out;
  }

  function winterRule(c) {
    var dm = c.dmEl;
    var ding = c.present('丁'), bing = c.present('丙');

    if (dm === 'water') {
      if (ding) {
        var yang = warmYangBranches(c);
        var yangNames = yang.map(function (h) { return branchLabel(h); });
        var desc = yangNames.length
          ? '차가운 큰 바다 위에 따뜻한 불빛(정화 · 재물의 결실)과 양기(' + yangNames.join('·') + ')가 함께 들어와, 물결을 헤치며 가득 실어 나르는 만선의 수송선 같은 결로 살아납니다.'
          : '차가운 큰 바다 위에 따뜻한 불빛(정화 · 재물의 결실)이 함께 들어와, 어두운 물결을 밝히며 제 길을 찾아 나아가는 배 같은 결로 살아납니다.';
        return { key: 'winter-water-jeong', name: '등불 켠 겨울 바다의 만선', desc: desc, helperStems: ['丁'], helperTemp: 'warm', artKey: 'ship', extraBranches: yang };
      }
      if (bing) {
        return { key: 'winter-water-byeong', name: '겨울 바다 위의 아침 햇살', desc: '차가운 겨울 물 위로 병화의 햇살이 비쳐, 얼어붙지 않고 새벽빛을 품은 바다의 결을 띱니다.', helperStems: ['丙'], helperTemp: 'warm' };
      }
      return null;
    }

    if (dm === 'wood') {
      if (ding) return { key: 'winter-wood-jeong', name: '겨울 숲의 모닥불', desc: '겨울 바람을 맞는 나무 곁에 정화의 작은 불씨가 함께 들어와, 얼어붙은 가지 사이로 온기가 번지는 모닥불 같은 결로 살아납니다.', helperStems: ['丁'], helperTemp: 'warm' };
      if (bing) return { key: 'winter-wood-byeong', name: '겨울 가지 위의 봄볕', desc: '겨울 숲 위로 병화의 볕이 내려앉아, 앙상한 가지 끝마다 봄기운이 먼저 번지는 결로 살아납니다.', helperStems: ['丙'], helperTemp: 'warm' };
      return null;
    }

    if (dm === 'earth') {
      if (bing || ding) {
        var fw = bing ? '병화의 볕이' : '정화의 작은 불빛이';
        return { key: 'winter-earth-fire', name: '눈 녹이는 양지 언덕', desc: '한겨울 얼어붙은 흙 위에 ' + fw + ' 함께 내려앉아, 눈을 녹이고 봄을 먼저 품는 양지 언덕 같은 결로 살아납니다.', helperStems: bing ? ['丙'] : ['丁'], helperTemp: 'warm' };
      }
      return null;
    }

    if (dm === 'metal') {
      if (bing || ding) {
        var mIsSin = (c.dm === '辛');
        var mfw = bing ? '병화의 볕' : '정화의 불빛';
        return {
          key: 'winter-metal-fire',
          name: mIsSin ? '화롯가에서 달궈진 옥석' : '화롯가에서 달궈진 쇠',
          desc: '한겨울 얼어붙은 ' + (mIsSin ? '보석' : '쇠') + ' 곁에 ' + mfw + '이 함께 들어와, 화롯가에서 서서히 달궈져 제 빛으로 살아나는 ' + (mIsSin ? '옥석' : '쇠') + ' 같은 결로 살아납니다.',
          helperStems: bing ? ['丙'] : ['丁'], helperTemp: 'warm'
        };
      }
      return null;
    }

    if (dm === 'fire') {
      var jia = c.present('甲'), yi = c.present('乙');
      if (jia || yi) {
        var woodStems = [];
        if (jia) woodStems.push('甲');
        if (yi) woodStems.push('乙');
        return { key: 'winter-fire-wood', name: '바람 막아 주는 장작을 품은 불꽃', desc: '한겨울 찬바람 속 불꽃 곁에 마른 나무(장작)가 함께 들어와, 바람을 막아 주며 오래 타오르는 불꽃 같은 결로 살아납니다.', helperStems: woodStems, helperTemp: 'warm' };
      }
      return null;
    }
    return null;
  }

  function summerRule(c) {
    var dm = c.dmEl;
    var ren = c.present('壬'), gui = c.present('癸');
    var geng = c.present('庚'), xin = c.present('辛');

    if (dm === 'fire') {
      if (ren || gui) {
        var w = ren && gui ? '임수의 강물과 계수의 단비 같은 물기운' : (ren ? '임수의 큰 물기운' : '계수의 단비 같은 물기운');
        var hs = [];
        if (ren) hs.push('壬');
        if (gui) hs.push('癸');
        return { key: 'summer-fire-water', name: '뜨거운 한낮을 식히는 단비와 강물', desc: '한여름 타오르는 불꽃 곁에 ' + w + '이 함께 들어와, 뜨거운 한낮을 식히고 메마른 기운을 적시는 결로 살아납니다.', helperStems: hs, helperTemp: 'cool' };
      }
      return null;
    }

    if (dm === 'wood') {
      if (ren || gui) {
        var w2 = ren && gui ? '임수의 강물과 계수의 단비 같은 물기운' : (ren ? '임수의 큰 물기운' : '계수의 단비 같은 물기운');
        var hs2 = [];
        if (ren) hs2.push('壬');
        if (gui) hs2.push('癸');
        return { key: 'summer-wood-water', name: '한여름 목마름을 적시는 샘물과 숲', desc: '한여름 뙤약볕 아래 숲 곁에 ' + w2 + '이 함께 들어와, 목마름을 적시며 푸르름을 지켜 내는 샘물과 숲 같은 결로 살아납니다.', helperStems: hs2, helperTemp: 'cool' };
      }
      return null;
    }

    if (dm === 'earth') {
      if (ren || gui) {
        var w3 = ren && gui ? '임수의 강물과 계수의 단비 같은 물기운' : (ren ? '임수의 큰 물기운' : '계수의 단비 같은 물기운');
        var hs3 = [];
        if (ren) hs3.push('壬');
        if (gui) hs3.push('癸');
        return { key: 'summer-earth-water', name: '오아시스를 품은 여름 들판', desc: '한여름 볕에 달아오른 들판 속에 ' + w3 + '이 함께 들어와, 메마른 틈마다 오아시스를 품은 여름 들판 같은 결로 살아납니다.', helperStems: hs3, helperTemp: 'cool' };
      }
      return null;
    }

    if (dm === 'metal') {
      if (ren || gui) {
        var w4 = ren && gui ? '임수의 강물과 계수의 단비 같은 물기운' : (ren ? '임수의 큰 물기운' : '계수의 단비 같은 물기운');
        var hs4 = [];
        if (ren) hs4.push('壬');
        if (gui) hs4.push('癸');
        var sIsSin = (c.dm === '辛');
        return {
          key: 'summer-metal-water',
          name: sIsSin ? '시원한 계곡물에 씻겨 빛나는 보석' : '시원한 계곡물에 씻겨 빛나는 원석',
          desc: '한여름 볕 아래 달궈진 ' + (sIsSin ? '보석' : '쇠') + ' 곁에 ' + w4 + '이 함께 들어와, 시원한 계곡물에 씻겨 맑게 빛나는 ' + (sIsSin ? '보석' : '원석') + ' 같은 결로 살아납니다.',
          helperStems: hs4, helperTemp: 'cool'
        };
      }
      return null;
    }

    if (dm === 'water') {
      if (geng || xin) {
        var ww = geng && xin ? '경금과 신금의 쇠기운' : (geng ? '경금의 쇠기운' : '신금의 쇠기운');
        var hs5 = [];
        if (geng) hs5.push('庚');
        if (xin) hs5.push('辛');
        return { key: 'summer-water-metal', name: '마르지 않는 수원(샘)을 품은 여름 강', desc: '한여름 볕에 수면이 줄어드는 강이지만, 곁에 ' + ww + '이 함께 들어와 마르지 않는 수원(샘)을 품은 여름 강 같은 결로 살아납니다.', helperStems: hs5, helperTemp: 'cool' };
      }
      return null;
    }
    return null;
  }

  function springRule(c) {
    var dm = c.dmEl;
    var bing = c.present('丙'), ding = c.present('丁');
    var geng = c.present('庚'), xin = c.present('辛');
    var ren = c.present('壬'), gui = c.present('癸');

    /* 1) 봄 + 불 — 봄을 데우는 볕 */
    if (dm !== 'fire' && (bing || ding)) {
      var fw = bing ? '병화의 볕' : '정화의 불빛';
      var hf = bing ? ['丙'] : ['丁'];
      if (dm === 'wood') return { key: 'spring-wood-fire', name: '봄 숲을 깨우는 봄볕', desc: '이제 막 깨어나는 봄 숲 위로 ' + fw + '이 함께 내려앉아, 얼었던 가지를 데우고 새순을 밀어 올리는 결로 살아납니다.', helperStems: hf, helperTemp: 'warm' };
      if (dm === 'water') return { key: 'spring-water-fire', name: '봄 강을 반짝이는 볕', desc: '봄비로 불어난 강 위로 ' + fw + '이 함께 내려앉아, 찬 물결을 데우며 반짝이는 봄 강 같은 결로 살아납니다.', helperStems: hf, helperTemp: 'warm' };
      if (dm === 'earth') return { key: 'spring-earth-fire', name: '봄 들판을 데우는 볕', desc: '아직 찬 기운이 남은 봄 흙 위로 ' + fw + '이 함께 내려앉아, 얼었던 땅을 풀며 씨앗을 깨우는 양지 들판 같은 결로 살아납니다.', helperStems: hf, helperTemp: 'warm' };
      if (dm === 'metal') return { key: 'spring-metal-fire', name: '봄 서리 녹이는 봄볕', desc: '봄날 아침 서리처럼 차가운 쇠 곁에 ' + fw + '이 함께 들어와, 서리를 녹이며 제 빛을 드러내는 결로 살아납니다.', helperStems: hf, helperTemp: 'warm' };
    }

    /* 2) 봄 + 쇠 — 뻗는 목을 다듬는 가지치기 */
    if (dm !== 'metal' && (geng || xin)) {
      var mw = geng ? '경금의 결단' : '신금의 서늘한 결';
      var hm = geng ? ['庚'] : ['辛'];
      if (dm === 'wood') return { key: 'spring-wood-metal', name: '곧게 다듬어진 봄 숲', desc: '힘차게 뻗어 나가는 봄 나무 곁에 ' + mw + '이 함께 들어와, 군더더기를 덜어 내고 곧고 단단하게 자라는 숲 같은 결로 살아납니다.', helperStems: hm, helperTemp: 'cool' };
      if (dm === 'water') return { key: 'spring-water-metal', name: '마르지 않는 봄 샘', desc: '봄 물 곁에 쇠의 근원이 함께 들어와, 계절이 지나도 마르지 않고 샘솟는 봄 물길 같은 결로 살아납니다.', helperStems: hm, helperTemp: 'cool' };
    }

    /* 3) 봄 + 물 — 봄비로 적시는 기운 */
    if (dm !== 'water' && (ren || gui)) {
      var ww = gui ? '계수의 봄비 같은 물기운' : '임수의 큰 물기운';
      var hw = gui ? ['癸'] : ['壬'];
      if (dm === 'wood') return { key: 'spring-wood-water', name: '봄비 머금은 새순', desc: '봄 나무 곁에 ' + ww + '이 함께 들어와, 잎새를 촉촉이 적시며 싱그럽게 피어나는 새순 같은 결로 살아납니다.', helperStems: hw, helperTemp: 'cool' };
      if (dm === 'fire') return { key: 'spring-fire-water', name: '봄꽃을 적시는 봄비', desc: '봄 햇살로 데워진 불꽃 곁에 ' + ww + '이 함께 들어와, 꽃이 시들지 않도록 적시는 봄비 같은 결로 살아납니다.', helperStems: hw, helperTemp: 'cool' };
      if (dm === 'earth') return { key: 'spring-earth-water', name: '봄비로 촉촉해진 밭', desc: '봄 흙 곁에 ' + ww + '이 함께 들어와, 씨앗이 고르게 트도록 알맞게 적신 봄 밭 같은 결로 살아납니다.', helperStems: hw, helperTemp: 'cool' };
      if (dm === 'metal') return { key: 'spring-metal-water', name: '봄비에 씻긴 보석', desc: '봄날의 쇠 곁에 맑은 물기운이 함께 들어와, 봄비에 씻겨 맑게 빛나는 보석 같은 결로 살아납니다.', helperStems: hw, helperTemp: 'cool' };
    }
    return null;
  }

  function autumnRule(c) {
    var dm = c.dmEl;
    var ren = c.present('壬'), gui = c.present('癸');
    var bing = c.present('丙'), ding = c.present('丁');
    var jia = c.present('甲'), yi = c.present('乙');

    /* 1) 가을 + 물 — 마른 가을을 씻고 적시는 물 */
    if (dm !== 'water' && (ren || gui)) {
      var ww = ren && gui ? '임수의 큰 물과 계수의 이슬 같은 물기운' : (ren ? '임수의 맑은 물기운' : '계수의 이슬 같은 물기운');
      var hw = [];
      if (ren) hw.push('壬');
      if (gui) hw.push('癸');
      if (dm === 'metal') {
        if (c.dm === '辛') return { key: 'autumn-metal-water', name: '가을 보석을 씻는 맑은 물', desc: '가을 서리처럼 맑은 보석 곁에 ' + ww + '이 함께 들어와, 서늘한 기운을 씻어 내고 제 빛을 더 맑게 드러내는 결로 살아납니다.', helperStems: hw, helperTemp: 'cool' };
        return { key: 'autumn-metal-water', name: '가을 칼을 씻는 맑은 물', desc: '가을 서리처럼 날카로운 쇠 곁에 ' + ww + '이 함께 들어와, 서늘한 기운을 씻어 내고 제 빛을 더 맑게 드러내는 결로 살아납니다.', helperStems: hw, helperTemp: 'cool' };
      }
      if (dm === 'wood') return { key: 'autumn-wood-water', name: '가을 숲을 적시는 가을비', desc: '가을 바람에 잎이 마르는 나무 곁에 ' + ww + '이 함께 들어와, 단풍빛이 마르지 않도록 적시는 가을비 같은 결로 살아납니다.', helperStems: hw, helperTemp: 'cool' };
      if (dm === 'earth') return { key: 'autumn-earth-water', name: '가을 들판을 적시는 단비', desc: '가을 볕에 바짝 마른 들판 곁에 ' + ww + '이 함께 들어와, 수확을 앞둔 흙을 촉촉이 적시는 단비 같은 결로 살아납니다.', helperStems: hw, helperTemp: 'cool' };
      if (dm === 'fire') return { key: 'autumn-fire-water', name: '가을 등불 곁의 맑은 물결', desc: '가을 밤의 등불 곁에 ' + ww + '이 함께 들어와, 뜨거움을 가라앉히며 은은하게 빛을 이어 가는 결로 살아납니다.', helperStems: hw, helperTemp: 'cool' };
    }

    /* 2) 가을 + 불 — 서늘해지는 가을을 데우는 불빛 */
    if (dm !== 'fire' && (bing || ding)) {
      var fw = ding ? '정화의 불빛' : '병화의 볕';
      var hf = ding ? ['丁'] : ['丙'];
      if (dm === 'metal') {
        if (c.dm === '辛') return { key: 'autumn-metal-fire', name: '가을 보석을 빛내는 햇살', desc: '가을 서리처럼 차가운 보석 곁에 ' + fw + '이 함께 들어와, 안쪽에서 윤이 살아나며 맑게 빛나는 결로 살아납니다.', helperStems: hf, helperTemp: 'warm' };
        return { key: 'autumn-metal-fire', name: '가을 서리 벼리는 화롯불', desc: '가을 서리처럼 차가운 쇠 곁에 ' + fw + '이 함께 들어와, 화롯가에서 벼려져 제 쓸모를 다하는 결로 살아납니다.', helperStems: hf, helperTemp: 'warm' };
      }
      if (dm === 'wood') return { key: 'autumn-wood-fire', name: '단풍 든 가을 숲의 햇살', desc: '가을 바람에 물든 숲 위로 ' + fw + '이 함께 내려앉아, 단풍빛이 한껏 익어 가는 결로 살아납니다.', helperStems: hf, helperTemp: 'warm' };
      if (dm === 'earth') return { key: 'autumn-earth-fire', name: '가을 들판을 데우는 볕', desc: '가을 들판 위로 ' + fw + '이 함께 내려앉아, 영그는 곡식이 제 빛을 드러내는 결로 살아납니다.', helperStems: hf, helperTemp: 'warm' };
      if (dm === 'water') return { key: 'autumn-water-fire', name: '가을 강을 반짝이는 볕', desc: '가을 강 위로 ' + fw + '이 함께 내려앉아, 찬 물결이 은빛으로 반짝이는 결로 살아납니다.', helperStems: hf, helperTemp: 'warm' };
    }

    /* 3) 가을 + 나무 — 마른 쇠 곁에 들어오는 나무 */
    if (dm !== 'wood' && (jia || yi)) {
      var hh = [];
      if (jia) hh.push('甲');
      if (yi) hh.push('乙');
      if (dm === 'metal') {
        if (c.dm === '辛') return { key: 'autumn-metal-wood', name: '나뭇가지 위의 가을 보석', desc: '가을 서리처럼 맑은 보석 곁에 나무가 함께 들어와, 나뭇가지 끝에 매달려 가을빛을 머금는 결로 살아납니다.', helperStems: hh, helperTemp: 'warm' };
        return { key: 'autumn-metal-wood', name: '단단한 자루를 얻은 가을 칼', desc: '가을 서슬 푸른 칼 곁에 단단한 나무가 함께 들어와, 자루를 얻어 제 역할을 다하는 결로 살아납니다.', helperStems: hh, helperTemp: 'warm' };
      }
      if (dm === 'fire') return { key: 'autumn-fire-wood', name: '장작을 얻은 가을 화롯불', desc: '가을 밤의 불꽃 곁에 마른 나무가 함께 들어와, 장작을 얻어 밤새 꺼지지 않는 화롯불 같은 결로 살아납니다.', helperStems: hh, helperTemp: 'warm' };
      if (dm === 'earth') return { key: 'autumn-earth-wood', name: '가을 들판에 뿌리내린 나무', desc: '수확을 마친 가을 흙 곁에 나무가 함께 들어와, 다음 계절을 위한 뿌리를 내리는 결로 살아납니다.', helperStems: hh, helperTemp: 'warm' };
      if (dm === 'water') return { key: 'autumn-water-wood', name: '가을 물가에 선 나무', desc: '가을 강 곁에 나무가 함께 들어와, 물가에 서서 바람을 막고 제 자리를 지키는 결로 살아납니다.', helperStems: hh, helperTemp: 'warm' };
    }
    return null;
  }

  function matchRule(season, c) {
    if (season === 'winter') return winterRule(c);
    if (season === 'summer') return summerRule(c);
    if (season === 'spring') return springRule(c);
    return autumnRule(c);
  }

  /* ------------------------------------------------------------ 감싸 주는 기운(글자) 찾기 */
  function helpersFor(sc, helperStems, extraBranchHans) {
    var out = [], seenB = {};
    sc.stems.forEach(function (s) {
      if (s.isDay) return;
      if (helperStems.indexOf(s.han) >= 0) {
        out.push({ kind: 'stem', place: s.place, han: s.han, main: stemLabel(s.han), sub: s.place, short: stemShort(s.han) });
      }
    });
    sc.branches.forEach(function (b) {
      if (seenB[b.place]) return;
      var hits = (b.hidden || []).filter(function (h) { return helperStems.indexOf(h) >= 0; });
      var extra = extraBranchHans && extraBranchHans.indexOf(b.han) >= 0;
      if (!hits.length && !extra) return;
      seenB[b.place] = true;
      var h = hits.length ? hits[0] : null;
      var sub = b.place + ' · ' + BRANCH_NOTE[b.han];
      if (h && BRANCH_EL[b.han] !== STEM_EL[h]) sub += ' 속 ' + stemShort(h);
      out.push({ kind: 'branch', place: b.place, han: b.han, main: branchLabel(b.han), sub: sub, short: branchLabel(b.han) });
    });
    return out;
  }

  /* ------------------------------------------------------------ 사주 전체 기운 균형 (보이는 글자 기준) */
  function computeBalance(sc) {
    var letters = [];
    sc.stems.forEach(function (s) {
      letters.push({ kind: 'stem', place: s.place, han: s.han, short: stemShort(s.han), temp: TEMP[s.han], isDay: s.isDay });
    });
    sc.branches.forEach(function (b) {
      letters.push({ kind: 'branch', place: b.place, han: b.han, short: branchLabel(b.han), temp: TEMP[b.han] });
    });
    var warm = [], cool = [], mid = [];
    letters.forEach(function (l) {
      if (l.temp === 'warm') warm.push(l);
      else if (l.temp === 'cool') cool.push(l);
      else mid.push(l);
    });
    var tendency = warm.length > cool.length ? 'warm' : (cool.length > warm.length ? 'cool' : 'even');
    return { total: letters.length, warm: warm.length, cool: cool.length, mid: mid.length, warmLetters: warm, coolLetters: cool, midLetters: mid, tendency: tendency };
  }

  function noMatchLine(b) {
    var n = (b.total === 8) ? '여덟 글자' : '여섯 글자';
    if (b.tendency === 'warm') return '두 기둥(일간·계절)의 결이 ' + n + ' 전체에서도 따뜻한 기운으로 이어져, 첫인상 그대로의 물상이 한결같이 살아 있습니다.';
    if (b.tendency === 'cool') return '두 기둥(일간·계절)의 결이 ' + n + ' 전체에서도 차가운 기운으로 이어져, 첫인상 그대로의 물상이 한결같이 살아 있습니다.';
    return '두 기둥(일간·계절)의 결이 ' + n + ' 전체에서 따뜻한 기운과 차가운 기운이 고루 어우러져, 첫인상 그대로의 물상이 안정적으로 살아 있습니다.';
  }

  /* ------------------------------------------------------------ main API */
  function detect(chart) {
    var sc = scan(chart);
    var balance = computeBalance(sc);
    var hourUnknown = !!(chart.input && chart.input.hourUnknown);
    var season = SEASON[chart.pillars.month.branchHan];

    /* 1차: 천간 + 지지 본기(보이는 기운), 2차: 지장간(중기·여기)까지 */
    var rule = matchRule(season, ctxFor(chart, sc, presence(sc, false)));
    var deep = false;
    if (!rule) {
      rule = matchRule(season, ctxFor(chart, sc, presence(sc, true)));
      deep = !!rule;
    }

    if (!rule) {
      return {
        matched: false,
        balance: balance,
        hourUnknown: hourUnknown,
        balanceLine: noMatchLine(balance),
        hourNote: '',
        balanceHourNote: hourUnknown ? '지금은 태어난 시간을 몰라 연·월·일 세 기둥, 여섯 글자 기준으로 보았습니다.' : ''
      };
    }

    var helpers = helpersFor(sc, rule.helperStems, rule.extraBranches || []);
    var helperListText = helpers.map(function (h) { return h.place + ' ' + h.short; }).join('·');
    var tempWord = (rule.helperTemp === 'warm') ? '따뜻한' : '차가운';
    var n = (balance.total === 8) ? '여덟 글자' : '여섯 글자';
    var balanceLine = '두 기둥(일간·계절)의 첫인상과 달리, 사주 ' + n + ' 전체를 보면 <b>' + helperListText + '</b>의 ' + tempWord + ' 기운이 함께 들어와 물상이 훨씬 입체적으로 살아납니다.';

    return {
      matched: true,
      key: rule.key,
      name: rule.name,
      desc: rule.desc,
      helperTemp: rule.helperTemp,
      helpers: helpers,
      artKey: rule.artKey || null,
      deep: deep,
      balance: balance,
      hourUnknown: hourUnknown,
      balanceLine: balanceLine,
      hourNote: hourUnknown ? '태어난 시간을 넣으면 시주까지 더해 숨은 물상을 더 정확히 볼 수 있어요.' : '',
      balanceHourNote: hourUnknown ? '지금은 태어난 시간을 몰라 연·월·일 세 기둥, 여섯 글자 기준으로 보았습니다.' : ''
    };
  }

  global.HIDDEN_POINT = { detect: detect, TEMP: TEMP };
})(typeof window !== 'undefined' ? window : this);
