/* 오늘의 일진 v2 계산·문구 모듈 (브라우저·Node 공용, 서버 0원).
   - 12운성, 12신살, 지지 합·충·반합, 십성 묶음과 7줄 풀이 글을 만든다.
   - 엔진(saju-engine.js)의 Saju 객체를 받아 쓰며, 날짜·원국은 이 파일이 저장하거나 보내지 않는다.
   - 단위 테스트: node build/test_iljin.js */
(function (global) {
  "use strict";

  var STEM_KR = "갑을병정무기경신임계".split("");
  var BR_KR = "자축인묘진사오미신유술해".split("");
  var GOD_KR = { BI: "비견", JIE: "겁재", SI: "식신", SH: "상관", PC: "편재", ZC: "정재", QS: "편관", ZG: "정관", PY: "편인", ZY: "정인" };
  var GROUP_OF = { BI: "bg", JIE: "bg", SI: "ss", SH: "ss", PC: "jj", ZC: "jj", QS: "gg", ZG: "gg", PY: "in", ZY: "in" };
  var GROUP_KR = { bg: "비겁", ss: "식상", jj: "재성", gg: "관성", in: "인성" };

  // ── 12운성 ─────────────────────────────────────────────
  // 양간은 순행, 음간은 역행. 장생 시작 지지: 甲亥 乙午 丙寅 丁酉 戊寅 己酉 庚巳 辛子 壬申 癸卯
  var UNSUNG = ["장생", "목욕", "관대", "건록", "제왕", "쇠", "병", "사", "묘", "절", "태", "양"];
  var UNSUNG_START = [11, 6, 2, 9, 2, 9, 5, 0, 8, 3];
  var UNSUNG_TEXT = {
    "장생": "새 흐름이 트이는 자리라 시작하기 좋다",
    "목욕": "들뜨고 흔들리기 쉬운 자리라 감정 기복을 살핀다",
    "관대": "옷을 갖춰 입고 나서는 자리라 겉모습과 자신감이 오른다",
    "건록": "제 힘으로 서는 자리라 실력이 그대로 드러난다",
    "제왕": "기운이 가장 꽉 찬 자리라 힘이 넘치는 만큼 과속을 경계한다",
    "쇠": "기세가 한풀 꺾여 차분해지는 자리다",
    "병": "힘이 빠지기 쉬운 자리라 쉬어 가는 쪽이 맞다",
    "사": "움직임이 멎고 안으로 모이는 자리다",
    "묘": "거두어 갈무리하는 자리라 정리와 보관에 맞다",
    "절": "이어 온 흐름이 끊겼다 다시 시작하는 자리다",
    "태": "구상이 씨앗처럼 싹트는 자리다",
    "양": "길러지며 준비하는 자리라 서두르지 않아도 된다"
  };
  // stem: 0~9, branch: 0~11
  function unsungIndex(stem, branch) {
    var yang = stem % 2 === 0;
    var d = yang ? (branch - UNSUNG_START[stem]) : (UNSUNG_START[stem] - branch);
    return ((d % 12) + 12) % 12;
  }
  function unsung(stem, branch) { return UNSUNG[unsungIndex(stem, branch)]; }

  // ── 12신살 (년지 삼합 기준) ─────────────────────────────
  // 신자진→巳(겁살 시작) 인오술→亥 사유축→寅 해묘미→申, 이후 지지 순행
  var SINSAL = ["겁살", "재살", "천살", "지살", "년살", "월살", "망신살", "장성살", "반안살", "역마살", "육해살", "화개살"];
  var SINSAL_TEXT = {
    "겁살": "겨루는 기운이 스치는 날이다. 소지품과 약속을 한 번 더 확인하면 가볍게 지나간다",
    "재살": "말과 일정이 엉키기 쉬운 날이다. 결정을 서두르지 말고 한 템포 늦춘다",
    "천살": "내 뜻과 상관없는 변수(날씨·일정 변경)가 끼기 쉬운 날이다. 여유 시간을 둔다",
    "지살": "움직임이 시작되는 날이다. 새 장소·새 일에 첫발을 떼기 좋다",
    "년살": "사람 앞에 서는 매력이 살아나는 날이다. 표정과 말씨를 챙기면 득이 된다",
    "월살": "일이 더디게 느껴지는 날이다. 속도를 내기보다 기초를 다지는 쪽이 맞다",
    "망신살": "말과 행동이 겉으로 드러나기 쉬운 날이다. 농담과 SNS 글은 한 번 읽고 올린다",
    "장성살": "중심을 잡고 앞에 서는 날이다. 맡은 일을 주도하기 좋다",
    "반안살": "자리에 편히 앉아 정돈하는 날이다. 안정과 인정이 따라오기 쉽다",
    "역마살": "바깥으로 움직이는 날이다. 이동·출장·약속이 늘고 몸이 분주하다",
    "육해살": "에너지가 새기 쉬운 날이다. 몸과 마음을 아끼고 무리한 약속을 줄인다",
    "화개살": "혼자 갈무리하는 날이다. 공부·창작·정리에 집중하기 좋다"
  };
  function sinsalStart(yearBranch) {
    var g = yearBranch % 4; // 子辰申=0·丑巳酉=1·寅午戌=2·卯未亥=3 이 삼합 묶음 기준
    return { 0: 5, 1: 2, 2: 11, 3: 8 }[g];
  }
  function sinsal(yearBranch, targetBranch) {
    var i = (((targetBranch - sinsalStart(yearBranch)) % 12) + 12) % 12;
    return SINSAL[i];
  }

  // ── 지지 합·충·반합 ─────────────────────────────────────
  var LIUHE = { 0: 1, 1: 0, 2: 11, 11: 2, 3: 10, 10: 3, 4: 9, 9: 4, 5: 8, 8: 5, 6: 7, 7: 6 };
  var TRINES = [
    { m: [8, 0, 4], name: "수국" }, { m: [2, 6, 10], name: "화국" },
    { m: [5, 9, 1], name: "금국" }, { m: [11, 3, 7], name: "목국" }
  ];
  function isChong(a, b) { return a !== b && (a - b + 12) % 12 === 6; }
  function isLiuhe(a, b) { return LIUHE[a] === b; }
  function banhap(a, b) {
    if (a === b) return null;
    for (var i = 0; i < TRINES.length; i++) {
      var m = TRINES[i].m;
      if (m.indexOf(a) >= 0 && m.indexOf(b) >= 0) return TRINES[i].name;
    }
    return null;
  }
  // 두 지지의 관계 한 가지(충 > 육합 > 반합 > 없음)
  function relation(a, b) {
    if (isChong(a, b)) return { type: "충" };
    if (isLiuhe(a, b)) return { type: "육합" };
    var bh = banhap(a, b);
    if (bh) return { type: "반합", name: bh };
    return { type: null };
  }

  var SEASON = ["한겨울", "늦겨울", "초봄", "한봄", "늦봄", "초여름", "한여름", "늦여름", "초가을", "한가을", "늦가을", "초겨울"];

  // ── 문구표 ──────────────────────────────────────────────
  var FORT = {
    BI: ["나와 같은 결의 하루", "내 페이스를 지키며 해 오던 일을 한 칸 밀고 나가세요.", "남과 비교하며 고집을 세우지 마세요."],
    JIE: ["경쟁이 붙는 하루", "같이 뛰는 사람과 역할을 나누세요.", "돈 쓰는 결정과 보증·빌려주기는 미루세요."],
    SI: ["표현이 풀리는 하루", "아이디어를 글이나 말로 한 번 꺼내 보세요.", "먹고 마시는 양을 넘기지 마세요."],
    SH: ["말과 재주가 앞서는 하루", "손재주·기획·창작을 밀어 보세요.", "윗사람 앞에서 날 선 말은 삼키세요."],
    PC: ["기회가 스치는 하루", "새 거래·새 사람에게 먼저 연락하세요.", "충동 지출과 한꺼번에 벌이는 일을 줄이세요."],
    ZC: ["살림이 정돈되는 하루", "장부·일정·약속을 꼼꼼히 맞추세요.", "작은 이익에 매여 큰 흐름을 놓치지 마세요."],
    QS: ["압박과 결단의 하루", "미뤄 둔 어려운 일을 하나만 끝내세요.", "몸을 무리하게 쓰거나 다투는 자리는 피하세요."],
    ZG: ["규칙과 신뢰의 하루", "맡은 일의 마감과 예의를 지키세요.", "눈치 보느라 내 의견을 지우지 마세요."],
    PY: ["생각이 깊어지는 하루", "공부·정리·혼자 하는 작업에 시간을 쓰세요.", "고민만 하다 결정을 놓치지 마세요."],
    ZY: ["도움이 들어오는 하루", "조언을 구하고 쉬면서 충전하세요.", "남에게 기대기만 하고 움직이지 않는 일을 경계하세요."]
  };
  // 천간 십성 = 오늘 일어나는 사건
  var EVENT = {
    BI: "나와 같은 결의 사람과 일이 곁에 붙는다. 혼자 하던 일에 동료나 비교 대상이 나타난다.",
    JIE: "경쟁자나 나눠 가질 일이 끼어든다. 내 몫을 두고 밀고 당기는 장면이 생긴다.",
    SI: "하던 일을 차분히 풀어내는 장면이 많다. 말·요리·글처럼 내 손으로 만드는 일이 잘 풀린다.",
    SH: "말과 재주가 튀어나온다. 아이디어는 번뜩이지만 농담 한마디가 날이 서기 쉽다.",
    PC: "예상 밖의 기회와 돈의 움직임이 스친다. 새 사람, 새 거래, 즉석 제안이 들어온다.",
    ZC: "정해진 수입·약속·정산이 다가온다. 꾸준히 해 온 일의 값이 확인된다.",
    QS: "밀어붙이는 압박과 급한 일이 온다. 마감·책임·갑작스러운 요구가 몰린다.",
    ZG: "규칙과 평가가 앞에 선다. 공식 자리와 상사·기관 일이 반듯하게 돌아간다.",
    PY: "낯선 정보와 아이디어가 들어온다. 배움·취미·혼자 파고드는 일에 마음이 간다.",
    ZY: "도움과 인정이 들어온다. 어른·문서·자격·집안 일이 나를 받쳐 준다."
  };
  // 지지(본기) 십성 = 그 일의 결과
  var RESULT = {
    BI: "결과는 내 힘으로 버틴 자리에 남는다. 속마음은 남에게 맞추기보다 내 방식을 지키고 싶다.",
    JIE: "결과는 나눔과 지출로 새기 쉽다. 속마음에는 지고 싶지 않은 승부욕이 깔린다.",
    SI: "결과는 편안한 만족으로 남는다. 속마음은 느긋하게 먹고 쉬고 싶다.",
    SH: "결과는 표현의 반응이나 인정으로 돌아온다. 속마음은 답답함을 터뜨리고 싶다.",
    PC: "결과는 거래·현금처럼 눈에 보이는 움직임으로 남는다. 속마음은 더 벌고 넓히고 싶다.",
    ZC: "결과는 통장·장부처럼 차곡차곡 쌓이는 쪽이다. 속마음은 안정과 정리를 바란다.",
    QS: "결과는 책임과 긴장이 남는 쪽이다. 속마음에 해내야 한다는 부담이 있다.",
    ZG: "결과는 평판과 신뢰로 남는다. 속마음은 흠 잡히지 않으려 단정해진다.",
    PY: "결과는 혼자 곱씹는 생각으로 남는다. 속마음은 한 걸음 물러나 살피고 싶다.",
    ZY: "결과는 보살핌과 쉼으로 남는다. 속마음은 기대고 충전하고 싶다."
  };
  // 생활 두 줄: [일·돈, 관계·컨디션]
  var LIFE = {
    BI: ["일은 내 속도로 이어 가기 좋다. 돈은 들어온 만큼 나가기 쉬우니 고정 지출부터 본다.", "관계는 비슷한 처지의 사람과 편하다. 몸은 고른 리듬이 맞고 무리한 운동만 피하면 된다."],
    JIE: ["일은 동업·분담이 잘 맞는다. 돈은 빌려주기·내기·충동구매에서 새기 쉽다.", "관계는 친구와 겨루기 쉽다. 몸은 과로와 어깨 뭉침을 챙긴다."],
    SI: ["일은 기획·제작·요리처럼 손에 잡히는 결과가 난다. 돈은 작은 수입이 이어진다.", "관계는 편하게 웃고 나누는 자리가 좋다. 몸은 식욕이 늘기 쉬워 양을 정한다."],
    SH: ["일은 새 방식과 창작이 앞선다. 돈은 재주로 버는 길이 열리나 큰 계약은 한 번 더 읽는다.", "관계는 직설이 날이 서기 쉽다. 몸은 목과 신경이 예민하니 말수를 줄이고 쉰다."],
    PC: ["일은 영업·제안·새 거래에 맞다. 돈은 움직임이 큰 만큼 한꺼번에 벌이지 않는다.", "관계는 새 인연이 스치기 쉽다. 몸은 들뜬 마음에 잠이 줄기 쉽다."],
    ZC: ["일은 정산·문서·꾸준한 업무가 잘 풀린다. 돈은 정해진 수입과 저축을 정돈하기 좋다.", "관계는 약속과 신의를 지킬수록 편하다. 몸은 규칙적인 식사와 수면이 맞다."],
    QS: ["일은 마감과 책임이 몰린다. 돈은 급한 지출이 끼기 쉬우니 여유 자금을 둔다.", "관계는 윗사람·기관과 부딪치기 쉽다. 몸은 긴장으로 뻣뻣해지니 스트레칭을 넣는다."],
    ZG: ["일은 원칙대로 처리하면 평가가 따른다. 돈은 월급·계약처럼 정해진 흐름이 안정적이다.", "관계는 예의와 격식이 통한다. 몸은 자세와 규칙적인 생활이 맞다."],
    PY: ["일은 공부·자료 조사·혼자 하는 작업이 잘 맞는다. 돈은 투자보다 배움에 쓰기 좋다.", "관계는 말수가 줄어 혼자 있고 싶다. 몸은 생각이 많아 잠이 얕아지기 쉽다."],
    ZY: ["일은 조언자와 문서 운이 따른다. 돈은 지원금·자격·문서 같은 안전한 쪽이 좋다.", "관계는 어른·가족의 도움을 받기 쉽다. 몸은 쉬면 쉬는 만큼 회복된다."]
  };
  var NEXT_KEY = { BI: "나와 같은 결의 하루", JIE: "경쟁이 붙는 하루", SI: "표현이 풀리는 하루", SH: "말과 재주가 앞서는 하루", PC: "기회가 스치는 하루", ZC: "살림이 정돈되는 하루", QS: "압박과 결단의 하루", ZG: "규칙과 신뢰의 하루", PY: "생각이 깊어지는 하루", ZY: "도움이 들어오는 하루" };

  function dateStr(o, sep) {
    function p(n) { return (n < 10 ? "0" : "") + n; }
    return o.y + sep + p(o.m) + sep + p(o.d);
  }

  // 풀이 한 벌. S: Saju 엔진, my: 내 일간(0~9), day: {stem,branch}, monthP: 일진 날 월주 {stem,branch}
  // extra(선택): { dayBranch } — 생년월일을 넣었을 때만 일지 합·충 한 줄을 만든다(신살은 spice()로 분리)
  function reading(S, my, day, monthP, extra) {
    var gs = S.tenGod(my, day.stem);
    var gb = S.tenGod(my, S.BRANCHES[day.branch].hidden[0]);
    var han = S.STEMS[my].han;
    var out = {
      godStem: gs, godBranch: gb,
      headline: han + " 일간 · " + GOD_KR[gs] + "의 말, " + GOD_KR[gb] + "의 판",
      key: FORT[gs][0],
      event: EVENT[gs],
      do: FORT[gs][1], dont: FORT[gs][2],
      life: LIFE[gs],
      group: GROUP_OF[gs]
    };
    var us = unsung(my, day.branch);
    var mon = S.STEMS[monthP.stem].han + S.BRANCHES[monthP.branch].han;
    var season = S.BRANCHES[monthP.branch].han + "월(" + SEASON[monthP.branch] + ")";
    var rel = relation(day.branch, monthP.branch);
    var relTxt = "";
    if (rel.type === "반합") relTxt = " " + S.BRANCHES[day.branch].han + S.BRANCHES[monthP.branch].han + " 반합(" + rel.name + ")으로 기운이 한쪽으로 모인다.";
    else if (rel.type === "육합") relTxt = " 월지와 육합이라 흐름이 부드럽게 붙는다.";
    else if (rel.type === "충") relTxt = " 월지와 충이라 계절의 흐름과 부딪쳐 변동이 크다.";
    out.us = us;
    out.result = RESULT[gb] + " " + han + "-" + S.BRANCHES[day.branch].han + " " + us + ": " + UNSUNG_TEXT[us] + ". " +
      mon + "월 " + season + " 안의 하루다." + relTxt;
    if (extra) {
      var parts = [];
      if (extra.dayBranch !== undefined && extra.dayBranch !== null) {
        var r2 = relation(day.branch, extra.dayBranch), pair = S.BRANCHES[extra.dayBranch].han + S.BRANCHES[day.branch].han;
        var t2 = r2.type === "충" ? "충이라 일정과 환경이 흔들리기 쉬우니 큰 변화는 미룬다."
          : r2.type === "육합" ? "육합이라 사람과 일이 잘 붙는 날이니 약속을 잡아 본다."
          : r2.type === "반합" ? "반합(" + r2.name + ")이라 같은 편의 기운이 모여 손발이 맞는다."
          : "특별한 합·충이 없는 평범한 흐름이다.";
        out.relLine = "내 일지 기준 " + pair + " " + t2 + " (일지만 비교한 것이고 년·월·시 지지와의 관계는 보지 않았다.)";
        out.relType = r2.type;
        parts.push(out.relLine);
      }
      out.extra = parts;
    }
    return out;
  }


  // ═══ v3: 격국 1차 필터 · 오늘의 양념(신살) ═══════════════════════════
  // 일주 × 월주 3,600칸 룩업(web/js/iljin-geukguk-3600.json, build/gen_iljin_geukguk_3600.py가 엔진 라벨을 그대로 담는다).
  // 오행 사슬로 희신·구신을 만들어 붙이지 않는다. 용신·상신·기신은 엔진이 낸 글자 그대로 쓴다.
  var GK_NAME = { g: "정관", c: "재성", y: "인성", s: "식신", h: "상관", k: "칠살(편관)", j: "비겁" };
  var GK_GEUK = { g: "正官格", c: "財格", y: "印綬格", s: "食神格", h: "傷官格", k: "七殺格", a: "陽刃格", l: "建祿格", m: "月劫格" };
  var GK_OF_GOD = { BI: "j", JIE: "j", SI: "s", SH: "h", PC: "c", ZC: "c", QS: "k", ZG: "g", PY: "y", ZY: "y" };
  var TONES = ["순항", "무난", "조절", "주의"];
  var TONE_TEXT = {
    "순항": "용신·상신 쪽 기운이 들어와 흐름을 타기 좋은 날이다.",
    "무난": "크게 얹히거나 부딪히는 기운이 없는 평범한 날이다.",
    "조절": "기신 쪽 기운이 스쳐 속도를 한 칸 줄이면 좋은 날이다.",
    "주의": "기신 쪽 기운이 겹쳐 일정에 여유를 두는 날이다."
  };

  function idx60(stem, branch) {
    for (var i = stem; i < 60; i += 10) if (i % 12 === branch) return i;
    return -1;
  }
  // 칸 문자열 → 라벨. 일주·월주는 60갑자 번호(0~59).
  function geukLabel(table, dayIdx, monthIdx) {
    var raw = table && table.cells ? table.cells[dayIdx * 60 + monthIdx] : null;
    if (!raw) return null;
    var f = raw.split(".");
    var yong = f[0].charAt(1);
    return {
      raw: raw, geuk: f[0].charAt(0), geukHan: GK_GEUK[f[0].charAt(0)], yong: yong === "-" ? null : yong,
      sang: f[1].split("").filter(Boolean), gi: f[2].split("").filter(Boolean), variable: f[3] === "v"
    };
  }
  function labelText(lb) {
    if (!lb) return "";
    var t = lb.geukHan + (lb.yong ? " · 용신 " + GK_NAME[lb.yong] : " · 용신은 월령 밖에서 취용");
    t += " · 상신 " + (lb.sang.length ? lb.sang.map(function (k) { return GK_NAME[k]; }).join("·") : "원국엔 없음");
    t += " · 기신 " + (lb.gi.length ? lb.gi.map(function (k) { return GK_NAME[k]; }).join("·") : "없음");
    return t;
  }
  function role(lb, k) {
    if (lb.yong === k) return "용";
    if (lb.sang.indexOf(k) >= 0) return "상";
    if (lb.gi.indexOf(k) >= 0) return "기";
    return null;
  }
  var ROLE_KR = { "용": "용신", "상": "상신", "기": "기신" };

  // 극단 월령 조후 한 줄: 亥子丑(한겨울 쪽) · 巳午未(한여름 쪽). 용·상·기 라벨은 바꾸지 않는다.
  function johuNote(monthBranch) {
    if (monthBranch === 11 || monthBranch === 0 || monthBranch === 1) return "조후 · 차가운 월령(亥·子·丑)이라 따뜻한 기운이 반가운 구조다. 위 용·상·기 라벨은 그대로 두고 참고만 한다.";
    if (monthBranch === 5 || monthBranch === 6 || monthBranch === 7) return "조후 · 더운 월령(巳·午·未)이라 식혀 주는 기운이 반가운 구조다. 위 용·상·기 라벨은 그대로 두고 참고만 한다.";
    return null;
  }

  // 오늘 일진을 내 격국 라벨에 대 본다.
  // 천간·지지 본기의 묶음이 용·상이면 +1, 기면 -1 → 합계를 순항/무난/조절/주의 네 단계로 접는다.
  // 변동 가능 칸은 양끝(순항·주의)을 한 단계 안쪽으로 눌러 단정하지 않는다. 일지 충은 점수에 넣지 않고 태그로만 붙인다.
  function flow(S, lb, myStem, day, myDayBranch) {
    var gs = GK_OF_GOD[S.tenGod(myStem, day.stem)];
    var hid = S.BRANCHES[day.branch].hidden;
    var gb = GK_OF_GOD[S.tenGod(myStem, hid[0])];
    function pt(k) { var r = role(lb, k); return r === "기" ? -1 : r ? 1 : 0; }
    var sum = Math.max(-2, Math.min(2, pt(gs) + pt(gb)));
    var ti = sum >= 2 ? 0 : sum >= 0 ? 1 : sum === -1 ? 2 : 3;
    if (lb.variable) ti = Math.min(2, Math.max(1, ti));
    var out = { tone: TONES[ti], toneText: TONE_TEXT[TONES[ti]], stemKey: gs, branchKey: gb, stemRole: role(lb, gs), branchRole: role(lb, gb), inner: null, tag: null };
    var rs = out.stemRole ? "천간 " + GK_NAME[gs] + "=" + ROLE_KR[out.stemRole] : "", rb = out.branchRole ? "지지 " + GK_NAME[gb] + "=" + ROLE_KR[out.branchRole] : "";
    out.why = [rs, rb].filter(Boolean).join(" · ") || "오늘 천간·지지는 용·상·기 어디에도 걸리지 않는다";
    for (var i = 1; i < hid.length; i++) {
      var k = GK_OF_GOD[S.tenGod(myStem, hid[i])], r = role(lb, k);
      if (r) {
        out.inner = "속변수 · 오늘 지지 속 " + S.STEMS[hid[i]].han + "(" + GK_NAME[k] + ")이 " + ROLE_KR[r] + " 쪽 결이다. 점수에는 넣지 않은 보조 메모다.";
        break;
      }
    }
    if (myDayBranch !== undefined && myDayBranch !== null && isChong(day.branch, myDayBranch)) {
      var kk = GK_OF_GOD[S.tenGod(myStem, S.BRANCHES[myDayBranch].hidden[0])], rr = role(lb, kk);
      out.tag = rr === "기" ? { name: "정리·전환", text: "내 일지가 부딪치는 날이다. 기신 쪽 자리가 흔들리니 묵은 것을 정리하고 방향을 바꾸기에 맞다." }
        : rr ? { name: "속도 조절·재확인", text: "내 일지가 부딪치는 날이다. 용·상신 쪽 자리가 흔들리니 속도를 줄이고 약속과 숫자를 한 번 더 확인한다." }
        : { name: "변화 신호", text: "내 일지가 부딪치는 날이다. 환경이 한 번 바뀔 수 있으니 일정에 여유를 둔다." };
    }
    return out;
  }

  // ═══ 오늘의 양념 v3.1 · 재미로 보는 신살 1줄 ══════════════════════════
  // 자료: 금정작명소 「십이신살론」 정리본(hongik-work 7263dbe). 12신살을 '지지의 동작'으로 읽는 해설.
  //  - 신살은 격국 1차 필터(용·상·기)와 길흉 톤에 섞지 않는다. 격국 판정은 flow()만 쓴다.
  //  - 옛 단정 표현은 동작·심리·분위기 중심의 순화 키워드로 옮긴다(공포 표현 0건).
  //  - 년지(띠) 기준 = 사회 활동·겉으로 드러나는 결. 일지 기준 = 내 자리·생활 가까이의 결.
  //  - 삼합 국(局) = 기준 지지가 속한 묶음(申子辰 수국·寅午戌 화국·巳酉丑 금국·亥卯未 목국).
  //    같은 신살도 국의 결(물·불·쇠·나무)에 따라 첫 이미지가 달라진다.
  var GUK_OF = { 0: "수국", 4: "수국", 8: "수국", 2: "화국", 6: "화국", 10: "화국", 5: "금국", 9: "금국", 1: "금국", 11: "목국", 3: "목국", 7: "목국" };
  var GUK_TRAIT = { "수국": "물의 결", "화국": "불의 결", "금국": "쇠의 결", "목국": "나무의 결" };
  function gukOf(branch) { return branch === undefined || branch === null ? null : GUK_OF[branch]; }

  // 각 신살: keyword(순화 키워드) · guk(국별 첫 이미지) · text(띠 기준 = 바깥·사회) · day(일지 기준 = 내 자리·생활)
  var SHINSAL_12 = {
    "겁살": {
      keyword: "판 뒤집기",
      guk: {
        "수국": "막힌 물길을 트는 자리다.",
        "화국": "꺼져 가던 불씨를 다시 붙이는 자리다.",
        "금국": "굳은 쇠를 다시 벼리는 자리다.",
        "목국": "뿌리째 뽑아 새 땅에 옮기는 자리다."
      },
      text: "미뤄 둔 결정을 하나 골라 밀고 나가기 좋은 날이다. 있는 그대로의 과단성이 판을 새로 짠다.",
      day: "가까운 자리에서는 손볼 때가 된 일이 먼저 눈에 띈다. 미루던 서류와 약속 하나를 오늘 끝내면 속이 시원하다."
    },
    "재살": {
      keyword: "안으로 키우기",
      guk: {
        "수국": "물이 깊어지듯 안으로 차오르는 자리다.",
        "화국": "열기가 겉으로 번지지 않고 속으로 모이는 자리다.",
        "금국": "날을 천에 싸 두듯 예리함을 안쪽에 감춘 자리다.",
        "목국": "씨앗이 흙 속에서 뿌리를 뻗는 자리다."
      },
      text: "겉으로는 조용히 넘기고 속으로는 다음 수를 그리기 좋은 날이다. 말과 일정이 엉킬 수 있으니 답장은 한 박자 늦춘다.",
      day: "내 자리에서는 하고 싶은 일이 많아 조급해지기 쉽다. 하나만 골라 안으로 힘을 쌓으면 야심이 차분히 자란다."
    },
    "천살": {
      keyword: "뜻을 하늘에",
      guk: {
        "수국": "물 너머로 하늘이 훤히 열리는 자리다.",
        "화국": "한낮 하늘에 해가 높이 걸린 자리다.",
        "금국": "가을 하늘이 유난히 맑게 트인 자리다.",
        "목국": "봄 하늘로 가지를 뻗어 보는 자리다."
      },
      text: "뜻은 하늘에 떠 있는데 땅에서는 아직 손에 잡히는 게 없는 날이다. 공부·자격·계획처럼 쌓는 일에 시간을 쓰면 기억력이 잘 붙는다.",
      day: "생활에서는 이상만 앞서고 현실이 더디게 느껴질 수 있다. 꿈을 한 줄 적어 두고 오늘 할 한 칸만 정한다."
    },
    "지살": {
      keyword: "첫발",
      guk: {
        "수국": "새 물길이 트이는 자리다.",
        "화국": "불씨를 받아 드는 자리다.",
        "금국": "맨땅에 첫 기둥을 세우는 자리다.",
        "목국": "씨앗이 땅을 뚫고 나오는 자리다."
      },
      text: "품은 뜻을 땅에 내려놓기 좋은 날이다. 새 장소·새 분야에 첫발을 떼거나 자리를 옮기기에 맞다.",
      day: "내 자리에서는 미뤄 둔 이사·정리·새 시작 하나를 꺼내 보면 된다. 누군가의 도움 한 마디가 발을 떼어 준다."
    },
    "년살": {
      keyword: "무대 단장",
      guk: {
        "수국": "달빛 아래 물결이 윤나는 자리다.",
        "화국": "꽃이 활짝 펴 시선을 모으는 자리다.",
        "금국": "거울 앞에서 마지막 단추를 맞추는 자리다.",
        "목국": "봄볕 아래 새순이 눈에 띄는 자리다."
      },
      text: "본격적으로 나서기 전에 옷매무새를 고르는 날이다. 표정과 말씨를 다듬으면 시선이 먼저 모이고, 뜸하던 일에 손님이 들어온다.",
      day: "가까운 사이에서는 꾸미는 재주가 살아난다. 기다리던 답장이 늦어지니 조급해 말고 한 번 더 다듬는 쪽이 이긴다."
    },
    "월살": {
      keyword: "달빛 등불",
      guk: {
        "수국": "안개 낀 강에 등불이 하나 뜨는 자리다.",
        "화국": "해 진 뒤 갈무리한 불씨 곁에 달이 오는 자리다.",
        "금국": "가을 달이 칼등처럼 맑게 비치는 자리다.",
        "목국": "봄밤 달빛이 새잎을 비추는 자리다."
      },
      text: "어둠을 밝히는 달빛처럼 남이 지나간 자리에서 뜻밖의 도움과 정보가 보이는 날이다. 움직임은 느긋하게 두고 기초를 다지는 쪽이 맞다.",
      day: "내 자리에서는 남이 남긴 것(후기·노하우·물건)에서 반사이익이 생기기 쉽다. 서두르면 막히니 하나만 붙잡고 깊이 판다."
    },
    "망신살": {
      keyword: "속내 공개",
      guk: {
        "수국": "물가에 숨은 보석이 드러나는 자리다.",
        "화국": "불빛에 놓인 보물이 반짝이는 자리다.",
        "금국": "쇠 가게 구석의 명품이 눈에 띄는 자리다.",
        "목국": "뿌리 밑에 숨은 씨앗이 드러나는 자리다."
      },
      text: "장성 직전처럼 기분이 먼저 들뜨기 쉬운 날이다. 속마음이 겉으로 드러나니 농담과 SNS는 한 번 더 읽고 올리고, 그 속에 묻혀 있던 실속을 같이 챙기면 좋다.",
      day: "내 자리에서는 숨긴 실력이 드러나 인정받기 쉽다. 부끄러움을 타니 한 박자 천천히, 가까운 사람과는 솔직하게 말해 본다."
    },
    "장성살": {
      keyword: "중심에 서기",
      guk: {
        "수국": "깊은 물 한가운데가 뚝 서 있는 자리다.",
        "화국": "불이 가장 환하게 타오르는 한낮 자리다.",
        "금국": "칼이 가장 꼿꼿하게 서는 자리다.",
        "목국": "나무가 하늘 꼭대기까지 올린 자리다."
      },
      text: "정상에 올라가 뜻을 펼치기 좋은 날이다. 맡은 일의 중심을 잡고 앞에 서면 사람들이 따라오고, 밀어붙이는 힘이 통한다.",
      day: "내 자리에서는 흔들려도 중심이 잡혀 버틸 수 있다. 증거와 순서를 챙기면 고집이 아니라 신뢰로 보인다."
    },
    "반안살": {
      keyword: "말안장",
      guk: {
        "수국": "물을 다 채운 저수지 위에 안장을 얹는 자리다.",
        "화국": "불을 다 넣은 창고 앞에서 안장을 얹는 자리다.",
        "금국": "가을 수확을 수레에 싣고 안장을 얹는 자리다.",
        "목국": "열매를 갈무리한 들판에서 안장을 얹는 자리다."
      },
      text: "승리한 장군이 전리품을 싣고 말에 오르는 날이다. 자격·문서·인정처럼 쌓아 둔 것이 값을 하고, 합격·거래에 유리하다.",
      day: "내 자리에서는 남모르게 챙겨 둔 것이 빛을 본다. 입이 무거운 사람과 거래하면 뒤탈이 없고, 잃어버린 물건은 차분히 찾으면 나온다."
    },
    "역마살": {
      keyword: "한 발 떠남",
      guk: {
        "수국": "물결 따라 발길이 먼 곳으로 흐르는 자리다.",
        "화국": "연기 따라 소식이 멀리 번지는 자리다.",
        "금국": "가을 바람 따라 발길이 길게 뻗는 자리다.",
        "목국": "새 가지 따라 바람이 멀리 닿는 자리다."
      },
      text: "새 시대가 와서 자리를 떠나야 할 것 같은 바람이 부는 날이다. 굳이 나서지 않아도 전화·문자·소식이 먼저 와서 간접으로 일이 풀린다.",
      day: "생활에서는 이동·출장·연락이 늘고 몸이 분주하다. 조건을 꼼꼼히 적어 두면 좋은 소식이 오래 남는다."
    },
    "육해살": {
      keyword: "지름길",
      guk: {
        "수국": "물길이 막혀 돌아가야 할 때 샛길이 보이는 자리다.",
        "화국": "불기운이 한풀 꺾여 잠시 식을 때 샛길이 보이는 자리다.",
        "금국": "쇠가 한풀 무뎌질 때 샛길이 보이는 자리다.",
        "목국": "나무가 가지를 접을 때 샛길이 보이는 자리다."
      },
      text: "남보다 한발 먼저 지름길을 찾는 눈치가 살아나는 날이다. 서두르면 실수와 실언이 나오니, 지게 짐을 받치는 지렛대처럼 딱 한 군데만 받쳐 주면 된다.",
      day: "내 자리에서는 감춰 둔 열쇠가 빛을 본다. 낮은 자리에서도 신임을 받는 날이라 윗사람에게 한 줄 보고를 챙기면 어려운 일이 풀린다."
    },
    "화개살": {
      keyword: "다시 꺼내기",
      guk: {
        "수국": "물을 갈무리한 저수지처럼 조용한 자리다.",
        "화국": "불을 창고에 넣고 숯으로 남기는 자리다.",
        "금국": "칼을 집에 넣고 갈무리하는 자리다.",
        "목국": "나무가 열매를 맺어 창고에 넣는 자리다."
      },
      text: "과거의 화려함을 창고에 넣고 미래를 기약하는 날이다. 지난번에 멈춘 일이 다시 돌아오니 공부·창작·복직·재회처럼 멈췄던 일을 다시 시작하기에 좋다.",
      day: "내 자리에서는 안 쓰던 재능과 물건을 다시 꺼내 다듬기 좋다. 옛 다툼이나 밀린 일이 고개를 들면 하나만 정리하고 넘어간다."
    }
  };
  var SPICE = SHINSAL_12;

  // yearBranch: 띠 지지(기본 1줄), dayBranch: 일지(더 보기 안), target: 오늘 일진 지지
  function spice(S, yearBranch, dayBranch, target) {
    function one(base, label, isDay) {
      var n = sinsal(base, target), s = SPICE[n], g = gukOf(base);
      var body = s.guk[g] + " " + (isDay ? s.day : s.text);
      return { label: label, name: n, keyword: s.keyword, text: body, guk: g, gukTrait: GUK_TRAIT[g], line: "'" + s.keyword + "' — " + body };
    }
    var out = { title: "오늘의 양념 · 재미로 보는 신살 1줄", main: null, more: null };
    if (yearBranch !== undefined && yearBranch !== null) out.main = one(yearBranch, "띠 기준", false);
    if (dayBranch !== undefined && dayBranch !== null) out.more = one(dayBranch, "일지 기준", true);
    return out;
  }

  // ═══ v3.2 · 오늘의 애정운 · 만남 힌트 ═══════════════════════════════════
  // 전통 기준은 남성=재성(정재·편재), 여성=관성(정관·편관)이지만 내부 판정 근거로만 쓴다.
  // 화면 문구에는 재성·관성 같은 직설 용어를 노출하지 않고 인연·만남 기운·새로운 접점·가까운 대화 흐름으로 다듬는다.
  // - 천간 인연성 = 가벼운 연락·접근의 계기 · 지지 인연성 = 실제 만남·안착. 둘 다 있어도 2배로 긍정하지 않는다.
  // - 톤은 flow()가 쓰는 3,600칸 라벨의 용·상·기 역할을 그대로 읽는다(오행 사슬을 새로 만들지 않음).
  // - 용신 미확정/혼재(variable, 1,464칸)는 기신이나 억지 긍정으로 뭉개지 않고 '무난/여유' 중립 분기로 둔다.
  // - 관계 상태 탭(솔로/썸/연애 중)은 기본 '솔로'이고 어디에도 저장하지 않는다.
  // - 12신살 양념은 가벼운 한 줄 힌트로만 덧붙인다. 단정·공포 표현은 쓰지 않는다.
  var LOVE_GROUP = { m: "jj", f: "gg" };
  var LOVE_REL = ["solo", "some", "couple"];
  var LOVE_REL_KR = { solo: "솔로", some: "썸", couple: "연애 중" };
  var LOVE_HINT_SINSAL = {
    "년살": "옷매무새와 말씨를 가볍게 다듬고 나가 보세요.",
    "지살": "새 장소나 산책 데이트가 잘 맞아요.",
    "역마살": "잠깐 자리를 옮겨 만나거나 안부를 먼저 건네 보세요.",
    "반안살": "편안한 자리에서 차분히 대화하기 좋아요.",
    "화개살": "옛 안부를 가볍게 꺼내기 좋은 날이에요."
  };
  // 캡처하고 싶은 짧은 행동 배지 — 상태·관계에 맞게 또렷하게 하나만 붙인다.
  var LOVE_BADGE = {
    good_solo: "자연스러운 만남", good_some: "먼저 연락 OK", good_couple: "데이트 제안 OK",
    slow_chong: "감정선 주의", slow: "답장 여유롭게",
    plain: "만남보다 대화", neutral: "무난/여유", open: "가까운 대화 흐름"
  };
  // 성별 미선택·미확정 칸의 중립 코어(일지 합·충 → 십성 묶음 순). 십성 용어 없이 뜻만 담는다.
  var LOVE_TALK_CORE = {
    ss: "표현이 풀리는 날이에요.",
    bg: "비슷한 결의 사람과 편하게 어울리기 좋은 날이에요.",
    jj: "눈앞의 일과 약속이 먼저 보이는 날이에요.",
    gg: "일과 책임이 앞서는 날이에요.",
    in: "조용히 이야기를 나누기 좋은 날이에요."
  };
  // 같은 묶음의 대화 팁(담백한 날·중립 분기에 붙인다)
  var LOVE_TALK_TIP = {
    ss: "가벼운 농담 한 줄이 잘 통해요.",
    bg: "친구와 편하게 어울려 보세요.",
    jj: "연락은 짧고 가볍게 이어 보세요.",
    gg: "긴 대화보다 짧은 안부가 편해요.",
    in: "차분한 대화 한 번이면 충분해요."
  };
  // 관계 상태별 — 핵심 힌트 한 줄·팁 한 줄이 탭을 바꾸면 함께 바뀐다.
  var LOVE_LINE_GOOD = {
    solo: {
      both: "가벼운 연락의 계기가 실제 만남으로 이어지기 좋은 날이에요. 새로운 접점이 자연스럽게 열려요.",
      stem: "가벼운 연락·접근의 계기가 스치는 날이에요. 새로운 접점을 가볍게 열어 보세요.",
      branch: "실제 만남이 잘 붙는 날이에요. 새로운 자리에서 인연·만남 기운이 닿아요."
    },
    some: {
      both: "먼저 연락하면 대화가 잘 이어지고 만남으로도 붙는 날이에요. 가벼운 안부로 시작해 보세요.",
      stem: "먼저 연락하기 좋은 날이에요. 가벼운 안부 한 줄이 대화의 물꼬를 열어 줘요.",
      branch: "만남이 잘 붙는 날이에요. 가까운 대화 흐름을 이어 가며 거리를 좁혀 보세요."
    },
    couple: {
      both: "마음과 일정이 함께 움직이는 날이에요. 함께할 시간을 한 번 더 챙겨 보세요.",
      stem: "마음이 오가는 계기가 스치는 날이에요. 먼저 안부 한 줄을 건네 보세요.",
      branch: "함께 시간을 보내기 좋은 날이에요. 부담 없는 데이트 하나를 제안해 보세요."
    }
  };
  var LOVE_TIP_GOOD = {
    solo: "평소 안 가 보던 모임이나 새 장소에 한 번 들러 보세요.",
    some: "답장이 오면 질문 하나를 덧붙여 대화를 한 번 더 이어 보세요.",
    couple: "산책·카페처럼 부담 없는 데이트 하나를 꺼내 보세요."
  };
  var LOVE_LINE_SLOW = {
    solo: "인연·만남 기운은 스치지만 오늘은 속도 조절이 잘 맞아요. 가벼운 안부 정도가 좋아요.",
    some: "호감은 오가는 날이에요. 오늘은 속도 조절이 잘 맞으니 답장은 한 박자 여유를 두세요.",
    couple: "마음은 가깝지만 오늘은 속도 조절이 잘 맞아요. 일정은 한 번 더 확인해요."
  };
  var LOVE_LINE_CHONG = "내 일지와 부딪치는 날이라 감정선이 예민해질 수 있어요. 큰 이야기는 내일로 미뤄 두세요.";
  var LOVE_TIP_SLOW = {
    solo: "새 사람보다 익숙한 인연에게 가벼운 안부를 건네 보세요.",
    some: "답장을 재촉하지 말고, 상대의 속도에 맞춰 한 번 더 기다려 보세요.",
    couple: "서운한 일은 한숨 돌린 뒤 차분하게 꺼내 보세요."
  };
  var LOVE_LINE_PLAIN = {
    solo: "인연·만남 기운이 크게 앞서는 날은 아니에요. 새로운 접점보다 가까운 대화 흐름을 이어 가기 좋아요.",
    some: "인연·만남 기운이 크게 앞서는 날은 아니에요. 짧은 안부로 대화 흐름을 유지하기 좋아요.",
    couple: "인연·만남 기운이 크게 앞서는 날은 아니에요. 함께 나누는 일상 대화가 관계를 다져 줘요."
  };
  var LOVE_TIP_PLAIN = {
    solo: "편한 사람과 가벼운 안부를 나눠 보세요.",
    some: "긴 대화보다 짧은 안부 한 줄로 대화 흐름을 이어 보세요.",
    couple: "평소 고마웠던 일 한 가지를 말로 전해 보세요."
  };
  var LOVE_LINE_NEUTRAL = {
    solo: "새로운 접점을 서두르지 말고, 가까운 대화부터 가볍게 이어 보세요.",
    some: "짧은 안부 한 줄로 대화 흐름을 이어 가기 좋아요.",
    couple: "함께하는 일상 대화에 작은 관심을 한 번 더 보태 보세요."
  };
  var LOVE_TIP_NEUTRAL = {
    solo: "편한 친구나 가까운 인연에게 가벼운 안부를 건네 보세요.",
    some: "답장은 기다리며 대화 흐름을 천천히 이어 가세요.",
    couple: "오늘 있었던 작은 일 하나를 나눠 보세요."
  };
  var LOVE_LINE_OPEN = {
    solo: "편한 자리에서 가까운 대화부터 시작해 보세요.",
    some: "가벼운 안부 한 줄이면 대화 흐름을 이어 가기 좋아요.",
    couple: "함께하는 시간에 작은 관심을 한 번 더 보여 주세요."
  };
  var LOVE_TIP_OPEN = {
    solo: "편한 친구에게 가벼운 안부를 건네 보세요.",
    some: "상대가 좋아하는 주제로 질문 하나를 던져 보세요.",
    couple: "오늘 있었던 작은 일 하나를 나눠 보세요."
  };
  // 일지 합·충을 먼저 보고, 관계가 없으면 십성 묶음의 대화 코어를 고른다.
  function loveCore(gsGod, gbGod, relDay) {
    if (relDay === "육합") return "일지에 합이 드는 날이에요.";
    if (relDay === "반합") return "일지에 같은 편 기운이 모여요.";
    if (relDay === "충") return "일지와 부딪치는 날이라 연락은 짧게 두는 편이 좋아요.";
    return LOVE_TALK_CORE[GROUP_OF[gsGod]] || LOVE_TALK_CORE[GROUP_OF[gbGod]] || "무난한 흐름이에요.";
  }

  // gender: "m" | "f" | "" · lb: 격국 라벨(없으면 용·상·기 판정 없이 읽는다)
  // relState: "solo" | "some" | "couple" (기본 solo) — 저장하지 않고 화면 탭으로만 바꾼다.
  function love(S, gender, lb, myStem, day, myDayBranch, yearBranch, relState) {
    var rel = LOVE_REL.indexOf(relState) >= 0 ? relState : "solo";
    var gsGod = S.tenGod(myStem, day.stem), gbGod = S.tenGod(myStem, S.BRANCHES[day.branch].hidden[0]);
    var hasGender = gender === "m" || gender === "f";
    var hasDay = myDayBranch !== undefined && myDayBranch !== null;
    var relDay = hasDay ? relation(day.branch, myDayBranch).type : null;
    var chong = hasDay && isChong(day.branch, myDayBranch);
    var variable = !!(lb && lb.variable);
    var want = LOVE_GROUP[gender];
    var stemHit = hasGender && GROUP_OF[gsGod] === want, branchHit = hasGender && GROUP_OF[gbGod] === want;
    var out = {
      gender: hasGender ? gender : "", rel: rel, relKr: LOVE_REL_KR[rel], state: null, badge: null,
      line: "", tip: "", basis: null, hit: !!(stemHit || branchHit), neutral: false, needGender: !hasGender, spice: null
    };
    out.basis = out.hit ? (stemHit && branchHit ? "both" : stemHit ? "stem" : "branch") : null;
    var stRole = lb ? role(lb, GK_OF_GOD[gsGod]) : null;
    var brRole = lb ? role(lb, GK_OF_GOD[gbGod]) : null;
    var group = GROUP_OF[gsGod];

    if (variable) {
      // 용신 미확정/혼재 1,464칸: 기신이나 억지 긍정으로 뭉개지 않고 '무난/여유' 중립 분기
      out.state = "neutral"; out.neutral = true; out.badge = LOVE_BADGE.neutral;
      out.line = loveCore(gsGod, gbGod, relDay) + " " + LOVE_LINE_NEUTRAL[rel];
      out.tip = LOVE_TIP_NEUTRAL[rel] + " " + LOVE_TALK_TIP[group];
    } else if (!hasGender) {
      // 성별 미선택: 식상(표현)·일지 합충 기반 중립 만남/대화 힌트 + 성별 안내(needGender)
      out.state = "open"; out.neutral = true; out.badge = LOVE_BADGE.open;
      out.line = loveCore(gsGod, gbGod, relDay) + " " + LOVE_LINE_OPEN[rel];
      out.tip = LOVE_TIP_OPEN[rel] + " " + LOVE_TALK_TIP[group];
    } else if (out.hit) {
      // 천간 인연성 = 가벼운 연락·접근의 계기 / 지지 인연성 = 실제 만남·안착.
      // 지지 기신이나 일지 충이면 속도 조절로 제어하고, 천간·지지가 겹쳐도 2배로 긍정하지 않는다.
      var slow = chong || brRole === "기" || (stemHit && !branchHit && stRole === "기");
      if (slow) {
        out.state = "slow"; out.badge = chong ? LOVE_BADGE.slow_chong : LOVE_BADGE.slow;
        out.line = LOVE_LINE_SLOW[rel] + (chong ? " " + LOVE_LINE_CHONG : "");
        out.tip = LOVE_TIP_SLOW[rel];
      } else {
        out.state = "good"; out.badge = LOVE_BADGE["good_" + rel];
        out.line = LOVE_LINE_GOOD[rel][out.basis];
        out.tip = LOVE_TIP_GOOD[rel];
      }
    } else {
      out.state = "plain"; out.badge = LOVE_BADGE.plain;
      out.line = LOVE_LINE_PLAIN[rel];
      out.tip = LOVE_TIP_PLAIN[rel] + " " + LOVE_TALK_TIP[group];
    }
    if (yearBranch !== undefined && yearBranch !== null) {
      var n = sinsal(yearBranch, day.branch);
      if (LOVE_HINT_SINSAL[n]) out.spice = { name: n, keyword: SHINSAL_12[n].keyword, text: LOVE_HINT_SINSAL[n] };
    }
    return out;
  }
  var api = {
    STEM_KR: STEM_KR, BR_KR: BR_KR, GOD_KR: GOD_KR, GROUP_OF: GROUP_OF, GROUP_KR: GROUP_KR,
    UNSUNG: UNSUNG, unsung: unsung, unsungIndex: unsungIndex,
    SINSAL: SINSAL, sinsal: sinsal, sinsalStart: sinsalStart,
    relation: relation, banhap: banhap, isChong: isChong, isLiuhe: isLiuhe,
    FORT: FORT, NEXT_KEY: NEXT_KEY, dateStr: dateStr, reading: reading,
    GK_NAME: GK_NAME, TONES: TONES, SPICE: SPICE, SHINSAL_12: SHINSAL_12, GUK_OF: GUK_OF, GUK_TRAIT: GUK_TRAIT, gukOf: gukOf, idx60: idx60, geukLabel: geukLabel, labelText: labelText, johuNote: johuNote, flow: flow, spice: spice, LOVE_REL: LOVE_REL, LOVE_REL_KR: LOVE_REL_KR, LOVE_BADGE: LOVE_BADGE, love: love
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  global.IljinCore = api;
})(typeof window !== "undefined" ? window : globalThis);
