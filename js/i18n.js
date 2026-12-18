/* ============================================================================
   Siu Myeongri · 사주팔자 — EN | 한국어 전환
   - 언어마다 주소가 따로 있다: / = 영어(index.html), /ko/ = 한국어(ko/index.html).
     ko/index.html은 build/make_ko_page.js가 index.html과 이 파일의 STATIC_KO·META·MSG로 만든다.
     STATIC_KO를 고치면 그 스크립트를 다시 돌린다(검색엔진은 JS 없이 ko/index.html의 글자를 읽는다).
   - 페이지 언어는 <html lang>으로 정한다. EN/한국어는 다른 언어 주소로 옮겨 가는 링크다.
     ?lang= 직접 진입과 전에 고른 언어는 각 페이지 <head>의 짧은 스크립트가 먼저 맞는 주소로 보낸다.
   - 한국어는 이 파일의 사전에서 가져온다(docs/사이트-수정지시-20261216 3-3절 용어 사전).
   - 화면에서 만드는 문장(결과·오류)은 MSG.en / MSG.ko 두 벌을 둔다.
   ========================================================================== */
(function (global) {
  "use strict";

  var HZ = function (s) { return '<span class="notranslate" translate="no">' + s + "</span>"; };

  // ------------------------------------------------------------ 고정 문구 (한국어)
  var STATIC_KO = {
    "skip": "사주 보기로 건너뛰기",
    "brand.aria": "시우명리 · 사주팔자 처음으로",
    "nav.aria": "섹션",
    "nav.free": "무료 만세력",
    "nav.full": "유료 리포트",
    "nav.method": "계산 방식",
    "nav.faq": "자주 묻는 질문",
    "guide.nav": "무료 가이드",

    "hero.eyebrow": "한국 사주 · 사주팔자 · " + HZ("四柱八字"),
    "hero.h1": "네 기둥에 적힌<br>당신의 삶.",
    "hero.lede": "사주는 태어난 순간의 하늘을 시(時)·일(日)·월(月)·년(年) 네 기둥의 여덟 글자로 적고, 그 글자로 한 사람이 어떻게 생겼는지 읽습니다. 많은 사이트가 태어난 달을 어림으로 정합니다. 이 사이트는 태양의 실제 황경을 계산해, 절기가 바뀌는 바로 그 분(分)에 맞춰 사주를 세웁니다.",
    "hero.cta": "무료로 사주 보기",
    "hero.cta2": "$19 리포트 보기",
    "guide.cta": "2027 무료 가이드",
    "hero.f1": "<b>24절기</b>를 분 단위로 계산, 1900~2100년",
    "hero.f2": "<b>저장하지 않음</b> · 생년월일은 브라우저 안에서만 계산합니다",
    "hero.f3": "<b>2분이면</b> 생년월일에서 네 기둥 풀이까지",
    "hero.caption": "사주는 오행으로 그린 초상화입니다.<br>판결문이 아닙니다.",

    "form.eyebrow": "첫 단계",
    "form.title": "사주 보기",
    "form.privacy": "생년월일과 출생시간은 이 계산에만 씁니다. 어디로도 보내지 않습니다.",
    "form.date": "생년월일",
    "form.lunar": "음력",
    "form.leap": "윤달",
    "form.lunarY": "음력 연도",
    "form.lunarM": "음력 월",
    "form.lunarD": "음력 일",
    "form.dateHint": "기본은 양력입니다. 출생 기록이 음력이면 '음력'을 고르세요.",
    "form.lunarHint": "적힌 숫자를 그대로 음력 날짜로 읽어 사주를 세웁니다. 1990-06-15이면 음력 1990년 6월 15일이고, 양력 날짜를 음력으로 바꿔 넣지는 않습니다. 음력 입력은 1900~2050년을 지원합니다.",
    "form.time": "출생시간",
    "form.unknown": "출생시간을 몰라요",
    "form.gender": "성별",
    "form.female": "여성",
    "form.male": "남성",
    "form.genderHint": "대운의 방향(순행·역행)을 정합니다.",
    "form.tz": "출생지 시간대",
    "form.tzHint": "태어난 곳 시계에 찍힌 시각 그대로 넣으세요. 서머타임은 반영하지 않습니다. 사주는 그 지역 시계 시각으로 세웁니다.",
    "form.submit": "사주 보기",
    "form.sample": "예시로 해 보기:",
    "form.sampleDate": "1990년 6월 15일 14:30",

    "tz.9": "서울 · 한국 (UTC+9)",
    "tz.8": "타이베이 / 베이징 / 싱가포르 (UTC+8)",
    "tz.10": "시드니 (UTC+10)",
    "tz.7": "방콕 / 자카르타 (UTC+7)",
    "tz.5_5": "인도 (UTC+5:30)",
    "tz.4": "두바이 (UTC+4)",
    "tz.1": "파리 / 베를린 (UTC+1)",
    "tz.0": "런던 (UTC+0)",
    "tz.m3": "상파울루 (UTC−3)",
    "tz.m5": "뉴욕 (UTC−5)",
    "tz.m6": "시카고 (UTC−6)",
    "tz.m7": "덴버 (UTC−7)",
    "tz.m8": "로스앤젤레스 (UTC−8)",
    "tz.m10": "호놀룰루 (UTC−10)",

    "pillars.order": "전통 표기 순서: 오른쪽부터 년·월·일·시 (왼쪽부터 시주·일주·월주·년주)",
    "pillars.aria": "네 기둥, 왼쪽부터 시주·일주·월주·년주",
    "el.eyebrow": "오행",
    "el.title": "오행의 균형",
    "season.eyebrow": "계절과 뿌리",
    "season.title": "일간이 선 자리",
    "year.eyebrow": "먼저 보기",
    "year.title": "2027 · 정미년(" + HZ("丁未") + ") · 붉은 양",

    "report.eyebrow": "$19 정밀 리포트",
    "report.title": '<span class="price">$19</span> · 당신 사주만으로 쓴 열아홉 쪽',
    "report.body": "위의 무료 사주는 당신이 무엇으로 이루어졌는지 보여 줍니다. 리포트는 한국 정통 풀이 방식대로 그 사주를 읽습니다. 사주에 어떤 오행이 필요한지, 힘이 실제로 어디에 실렸는지, 2027년 열두 달이 그 사주와 어떻게 만나는지 짚습니다.",
    "report.i1": "지장간까지 모두 적은 사주 원국",
    "report.i2": "용신(" + HZ("用神") + ") 풀이: 내 사주에 필요한 오행",
    "report.i3": "일과 돈, 그리고 내 야망의 모양",
    "report.i4": "사랑하는 방식과 배우자에게 바라는 것",
    "report.i5": "2027년 열두 달을 한 달씩",
    "report.i6": "태어나서 여든까지의 대운",
    "report.i7": "책 한 쪽처럼 짠 열아홉 쪽 인쇄용 PDF",
    "report.sampleCap": "샘플 한 대목 · 용신 페이지, 샘플 리포트(" + HZ("辛亥") + " 일주)에서",
    "report.quote": "“당신의 용신은 도움입니다. 배움, 자격, 보호, 기관이나 뒤에 서 주는 사람. 가만히 있으라는 처방은 아닙니다. 배우고, 보호받고, 뒷받침받는 데 쓴 시간이 밀어붙이는 데 쓴 시간보다 이 삶에서 더 크게 돌아온다는 뜻입니다.”",
    "report.inside": "리포트 구성",
    "report.buy": "정밀 리포트 받기 · $19",
    "report.buyNote": "Gumroad 보안 결제 · 맞춤 PDF 19쪽을 이메일로 보내 드립니다",
    "report.vatNote": "해외 결제 플랫폼(Gumroad)을 통해 결제되며 부가세 포함 약 28,000원대($19 + VAT)가 청구됩니다. 결제 완료 후 영수증 메일 답장으로 생년월일시를 보내주시면 맞춤 제작해 드립니다.",
    "report.sampleLink": "샘플 리포트 보기 · 열아홉 쪽 A4 PDF (한국어)",
    "report.pausedLabel": "리포트 준비 중",
    "report.pausedNote": "리포트를 새로 다듬고 있어 잠시 주문을 받지 않습니다. 다시 열면 이 자리에 주문 버튼을 둡니다.",
    "guide.report": "리포트 전에 무료로 먼저 — 2027 정미년 가이드 5쪽",

    "method.eyebrow": "계산 방식",
    "method.title": "이 사주를 계산하는 방법",
    "method.lede": "사주는 달력이 정확해야 바로 섭니다. 네 기둥은 날짜만 넣으면 나오는 단순한 공식이 아닙니다. 년주와 월주는 천문학적인 순간에 바뀌고, 하루 어긋나게 세운 사주는 다른 사주입니다. 이 페이지가 하는 일을 그대로 적습니다.",
    "method.h1": "행성 이론으로 구한 태양 황경",
    "method.p1": "태양의 겉보기 황경은 천문대가 쓰는 행성 급수 VSOP87D를 180항으로 줄여 계산하고, 장동과 광행차를 더합니다. 1900년부터 2100년까지 해마다 전체 급수와 대조했고, 가장 큰 오차는 0.09각초, 시간으로 약 2초입니다.",
    "method.h2": "24절기는 표에서 찾지 않고 직접 풉니다",
    "method.p2": "각 절기(" + HZ("節氣") + ")는 태양이 정확히 그 각도에 닿는 순간을 풀어서 찾습니다. 역학시와 상용시 사이 변환에는 Espenak과 Meeus의 ΔT 다항식을 씁니다. 공개된 절기 시각과 몇 초 안으로 맞습니다.",
    "method.h3": "년과 월은 입춘(" + HZ("立春") + ")에 바뀝니다",
    "method.p3": "년주는 입춘에 바뀝니다. 1월 1일에 바뀌지 않습니다. 월주는 입춘의 인(" + HZ("寅") + ")월에서 시작해 태양 황경 30°마다 한 달씩 넘어갑니다. 절기 1분 앞뒤에 태어났다면 그 1분이 태어난 달을 정합니다.",
    "method.h4": "일주는 끊기지 않는 육십갑자로 셉니다",
    "method.p4": "일주는 율리우스일(Julian Day Number)부터 세는 육십갑자를 끊김 없이 따르고, 날짜는 현지 자정에 바뀝니다. 23시부터 자정 사이에 태어나면 그날의 일간을 그대로 두고 자(" + HZ("子") + ")시를 씁니다(조자시 방식).",
    "method.h5": "시주는 태어난 시각으로만 세웁니다",
    "method.p5": "23시부터 두 시간씩 지지를 나누고, 시간(時干)은 일간에서 끌어내는 고전 규칙 오서둔(" + HZ("五鼠遁") + ")을 따릅니다. 출생시간이 없으면 시주를 지어내지 않습니다. 세 기둥으로 읽고, 그것도 제대로 된 풀이 방식입니다.",

    "about.eyebrow": "읽는 사람",
    "about.title": "이 사주를 읽는 사람",
    "about.body": "시우명리를 세운 사람은 한국 명리학 연구자입니다. 공주대학교에서 동양학 석사(2018)와 박사(2025) 학위를 받았고, 박사 논문은 고전 《자평진전(" + HZ("子平真詮") + ")》의 격국론(" + HZ("格局論") + ")을 다뤘습니다. 이곳에서는 그 연구를 쉬운 말로 옮깁니다. 운명을 못 박지 않고, 때를 읽습니다. 일반 독자가 읽을 3부작 《음양서》·《오행서》·《자평진전》을 준비하고 있습니다.",

    "faq.eyebrow": "자주 묻는 질문",
    "faq.title": "사주를 보기 전에",
    "faq.q1": "사주를 한 문단으로 말하면?",
    "faq.a1": "사주(" + HZ("四柱") + ", '네 기둥')는 중국에서 바쯔(八字)라 부르는 체계를 한국에서 읽는 방식입니다. 태어난 년·월·일·시를 각각 천간 하나와 지지 하나로 적어 모두 여덟 글자가 되고, 풀이는 그 글자들의 오행(목·화·토·금·수)이 서로 돕고 누르는 관계를 봅니다. 한국에서는 수백 년 동안 성격과 때와 직업을 이야기하는 언어로 써 왔습니다. 사건을 예언하는 도구는 아닙니다.",
    "faq.q2": "출생시간을 모르면요?",
    "faq.a2": "시간 없이 사주를 보세요. 시주가 빠지면 그림의 4분의 1, 주로 사적이고 집안 쪽 이야기가 비지만, 년·월·일만으로도 제대로 읽힙니다. 한국 명리가들은 세 기둥 사주를 늘 읽어 왔습니다. 정밀 리포트에도 어느 부분을 비워 두었는지 그대로 적습니다.",
    "faq.q3": "시간대가 왜 그렇게 큰 차이를 만드나요?",
    "faq.a3": "월주는 절기의 어느 쪽에서 태어났는지로 정해지고, 시주는 그 지역 시계로 정해지기 때문입니다. 상파울루 출생증명서의 시각은 서울 시각이 아닙니다. 태어날 때 시계가 맞춰져 있던 시간대를 고르면 나머지는 이 페이지가 바꿔 계산합니다.",
    "faq.q4": "별자리 운세인가요? 미래를 알려 주나요?",
    "faq.a4": "아닙니다. 미래를 맞힌다고 말하는 곳이 있다면 의심해 보세요. 사주는 타고난 기질과 때를 말합니다. 어떤 계절이 당신 같은 사람에게 유리한지, 어디서 노력이 저항을 만나는지. 사건이나 건강, 다른 사람의 선택은 확실히 말하지 않으며, 의료·법률·재정 상담을 대신하지 않습니다.",
    "faq.q5": "입력한 생년월일은 어떻게 되나요?",
    "faq.a5": "이 브라우저 안에서 사주를 계산하는 데만 쓰고, 서버로 보내거나 저장하거나 계정에 묶지 않습니다. 페이지를 한 번 불러오면 무료 사주는 오프라인에서도 계산됩니다.",
    "faq.q6": "왜 $19이고, 실제로 무엇을 받나요?",
    "faq.a6": "당신 사주에 맞춰 쓴 열아홉 쪽 PDF입니다. 이름만 바꿔 넣은 틀은 쓰지 않습니다. 지장간까지 적은 여덟 글자 전체, 사주에 실제로 필요한 오행과 그 오행 곁에 서는 법, 일과 돈, 인연, 2027년 열두 달, 그리고 대운이 들어 있습니다. 결제 뒤 영수증 메일에 이름·생년월일·출생시각·성별 네 줄을 회신하면, 보통 같은 날 PDF를 이메일로 받습니다.",

    "foot.tag": "네 기둥을 차분히 읽습니다.<br>사주팔자 · 시우명리학 · 서울 · 2026년부터",
    "foot.disclaimer": "사주는 전통 해석 체계입니다. 이 사이트는 사주를 돌아보고 즐기는 용도로 내놓으며, 의료·법률·재정·심리 상담이나 사건 예언으로 내놓지 않습니다. 당신의 삶을 가장 잘 아는 사람은 당신입니다.",
    "guide.foot": "2027 무료 가이드북 (5쪽 PDF)",
    "foot.copy":"© 2026 " + HZ("Siu Myeongri · 사주팔자 (시우명리학)") + ". 모든 사주는 브라우저 안에서 계산합니다."
  };

  var META = {
    ko: {
      title: "무료 사주 계산기 — 사주팔자 만세력 | 시우명리학",
      description: "《자평진전》 격국론으로 사주를 읽는 시우명리학의 무료 만세력입니다. 절기를 태양의 실제 위치로 분 단위까지 계산해 사주팔자와 첫 대운을 세웁니다."
    }
  };

  // ------------------------------------------------------------ 이름표
  var NAMES = {
    stemKo: ["갑", "을", "병", "정", "무", "기", "경", "신", "임", "계"],
    branchKo: ["자", "축", "인", "묘", "진", "사", "오", "미", "신", "유", "술", "해"],
    animalKo: ["쥐", "소", "호랑이", "토끼", "용", "뱀", "말", "양", "원숭이", "닭", "개", "돼지"],
    elementKo: { wood: "목", fire: "화", earth: "토", metal: "금", water: "수" },
    seasonKo: { Spring: "봄", Summer: "여름", Autumn: "가을", Winter: "겨울" },
    termKo: {
      285: "소한", 300: "대한", 315: "입춘", 330: "우수", 345: "경칩", 0: "춘분",
      15: "청명", 30: "곡우", 45: "입하", 60: "소만", 75: "망종", 90: "하지",
      105: "소서", 120: "대서", 135: "입추", 150: "처서", 165: "백로", 180: "추분",
      195: "한로", 210: "상강", 225: "입동", 240: "소설", 255: "대설", 270: "동지"
    }
  };

  // ------------------------------------------------------------ 화면에서 만드는 문구
  var MSG = {
    en: {
      eyebrow: "Your chart",
      timeHintKnown: "The hour pillar needs the clock time. Without it the chart is read as three pillars, and the fourth is left open.",
      timeHintUnknown: "Reading three pillars. The hour is held open, and the report will say so.",
      errNoDate: "Add your birth date first.",
      errNoTime: "Add a birth time, or tick \"I don't know my birth time\".",
      errCalc: "That date could not be calculated. Please check the day and month.",
      errLunarMissing: "That lunar date does not exist. Please check the day.",
      errLunarRange: "Lunar dates are supported for 1900–2050.",
      lunarYearOpt: "{y}", lunarMonthOpt: "Month {m}", lunarDayOpt: "Day {d}",
      solar: "Solar", lunar: "Lunar", leap: "(leap)", enteredLunar: "(entered as lunar)",
      lunarOut: "— (outside 1900–2050)",
      checkoutLater: "Checkout opens with the guide launch — $19, PDF by email within minutes. "
    },
    ko: {
      eyebrow: "당신의 사주",
      timeHintKnown: "시주는 태어난 시각이 있어야 세웁니다. 시각을 모르면 세 기둥만 읽고 네 번째는 비워 둡니다.",
      timeHintUnknown: "세 기둥으로 읽습니다. 시주는 비워 두고, 리포트에도 그렇게 적습니다.",
      errNoDate: "생년월일을 먼저 넣어 주세요.",
      errNoTime: "출생시간을 넣거나 '출생시간을 몰라요'에 표시해 주세요.",
      errCalc: "그 날짜는 계산하지 못했습니다. 월과 일을 확인해 주세요.",
      errLunarMissing: "그 음력 날짜는 없습니다. 날짜를 확인해 주세요.",
      errLunarRange: "음력은 1900~2050년만 지원합니다.",
      lunarYearOpt: "{y}년", lunarMonthOpt: "{m}월", lunarDayOpt: "{d}일",
      solar: "양력", lunar: "음력", leap: "윤", enteredLunar: "(음력으로 입력)",
      lunarOut: "— (1900~2050년만 지원)",
      checkoutLater: "가이드북 출시와 함께 결제가 열립니다. $19, 몇 분 안에 PDF를 이메일로 보내 드립니다. "
    }
  };

  // ------------------------------------------------------------ 전환 장치
  var KEY = "siumyeongri.lang";   // <head>의 주소 맞춤 스크립트(index.html·ko/index.html)도 같은 키를 읽는다
  var page = "en";                // 이 문서의 언어(<html lang>): / = en, /ko/ = ko
  var current = "en";
  var pageStatic = {}, pageAttr = {}, pageTitle = "", pageDesc = "";
  var listeners = [];

  // 문서에 적혀 있는 고정 문구를 읽어 둔다. 사전에 없는 키는 이 글자를 그대로 쓴다.
  function capturePage() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-i18n]"), function (el) {
      pageStatic[el.getAttribute("data-i18n")] = { html: false, v: el.textContent };
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-i18n-html]"), function (el) {
      pageStatic[el.getAttribute("data-i18n-html")] = { html: true, v: el.innerHTML };
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-i18n-attr]"), function (el) {
      el.getAttribute("data-i18n-attr").split(";").forEach(function (pair) {
        var p = pair.split(":");
        pageAttr[p[1]] = el.getAttribute(p[0]);
      });
    });
    pageTitle = document.title;
    var md = document.querySelector('meta[name="description"]');
    pageDesc = md ? md.getAttribute("content") : "";
  }

  // 한 페이지는 자기 언어로만 그린다(/ = 영어, /ko/ = 한국어). /ko/에서는 정적 글자가 이미 한국어지만,
  // ko/index.html을 다시 만들지 않은 채 사전만 바뀐 경우에도 화면이 최신 사전을 따르도록 한 번 더 입힌다.
  function apply(lang) {
    current = lang === "ko" ? "ko" : "en";
    var ko = current === "ko";
    document.documentElement.setAttribute("lang", current);
    Array.prototype.forEach.call(document.querySelectorAll("[data-i18n]"), function (el) {
      var k = el.getAttribute("data-i18n");
      el.textContent = ko && STATIC_KO[k] !== undefined ? STATIC_KO[k] : pageStatic[k].v;
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-i18n-html]"), function (el) {
      var k = el.getAttribute("data-i18n-html");
      el.innerHTML = ko && STATIC_KO[k] !== undefined ? STATIC_KO[k] : pageStatic[k].v;
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-i18n-attr]"), function (el) {
      el.getAttribute("data-i18n-attr").split(";").forEach(function (pair) {
        var p = pair.split(":");
        el.setAttribute(p[0], ko && STATIC_KO[p[1]] !== undefined ? STATIC_KO[p[1]] : pageAttr[p[1]]);
      });
    });
    document.title = ko ? META.ko.title : pageTitle;
    var md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute("content", ko ? META.ko.description : pageDesc);
    Array.prototype.forEach.call(document.querySelectorAll(".lang-switch [data-lang]"), function (b) {
      if (b.getAttribute("data-lang") === current) b.setAttribute("aria-current", "true");
      else b.removeAttribute("aria-current");
    });
    listeners.forEach(function (fn) { fn(current); });
  }

  function remember(lang) {
    try { localStorage.setItem(KEY, lang); } catch (e) { /* 저장 불가 환경 */ }
  }

  // 다른 언어 페이지의 주소. 링크의 href(/에서는 ko/, /ko/에서는 ../)를 기준으로 하고,
  // 주소에 ?lang=이 있으면 새 언어로 갈아 끼우며 #위치는 그대로 가져간다(새로 고침·링크 공유에서 유지).
  function urlFor(lang) {
    var link = document.querySelector('.lang-switch [data-lang="' + lang + '"][href]');
    var url = new URL(link ? link.getAttribute("href") : (lang === "ko" ? "ko/" : "../"), location.href);
    var q = new URLSearchParams(location.search);
    if (q.has("lang")) q.set("lang", lang);
    url.search = q.toString();
    url.hash = location.hash;
    return url.href;
  }

  // 언어를 고른다: 선택을 저장하고, 이 페이지와 다른 언어면 그 언어의 주소로 옮겨 간다.
  function setLang(lang, save) {
    lang = lang === "ko" ? "ko" : "en";
    if (save !== false) remember(lang);
    if (lang !== page) { location.href = urlFor(lang); return; }
    if (lang !== current) apply(lang);
  }

  function t(key, vars) {
    var s = MSG[current][key];
    if (s === undefined) s = MSG.en[key];
    if (vars) Object.keys(vars).forEach(function (k) { s = s.split("{" + k + "}").join(vars[k]); });
    return s;
  }

  function init() {
    page = document.documentElement.getAttribute("lang") === "ko" ? "ko" : "en";
    capturePage();
    Array.prototype.forEach.call(document.querySelectorAll(".lang-switch [data-lang]"), function (b) {
      var lang = b.getAttribute("data-lang");
      b.addEventListener("click", function (ev) {
        if (ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey) { remember(lang); return; }   // 새 탭·새 창은 브라우저에 맡긴다
        ev.preventDefault();
        setLang(lang);
      });
      b.addEventListener("auxclick", function (ev) { if (ev.button === 1) remember(lang); });  // 가운데 버튼으로 새 탭(오른쪽 버튼 메뉴는 제외)
    });
    apply(page);
  }

  global.SiuI18n = {
    init: init,
    setLang: setLang,
    lang: function () { return current; },
    onChange: function (fn) { listeners.push(fn); },
    t: t,
    hz: HZ,
    NAMES: NAMES,
    // build/make_ko_page.js가 ko/index.html을 만들 때 읽는다
    STATIC_KO: STATIC_KO,
    META: META,
    MSG: MSG
  };
})(window);
