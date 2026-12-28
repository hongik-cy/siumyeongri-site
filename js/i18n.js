/* ============================================================================
   Siu Myeongri · 사주팔자 — EN | 한국어 전환
   - 언어마다 주소가 따로 있다: / = 영어(index.html), /ko/ = 한국어(ko/index.html).
     ko/index.html은 build/make_ko_page.js가 index.html과 이 파일의 STATIC_KO·META·MSG로 만든다.
     STATIC_KO를 고치면 그 스크립트를 다시 돌린다(검색엔진은 JS 없이 ko/index.html의 글자를 읽는다).
   - 페이지 언어는 <html lang>으로 정한다. EN/한국어는 다른 언어 주소로 옮겨 가는 링크다.
     ?lang= 직접 진입과 전에 고른 언어는 각 페이지 <head>의 짧은 스크립트가 먼저 맞는 주소로 보낸다.
   - 한국어는 이 파일의 사전에서 가져온다(docs/사이트-수정지시-20261216-기둥역순-음양력-다국어.md 3-3절 용어 사전).
   - 화면에서 만드는 문장(결과·오류)은 MSG.en / MSG.ko 두 벌을 둔다.
   ========================================================================== */
(function (global) {
  "use strict";

  var HZ = function (s) { return '<span class="notranslate" translate="no">' + s + "</span>"; };

  // /ko/의 머리·첫 화면·입력·주문 카드·안내·꼬리말 글은 build/ko_src/*.html에 있다(2026-12-28).
  // 여기 STATIC_KO는 index.html에서 번역해 쓰는 구역(결과·계산 방식·학위·FAQ)의 글이다. {{PAGES}} 같은 자리표시자는 build가 채운다.

  // ------------------------------------------------------------ 고정 문구 (한국어)
  var STATIC_KO = {
    "skip": "사주 보기로 건너뛰기",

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

    "rguide.eyebrow": "무료 · 2027 가이드",
    "rguide.title": "한 해 앞을 다섯 쪽으로",
    "rguide.body": "2027 무료 가이드는 정미(" + HZ("丁未") + "), 붉은 양의 해를 읽습니다. 그해가 사주에 묻는 것, 년주로 한 해를 읽는 법, 신살 하나(화개 " + HZ("華蓋") + ") 맛보기, 그리고 해가 바뀌기 전에 써 보는 워크시트를 담았습니다.",
    "rguide.note": "버튼을 누르면 5쪽 PDF가 바로 열립니다. 가입도 이메일도 필요 없고, 위에서 넣은 생년월일은 보내지 않습니다.",
    "rguide.btn": "무료 5쪽 가이드 PDF 바로 받기",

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
    "method.p4": "일주는 율리우스일(Julian Day Number)부터 세는 육십갑자를 끊김 없이 따르고, 날짜는 보정한 진태양시의 자정에 바뀝니다. 23시부터 자정 사이(야자시)에 태어나면 그날의 일주를 그대로 두고, 시간(時干)만 다음 날 일간에서 끌어내 자(" + HZ("子") + ")시를 씁니다(명리보감 방식).",
    "method.h5": "시주는 태어난 시각으로만 세웁니다",
    "method.p5": "23시부터 두 시간씩 지지를 나누고, 시간(時干)은 일간에서 끌어내는 고전 규칙 오서둔(" + HZ("五鼠遁") + ")을 따릅니다. 출생시간이 없으면 시주를 지어내지 않습니다. 세 기둥으로 읽고, 그것도 제대로 된 풀이 방식입니다.",

    "about.eyebrow": "읽는 사람",
    "about.title": "이 사주를 읽는 사람",
    "about.body": "시우명리를 세운 사람은 한국 명리학 연구자입니다. 국립공주대학교에서 동양학 석사(2019)와 박사(2025) 학위를 받았고, 박사 논문은 고전 《자평진전(" + HZ("子平眞詮") + ")》의 격국론(" + HZ("格局論") + ")을 다뤘습니다. 이곳에서는 그 연구를 쉬운 말로 옮깁니다. 운명을 못 박지 않고, 때를 읽습니다. 일반 독자가 읽을 3부작 《음양서》·《오행서》·《자평진전》을 준비하고 있습니다.",

    "cred.aria": "학위와 자격",
    "cred.phdTitle": "동양학 박사",
    "cred.phdMeta": "국립공주대학교 대학원 동양학과 · 2025년 2월 14일 수여",
    "cred.phdThesis": "논문: 「" + HZ("『子平眞詮』") + "의 " + HZ("月令 用神") + "에 관한 " + HZ("硏究") + "」",
    "cred.mastersTitle": "동양학 석사",
    "cred.mastersMeta": "국립공주대학교 대학원 동양학과 · 2019년 2월 25일 수여",
    "cred.mastersThesis": "논문: 「" + HZ("『子平眞詮』") + " " + HZ("用神") + "의 성립 조건에 관한 연구」",
    "cred.namingTitle": "작명사(" + HZ("作名師") + ") (민간자격)",
    "cred.namingMeta": "사단법인 한국작명가협회 · 2014년 6월 22일 취득",
    "cred.foot": "영문 박사·석사 학위증명서는 영문 페이지에서 확인하실 수 있습니다.",
    "cred.viewCert": "학위증명서 보기",
    "cred.phdCertAlt": "국립공주대학교 동양학 박사 학위증명서(생년월일·발급번호·원본대조번호 비공개 처리, 2025)",
    "cred.mastersCertAlt": "국립공주대학교 동양학 석사 학위증명서(생년월일·발급번호·원본대조번호 비공개 처리, 2019)",
    "cred.certNote": "개인정보(생년월일·발급번호·원본대조번호) 비공개 처리 · 열람용",
    "cred.certClose": "학위증명서 닫기",
    "cred.namingViewCert": "자격증 보기",
    "cred.namingCertAlt": "사단법인 한국작명가협회 작명사 자격증(민간자격, 자격번호·생년월일·사진·직인 비공개 처리, 2014)",

    "faq.eyebrow": "자주 묻는 질문",
    "faq.title": "사주를 보기 전에",
    "faq.q1": "사주를 한 문단으로 말하면?",
    "faq.a1": "사주(" + HZ("四柱") + ", '네 기둥')는 중국에서 바쯔(八字)라 부르는 체계를 한국에서 읽는 방식입니다. 태어난 년·월·일·시를 각각 천간 하나와 지지 하나로 적어 모두 여덟 글자가 되고, 풀이는 그 글자들의 오행(목·화·토·금·수)이 서로 돕고 누르는 관계를 봅니다. 한국에서는 수백 년 동안 성격과 때와 직업을 이야기하는 언어로 써 왔습니다. 사건을 예언하는 도구는 아닙니다.",
    "faq.q2": "출생시간을 모르면요?",
    "faq.a2": "시간 없이 사주를 보세요. 시주가 빠지면 그림의 4분의 1, 주로 사적이고 집안 쪽 이야기가 비지만, 년·월·일 세 기둥으로 읽습니다. 시주에서 보는 부분은 빠진다는 점을 리포트에 밝힙니다.",
    "faq.q3": "시간대가 왜 그렇게 큰 차이를 만드나요?",
    "faq.a3": "월주는 절기의 어느 쪽에서 태어났는지로 정해지고, 시주는 그 지역 시계로 정해지기 때문입니다. 상파울루 출생증명서의 시각은 서울 시각이 아닙니다. 태어날 때 시계가 맞춰져 있던 시간대를 고르면 나머지는 이 페이지가 바꿔 계산합니다.",
    "faq.qdst": "서머타임 때 태어났다면 사주가 달라지나요?",
    "faq.adst": "한국 출생이면 해당합니다. 앱은 입력한 시계 시각을 그 시기 한국 시계(1908~1911년·1954~1961년 UTC+8:30, 1948~1951년·1955~1960년·1987~1988년 서머타임)에서 UTC로 되돌린 뒤, 서울 경도(동경 126.98°)와 균시차로 진태양시를 구해 일주와 시주를 세웁니다. 절기는 실제 순간이라 경도를 쓰지 않습니다. 시계 시각 그대로 넣으세요. 30분을 더하거나 빼 둘 필요가 없습니다. 서머타임을 이미 뺀 표준시로 넣었다면 체크 칸에 표시하세요. 한국 밖 출생은 경도와 균시차를 쓰지 않고 입력한 시계 시각 그대로 계산합니다.",
    "faq.q4": "별자리 운세인가요? 미래를 알려 주나요?",
    "faq.a4": "아닙니다. 미래를 맞힌다고 말하는 곳이 있다면 의심해 보세요. 사주는 타고난 기질과 때를 말합니다. 어떤 계절이 당신 같은 사람에게 유리한지, 어디서 노력이 저항을 만나는지. 사건이나 건강, 다른 사람의 선택은 확실히 말하지 않으며, 의료·법률·재정 상담을 대신하지 않습니다.",
    "faq.q5": "입력한 생년월일은 어떻게 되나요?",
    "faq.a5": "이 브라우저 안에서 사주를 계산하는 데만 쓰고, 서버로 보내거나 저장하거나 계정에 묶지 않습니다. 페이지를 한 번 불러오면 무료 사주는 오프라인에서도 계산됩니다.",
    "faq.q6": "정밀 리포트는 가격이 얼마이고, 실제로 무엇을 받나요?",
    "faq.a6": "2027 정미년 개인 사주 마스터 리포트는 {{PRICE_LINE}}이며, 지금 주문하실 수 있습니다. 생년월일시로 새로 계산해 사주에 맞춰 엮은 {{PAGES}}쪽 PDF입니다. 지장간까지 적은 여덟 글자 전체, 사주에 실제로 필요한 오행과 그 오행 곁에 서는 법, 일과 돈, 인연, 2027년 열두 달, 대운이 들어 있습니다. 같은 구성의 샘플 리포트는 주문 화면에서 먼저 보실 수 있습니다. PDF는 결제 후 24시간 이내에 {{MAIL}}에서 이메일로 보내 드립니다. {{PDF_PASSWORD}} 1:1 개인 간명은 준비 중입니다.",
    "faq.q7": "환불이나 청약철회는 어떻게 하나요?",
    "faq.a7": "제작 착수 전 전액 환불해 드립니다. 받으신 뒤에는 디지털콘텐츠 제공이 시작되어 단순 변심에 의한 청약철회가 제한되지만, 받으신 내용이 안내와 다르거나 오류가 있으면 받은 날부터 3개월 이내(안 날부터 30일 이내)에 환불·재제작을 요청하실 수 있습니다. 1:1 개인 간명은 준비 중이라 예약과 결제를 받지 않습니다. 요청은 butterfly023023@gmail.com 으로 주문번호와 함께 보내 주세요.",
    "faq.q8": "주문하면서 보낸 개인정보는 어떻게 처리되나요?",
    "faq.a8": "성함·생년월일시·이메일은 리포트 제작과 발송에만 씁니다. 다른 목적으로 쓰거나 제3자에게 넘기지 않고, 발송 후 3개월(90일) 동안 보관한 뒤 파기합니다. 무료 사주 계산에 입력한 생년월일은 브라우저 밖으로 나가지 않습니다. 후기 한줄평은 별명·이니셜로 소개하는 데 동의하신 경우에만 외부에 소개합니다. 유료 결제 정보는 리틀리에서 처리합니다. 자세한 내용은 아래 '환불·개인정보 안내'와 개인정보 처리방침을 확인해 주세요.",

  };

  var META = {
    ko: {
      title: "무료 사주 계산기 · 사주팔자 만세력 | 시우명리",
      description: "《자평진전》 격국론으로 사주를 읽는 시우명리의 무료 만세력입니다. 절기를 태양의 실제 위치로 분 단위까지 계산해 사주팔자와 첫 대운을 세웁니다."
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
      errNoTime: "Please enter a birth time, or tick “I don't know my birth time”.",
      errGender: "Please select sex.",
      errCalc: "That date could not be calculated. Please check the day and month.",
      errDstGap: "That clock time did not exist in Korea on that day: the clock jumped from {from} to {to}. Check the time, or try just before the jump ({before}) or right after it ({after}). If you entered standard time, tick the daylight-saving box above.",
      errDstGapGeneric: "That clock time did not exist in Korea on that day: the clock skipped forward and that time never appeared. Check the time, or try the time just before or after it; if you entered standard time, tick the daylight-saving box above.",
      dstApplied: "Korea was on daylight saving time then. Your clock reading {clock} was turned back to standard time, {std}, before the chart was cast.",
      dstAmbiguous: "That clock time came around twice when the clocks went back. We used the first pass (daylight time), so the chart runs from {std}. If you were born on the second pass, tick the box above and the reading is used as it is.",
      dstManual: "You entered standard time yourself, so the reading is used as it is.",
      tcNote: "Time correction: clock {clock} → Seoul true solar time {corr} ({zi} hour). Longitude {lon} min, equation of time {eot} min.",
      tcZiLate: "Late Zi hour: the day pillar stays, the hour stem comes from the next day.",
      errLunarMissing: "That lunar date does not exist. Please check the day.",
      errLunarRange: "Lunar dates are supported for 1900–2050.",
      birthYearPh: "Year", birthMonthPh: "Month", birthDayPh: "Day",
      birthYearOpt: "{y}", birthMonthOpt: "{m}", birthDayOpt: "{d}",
      birthHourPh: "--", birthMinPh: "--", birthHourOpt: "{h}", birthMinOpt: "{m}",
      errDateIncomplete: "Type all 8 digits of the birth date, e.g. 19700512.",
      errDateRange: "Please enter a year between 1900 and 2100.",
      errDateMonth: "The month must be 01–12. Example: 19700512.",
      errDateDay: "That day does not exist in that month. Please check the day.",
      errTimeRange: "Enter a time between 00:00 and 23:59, e.g. 1430.",
      errTimeIncomplete: "Type all 4 digits of the birth time, e.g. 1430 — or pick hour and minute below.",
      lunarYearOpt: "{y}", lunarMonthOpt: "Month {m}", lunarDayOpt: "Day {d}",
      solar: "Solar", lunar: "Lunar", leap: "(leap)", enteredLunar: "(entered as lunar)",
      lunarOut: "— (outside 1900–2050)",
      checkoutLater: "Checkout opens with the guide launch — $19, PDF by email within 24 hours of payment. ",
      certPhdTitle: "English Ph.D. Certificate of Graduation · Kongju National University (2025)",
      certMaTitle: "English M.A. Certificate of Graduation · Kongju National University (2019)",
      certNamingTitle: "Naming Specialist Certificate (Private) · Korea Naming Association (2014)",
      certNote: "Personal info (birth date, issue no., verification no.) redacted · For display only",
      certNamingNote: "Personal info (cert no., birth date, photo, seal) redacted · For display only"
    },
    ko: {
      eyebrow: "당신의 사주",
      timeHintKnown: "예) 오후 2시 30분이면 14시 30분을 골라요. 시각을 몰라도 세 기둥으로 읽어 드려요.",
      timeHintUnknown: "괜찮아요. 태어난 날까지 세 기둥으로 읽어 드려요.",
      errNoDate: "생년월일을 먼저 넣어 주세요.",
      errNoTime: "출생시간을 입력하거나 ‘몰라요’를 선택해 주세요.",
      errGender: "성별을 선택해 주세요.",
      errCalc: "그 날짜는 계산하지 못했습니다. 월과 일을 확인해 주세요.",
      errDstGap: "그날 그 시각은 시계에 없습니다. 그날은 시계가 {from}에서 {to}로 건너뛴 날입니다. 시각을 다시 확인하시거나, 전환 직전({before})이나 직후({after}) 시각으로 넣어 보세요. 표준시로 넣으셨다면 서머타임 칸에 체크해 주세요.",
      errDstGapGeneric: "그날 그 시각은 시계에 없습니다. 그날은 시계가 앞으로 건너뛴 날입니다. 시각을 다시 확인하시거나, 전환 직전이나 직후 시각으로 넣어 보세요. 표준시로 넣으셨다면 서머타임 칸에 체크해 주세요.",
      dstApplied: "그때는 서머타임이었습니다. 시계 {clock} 대신 표준시 {std} 기준으로 사주를 세웠습니다.",
      dstAmbiguous: "시계를 되돌리는 날에는 이 시각이 두 번 나옵니다. 먼저 나온 쪽(서머타임)을 기준으로 표준시 {std} 시각을 썼습니다. 두 번째 나온 쪽에 태어나셨다면 위 칸에 체크해 주세요. 입력한 시각을 그대로 씁니다.",
      dstManual: "표준시로 입력하셨다고 보고, 입력한 시각을 그대로 썼습니다.",
      tcNote: "시간 보정: 시계 {clock} → 서울 진태양시 {corr}({zi}시). 경도 {lon}분, 균시차 {eot}분.",
      tcZiLate: "야자시: 일주는 그날을 두고, 시간(時干)은 다음 날 일간에서 끌어냈습니다.",
      errLunarMissing: "그 음력 날짜는 없습니다. 날짜를 확인해 주세요.",
      errLunarRange: "음력은 1900~2050년만 지원합니다.",
      birthYearPh: "연도", birthMonthPh: "월", birthDayPh: "일",
      birthYearOpt: "{y}년", birthMonthOpt: "{m}월", birthDayOpt: "{d}일",
      birthHourPh: "--", birthMinPh: "--", birthHourOpt: "{h}시", birthMinOpt: "{m}분",
      errDateIncomplete: "생년월일 8자리를 모두 넣어 주세요. 예: 19700512",
      errDateRange: "연도는 1900~2100년 사이로 넣어 주세요.",
      errDateMonth: "월은 01~12 사이로 넣어 주세요. 예: 19700512",
      errDateDay: "그 달에는 그런 날이 없어요. 일을 다시 확인해 주세요.",
      errTimeRange: "시간은 00:00~23:59 사이로 넣어 주세요. 예: 1430",
      errTimeIncomplete: "출생시간 4자리를 모두 넣어 주세요. 예: 1430 — 또는 아래에서 시·분을 고르세요.",
      lunarYearOpt: "{y}년", lunarMonthOpt: "{m}월", lunarDayOpt: "{d}일",
      solar: "양력", lunar: "음력", leap: "윤", enteredLunar: "(음력으로 입력)",
      lunarOut: "— (1900~2050년만 지원)",
      checkoutLater: "결제는 리틀리에서 열립니다. ~2027-02-28 15,000원(정가 30,000원)이며, PDF를 결제 후 24시간 이내에 이메일로 보내 드립니다. ",
      certPhdTitle: "동양학 박사 학위증명서 · 국립공주대학교 (2025)",
      certMaTitle: "동양학 석사 학위증명서 · 국립공주대학교 (2019)",
      certNamingTitle: "작명사 자격증 (민간자격) · 한국작명가협회 (2014)",
      certNote: "개인정보(생년월일·발급번호·원본대조번호) 비공개 처리 · 열람용",
      certNamingNote: "개인정보(자격번호·생년월일·사진·직인) 비공개 처리 · 열람용"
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
