/* ============================================================================
   Siu Myeongri · 사주팔자 — reading content
   All interpretive copy lives here so it can be edited without touching logic.
   ========================================================================== */
(function (global) {
  "use strict";

  var ARCHETYPES = [
    { // 甲
      name: "The Cedar",
      han: "甲木",
      metaphor: "Yang Wood — a tree that grows straight up, whatever is in the way",
      body: "Jia is the first stirring of spring: the trunk that decides to be tall. People with a Jia day master are usually building something — a company, a body of work, a family name — and they build in straight lines, by principle, in full view. Their word is slow to give and hard to break.",
      gifts: ["Long-range vision", "Follows through without an audience", "Commands respect by simply standing"],
      cautions: ["Rigidity, especially in the second half of a project", "Takes on weight that was never theirs", "Politically naive in rooms that run on flattery"]
    },
    { // 乙
      name: "The Vine",
      han: "乙木",
      metaphor: "Yin Wood — the vine that finds the light through any gap",
      body: "Yi is soft wood: the plant that bends and keeps going, the ivy that takes a wall apart slowly. These charts belong to survivors and connectors, people who read the room before they speak, and who get what they want by making themselves agreeable to the structure around them.",
      gifts: ["Adaptability without losing the goal", "Reads people with unusual accuracy", "Grace under pressure that others borrow"],
      cautions: ["Defers so long that the moment passes", "Resentment kept politely out of sight", "Attaches to the wrong trellis out of habit"]
    },
    { // 丙
      name: "The Noon Sun",
      han: "丙火",
      metaphor: "Yang Fire — the sun at its highest, with nowhere to hide",
      body: "Bing is daylight itself: generous, visible, warm to strangers. A Bing day master is usually the reason a room knows what it feels like, and they cannot do anything halfway — not a launch, not an apology, not a friendship. What they give, they give out loud.",
      gifts: ["Natural presence", "Energises people who had given up", "Says the true thing others avoid"],
      cautions: ["Burns out where no one is watching", "Needs applause more than admits it", "Impatience with slower, quieter work"]
    },
    { // 丁
      name: "The Lamp",
      han: "丁火",
      metaphor: "Yin Fire — a lamp kept lit in a small room",
      body: "Ding is careful fire: the candle, the hearth, the light that is only bright in the circle it is meant for. These charts run on attention rather than exposure. Their influence is intimate and lasting, and often under-credited — people leave a Ding's company feeling seen.",
      gifts: ["Undivided attention", "Intuition that arrives before evidence", "Steadies people through bad news"],
      cautions: ["Gives light to the wrong room", "Snaps when the wick is ignored too long", "Ruminates after conflict instead of resolving it"]
    },
    { // 戊
      name: "The Mountain",
      han: "戊土",
      metaphor: "Yang Earth — the mountain that is still there after the weather",
      body: "Wu is high ground: unmoving, dependable, slow to change and slower to explain itself. A Wu day master tends to end up as the thing everyone else is organised around, the one who is called when the plan collapses. Their strength is endurance; their price is that they rarely ask to be carried.",
      gifts: ["Unshakeable under pressure", "Keeps promises past their profitability", "Absorbs chaos so others can work"],
      cautions: ["Stubbornness dressed as principle", "Stores tension instead of expressing it", "Slow to notice that the world moved"]
    },
    { // 己
      name: "The Loam",
      han: "己土",
      metaphor: "Yin Earth — the dark garden soil that makes things grow",
      body: "Ji is cultivated earth: the field, the greenhouse, the hand that keeps other people's work alive. These charts are patient, practical and quietly influential, the keeper of details nobody else notices. Their care is concrete — a meal, a schedule, a document done properly.",
      gifts: ["Makes systems that last", "Nurtures people without making it a debt", "Conscientious down to the last line"],
      cautions: ["Over-responsible for other adults", "Worry that becomes planning that becomes insomnia", "Under-prices what is effortless for them"]
    },
    { // 庚
      name: "The Blade",
      han: "庚金",
      metaphor: "Yang Metal — the forged edge that ends an argument",
      body: "Geng is metal with a purpose: the axe, the blade, the decisive cut. A Geng day master is direct to the point of discomfort, loyal in a way that doesn't need saying, and genuinely allergic to the prevarication other people call diplomacy. They are the person who says the numbers out loud.",
      gifts: ["Decisiveness when others stall", "Integrity without performance", "Energised by hard, defined problems"],
      cautions: ["Bluntness that costs more than it saves", "Judges before the story finishes", "Hard on self for being human"]
    },
    { // 辛
      name: "The Jewel",
      han: "辛金",
      metaphor: "Yin Metal — the cut stone that releases light in one direction",
      body: "Xin is refined metal: jewellery, the polished edge, the small object that proves its worth by detail. These charts care about quality, finish, and the exact word. Their authority comes from taste and precision rather than force, and they do not do rough work or rough company.",
      gifts: ["Exquisite eye for detail", "Pleasure in craft and refinement", "Speaks useful truths with style"],
      cautions: ["Perfectionism that delays the launch", "Sensitive to criticism about taste", "Withdraws instead of negotiating"]
    },
    { // 壬
      name: "The Ocean",
      han: "壬水",
      metaphor: "Yang Water — the sea that is wide, restless, and in motion",
      body: "Ren is open water: the current, the crossing, the mind that never quite docks. A Ren day master thinks in systems and sees the shape of a thing before its details; they need movement, options and horizon, and they wither in small rooms with small talk.",
      gifts: ["Big-picture intelligence", "Adapts fast in unfamiliar water", "Brings momentum into stagnant projects"],
      cautions: ["Starts more than it lands", "Restless when the work turns domestic", "Emotion expressed as distance"]
    },
    { // 癸
      name: "The Mist",
      han: "癸水",
      metaphor: "Yin Water — the mist that arrives before dawn and knows the weather",
      body: "Gui is quiet water: rain, mist, the invisible moisture that decides whether a field lives. These charts are perceptive, gentle in manner and relentless in private, and they often carry a kind of sixth sense about people and timing that they cannot fully explain.",
      gifts: ["Reads atmospheres instantly", "Persists without noise", "Comfortable with the unseen and the unsaid"],
      cautions: ["Absorbs other people's moods as if they were facts", "Withholds needs until they become complaints", "Hesitates at the moment of asking"]
    }
  ];

  var ELEMENTS = {
    wood: { name: "Wood", han: "木", key: "growth, planning, the long term",
      body: "Wood is direction: the plan, the branch that reaches, the will to grow. When Wood is strong a person keeps an eye on next year; when it is thin, beginnings can feel like hard work." },
    fire: { name: "Fire", han: "火", key: "visibility, warmth, expression",
      body: "Fire is expression: how a person is seen, how they warm a room, what they put into the world. Fire distributes; it also needs fuel, which is other people and attention." },
    earth: { name: "Earth", han: "土", key: "stability, care, follow-through",
      body: "Earth is ground: reliability, digestion, the ability to hold a thing long enough for it to become real. Earth slows a chart down, which is often exactly what it needs." },
    metal: { name: "Metal", han: "金", key: "judgement, boundary, finish",
      body: "Metal is judgement: what to keep, what to cut, what standard is good enough. Metal gives a chart its edge and its aesthetic, and it can make mercy harder to reach." },
    water: { name: "Water", han: "水", key: "intelligence, feeling, movement",
      body: "Water is depth: intelligence, feeling, and the capacity to move between worlds. Water keeps a chart flexible; in excess it makes commitment feel like a cage." }
  };

  // Relations of a year's element to the day master's element
  var RELATIONS = {
    self: {
      name: "Companion", han: "比肩",
      stem: "the year asks you to hold your own ground and to choose your peers well",
      branch: "the ground of the year is your own element: familiar, supporting, and slightly crowded"
    },
    output: {
      name: "Expression", han: "食傷",
      stem: "the year asks you to speak, publish, teach and be seen carrying something of your own",
      branch: "the ground of the year rewards what you make and put in front of people"
    },
    wealth: {
      name: "Wealth", han: "財",
      stem: "the year arrives as opportunity with a price on it — resources, offers, appetites",
      branch: "the ground of the year asks for practical management of money, time and desire"
    },
    power: {
      name: "Pressure", han: "官殺",
      stem: "the year asks you to carry responsibility, take a title seriously, or answer to someone",
      branch: "the ground of the year tests your structure: rules, deadlines, obligations"
    },
    resource: {
      name: "Support", han: "印",
      stem: "the year offers support, learning and protection — someone else's infrastructure under your feet",
      branch: "the ground of the year is shelter: study, credibility, rest, and being backed"
    }
  };

  var SEASON_RELATION = {
    same: "Your element is in season in {season} — the chart is at home in the weather it was born into.",
    generated: "{season} feeds your element, so the month you were born in supplies you rather than using you up.",
    generating: "In {season} your element is the one doing the giving — the month draws on you, which builds influence and spends energy.",
    controlling: "In {season} your element is holding something else in check, which reads as responsibility and quiet strain.",
    controlled: "In {season} the month's element restrains your own — the season around your birth is not naturally obliging."
  };

  // Mirrors the seven chapters of the $19 Full Master Report
  // (documents/k-saju-business/report-gen — the generator that writes the PDF).
  var CHAPTERS = [
    { title: "The four pillars & the day master", blurb: "Your eight characters in full, the hidden stems inside every branch, and the twelve life stages your pillars stand in." },
    { title: "Five elements & your useful element", blurb: "Element weights, the strength of your day master, and the useful element (yongsin, 用神) your chart actually needs — with the reasoning shown." },
    { title: "The ten gods & your life pattern", blurb: "How your chart distributes friend, output, wealth, power and resource — the structure your character is built on." },
    { title: "Career, wealth & working style", blurb: "Where your build is strongest, the roles that fit it, how you earn, and the visibility that suits you." },
    { title: "Relationships & partnership", blurb: "Your spouse palace, what you need from a partner, what you give too easily, and the dynamic you keep recreating." },
    { title: "2027, the Fire Goat — twelve months", blurb: "All twelve solar months of 丁未 read against your own chart, with the pressure points and the openings named." },
    { title: "Ten-year luck pillars & reflections", blurb: "Your ten-year luck cycles (daewoon) from birth to eighty: what each decade is for, where you are now, and twelve questions to keep." }
  ];

  var YEAR_2027 = {
    stem: { han: "丁", roman: "Ding", element: "fire", note: "yin fire — the lamp, not the sun" },
    branch: { han: "未", roman: "Wei", element: "earth", animal: "Goat", hidden: "己 earth · 丁 fire · 乙 wood" }
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { ARCHETYPES: ARCHETYPES, ELEMENTS: ELEMENTS, RELATIONS: RELATIONS, SEASON_RELATION: SEASON_RELATION, CHAPTERS: CHAPTERS, YEAR_2027: YEAR_2027 };
  }
  global.SAJU_CONTENT = { ARCHETYPES: ARCHETYPES, ELEMENTS: ELEMENTS, RELATIONS: RELATIONS, SEASON_RELATION: SEASON_RELATION, CHAPTERS: CHAPTERS, YEAR_2027: YEAR_2027 };
})(typeof window !== "undefined" ? window : globalThis);
