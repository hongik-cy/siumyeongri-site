/* ============================================================================
   Hidden Imagery (v1.2) — Siu Myeongri · Season of Your Saju
   The 120 landscapes of day master × month branch remain as they are; when the
   whole chart (year, month and hour stems plus the hidden stems of all four
   branches) holds a warmth or coolness that balances the season, one line of
   imagery is laid over the landscape.

   · Scan: stems (year, month, hour — not the day master) + the hidden stems
     (main, middle, residual) of all four branches
   · Order: visible energies first (stems + branch main qi), then hidden stems
   · Unknown birth time: the three visible pillars (year, month, day — six
     characters) only
   · All screen text is English. The Han characters are calculation keys only.
   ========================================================================== */
(function (global) {
  'use strict';

  var STEM_ROMAN = { '甲': 'Jia', '乙': 'Yi', '丙': 'Bing', '丁': 'Ding', '戊': 'Wu', '己': 'Ji', '庚': 'Geng', '辛': 'Xin', '壬': 'Ren', '癸': 'Gui' };
  var BRANCH_ROMAN = { '子': 'Zi', '丑': 'Chou', '寅': 'Yin', '卯': 'Mao', '辰': 'Chen', '巳': 'Si', '午': 'Wu', '未': 'Wei', '申': 'Shen', '酉': 'You', '戌': 'Xu', '亥': 'Hai' };
  var EL_NAME = { wood: 'Wood', fire: 'Fire', earth: 'Earth', metal: 'Metal', water: 'Water' };
  var STEM_EL = { '甲': 'wood', '乙': 'wood', '丙': 'fire', '丁': 'fire', '戊': 'earth', '己': 'earth', '庚': 'metal', '辛': 'metal', '壬': 'water', '癸': 'water' };
  var BRANCH_EL = { '子': 'water', '丑': 'earth', '寅': 'wood', '卯': 'wood', '辰': 'earth', '巳': 'fire', '午': 'fire', '未': 'earth', '申': 'metal', '酉': 'metal', '戌': 'earth', '亥': 'water' };
  /* Stem names — soft nouns shown on screen, such as "Ding Fire (Candle)" */
  var STEM_NOUN = { '甲': 'Great Tree', '乙': 'Vine', '丙': 'Sun', '丁': 'Candle', '戊': 'Mountain', '己': 'Field', '庚': 'Blade', '辛': 'Jewel', '壬': 'Ocean', '癸': 'Rainmist' };
  /* Branch notes — a short seasonal reading such as "midsummer fire" */
  var BRANCH_NOTE = { '子': 'midwinter water', '丑': 'frozen earth', '寅': 'early-spring wood', '卯': 'spring wood', '辰': 'moist earth', '巳': 'early-summer fire', '午': 'midsummer fire', '未': 'dry earth', '申': 'early-autumn metal', '酉': 'autumn metal', '戌': 'dry earth', '亥': 'early-winter water' };

  /* Temperature of one character — warm (fire, wood, dry earth) / cool (water, metal, moist earth) / neutral earth */
  var TEMP = {
    '甲': 'warm', '乙': 'warm', '丙': 'warm', '丁': 'warm', '戊': 'mid', '己': 'mid',
    '庚': 'cool', '辛': 'cool', '壬': 'cool', '癸': 'cool',
    '子': 'cool', '丑': 'cool', '寅': 'warm', '卯': 'warm', '辰': 'cool', '巳': 'warm',
    '午': 'warm', '未': 'warm', '申': 'cool', '酉': 'cool', '戌': 'warm', '亥': 'cool'
  };
  var SEASON = { '亥': 'winter', '子': 'winter', '丑': 'winter', '寅': 'spring', '卯': 'spring', '辰': 'spring', '巳': 'summer', '午': 'summer', '未': 'summer', '申': 'autumn', '酉': 'autumn', '戌': 'autumn' };
  var PLACE_STEM = { year: 'Year Stem', month: 'Month Stem', day: 'Day Stem', hour: 'Hour Stem' };
  var PLACE_BRANCH = { year: 'Year Branch', month: 'Month Branch', day: 'Day Branch', hour: 'Hour Branch' };

  function stemShort(han) { return STEM_ROMAN[han] + ' ' + EL_NAME[STEM_EL[han]]; }
  function stemLabel(han) { return stemShort(han) + ' (' + STEM_NOUN[han] + ')'; }
  function branchLabel(han) { return BRANCH_ROMAN[han] + ' ' + EL_NAME[BRANCH_EL[han]]; }

  /* ------------------------------------------------------------ chart scan */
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

  /* Presence table — shallow: stems (not day master) + branch main qi / deep: all hidden stems */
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

  /* ------------------------------------------------------------ winter, summer, spring, autumn balancing rules */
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
          ? 'Over the cold great sea, a warm lantern light (Ding fire) and the rising warmth of ' + yangNames.join(' and ') + ' come in together, and you take the form of a fully laden cargo ship cutting through the waves.'
          : 'Over the cold great sea, a warm lantern light (Ding fire) comes in beside you, and you take the form of a ship lighting its own way through the dark waves.';
        return { key: 'winter-water-jeong', name: 'Lantern-Lit Cargo Ship in Winter Sea', desc: desc, helperStems: ['丁'], helperTemp: 'warm', artKey: 'ship', extraBranches: yang };
      }
      if (bing) {
        return { key: 'winter-water-byeong', name: 'Morning Sunlight on a Winter Sea', desc: 'Bing sunlight falls across cold winter water, and you take the form of a sea that does not freeze, holding the light of dawn.', helperStems: ['丙'], helperTemp: 'warm' };
      }
      return null;
    }

    if (dm === 'wood') {
      if (ding) return { key: 'winter-wood-jeong', name: 'Campfire in the Winter Forest', desc: 'Beside the tree that faces the winter wind, a small spark of Ding fire comes in, and you take the form of a campfire whose warmth spreads between frozen branches.', helperStems: ['丁'], helperTemp: 'warm' };
      if (bing) return { key: 'winter-wood-byeong', name: 'Spring Sun on Winter Branches', desc: 'Bing sunlight settles over the winter forest, and spring reaches the tip of every bare branch first.', helperStems: ['丙'], helperTemp: 'warm' };
      return null;
    }

    if (dm === 'earth') {
      if (bing || ding) {
        var fw = bing ? 'the sunlight of Bing fire' : 'the small glow of Ding fire';
        return { key: 'winter-earth-fire', name: 'Sunlit Slope Melting the Snow', desc: 'On frozen midwinter earth, ' + fw + ' settles beside you, and you take the form of a sunlit slope that melts the snow and holds spring first.', helperStems: bing ? ['丙'] : ['丁'], helperTemp: 'warm' };
      }
      return null;
    }

    if (dm === 'metal') {
      if (bing || ding) {
        var mIsSin = (c.dm === '辛');
        var mfw = bing ? 'Bing sunlight' : 'Ding firelight';
        return {
          key: 'winter-metal-fire',
          name: mIsSin ? 'Jade Warmed by the Hearth' : 'Steel Warmed by the Hearth',
          desc: 'Beside frozen midwinter ' + (mIsSin ? 'jewel' : 'steel') + ', ' + mfw + ' comes in, and you take the form of ' + (mIsSin ? 'jade' : 'steel') + ' slowly warmed by the hearth until it comes alive in its own light.',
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
        return { key: 'winter-fire-wood', name: 'Flame with Kindling Against the Wind', desc: 'Beside the flame in the cold midwinter wind, dry wood (kindling) comes in, and you take the form of a flame that burns long because something shields it from the wind.', helperStems: woodStems, helperTemp: 'warm' };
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
        var w = ren && gui ? 'the river of Ren and the gentle rain of Gui' : (ren ? 'the great water of Ren' : 'the gentle rain of Gui');
        var hs = [];
        if (ren) hs.push('壬');
        if (gui) hs.push('癸');
        return { key: 'summer-fire-water', name: 'Gentle Rain and River Cooling the Noon', desc: 'Beside the midsummer blaze, ' + w + ' comes in, and you take the form of a coolness that eases the hot noon and moistens what has gone dry.', helperStems: hs, helperTemp: 'cool' };
      }
      return null;
    }

    if (dm === 'wood') {
      if (ren || gui) {
        var w2 = ren && gui ? 'the river of Ren and the gentle rain of Gui' : (ren ? 'the great water of Ren' : 'the gentle rain of Gui');
        var hs2 = [];
        if (ren) hs2.push('壬');
        if (gui) hs2.push('癸');
        return { key: 'summer-wood-water', name: 'Spring and Forest Slaking Midsummer Thirst', desc: 'Beneath the midsummer glare, beside the forest, ' + w2 + ' comes in, and you take the form of a spring and a forest that quench thirst and keep their green.', helperStems: hs2, helperTemp: 'cool' };
      }
      return null;
    }

    if (dm === 'earth') {
      if (ren || gui) {
        var w3 = ren && gui ? 'the river of Ren and the gentle rain of Gui' : (ren ? 'the great water of Ren' : 'the gentle rain of Gui');
        var hs3 = [];
        if (ren) hs3.push('壬');
        if (gui) hs3.push('癸');
        return { key: 'summer-earth-water', name: 'Summer Field Holding an Oasis', desc: 'In a field heated by the midsummer sun, ' + w3 + ' comes in, and you take the form of a summer field holding an oasis in every dry crack.', helperStems: hs3, helperTemp: 'cool' };
      }
      return null;
    }

    if (dm === 'metal') {
      if (ren || gui) {
        var w4 = ren && gui ? 'the river of Ren and the gentle rain of Gui' : (ren ? 'the great water of Ren' : 'the gentle rain of Gui');
        var hs4 = [];
        if (ren) hs4.push('壬');
        if (gui) hs4.push('癸');
        var sIsSin = (c.dm === '辛');
        return {
          key: 'summer-metal-water',
          name: sIsSin ? 'Jewel Washed Bright in a Cool Stream' : 'Ore Washed Bright in a Cool Stream',
          desc: 'Beside the ' + (sIsSin ? 'jewel' : 'steel') + ' heated under the midsummer sun, ' + w4 + ' comes in, and you take the form of ' + (sIsSin ? 'a jewel' : 'ore') + ' washed in a cool stream and shining clear.',
          helperStems: hs4, helperTemp: 'cool'
        };
      }
      return null;
    }

    if (dm === 'water') {
      if (geng || xin) {
        var ww = geng && xin ? 'the metal of Geng and Xin' : (geng ? 'the metal of Geng' : 'the metal of Xin');
        var hs5 = [];
        if (geng) hs5.push('庚');
        if (xin) hs5.push('辛');
        return { key: 'summer-water-metal', name: 'Summer River Holding an Unfailing Spring', desc: 'It is a river whose surface shrinks under the midsummer sun, yet beside it ' + ww + ' comes in, and you take the form of a summer river holding a spring that never runs dry.', helperStems: hs5, helperTemp: 'cool' };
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

    /* 1) spring + fire — sunlight warming the spring */
    if (dm !== 'fire' && (bing || ding)) {
      var fw = bing ? 'the sunlight of Bing fire' : 'the glow of Ding fire';
      var hf = bing ? ['丙'] : ['丁'];
      if (dm === 'wood') return { key: 'spring-wood-fire', name: 'Spring Sun Waking the Spring Forest', desc: 'Over the spring forest just waking, ' + fw + ' settles, and you take the form of warmth that thaws the branches and lifts new shoots.', helperStems: hf, helperTemp: 'warm' };
      if (dm === 'water') return { key: 'spring-water-fire', name: 'Sunlight Sparkling on the Spring River', desc: 'Over the river swollen by spring rain, ' + fw + ' settles, and you take the form of warm sunlight sparkling on cold water.', helperStems: hf, helperTemp: 'warm' };
      if (dm === 'earth') return { key: 'spring-earth-fire', name: 'Sun Warming the Spring Field', desc: 'Over spring earth still holding the cold, ' + fw + ' settles, and you take the form of a sunlit field that loosens the ground and wakes the seed.', helperStems: hf, helperTemp: 'warm' };
      if (dm === 'metal') return { key: 'spring-metal-fire', name: 'Spring Sun Melting the Spring Frost', desc: 'Beside steel as cold as spring-morning frost, ' + fw + ' comes in, and you take the form of frost melting into its own light.', helperStems: hf, helperTemp: 'warm' };
    }

    /* 2) spring + metal — pruning the reaching wood */
    if (dm !== 'metal' && (geng || xin)) {
      var mw = geng ? 'the resolve of Geng metal' : 'the cool edge of Xin metal';
      var hm = geng ? ['庚'] : ['辛'];
      if (dm === 'wood') return { key: 'spring-wood-metal', name: 'Spring Forest Trimmed Straight', desc: 'Beside the spring tree reaching upward, ' + mw + ' comes in, and you take the form of a forest that grows straight and firm, stripped of what is extra.', helperStems: hm, helperTemp: 'cool' };
      if (dm === 'water') return { key: 'spring-water-metal', name: 'Spring Spring That Never Runs Dry', desc: 'Beside spring water, the source of metal comes in, and you take the form of a spring that flows even after the season has passed.', helperStems: hm, helperTemp: 'cool' };
    }

    /* 3) spring + water — moisture from spring rain */
    if (dm !== 'water' && (ren || gui)) {
      var ww = gui ? 'the spring-rain water of Gui' : 'the great water of Ren';
      var hw = gui ? ['癸'] : ['壬'];
      if (dm === 'wood') return { key: 'spring-wood-water', name: 'New Shoot Holding Spring Rain', desc: 'Beside the spring tree, ' + ww + ' comes in, and you take the form of a new shoot that opens fresh and green as rain moistens its leaves.', helperStems: hw, helperTemp: 'cool' };
      if (dm === 'fire') return { key: 'spring-fire-water', name: 'Spring Rain on Spring Blossoms', desc: 'Beside the flame warmed by spring sunlight, ' + ww + ' comes in, and you take the form of a spring rain that keeps the flowers from fading.', helperStems: hw, helperTemp: 'cool' };
      if (dm === 'earth') return { key: 'spring-earth-water', name: 'Field Softened by Spring Rain', desc: 'Beside the spring earth, ' + ww + ' comes in, and you take the form of a spring field moistened just enough for every seed to sprout.', helperStems: hw, helperTemp: 'cool' };
      if (dm === 'metal') return { key: 'spring-metal-water', name: 'Jewel Washed by Spring Rain', desc: 'Beside the steel of a spring day, clear water comes in, and you take the form of a jewel washed by spring rain and shining clear.', helperStems: hw, helperTemp: 'cool' };
    }
    return null;
  }

  function autumnRule(c) {
    var dm = c.dmEl;
    var ren = c.present('壬'), gui = c.present('癸');
    var bing = c.present('丙'), ding = c.present('丁');
    var jia = c.present('甲'), yi = c.present('乙');

    /* 1) autumn + water — water that washes and moistens the dry autumn */
    if (dm !== 'water' && (ren || gui)) {
      var ww = ren && gui ? 'the great water of Ren and the dew of Gui' : (ren ? 'the clear water of Ren' : 'the dew-like water of Gui');
      var hw = [];
      if (ren) hw.push('壬');
      if (gui) hw.push('癸');
      if (dm === 'metal') {
        if (c.dm === '辛') return { key: 'autumn-metal-water', name: 'Clear Water Washing the Autumn Jewel', desc: 'Beside the jewel as clear as autumn frost, ' + ww + ' comes in, and you take the form of coolness washed away and your own light shown more clearly.', helperStems: hw, helperTemp: 'cool' };
        return { key: 'autumn-metal-water', name: 'Clear Water Washing the Autumn Blade', desc: 'Beside steel as keen as autumn frost, ' + ww + ' comes in, and you take the form of coolness washed away and your own light shown more clearly.', helperStems: hw, helperTemp: 'cool' };
      }
      if (dm === 'wood') return { key: 'autumn-wood-water', name: 'Autumn Rain on the Autumn Forest', desc: 'Beside the tree whose leaves dry in the autumn wind, ' + ww + ' comes in, and you take the form of an autumn rain that keeps the maple colors from fading.', helperStems: hw, helperTemp: 'cool' };
      if (dm === 'earth') return { key: 'autumn-earth-water', name: 'Gentle Rain on the Autumn Field', desc: 'Beside the field parched by autumn sunlight, ' + ww + ' comes in, and you take the form of a gentle rain that moistens the soil before the harvest.', helperStems: hw, helperTemp: 'cool' };
      if (dm === 'fire') return { key: 'autumn-fire-water', name: 'Clear Ripples Beside the Autumn Lamp', desc: 'Beside the autumn night’s lamp, ' + ww + ' comes in, and you take the form of a flame that calms its heat and shines on, soft and steady.', helperStems: hw, helperTemp: 'cool' };
    }

    /* 2) autumn + fire — firelight warming the cooling autumn */
    if (dm !== 'fire' && (bing || ding)) {
      var fw = ding ? 'the glow of Ding fire' : 'the sunlight of Bing fire';
      var hf = ding ? ['丁'] : ['丙'];
      if (dm === 'metal') {
        if (c.dm === '辛') return { key: 'autumn-metal-fire', name: 'Sunlight Brightening the Autumn Jewel', desc: 'Beside the jewel as cool as autumn frost, ' + fw + ' comes in, and you take the form of a luster that wakes within and shines clear.', helperStems: hf, helperTemp: 'warm' };
        return { key: 'autumn-metal-fire', name: 'Hearth Fire Tempering the Autumn Frost', desc: 'Beside steel as cool as autumn frost, ' + fw + ' comes in, and you take the form of a blade tempered at the hearth to its full purpose.', helperStems: hf, helperTemp: 'warm' };
      }
      if (dm === 'wood') return { key: 'autumn-wood-fire', name: 'Sunlight on the Autumn Maple Forest', desc: 'Over the forest colored by the autumn wind, ' + fw + ' settles, and you take the form of maple colors ripening to their deepest.', helperStems: hf, helperTemp: 'warm' };
      if (dm === 'earth') return { key: 'autumn-earth-fire', name: 'Sun Warming the Autumn Field', desc: 'Over the autumn field, ' + fw + ' settles, and you take the form of grain ripening and showing its own light.', helperStems: hf, helperTemp: 'warm' };
      if (dm === 'water') return { key: 'autumn-water-fire', name: 'Sunlight Sparkling on the Autumn River', desc: 'Over the autumn river, ' + fw + ' settles, and you take the form of cold waves glinting silver.', helperStems: hf, helperTemp: 'warm' };
    }

    /* 3) autumn + wood — wood arriving beside dry metal */
    if (dm !== 'wood' && (jia || yi)) {
      var hh = [];
      if (jia) hh.push('甲');
      if (yi) hh.push('乙');
      if (dm === 'metal') {
        if (c.dm === '辛') return { key: 'autumn-metal-wood', name: 'Autumn Jewel on a Branch', desc: 'Beside the jewel as clear as autumn frost, a tree comes in, and you take the form of a jewel hanging at the branch tip, holding the autumn light.', helperStems: hh, helperTemp: 'warm' };
        return { key: 'autumn-metal-wood', name: 'Autumn Blade with a Firm Handle', desc: 'Beside the keen autumn blade, firm wood comes in, and you take the form of a blade that gains its handle and fulfills its purpose.', helperStems: hh, helperTemp: 'warm' };
      }
      if (dm === 'fire') return { key: 'autumn-fire-wood', name: 'Autumn Hearth Fire Given Kindling', desc: 'Beside the flame of an autumn night, dry wood comes in, and you take the form of a hearth fire that does not go out through the night.', helperStems: hh, helperTemp: 'warm' };
      if (dm === 'earth') return { key: 'autumn-earth-wood', name: 'Tree Rooted in the Autumn Field', desc: 'Beside the autumn earth after harvest, a tree comes in, and you take the form of roots set down for the next season.', helperStems: hh, helperTemp: 'warm' };
      if (dm === 'water') return { key: 'autumn-water-wood', name: 'Tree Standing by Autumn Water', desc: 'Beside the autumn river, a tree comes in, and you take the form of a tree standing at the water’s edge, breaking the wind and keeping its place.', helperStems: hh, helperTemp: 'warm' };
    }
    return null;
  }

  function matchRule(season, c) {
    if (season === 'winter') return winterRule(c);
    if (season === 'summer') return summerRule(c);
    if (season === 'spring') return springRule(c);
    return autumnRule(c);
  }

  /* ------------------------------------------------------------ find the supporting characters */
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
      if (h && BRANCH_EL[b.han] !== STEM_EL[h]) sub += ' holding ' + stemShort(h);
      out.push({ kind: 'branch', place: b.place, han: b.han, main: branchLabel(b.han), sub: sub, short: branchLabel(b.han) });
    });
    return out;
  }

  /* ------------------------------------------------------------ full balance of the chart (visible characters) */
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
    var n = (b.total === 8) ? 'eight' : 'six';
    if (b.tendency === 'warm') return 'The note of the two pillars (day master and season) carries through all ' + n + ' characters as warmth — the first impression lives on, steady and whole.';
    if (b.tendency === 'cool') return 'The note of the two pillars (day master and season) carries through all ' + n + ' characters as coolness — the first impression lives on, steady and whole.';
    return 'Across all ' + n + ' characters, warm and cool are evenly woven, and the first impression lives on, steady and whole.';
  }

  /* ------------------------------------------------------------ main API */
  function detect(chart) {
    var sc = scan(chart);
    var balance = computeBalance(sc);
    var hourUnknown = !!(chart.input && chart.input.hourUnknown);
    var season = SEASON[chart.pillars.month.branchHan];

    /* first pass: stems + branch main qi (visible energies); second pass: all hidden stems */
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
        balanceHourNote: hourUnknown ? 'Your birth time is unknown, so this reading is based on the three pillars of year, month and day — six characters.' : ''
      };
    }

    var helpers = helpersFor(sc, rule.helperStems, rule.extraBranches || []);
    var helperListText = helpers.map(function (h) { return h.place + ' ' + h.short; }).join(', ');
    var tempWord = (rule.helperTemp === 'warm') ? 'warm' : 'cool';
    var n = (balance.total === 8) ? 'eight' : 'six';
    var balanceLine = 'Beyond the first impression of the two pillars (day master and season), across all ' + n + ' characters of your chart the ' + tempWord + ' energy of <b>' + helperListText + '</b> comes in together, and your imagery comes alive in far more depth.';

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
      hourNote: hourUnknown ? 'Add your birth time and the hour pillar joins the reading, bringing your hidden imagery into sharper view.' : '',
      balanceHourNote: hourUnknown ? 'Your birth time is unknown, so this reading is based on the three pillars of year, month and day — six characters.' : ''
    };
  }

  global.HIDDEN_POINT = { detect: detect, TEMP: TEMP };
})(typeof window !== 'undefined' ? window : this);
