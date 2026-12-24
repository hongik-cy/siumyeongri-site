/* mulsang.js — 시우명리 물상론 규칙사전 v1.1 분석기 (JS 포팅)
 *
 * report-gen/saju_report/mulsang.py 와 같은 동작을 정적 페이지에서 재현한다.
 * - 규칙은 mulsang-rules.js(window.MULSANG_RULES)에서만 읽는다. 규칙을 코드에 지어 넣지 않는다.
 * - 같은 입력 → 같은 출력(난수 없음). 잘못된 입력은 Error(자리·글자 포함).
 * - 합화 결과 오행은 출력하지 않는다. 형·해는 카피에 쓰지 않는다.
 * - johu_pattern.picked 는 '조후 방향'이다. 용신을 새로 판정하지 않는다.
 * - 새로 사주를 계산하지 않는다. 입력은 페이지가 이미 가진 만세력 4주다.
 * - 프롬프트(prompt_en/ko)·validate_output 은 웹 카드에 쓰지 않아 포팅하지 않았다.
 *
 * 이 파일은 web/mulsang/ 와 web/ko/mulsang/ 에 같은 사본으로 둔다(build/gen_mulsang_web_rules.py --check).
 */
(function (root) {
  'use strict';

  var STEMS = '甲乙丙丁戊己庚辛壬癸';
  var BRANCHES = '子丑寅卯辰巳午未申酉戌亥';
  var POSITIONS = ['year', 'month', 'day', 'hour'];
  var ADJACENT = [['year', 'month'], ['month', 'day'], ['day', 'hour']];

  var RULES = null, STEM_BY = null, BRANCH_BY = null;
  function rules() {
    if (RULES) return RULES;
    var r = root.MULSANG_RULES;
    if (!r) throw new Error('rules: MULSANG_RULES is not loaded');
    if (r.schema !== 'siu-mulsang-rules') throw new Error('rules.schema: unexpected ' + r.schema);
    if (r.version !== '1.1') throw new Error('rules.version: expected 1.1, got ' + r.version);
    STEM_BY = {}; BRANCH_BY = {};
    r.stems.forEach(function (s) { STEM_BY[s.id] = s; });
    r.branches.forEach(function (b) { BRANCH_BY[b.id] = b; });
    RULES = r;
    return r;
  }

  /* ───────── 입력 정규화 ───────── */
  function isStem(ch) { return typeof ch === 'string' && ch.length === 1 && STEMS.indexOf(ch) >= 0; }
  function isBranch(ch) { return typeof ch === 'string' && ch.length === 1 && BRANCHES.indexOf(ch) >= 0; }
  function checkStem(ch, where) { if (!isStem(ch)) throw new Error(where + ': ' + JSON.stringify(ch) + ' is not a stem'); return ch; }
  function checkBranch(ch, where) { if (!isBranch(ch)) throw new Error(where + ': ' + JSON.stringify(ch) + ' is not a branch'); return ch; }
  function parity(stem, branch) { return STEMS.indexOf(stem) % 2 === BRANCHES.indexOf(branch) % 2; }

  function normPillar(value, pos) {
    if (value === null || value === undefined) return null;
    var stem, branch;
    if (typeof value === 'string') {
      if (Array.from(value).length !== 2) throw new Error(pos + ': ' + JSON.stringify(value) + ' must be 2 characters (stem+branch)');
      stem = value.charAt(0); branch = value.charAt(1);
    } else if (typeof value === 'object') {
      stem = value.stem; branch = value.branch;
    } else {
      throw new Error(pos + ': unsupported pillar type ' + typeof value);
    }
    checkStem(stem, pos + '.stem');
    checkBranch(branch, pos + '.branch');
    if (!parity(stem, branch)) throw new Error(pos + ": '" + stem + branch + "' is not a valid sexagenary pair (yin/yang mismatch)");
    return { stem: stem, branch: branch };
  }

  function normalizePillars(pillars) {
    if (!pillars || typeof pillars !== 'object' || Array.isArray(pillars)) throw new Error('pillars must be an object with keys year/month/day/hour');
    Object.keys(pillars).forEach(function (k) {
      if (POSITIONS.indexOf(k) < 0) throw new Error('pillars: unknown key ' + k);
    });
    var out = {};
    POSITIONS.forEach(function (p) { out[p] = normPillar(pillars[p], p); });
    if (!out.day) throw new Error('day: day pillar is required');
    if (!out.month) throw new Error('month: month pillar is required (use analyzeSlots for partial input)');
    return out;
  }

  function slotsToPartial(ilgan, wolji, ilji, siji, sigan) {
    siji = siji || null; sigan = sigan || null;
    checkStem(ilgan, 'ilgan'); checkBranch(wolji, 'wolji'); checkBranch(ilji, 'ilji');
    if (siji) checkBranch(siji, 'siji');
    if (sigan) checkStem(sigan, 'sigan');
    if (!parity(ilgan, ilji)) throw new Error('day: \'' + ilgan + ilji + '\' is not a valid sexagenary pair (yin/yang mismatch)');
    return {
      year: null,
      month: { stem: null, branch: wolji },
      day: { stem: ilgan, branch: ilji },
      hour: (siji || sigan) ? { stem: sigan, branch: siji } : null
    };
  }

  /* ───────── 조후(寒暖) ───────── */
  function knownChars(partial) {
    var chars = [];
    POSITIONS.forEach(function (pos) {
      var p = partial[pos];
      if (!p) return;
      if (p.stem) chars.push([pos, 'stem', p.stem]);
      if (p.branch) chars.push([pos, 'branch', p.branch]);
    });
    return chars;
  }

  function climateBalance(r, chars, override) {
    var cl = r.climate, warm = [], cool = [];
    chars.forEach(function (c) {
      var pos = c[0], kind = c[1], ch = c[2];
      var warmSet = kind === 'stem' ? cl.warm_stems : cl.warm_branches;
      var coolSet = kind === 'stem' ? cl.cool_stems : cl.cool_branches;
      var label = pos + '.' + kind + '=' + ch;
      if (warmSet.indexOf(ch) >= 0) warm.push(label);
      else if (coolSet.indexOf(ch) >= 0) cool.push(label);
      else throw new Error(label + ': not classified in climate');
    });
    var out = { warm: warm.length, neutral: 0, cool: cool.length, known_chars: chars.length, warm_chars: warm, cool_chars: cool };
    if (override !== undefined && override !== null) {
      if (typeof override !== 'object' || !('warm' in override) || !('cool' in override)) throw new Error("climate: must be {'warm': int, 'cool': int}");
      out.warm = parseInt(override.warm, 10); out.cool = parseInt(override.cool, 10); out.overridden = true;
    }
    return out;
  }

  function elementCounts(chars) {
    var counts = {};
    chars.forEach(function (c) {
      var el = (c[1] === 'stem' ? STEM_BY : BRANCH_BY)[c[2]].element;
      counts[el] = (counts[el] || 0) + 1;
    });
    return counts;
  }

  function count(arr, ch) { var n = 0; arr.forEach(function (x) { if (x === ch) n++; }); return n; }

  function matchJohu(r, wolji, climate, elements, chars) {
    var flat = chars.map(function (c) { return c[2]; });
    var cands = [];
    r.johu_patterns.forEach(function (pat, idx) {
      var m = pat.match_rule, k, ok = true;
      if (m.wolji_in && m.wolji_in.indexOf(wolji) < 0) return;
      var cmin = m.climate_min || {}, cmax = m.climate_max || {}, emin = m.element_min || {};
      for (k in cmin) if ((climate[k] || 0) < cmin[k]) return;
      for (k in cmax) if ((climate[k] || 0) > cmax[k]) return;
      for (k in emin) if ((elements[k] || 0) < emin[k]) return;
      (m.chars_min_any || []).forEach(function (cond) {
        var n = 0;
        cond.chars.forEach(function (c) { n += count(flat, c); });
        if (n < cond.min) ok = false;
      });
      if (!ok) return;
      cands.push([m.priority === undefined ? 99 : m.priority, idx, pat]);
    });
    cands.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
    var ordered = cands.map(function (t) { return t[2]; });
    return { picked: ordered.length ? ordered[0] : null, candidates: ordered.slice(1), yongsin_kind: '조후 방향' };
  }

  /* ───────── 합·충·형·해 (인접 기둥만 · 삼합/방합/삼형은 세 글자 모두) ───────── */
  function entry(pair, where, scope, rule, extra) {
    var e = { pair: pair, where: where, scope: scope };
    if (rule.name) e.name = rule.name;
    if (rule.scene) e.scene = rule.scene;
    if (extra) Object.keys(extra).forEach(function (k) { e[k] = extra[k]; });
    return e; // 합화 결과 오행(result)은 의도적으로 복사하지 않는다.
  }
  function samePair(rulePair, x, y) { return x !== y && rulePair.length === 2 && rulePair.indexOf(x) >= 0 && rulePair.indexOf(y) >= 0; }

  function relations(r, partial) {
    var sc = r.relations;
    var out = { stem_combinations: [], stem_clashes: [], branch_combinations: [], branch_clashes: [],
      branch_punishments: [], branch_harms: [], three_harmonies: [], direction: [] };

    function pairs(kind) {
      var res = [];
      ADJACENT.forEach(function (ab) {
        var pa = partial[ab[0]], pb = partial[ab[1]];
        if (pa && pb && pa[kind] && pb[kind]) res.push([ab[0] + '-' + ab[1], pa[kind], pb[kind]]);
      });
      return res;
    }

    pairs('stem').forEach(function (t) {
      sc.stem_combinations_5.forEach(function (rule) { if (samePair(rule.pair, t[1], t[2])) out.stem_combinations.push(entry(rule.pair, t[0], 'adjacent', rule)); });
      sc.stem_clashes_4.forEach(function (rule) { if (samePair(rule.pair, t[1], t[2])) out.stem_clashes.push(entry(rule.pair, t[0], 'adjacent', rule)); });
    });

    var selfChars = {};
    sc.branch_punishments.forEach(function (rule) {
      if (rule.name.indexOf('自刑') < 0) return;
      var m, re = /(.)\1/g;
      while ((m = re.exec(rule.pair)) !== null) selfChars[m[1]] = true;
    });

    pairs('branch').forEach(function (t) {
      var where = t[0], x = t[1], y = t[2];
      sc.branch_combinations_6.forEach(function (rule) { if (samePair(rule.pair, x, y)) out.branch_combinations.push(entry(rule.pair, where, 'adjacent', rule)); });
      sc.branch_clashes_6.forEach(function (rule) { if (samePair(rule.pair, x, y)) out.branch_clashes.push(entry(rule.pair, where, 'adjacent', rule)); });
      sc.branch_harms_6.forEach(function (rule) { if (samePair(rule.pair, x, y)) out.branch_harms.push(entry(rule.pair, where, 'adjacent', rule)); });
      sc.branch_punishments.forEach(function (rule) {
        if (rule.name.indexOf('自刑') >= 0) {
          if (x === y && selfChars[x]) out.branch_punishments.push(entry(x + y, where, 'adjacent', rule, { kind: '自刑' }));
        } else if (rule.pair.length === 2 && samePair(rule.pair, x, y)) {
          out.branch_punishments.push(entry(rule.pair, where, 'adjacent', rule, { kind: '相刑' }));
        }
      });
    });

    var have = {};
    POSITIONS.forEach(function (p) { if (partial[p] && partial[p].branch) have[partial[p].branch] = true; });
    function allIn(pair) { return pair.split('').every(function (c) { return have[c]; }); }
    sc.branch_punishments.forEach(function (rule) {
      if (rule.pair.length === 3 && allIn(rule.pair)) out.branch_punishments.push(entry(rule.pair, 'chart', 'three', rule, { kind: '三刑' }));
    });
    sc.branch_three_harmonies_4.forEach(function (rule) { if (allIn(rule.pair)) out.three_harmonies.push(entry(rule.pair, 'chart', 'three', rule)); });
    sc.branch_direction_4.forEach(function (rule) { if (allIn(rule.pair)) out.direction.push(entry(rule.pair, 'chart', 'three', rule)); });
    return out;
  }

  /* ───────── 분석 ───────── */
  function pick(o, keys) { var out = {}; keys.forEach(function (k) { out[k] = o[k]; }); return out; }

  function analyzePartial(partial, climateOverride) {
    var r = rules();
    var ilgan = partial.day.stem, ilji = partial.day.branch, wolji = partial.month.branch;
    var hour = partial.hour;
    var siji = hour && hour.branch ? hour.branch : null;
    var sigan = hour && hour.stem ? hour.stem : null;

    var chars = knownChars(partial);
    var climate = climateBalance(r, chars, climateOverride);
    var elements = elementCounts(chars);
    var johu = matchJohu(r, wolji, climate, elements, chars);

    var st = STEM_BY[ilgan], wb = BRANCH_BY[wolji], ib = BRANCH_BY[ilji];
    var dp = r.day_pillars[ilgan + ilji];
    if (!dp) throw new Error("day: '" + ilgan + ilji + "' not found in day_pillars");

    var ilganProfile = pick(st, ['hangul', 'name', 'element', 'keywords', 'scene_ko', 'scene_en', 'vessel', 'vessel_en', 'light_ko', 'light_en']);
    var woljiProfile = pick(wb, ['season_label', 'season_label_en', 'season_phrase', 'season_phrase_en', 'space', 'environment', 'scene_en', 'keywords', 'keywords_en', 'vessel', 'vessel_en']);
    var iljiProfile = {
      vessel: ib.vessel, vessel_en: ib.vessel_en, keywords: ib.keywords, scene_en: ib.scene_en, space: ib.space,
      day_pillar: { pillar: ilgan + ilji, siu_scene: dp.siu_scene, vessel_en: dp.vessel_en }
    };
    var sijiProfile = null;
    if (siji) {
      var sb = BRANCH_BY[siji];
      sijiProfile = pick(sb, ['keywords', 'keywords_en', 'vessel', 'vessel_en', 'space', 'scene_en']);
    }

    var picked = johu.picked;
    var pillars = {};
    POSITIONS.forEach(function (pos) {
      var p = partial[pos];
      pillars[pos] = (p && p.stem && p.branch) ? p.stem + p.branch : null;
    });
    return {
      pillars: pillars, ilgan: ilgan, wolji: wolji, ilji: ilji, siji: siji, sigan: sigan,
      ilgan_profile: ilganProfile, wolji_profile: woljiProfile, ilji_profile: iljiProfile, siji_profile: sijiProfile,
      climate_balance: climate, element_counts: elements,
      johu_pattern: { picked: johu.picked, candidates: johu.candidates, yongsin_kind: '조후 방향' },
      relations: relations(r, partial),
      hidden_point: picked ? { ko: picked.hidden_point_ko, en: picked.hidden_point_en } : null,
      scene_name_ko: wb.season_phrase + ' ' + st.keywords[0],
      rules_version: r.version
    };
  }

  /* ───────── 카피 ───────── */
  function hasBatchim(text) {
    var s = text.replace(/\s+$/, ''), ch = s.charAt(s.length - 1);
    if (!ch || ch < '가' || ch > '힣') return false;
    return (ch.charCodeAt(0) - 0xAC00) % 28 !== 0;
  }
  function rae(w) { return w + (hasBatchim(w) ? '이래' : '래'); }
  function iga(w) { return w + (hasBatchim(w) ? '이' : '가'); }

  function checkCopy(text) {
    var cc = rules().copy_check, v = [], w = [];
    [['banned', 'banned_copy_regex'], ['saju_term', 'saju_terms_regex'], ['hanja', 'hanja_regex']].forEach(function (p) {
      var re = new RegExp(cc[p[1]], 'g'), m;
      while ((m = re.exec(text)) !== null) { v.push(p[0] + ': ' + JSON.stringify(m[0])); if (m[0] === '') re.lastIndex++; }
    });
    var n = Array.from(text).length;
    if (n < cc.length.min || n > cc.length.max) w.push('length: ' + n + ' chars (recommended ' + cc.length.min + '~' + cc.length.max + ')');
    return { ok: v.length === 0, violations: v, warnings: w };
  }

  function buildCopy(a, n) {
    n = n || 5;
    var wb = a.wolji_profile, st = a.ilgan_profile, title = a.scene_name_ko, season = wb.season_label;
    var kw = st.keywords[0], kw2 = st.keywords.length > 1 ? st.keywords[1] : kw;
    var c = [
      '나는 ' + rae(title) + ', 너는 뭐 나와?',
      "내 사주를 그림으로 보면 '" + title + "'이래. 너는 어떤 장면일까?",
      season + '의 ' + iga(kw) + ' 그런 사람이래. 너의 계절은 뭐야?',
      season + ' ' + kw2 + ' 한가운데, 오늘 내가 빛나는 중이래.',
      '내 계절은 ' + season + ' — 너의 계절은 뭐야?',
      '이 ' + kw + ' 위에 작은 빛 하나가 떠 있다면, 그건 누구의 걸까?',
      season + '의 ' + kw + '처럼 깊고 환한 사람이래. 너는 뭐 나와?'
    ];
    if (a.hidden_point) c.splice(2, 0, season + ' ' + kw + ' 곁에 숨은 작은 빛, 그게 나래. 너는 뭐 나와?');
    return c.filter(function (t) { return checkCopy(t).ok; }).slice(0, n);
  }

  function finish(a) {
    a.copy = buildCopy(a);
    a.checks = { copy: a.copy.map(checkCopy) };
    return a;
  }

  /* ───────── 공개 API ───────── */
  function analyze(pillars) { rules(); return finish(analyzePartial(normalizePillars(pillars), null)); }
  function analyzeSlots(ilgan, wolji, ilji, siji, sigan, climate) {
    rules(); return finish(analyzePartial(slotsToPartial(ilgan, wolji, ilji, siji, sigan), climate));
  }
  /* 페이지 만세력 결과(chart.pillars.{year,month,day,hour}.{stemHan,branchHan}) → 4주. 시주 모름은 hour:null. */
  function fromChart(chart) {
    if (!chart || typeof chart.pillars !== 'object' || !chart.pillars) throw new Error('chart.pillars: object expected');
    var out = {};
    POSITIONS.forEach(function (pos) {
      var p = chart.pillars[pos];
      if (p === null || p === undefined) { out[pos] = null; return; }
      if (typeof p !== 'object' || !('stemHan' in p) || !('branchHan' in p)) throw new Error('chart.pillars.' + pos + ': needs stemHan and branchHan');
      out[pos] = { stem: p.stemHan, branch: p.branchHan };
    });
    return out;
  }
  function render(pillars) { return analyze(pillars); }

  /* ───────── 카드 표시 문구 (규칙사전 필드만 조합) ───────── */
  var STEM_ROMAN = { 甲: 'Jia', 乙: 'Yi', 丙: 'Bing', 丁: 'Ding', 戊: 'Wu', 己: 'Ji', 庚: 'Geng', 辛: 'Xin', 壬: 'Ren', 癸: 'Gui' };
  var EL_KO = { 木: '목', 火: '화', 土: '토', 金: '금', 水: '수' };
  var EL_EN = { 木: 'Wood', 火: 'Fire', 土: 'Earth', 金: 'Metal', 水: 'Water' };

  /* 일간 10종 시네마틱 3D 물상 그림 (assets/mulsang/) 과 영문 별칭 — 120 단비 영문 명명과 같은 결 */
  var STEM_IMG = { 甲: 'mulsang_01_gap.jpg', 乙: 'mulsang_02_eul.jpg', 丙: 'mulsang_03_byeong.jpg', 丁: 'mulsang_04_jeong.jpg', 戊: 'mulsang_05_mu.jpg', 己: 'mulsang_06_gi.jpg', 庚: 'mulsang_07_gyeong.jpg', 辛: 'mulsang_08_sin.jpg', 壬: 'mulsang_09_im.jpg', 癸: 'mulsang_10_gye.jpg' };
  var STEM_EN_NAME = { 甲: 'Tall Tree', 乙: 'Climbing Vine', 丙: 'Sunlight', 丁: 'Candlelight', 戊: 'Mountain', 己: 'Open Field', 庚: 'Bell', 辛: 'Gem', 壬: 'Sea', 癸: 'Soft Rain' };
  var STEM_KO_NAME = { 甲: '큰 나무', 乙: '덩굴', 丙: '햇살', 丁: '촛불', 戊: '큰 산', 己: '들판', 庚: '종소리', 辛: '보석', 壬: '바다', 癸: '안개비' };

  /* '丙火 · 丁火' → '병화 · 정화' / 'Bing Fire · Ding Fire'. 한자 외 글자(예: "(제방)")는 그대로 둔다. */
  function directionText(yongsin, lang) {
    rules();
    return yongsin.replace(/[甲乙丙丁戊己庚辛壬癸]/g, function (c) {
      return lang === 'en' ? STEM_ROMAN[c] + ' ' : STEM_BY[c].hangul;
    }).replace(/[木火土金水]/g, function (c) { return lang === 'en' ? EL_EN[c] : EL_KO[c]; });
  }

  function cardModel(a, lang) {
    var en = lang === 'en';
    var st = a.ilgan_profile, wb = a.wolji_profile, ib = a.ilji_profile, sb = a.siji_profile;
    var picked = a.johu_pattern.picked, cb = a.climate_balance;
    var vessels = [
      { key: en ? 'Day Master' : '일간', text: en ? st.vessel_en : st.vessel },
      { key: en ? 'Day branch' : '일지', text: en ? ib.vessel_en : ib.vessel },
      { key: en ? 'Month branch' : '월지', text: en ? wb.vessel_en : wb.vessel }
    ];
    if (sb) vessels.splice(2, 0, { key: en ? 'Hour branch' : '시지', text: en ? sb.vessel_en : sb.vessel });
    var scenes = [
      { key: en ? 'Day Master' : '일간', text: en ? st.scene_en : st.scene_ko },
      { key: en ? 'Month branch' : '월지', text: en ? wb.scene_en : wb.space + ' — ' + wb.environment },
      { key: en ? 'Day branch' : '일지', text: en ? ib.scene_en : ib.day_pillar.siu_scene }
    ];
    if (sb) scenes.push({ key: en ? 'Hour branch' : '시지', text: en ? sb.scene_en : sb.space });
    var phraseTitleEn = String(wb.season_phrase_en || '').replace(/^of\s+/i, '');
    var title = en ? (wb.season_label_en.charAt(0).toUpperCase() + wb.season_label_en.slice(1) + ' · ' + phraseTitleEn) : a.scene_name_ko;
    var direction = picked ? directionText(picked.yongsin, en ? 'en' : 'ko') : null;
    var advice = [];
    if (picked) {
      advice.push(en
        ? 'Seasonal direction: ' + direction + ' — ' + picked.scene_en + '.'
        : '조후 방향은 ' + direction + '. ' + picked.scene + '.');
    }
    if (!en && a.copy.length) advice.unshift(a.copy[0]);
    if (en && a.hidden_point) advice.push('The small light in your picture: ' + a.hidden_point.en + '.');
    if (en && !advice.length) advice.push('Your chart reads as ' + title.toLowerCase() + ' — ' + st.scene_en + '.');
    var stemFull = STEM_BY[a.ilgan] || {};
    var stemKo = STEM_KO_NAME[a.ilgan] || (stemFull.danbi_label || '').replace(/^\S+\s+/, '') || st.keywords[0];
    var stemLabel = en
      ? STEM_ROMAN[a.ilgan] + ' ' + EL_EN[stemFull.element] + ' · ' + STEM_EN_NAME[a.ilgan]
      : st.name + ' · ' + stemKo;
    var hook = en
      ? 'I am the ' + STEM_EN_NAME[a.ilgan].toLowerCase() + ' ' + wb.season_phrase_en + ' — what’s yours?'
      : (a.copy.length ? a.copy[0] : '');
    var imgAlt = en
      ? 'Day Master ' + STEM_ROMAN[a.ilgan] + ' ' + EL_EN[stemFull.element] + ' — ' + st.scene_en + '. Cinematic 3D mulsang image.'
      : '일간 ' + st.name + ' 물상 — ' + st.scene_ko;
    return {
      title: title, vessels: vessels, scenes: scenes,
      hidden: a.hidden_point ? (en ? a.hidden_point.en : a.hidden_point.ko) : null,
      climate: { warm: cb.warm, neutral: cb.neutral, cool: cb.cool, known: cb.known_chars },
      light_hex: picked ? picked.light_hex : [],
      direction: direction, advice: advice, hourKnown: !!sb,
      stem_label: stemLabel, hook: hook, img: STEM_IMG[a.ilgan] || null, img_alt: imgAlt
    };
  }

  /* 컨테이너에 카드 DOM을 만든다(textContent만 사용, innerHTML 없음).
     opts = { imgDir: 'assets/mulsang/' } — 3D 물상 그림 경로.
     화면 순서: ① 시네마틱 3D 그림 ② 짧은 제목·한 줄 훅·계절 기운 뱃지 ③ 저장·공유 버튼
                ④ 유료 전환 CTA ⑤ 자세히 보기(접힌 <details> — 물상 그릇·장면·숨은 물상·조후 빛·핵심 조언) */
  function renderCard(container, a, lang, opts) {
    var m = cardModel(a, lang === 'en' ? 'en' : 'ko'), en = lang === 'en';
    var doc = container.ownerDocument, o = opts || {};
    var imgDir = o.imgDir || 'assets/mulsang/';
    function el(tag, cls, text) { var e = doc.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
    function list(items) {
      var ul = el('ul', 'ms-list');
      items.forEach(function (it) { var li = el('li'); li.appendChild(el('b', 'ms-k', it.key)); li.appendChild(el('span', 'ms-v', it.text)); ul.appendChild(li); });
      return ul;
    }
    while (container.firstChild) container.removeChild(container.firstChild);

    /* ① 시네마틱 3D 물상 그림 — 카드의 주인공 */
    var fig = el('figure', 'ms3-figure');
    var img = el('img', 'ms3-img');
    img.src = imgDir + m.img;
    img.width = 1024; img.height = 1024;
    img.alt = m.img_alt;
    img.setAttribute('loading', 'eager');
    img.setAttribute('decoding', 'async');
    fig.appendChild(img);
    container.appendChild(fig);

    /* ② 짧은 제목 한 줄 + 한 줄 훅 + 계절 기운 뱃지 */
    var meta = el('div', 'ms3-meta');
    meta.appendChild(el('p', 'ms3-stem', m.stem_label));
    meta.appendChild(el('h3', 'ms3-title', m.title));
    if (m.hook) meta.appendChild(el('p', 'ms3-hook', m.hook));
    var chips = el('div', 'ms-chips ms3-chips');
    [[en ? 'Warm' : '따뜻', m.climate.warm, 'warm'], [en ? 'Neutral' : '가운데', m.climate.neutral, 'mid'], [en ? 'Cool' : '차가움', m.climate.cool, 'cool']].forEach(function (c) {
      var chip = el('span', 'ms-chip ms-' + c[2] + (c[1] === 0 ? ' is-zero' : '')); chip.appendChild(doc.createTextNode(c[0] + ' ')); chip.appendChild(el('b', null, String(c[1]))); chips.appendChild(chip);
    });
    meta.appendChild(chips);
    meta.appendChild(el('p', 'ms3-note', en ? 'Counted over ' + m.climate.known + ' known characters' + (m.hourKnown ? '.' : ' (hour unknown).') : '알려진 글자 ' + m.climate.known + '개 기준' + (m.hourKnown ? '' : ' (시주 모름)')));
    container.appendChild(meta);

    /* ③ 저장 · 공유 버튼 — 클릭 동작은 페이지 스크립트가 이어 붙인다 */
    var actions = el('div', 'ms3-actions');
    var saveBtn = el('button', 'btn-primary ms3-save', en ? 'Save 3D Mulsang Image (1:1 Profile Pic)' : '3D 물상 그림 저장 (1:1 프사)');
    saveBtn.type = 'button'; saveBtn.id = 'ms3-save';
    actions.appendChild(saveBtn);
    var shareBtn = el('button', 'btn-ghost ms3-share', en ? 'Send this link to a friend' : '친구에게 이 링크 보내기');
    shareBtn.type = 'button'; shareBtn.id = 'ms3-share';
    actions.appendChild(shareBtn);
    container.appendChild(actions);
    var shareLine = el('p', 'small-note share-line', '');
    shareLine.id = 'ms3-share-line'; shareLine.hidden = true;
    container.appendChild(shareLine);

    /* ④ 유료 전환 CTA — 더 자세한 간명과 물상은 정식 리포트로 */
    var cta = el('div', 'ms3-cta');
    cta.appendChild(el('p', 'ms3-cta-text', en
      ? 'Want your full 8-character reading, hidden imagery, and a custom 1:1 3D portrait?'
      : '내 8글자 전체에 담긴 숨은 물상·조후 빛과 1:1 맞춤 3D 그림, 자세한 간명은?'));
    var ctaLink = el('a', 'ms3-cta-btn', en ? 'Explore the Full Report →' : '정밀 사주 리포트 보기 →');
    ctaLink.href = en ? 'https://siumyeongri.com/' : 'https://siumyeongri.com/ko/';
    ctaLink.id = 'ms3-cta-link';
    cta.appendChild(ctaLink);
    container.appendChild(cta);

    /* ⑤ 자세히 보기 — 긴 글은 접어 둔다 */
    var det = el('details', 'ms3-details'); det.id = 'ms3-details';
    det.appendChild(el('summary', 'ms3-sum', en ? 'More — vessels & scenes' : '자세히 보기 (물상 그릇·장면)'));
    var detBody = el('div', 'ms3-detail-body');
    var s1 = el('section', 'ms-sec ms3-sec'); s1.appendChild(el('h4', 'ms-h', en ? 'Your vessels' : '물상 그릇')); s1.appendChild(list(m.vessels));
    var s2 = el('section', 'ms-sec ms3-sec'); s2.appendChild(el('h4', 'ms-h', en ? 'Scenes' : '장면')); s2.appendChild(list(m.scenes));
    if (m.hidden) { var hp = el('p', 'ms-hidden'); hp.appendChild(el('b', null, en ? 'Hidden point · ' : '숨은 물상 한 점 · ')); hp.appendChild(doc.createTextNode(m.hidden)); s2.appendChild(hp); }
    if (m.light_hex.length) {
      var sw = el('div', 'ms-swatches'); sw.setAttribute('aria-hidden', 'true');
      m.light_hex.forEach(function (h) { var s = el('span', 'ms-sw'); s.style.background = h; sw.appendChild(s); });
      s2.appendChild(sw);
    }
    detBody.appendChild(s1); detBody.appendChild(s2);
    var restAdvice = m.advice.filter(function (t) { return t !== m.hook; });
    if (restAdvice.length) {
      var s4 = el('section', 'ms-sec ms3-sec'); s4.appendChild(el('h4', 'ms-h', en ? 'Key advice' : '핵심 조언'));
      restAdvice.forEach(function (t) { s4.appendChild(el('p', 'ms-advice', t)); });
      detBody.appendChild(s4);
    }
    det.appendChild(detBody);
    container.appendChild(det);
    return m;
  }

  var API = {
    VERSION: '1.1',
    normalizePillars: normalizePillars, analyze: analyze, analyzeSlots: analyzeSlots, fromChart: fromChart,
    buildCopy: function (a, n) { rules(); return buildCopy(a, n); }, checkCopy: function (t) { rules(); return checkCopy(t); },
    render: render, cardModel: function (a, l) { rules(); return cardModel(a, l); }, renderCard: function (c, a, l, o) { rules(); return renderCard(c, a, l, o); },
    directionText: directionText
  };
  root.MULSANG = API;
  if (typeof module === 'object' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
