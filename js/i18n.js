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

  // /ko/ 환불·개인정보 안내(#notice) 본문 (2026-12-20 최종안 · 한국어판에만 들어간다).
  // 고객 응대 이메일은 butterfly0202@hanmail.net. 전화번호는 안심번호를 발급하기 전까지 표시하지 않는다(2026-12-22).
  var NOTICE_HTML = [
    '<section id="notice" class="faq notice">',
    '  <div class="wrap">',
    '    <p class="eyebrow">주문 전에</p>',
    '    <h2>환불·개인정보 안내</h2>',
    '    <div class="faq-grid">',
    '',
    '      <details>',
    '        <summary>환불·청약철회는 어떻게 되나요?</summary>',
    '        <div class="notice-body">',
    '          <p>· 소비자는 관련 법령에서 정한 기간과 요건에 따라 청약철회를 요청할 수 있습니다. 일반적인 청약철회 기간은 계약내용에 관한 서면(주문 내용)을 받은 날부터 7일이며, 재화등의 공급이 늦어진 경우에는 공급받거나 공급이 시작된 날부터 7일입니다(전자상거래법 제17조 제1항).</p>',
    '          <p>· <strong>마스터 리포트(정가 30,000원)</strong>: 생년월일시로 새로 계산해 사주에 맞춰 엮은 19쪽 PDF(디지털콘텐츠)입니다. PDF를 이메일로 보내드리기 전에는 전액 환불해 드립니다. PDF를 보낸 뒤에는 디지털콘텐츠 제공이 개시되어 단순 변심에 의한 청약철회가 제한됩니다(전자상거래법 제17조 제2항 제5호). 주문 전에 같은 구성의 샘플 리포트 19쪽 전체를 무료로 미리 보세요(같은 법 시행령 제21조의2의 시험 사용에 해당. 샘플은 예시 사주 기준이며, 해석과 분량은 사주마다 다릅니다). 샘플은 위 리포트 안내의 <a href="#full">샘플 19쪽 미리 보기</a>에서 바로 열립니다. 12/25(금) 크리스마스 하루는 인원 제한 없이 1인 1회 무료(0원)로 접수하며, 1/1부터 정가는 30,000원입니다. 테스트 기간 무료로 보내드려요. 받아 보시고 편하게 후기 남겨주세요!(후기는 의무가 아닌 선택입니다.) 무료로 받으신 경우 결제·환불·지연배상은 적용되지 않고, 계산·표기 오류가 있으면 수령 후 3개월(그 사실을 안 날부터 30일) 이내에 무상 수정·재발송해 드립니다.</p>',
    '          <p>· <strong>1:1 정밀 간명(50,000원)</strong>: 마스터 리포트(정가 30,000원) 구매 고객 전용 추가 특전(+20,000원, 통화 간명 30분·정리 메모)을 더한 상품입니다. 리포트를 보내드리기 전, 또는 실제 제작·상담을 시작하기 전에는 전액 환불해 드립니다. 리포트를 보낸 뒤 통화(또는 서면 풀이)를 시작하기 전이면 전용 추가 특전 금액인 20,000원을 환불해 드립니다. 통화를 시작하거나 서면 풀이를 보내드린 뒤에는 제공이 개시되어 청약철회가 제한됩니다(전자상거래법 제17조 제2항 제5호).</p>',
    '          <p>· 받으신 내용이 안내와 다르거나 오류가 있으면, 받으신 날부터 3개월 이내(그 사실을 안 날부터 30일 이내)에 환불·재제작을 요청하실 수 있습니다(전자상거래법 제17조 제3항). 생년월일시를 잘못 적어 다른 사주로 만들어졌다면 정확한 정보를 보내주시면 다시 만들어 드립니다.</p>',
    '          <p>· 요청 방법: <strong><a href="mailto:butterfly0202@hanmail.net">butterfly0202@hanmail.net</a></strong>로 주문번호·성함·결제일·결제금액·사유(선택)를 보내주세요. 아래 청약철회 요청서를 쓰시면 편합니다. 메일을 받지 못하셨다면 알려 주세요. 다시 보내드립니다.</p>',
    '          <p>· 환불은 요청을 받은 날부터 3영업일 이내에 결제 취소 등으로 처리합니다. 늦어지면 법에 따라 연 15%의 지연배상금을 드립니다(전자상거래법 제18조 제2항, 같은 법 시행령 제21조의3). 청약철회를 이유로 위약금이나 손해배상을 청구하지 않습니다.</p>',
    '          <p>· 불만·분쟁: 같은 연락처로 접수하면 영업일 기준 2일 이내 회신합니다. 해결되지 않으면 한국소비자원(국번 없이 1372) 또는 전자문서·전자거래분쟁조정위원회에 조정을 신청하실 수 있습니다.</p>',
    '          <p>· 미성년자가 법정대리인의 동의 없이 결제한 경우 본인 또는 법정대리인이 계약을 취소할 수 있습니다. 가족 등 다른 분의 사주는 그분께 알리고 동의를 받아 주문해 주세요(만 14세 미만은 부모님이 주문).</p>',
    '          <p class="notice-form"><strong>[청약철회·환불 요청서]</strong> 주문번호: __ / 주문자 성함: __ / 결제일: __ / 결제금액: __ / 상품: 마스터 리포트 · 1:1 정밀 간명(해당 표시) / 사유(선택): __ / 환불받을 방법: 결제 카드·간편결제 취소 · 기타(__) / 연락처 이메일: __</p>',
    '        </div>',
    '      </details>',
    '',
    '      <details>',
    '        <summary>개인정보는 어떻게 수집·이용하고 파기하나요?</summary>',
    '        <div class="notice-body">',
    '          <p>· <strong>무료 사주 계산</strong>: 입력하신 생년월일·출생시간은 브라우저 안에서만 계산하고 서버로 보내거나 저장하지 않습니다.</p>',
    '          <p>· <strong>무료 리포트 신청(크리스마스 이벤트)</strong>: 신청 폼에서 이름·받을 이메일·계산된 사주 정보(성별·양력/음력/윤달·생년월일·출생시간·출생지 시간대·만세력 4주·사주 한 줄 요약)를 받아 리포트 제작과 이메일 발송에만 씁니다. 접수·보관은 Google Forms(Google LLC, 미국)를 통해 처리되며, 발송 후 90일(3개월) 동안 보관한 뒤 파기합니다. 한줄평 후기는 별명·이니셜과 한줄평만 받고, 외부 소개에 동의하신 경우에만 별명·이니셜로 소개합니다.</p>',
    '          <p>· <strong>유료 리포트·1:1 간명</strong>: 주문 확인, 결제, 리포트 제작·이메일 발송, 통화 간명 일정 조율·상담, 환불과 고객 응대에만 씁니다. 주문·리포트 제작에 필요한 정보는 계약 이행을 위해 처리하며, 질문·통화 희망 시간대 같은 선택 항목은 동의를 받아 처리합니다.</p>',
    '          <p>  – 수집 항목: 성함, 성별, 양력/음력(윤달), 생년월일, 출생시간, 출생 도시(해외 출생 시), 이메일, (선택) 질문 1가지·통화 희망 시간대, 간명 상담 내용. 결제 과정에서 리틀리를 통해 이름·휴대폰번호·이메일·결제 정보가 처리됩니다. 무료 신청은 결제 없이 Google Forms로 접수됩니다.</p>',
    '          <p>  – 보유·이용 기간: 리포트 발송 후(1:1 간명은 간명 완료 후) 3개월(90일) 동안 보관하고 그 뒤 지체 없이 파기합니다. 다만 전자상거래법 시행령 제6조에 따라 계약·결제·공급 기록은 5년, 소비자 불만·분쟁 처리 기록은 3년, 표시·광고 기록은 6개월 보관합니다. 리틀리 주문 기록은 리틀리 정책에 따릅니다.</p>',
    '          <p>  – 제3자 제공: 없습니다. 결제·주문 알림은 리틀리, 결제대행은 ㈜페이플, 무료 신청 접수·보관은 Google Forms(Google LLC), 이메일 발송·보관은 메일 서비스 사업자가 처리합니다.</p>',
    '          <p>  – 파기 방법: 전자 파일은 복구할 수 없도록 삭제합니다.</p>',
    '          <p>  – 정보주체의 권리: 열람·정정·삭제·처리 정지를 요청하실 수 있고, 동의는 언제든지 철회하실 수 있습니다. 선택 항목 동의를 거부하실 수 있으나, 필수 정보가 없으면 리포트 제작·발송이나 간명 진행이 어렵습니다.</p>',
    '          <p>  – 문의·열람·정정·삭제 요청: 개인정보 보호책임자 최영 (<a href="mailto:butterfly0202@hanmail.net">butterfly0202@hanmail.net</a>)</p>',
    '          <p>  – 이메일 발송·PDF 잠금: 맞춤 PDF는 <strong>butterfly0202@hanmail.net</strong>(보내는 이름: 시우명리 · 명성TCS)에서 보냅니다. 개인정보 보호를 위해 PDF 파일은 <strong>생년월일 6자리(YYMMDD) 비밀번호</strong>로 잠겨 발송됩니다. 주소를 잘못 적으셨거나 메일을 받지 못하셨다면 제목을 [주소수정]으로 하여 <a href="mailto:butterfly0202@hanmail.net">butterfly0202@hanmail.net</a>에 메일을 보내 주세요. (유료 리틀리 주문은 리틀리 접수 문자에 답장해도 됩니다.)</p>',
    '          <p>· 무료 가이드(PDF)는 이 사이트에서 바로 받으시며, 가입이나 개인정보 입력이 필요하지 않습니다. 자세한 내용은 <a href="privacy.html">개인정보 처리방침</a>에서 확인하실 수 있습니다.</p>',
    '        </div>',
    '      </details>',
    '',
    '      <details>',
    '        <summary>사업자 정보 · 이용약관</summary>',
    '        <div class="notice-body">',
    '          <p>상호 명성TCS (브랜드: 시우명리 · 사주팔자) · 대표 최영 · 사업자등록번호 366-11-03183 · <a href="mailto:butterfly0202@hanmail.net">butterfly0202@hanmail.net</a> · 개인정보 보호책임자 최영 · 사업장 소재지: 인천광역시 연수구 송도과학로 80, 101동 412호(송도동, 송도 AIT센터) · 호스팅서비스 제공자: GitHub, Inc. (GitHub Pages)</p>',
    '          <p>통신판매업 신고번호: 제2026-인천연수구-3267호</p>',
    '          <p>가격은 모두 부가세(VAT) 포함 금액입니다. 유료 결제·주문은 리틀리(litt.ly/siumyeongri)에서 이루어지며, 리틀리는 통신판매중개자로서 거래의 당사자가 아닙니다. 무료 크리스마스 이벤트 신청은 이 홈페이지 신청 폼에서 접수하며, 결제 없이 Google Forms로 전달됩니다. 상품 제공과 거래에 대한 책임은 판매자 명성TCS에 있습니다.</p>',
    '          <p>상품은 전통 명리 해석에 따른 참고 자료로, 미래의 사건이나 결과를 보장하지 않으며 의료·법률·재정·투자·심리 상담이 아닙니다.</p>',
    '          <p><a href="terms.html">이용약관</a> · <a href="privacy.html">개인정보 처리방침</a> · <a href="#notice">환불·청약철회 안내</a></p>',
    '        </div>',
    '      </details>',
    '',
    '    </div>',
    '  </div>',
    '</section>'
  ].join("\n");

  // /ko/ footer 사업자 정보 (2026-12-20 최종안 · 한국어판에만). 전화번호는 안심번호 발급 전까지 표시하지 않는다(2026-12-22).
  var FOOT_BIZ_HTML = [
    '<div class="wrap foot-biz-wrap">',
    '  <p class="small foot-biz">',
    '    명성TCS · 대표 최영 · 사업자등록번호 366-11-03183 · <a href="mailto:butterfly0202@hanmail.net">butterfly0202@hanmail.net</a> · 개인정보 보호책임자 최영<br>',
    '    사업장 소재지: 인천광역시 연수구 송도과학로 80, 101동 412호(송도동, 송도 AIT센터) · 호스팅서비스 제공자: GitHub, Inc. (GitHub Pages)<br>',
    '    통신판매업 신고번호: 제2026-인천연수구-3267호 · <a href="#notice">환불·청약철회 안내</a> · <a href="privacy.html">개인정보 처리방침</a> · <a href="terms.html">이용약관</a>',
    '  </p>',
    '</div>'
  ].join("\n");

  // /ko/ 크리스마스 무료 신청 폼 · 한줄평 후기 (#order-prep · 2026-12-24).
  // 무료 만세력 바로 아래, 유료 리포트 섹션(#full) 위에 들어간다.
  //   - 위 만세력에서 이미 계산된 사주(성별·양력/음력/윤달·생년월일·출생시간·출생지 시간대·만세력 4주·한 줄 요약)를
  //     읽기 전용으로 고정 표시하고, 고객은 이름·받을 이메일·개인정보 90일 보관 후 파기 동의만 넣어 신청한다.
  //   - 접수 백엔드: Google Form formResponse로 숨은 iframe POST(web/js/email-guard.js). 공개 HTML·JS에 개인 메일 주소를 박지 않는다.
  //   - 톤(2026-12-24 대표님 지시): "테스트 기간 무료로 보내드려요. 받아 보시고 편하게 후기 남겨주세요!" — 후기는 강제 조건이 아닌 선택.
  //   - 기존 리틀리 링크(litt.ly/siumyeongri)는 유료 전환 시 복원하도록 주석으로만 남긴다.
  //   - 상품 2(#checkout-premium)는 2027년 1월 오픈 예정 잠금이다.
  var ORDER_PREP_HTML = [
    "<section id=\"order-prep\" class=\"order-prep free-event\" aria-labelledby=\"order-prep-title\">",
    "  <div class=\"wrap\">",
    "    <div class=\"order-prep-card free-apply-card\">",
    "      <p class=\"eyebrow\">무료 신청 · 크리스마스 이벤트</p>",
    "      <h2 id=\"order-prep-title\">크리스마스 무료 리포트 신청</h2>",
    "      <p class=\"order-prep-lede\"><strong>테스트 기간 무료로 보내드려요. 받아 보시고 편하게 후기 남겨주세요!</strong></p>",
    "      <ul class=\"free-badges\" aria-label=\"이벤트 안내\">",
    "        <li>12/25(금) 하루</li>",
    "        <li>인원 제한 없음</li>",
    "        <li>1인 1회</li>",
    "        <li>1/1 정가 <s>30,000원</s> → 무료(0원)</li>",
    "      </ul>",
    "",
    "      <div class=\"order-source saju-fixed-box\" id=\"order-source\">",
    "        <p class=\"order-source-title\">이미 계산된 사주 정보 <span class=\"order-source-sub\">다시 입력하지 않아도 됩니다</span></p>",
    "        <dl class=\"saju-fixed\" id=\"saju-fixed\">",
    "          <div><dt>성별</dt><dd id=\"sf-gender\">—</dd></div>",
    "          <div><dt>양력/음력/윤달</dt><dd id=\"sf-basis\">—</dd></div>",
    "          <div><dt>생년월일</dt><dd id=\"sf-date\" class=\"notranslate\" translate=\"no\">—</dd></div>",
    "          <div><dt>출생시간</dt><dd id=\"sf-time\">—</dd></div>",
    "          <div><dt>출생지 시간대</dt><dd id=\"sf-tz\">—</dd></div>",
    "          <div><dt>만세력 4주</dt><dd id=\"sf-pillars\" class=\"notranslate\" translate=\"no\">—</dd></div>",
    "          <div class=\"is-wide\"><dt>사주 한 줄 요약</dt><dd id=\"sf-summary\">—</dd></div>",
    "        </dl>",
    "        <p class=\"order-source-line\" id=\"order-source-text\">먼저 위 무료 만세력에서 생년월일시를 입력해 주세요.</p>",
    "      </div>",
    "",
    "      <form id=\"free-apply-form\" class=\"free-apply-form\" novalidate>",
    "        <div class=\"order-fields\">",
    "          <div class=\"field order-field-name\">",
    "            <label for=\"op-name\">이름 <span class=\"order-opt\">(리포트 표지에 적을 이름)</span></label>",
    "            <input type=\"text\" id=\"op-name\" name=\"op-name\" maxlength=\"20\" autocomplete=\"name\" placeholder=\"예: 김하늘\">",
    "          </div>",
    "          <div class=\"field order-field-mail\">",
    "            <label for=\"prep-email\">받을 이메일</label>",
    "            <input type=\"email\" id=\"prep-email\" name=\"prep-email\" inputmode=\"email\" autocomplete=\"email\" placeholder=\"example@gmail.com\" spellcheck=\"false\" autocapitalize=\"off\">",
    "            <p class=\"hint\" id=\"op-email-hint\">19쪽 PDF 리포트를 받으실 주소입니다. 휴대폰에서는 아래 도메인 버튼을 눌러 빠르게 채울 수 있습니다.</p>",
    "            <div class=\"op-domains\" id=\"op-domains\" role=\"group\" aria-label=\"자주 쓰는 메일 도메인\">",
    "              <button type=\"button\" class=\"op-domain-btn\" data-domain=\"gmail.com\">gmail.com</button>",
    "              <button type=\"button\" class=\"op-domain-btn\" data-domain=\"naver.com\">naver.com</button>",
    "              <button type=\"button\" class=\"op-domain-btn\" data-domain=\"hanmail.net\">hanmail.net</button>",
    "              <button type=\"button\" class=\"op-domain-btn\" data-domain=\"daum.net\">daum.net</button>",
    "              <button type=\"button\" class=\"op-domain-btn\" data-domain=\"kakao.com\">kakao.com</button>",
    "            </div>",
    "          </div>",
    "        </div>",
    "",
    "        <p class=\"op-msg\" id=\"op-email-msg\" aria-live=\"polite\"></p>",
    "        <div class=\"op-suggest\" id=\"op-email-suggest\" hidden></div>",
    "",
    "        <div class=\"order-big\" id=\"op-big\" hidden>",
    "          <span class=\"order-big-label\">이 주소로 받습니다</span>",
    "          <strong class=\"order-big-email notranslate\" id=\"op-big-email\" translate=\"no\"></strong>",
    "        </div>",
    "",
    "        <label class=\"check order-consent\" for=\"op-consent\">",
    "          <input type=\"checkbox\" id=\"op-consent\">",
    "          <span><strong>(필수) 개인정보 90일 보관 후 파기 동의</strong><br><span class=\"order-consent-sub\">이름·이메일·사주 정보는 리포트 제작과 발송에만 쓰고, 발송 후 90일 동안 보관한 뒤 파기합니다.</span></span>",
    "        </label>",
    "",
    "        <ul class=\"order-guarantee\" aria-label=\"신청 보증\">",
    "          <li>입력 오류·중복 신청 시 무료 수정·재발급</li>",
    "          <li>오타·해석 누락 발견 시 무료 재발송</li>",
    "          <li>사업자·통신판매업 신고 및 개인정보 90일 보관 (메일·브라우저 분리)</li>",
    "        </ul>",
    "        <button type=\"submit\" class=\"btn btn-primary btn-block order-copy-btn\" id=\"op-submit\" disabled>크리스마스 무료 리포트 신청하기</button>",
    "        <p class=\"order-copy-state\" id=\"op-copy-state\" aria-live=\"polite\"></p>",
    "        <p class=\"order-copy-note\">신청하면 위 사주 정보와 이름·이메일이 접수처로 전송됩니다. 19쪽 PDF는 24시간 이내에 이메일로 보내드려요.</p>",
    "        <p class=\"field-error\" id=\"op-apply-error\" role=\"alert\" hidden></p>",
    "      </form>",
    "",
    "      <div class=\"apply-done\" id=\"op-done\" hidden role=\"status\" aria-live=\"polite\">",
    "        <p class=\"apply-done-badge\">신청 완료!</p>",
    "        <h3 id=\"op-done-title\">크리스마스 무료 리포트 신청이 접수됐어요</h3>",
    "        <p class=\"apply-done-msg\" id=\"op-done-msg\"></p>",
    "        <div class=\"apply-summary\" id=\"op-summary\">",
    "          <h4>내 사주 미리보기</h4>",
    "          <ol class=\"apply-pillars notranslate\" id=\"op-sum-pillars\" translate=\"no\"></ol>",
    "          <p class=\"apply-keywords\" id=\"op-sum-keywords\"></p>",
    "          <p class=\"apply-eta\">발송 예정: <strong>신청 후 24시간 이내</strong> (영업일 기준) · 곧 자동 발송으로 바뀔 예정이에요.</p>",
    "          <p class=\"apply-echo\" id=\"op-sum-echo\"></p>",
    "          <p class=\"apply-echo-fix\">틀린 곳이 있으면 제목을 <strong>[주소수정]</strong>으로 하여 메일을 주세요. 바로 고쳐 드려요.</p>",
    "          <a class=\"btn btn-ghost btn-block\" href=\"#review-line\">한줄평 남기기</a>",
    "        </div>",
    "        <p class=\"apply-done-sub\">19쪽 PDF는 영업일 기준 24시간 이내에 <strong id=\"op-done-email\" class=\"notranslate\" translate=\"no\"></strong>로 보내드릴게요. 받아 보시고 아래에 편하게 한 줄 후기 남겨 주세요!</p>",
    "        <p class=\"apply-done-bridge\">12/25(금) 하루는 인원 제한 없이 무료로 접수해요. 1/1부터 정가는 30,000원이며 유료 전환 안내는 메일로 먼저 알려 드려요. 한줄평 1클릭 링크: <a href=\"#review-line\">후기 남기기</a></p>",
    "        <p class=\"apply-done-fallback\">혹시 접수 확인이 필요하면 <a href=\"mailto:butterfly0202@hanmail.net\">butterfly0202@hanmail.net</a>으로 알려 주세요.</p>",
    "        <a class=\"btn btn-ghost btn-block\" id=\"op-done-review\" href=\"#review-line\">한줄평 후기 남기러 가기</a>",
    "      </div>",
    "",
    "      <!-- 유료 전환 시 복원 (무료 이벤트 기간에는 숨김):",
    "      <a class=\"btn btn-primary btn-block order-go-btn\" id=\"op-go\" href=\"https://litt.ly/siumyeongri\" target=\"_blank\" rel=\"noopener\">리틀리에서 신청하기 (유료)</a>",
    "      -->",
    "",
    "      <ul class=\"order-notes\">",
    "        <li>발신 주소: 리포트는 <strong>butterfly0202@hanmail.net</strong> (보내는 이름: 시우명리 · 명성TCS)에서 보냅니다. 스팸함에 들어가지 않도록 주소록에 추가해 주세요.</li>",
    "        <li>개인정보 보호를 위해 PDF 파일은 <strong>생년월일 6자리(YYMMDD) 비밀번호</strong>로 잠겨 발송됩니다.</li>",
    "        <li>주소를 잘못 적으셨다면 제목을 <strong>[주소수정]</strong>으로 하여 <a href=\"mailto:butterfly0202@hanmail.net?subject=%5B%EC%A3%BC%EC%86%8C%EC%88%98%EC%A0%95%5D\">butterfly0202@hanmail.net</a>에 메일을 보내 주세요.</li>",
        "      </ul>",
    "    </div>",
    "",
    "    <div class=\"order-prep-card review-card\" id=\"review-line\" aria-labelledby=\"review-line-title\">",
    "      <p class=\"eyebrow\">한줄평 후기</p>",
    "      <h2 id=\"review-line-title\">후기 남겨주세요 — 한줄평</h2>",
    "      <p class=\"order-prep-lede\">받아 보신 느낌을 한 줄로 편하게 남겨 주세요. 별명·이니셜로 소개해 드릴게요.</p>",
    "      <form id=\"review-form\" class=\"review-form\" novalidate>",
    "        <div class=\"field order-field-nick\">",
    "          <label for=\"rv-nick\">별명/이니셜 <span class=\"order-opt\">(선택)</span></label>",
    "          <input type=\"text\" id=\"rv-nick\" name=\"rv-nick\" maxlength=\"20\" autocomplete=\"nickname\" placeholder=\"예: 하늘, J.K.\">",
    "        </div>",
    "        <div class=\"field order-field-review\">",
    "          <label for=\"rv-text\">한줄평</label>",
    "          <textarea id=\"rv-text\" name=\"rv-text\" rows=\"2\" maxlength=\"200\" placeholder=\"예: 제 사주를 이렇게 풀어 주다니, 2027년 계획을 다시 보게 됐어요.\"></textarea>",
    "        </div>",
    "        <label class=\"check order-consent\" for=\"rv-consent\">",
    "          <input type=\"checkbox\" id=\"rv-consent\" checked>",
    "          <span>별명·이니셜로 소개해도 괜찮아요 <span class=\"order-consent-sub\">(인스타그램·블로그 등 · '무료 제공 후기' 표기)</span></span>",
    "        </label>",
    "        <p class=\"field-error\" id=\"rv-error\" role=\"alert\" hidden></p>",
    "        <button type=\"submit\" class=\"btn btn-ghost btn-block order-review-btn\" id=\"rv-submit\" disabled>후기 남기기</button>",
    "        <p class=\"review-done\" id=\"rv-done\" role=\"status\" aria-live=\"polite\" hidden>후기 감사합니다! 한 줄 남겨 주셔서 정말 고마워요.</p>",
    "      </form>",
    "    </div>",
    "  </div>",
    "</section>",
  ].join("\n");

  // /ko/ 결과 화면 유료 CTA (2026-12-24): 2027 미리보기(article.year-ahead) 바로 아래, 무료 가이드 카드 앞.
  // 크리스마스 무료 이벤트(12/25(금) 하루 · 인원 제한 없음 · 1인 1회) — 버튼은 페이지 안 무료 신청 폼(#order-prep)으로 보낸다.
  // 새 한국어 샘플 PDF(19쪽, 오류 0건) 링크를 함께 연다.
  var RESULTS_CTA_HTML = [
    "<!-- 유료 리포트 CTA (2026-12-24 · 크리스마스 무료 이벤트): 2027 미리보기 바로 아래 -->",
    "<aside class=\"results-cta\" id=\"results-cta\" aria-labelledby=\"results-cta-title\">",
    "  <div class=\"results-cta-copy\">",
    "    <p class=\"eyebrow\">다음 단계 · 크리스마스 무료 이벤트</p>",
    "    <h3 id=\"results-cta-title\">19쪽 정밀 리포트 · <span class=\"price\">1/1 정가 <s>30,000원</s> → <em>무료(0원)</em></span></h3>",
    "    <p class=\"results-cta-note\">조건은 아래 신청 카드에 한 번만 적었어요.</p>",
    "    <p class=\"results-cta-sub results-cta-sub2\">바로 아래에서 이름·이메일만 적으면 신청이 끝나요 · 선택 — 1:1 정밀 간명 50,000원 · 월 5건 한정</p>",
    "  </div>",
    "  <div class=\"results-cta-actions\">",
    "    <a class=\"btn btn-primary results-cta-btn\" href=\"#order-prep\">크리스마스 무료 리포트 신청하기</a>",
    "    <a class=\"sample-link results-cta-sample\" href=\"../sample_master_report_ko.pdf\" target=\"_blank\" rel=\"noopener\">샘플 19쪽 미리 보기</a>",
    "  </div>",
    "</aside>",
  ].join("\n");

  // ------------------------------------------------------------ 고정 문구 (한국어)
  var STATIC_KO = {
    "skip": "사주 보기로 건너뛰기",
    "brand.aria": "시우명리 · 사주팔자 처음으로",
    "nav.aria": "섹션",
    "nav.free": "무료 만세력",
    "nav.full": "유료 리포트",
    "nav.method": "계산 방식",
    "nav.faq": "자주 묻는 질문",
    "guide.nav": "무료 가이드 PDF",

    "hero.eyebrow": "한국 사주 · 사주팔자 · " + HZ("四柱八字"),
    "hero.h1": "네 기둥에 적힌<br>당신의 삶.",
    "hero.lede": "사주는 태어난 순간의 하늘을 시(時)·일(日)·월(月)·년(年) 네 기둥의 여덟 글자로 적고, 그 글자로 한 사람이 어떻게 생겼는지 읽습니다. 많은 사이트가 태어난 달을 어림으로 정합니다. 이 사이트는 태양의 실제 황경을 계산해, 절기가 바뀌는 바로 그 분(分)에 맞춰 사주를 세웁니다.",
    "hero.cta": "무료로 사주 보기",
    "hero.cta2": "크리스마스 무료 리포트 보기",
    "guide.cta": "무료 5쪽 가이드 PDF 바로 받기",
    "hero.f1": "<b>24절기</b>를 분 단위로 계산, 1900~2100년",
    "hero.f2": "<b>브라우저 안에서만 계산</b> — 생년월일시는 어디로도 전송되지 않으며, 익명 방문 통계만 수집됩니다",
    "hero.f3": "<b>2분이면</b> 생년월일에서 네 기둥 풀이까지",
    "hero.caption": "사주는 오행으로 그린 초상화입니다.<br>판결문이 아닙니다.",

    "form.eyebrow": "첫 단계",
    "form.title": "사주 보기",
    "form.privacy": "입력하신 생년월일시는 무료 계산에만 쓰이며 어디로도 전송되지 않습니다. 익명 방문 통계만 수집됩니다. 신청 버튼을 누를 때만 입력하신 정보가 접수처로 전송됩니다.",
    "form.date": "생년월일",
    "form.datePh": "예: 19700512",
    "form.fastHint": "숫자만 8자리 넣으면 1970-05-12처럼 바뀝니다. 아래 연·월·일에서 골라도 됩니다.",
    "form.year": "출생 연도",
    "form.month": "출생 월",
    "form.day": "출생 일",
    "form.lunar": "음력",
    "form.leap": "윤달",
    "form.lunarY": "음력 연도",
    "form.lunarM": "음력 월",
    "form.lunarD": "음력 일",
    "form.dateHint": "기본은 양력입니다. 출생 기록이 음력이면 '음력'을 고르세요.",
    "form.lunarHint": "적힌 숫자를 그대로 음력 날짜로 읽어 사주를 세웁니다. 1990-06-15이면 음력 1990년 6월 15일이고, 양력 날짜를 음력으로 바꿔 넣지는 않습니다. 음력 입력은 1900~2050년을 지원합니다.",
    "form.time": "출생시간",
    "form.timePh": "예: 1430",
    "form.hour": "출생 시",
    "form.minute": "출생 분",
    "form.unknown": "출생시간을 몰라요",
    "form.gender": "성별",
    "form.female": "여성",
    "form.male": "남성",
    "form.genderHint": "대운의 방향(순행·역행)을 정합니다.",
    "form.tz": "출생지 시간대",
    "form.tzHint": "태어난 곳 시계에 찍힌 시각 그대로 넣으세요. 한국(UTC+9) 출생은 서머타임·옛 표준시·서울 경도(−32분)·균시차를 자동으로 보정해 진태양시로 사주를 세웁니다.",
    "form.tzHist": "※ 한국 출생은 시계 시각을 서울 진태양시(대개 시계보다 29분 안팎 이른 시각)로 바꿔 시주를 세웁니다. 1954~1961년의 UTC+8:30 시계와 서머타임도 자동으로 되돌립니다. 한국 밖 출생은 입력한 시계 시각 그대로 씁니다.",
    "form.dstAlready": "서머타임 1시간을 이미 뺀 시각을 넣었어요",
    "form.dstHint": "한국은 1948~1951년, 1955~1960년, 1987~1988년 여름에 서머타임을 썼습니다. 그 기간의 출생은 1시간을 자동으로 되돌립니다. 표준시로 이미 고쳐 넣었을 때만 체크하세요.",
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

    "report.eyebrow": "정밀 리포트",
    "report.title": '<span class="price">1/1 정가 <s>30,000원</s> → <em>무료(0원)</em></span> · 2027 정미년 개인 사주 마스터 리포트, 열아홉 쪽 PDF',
    "report.body": "위의 무료 사주는 당신이 무엇으로 이루어졌는지 보여 줍니다. 리포트는 여덟 글자를 명리 고전 《자평진전(子平眞詮)》을 연구한 사람의 방식으로 풀어, 한 사람의 사주에 맞춰 엮은 19쪽 PDF입니다. 사주에 어떤 오행이 필요한지, 힘이 실제로 어디에 실렸는지, 2027년 열두 달이 그 사주와 어떻게 만나는지 짚습니다.",
    "report.i1": "지장간까지 모두 적은 사주 원국",
    "report.i2": "용신(" + HZ("用神") + ") 풀이: 내 사주에 필요한 오행",
    "report.i3": "일과 돈, 그리고 내 야망의 모양",
    "report.i4": "사랑하는 방식과 배우자에게 바라는 것",
    "report.i5": "2027년 열두 달을 한 달씩",
    "report.i6": "태어나서 여든까지의 대운",
    "report.i7": "책 한 쪽처럼 짠 열아홉 쪽 인쇄용 PDF",
    "report.sampleCap": "샘플 한 대목 · 용신 페이지, 예시 사주(" + HZ("辛亥") + " 일주 · 웹 샘플)에서 · 샘플 PDF는 별도 예시 사주입니다",
    "report.quote": "“당신의 용신은 도움입니다. 배움, 자격, 보호, 기관이나 뒤에 서 주는 사람. 가만히 있으라는 처방은 아닙니다. 배우고, 보호받고, 뒷받침받는 데 쓴 시간이 밀어붙이는 데 쓴 시간보다 이 삶에서 더 크게 돌아온다는 뜻입니다.”",
    "report.inside": "리포트 구성",
    // 2026-12-24: 상품 1(마스터 리포트)을 크리스마스 무료 이벤트(1/1 정가 30,000원 → 12/25(금) 하루 무료 0원 · 인원 제한 없음 · 후기 작성 조건 · 1인 1회 한정)로 연다.
    // 리틀리(litt.ly/siumyeongri) 링크는 build/make_ko_page.js가 LINKS.ko.checkout으로 건다. 상품 2는 2027년 1월 오픈 예정 잠금 유지.
    // 샘플 19쪽 링크는 report.sampleLink 자리를 <a>로 열어 ../sample_master_report_ko.pdf(오류 0건 새 샘플)로 건다.
    "report.buy": "크리스마스 무료 리포트 신청하기",
    "report.buyNote": "· 신청은 페이지 위 '크리스마스 무료 리포트 신청' 폼에서 이름·이메일만 적으면 1분이면 끝나요 · 1인 1회 한정 · 개인정보는 90일 보관 후 파기",
    "report.vatNote": "이벤트 조건은 위 '크리스마스 무료 리포트 신청' 카드에 있어요.",
    "report.sampleLink": "샘플 19쪽 미리 보기",
    "report.pausedLabel": "리포트 준비 중",
    "report.pausedNote": "리포트를 새로 다듬고 있어 잠시 주문을 받지 않습니다. 다시 열면 이 자리에 주문 버튼을 둡니다.",
    "report.premiumEyebrow": "프리미엄 · 월 5건 한정",
    "report.premiumTitle": '<span class="price">50,000원</span> · 시우 박사 1:1 정밀 간명',
    "report.premiumBody": "마스터 리포트(정가 30,000원) 구매 고객 전용 추가 특전(+20,000원)으로, 시우 박사 1:1 통화 간명 30분과 통화 뒤 정리 메모를 더한 구성입니다. 결제일로부터 7일 이내에 모두 마칩니다. 통화가 어려우시면 서면 풀이로 받으세요.",
    "report.premiumBuy": "1:1 정밀 간명 · 50,000원 · 2027년 1월 오픈 예정",
    "report.premiumNote": "월 5건 한정 · 2027년 1월 오픈 예정입니다. 결제 후 영업일 기준 24시간 이내에 접수 확인 메일을 보내 드립니다.",
    "report.legalLink": "환불·청약철회·개인정보 안내 보기",
    "guide.report": "리포트 전에 무료로 먼저 — 2027 정미년 가이드 5쪽 PDF 바로 보기",
    "rguide.eyebrow": "무료 · 2027 가이드",
    "rguide.title": "한 해 앞을 다섯 쪽으로",
    "rguide.body": "2027 무료 가이드는 정미(" + HZ("丁未") + "), 붉은 양의 해를 읽습니다. 그해가 사주에 묻는 것, 년주로 한 해를 읽는 법, 신살 하나(화개 " + HZ("華蓋") + ") 맛보기, 그리고 해가 바뀌기 전에 써 보는 워크시트를 담았습니다.",
    "rguide.note": "버튼을 누르면 5쪽 PDF가 바로 열립니다. 가입도 이메일도 필요 없고, 위에서 넣은 생년월일은 보내지 않습니다.",
    "rguide.btn": "무료 5쪽 가이드 PDF 바로 받기",
    "signup.title": "또는 가이드를 메일로 받기",
    "signup.lede": "받을 것은 이메일 주소 하나뿐입니다. 보내 드리는 메일의 확인 링크를 누르면 2027 가이드가 이어서 옵니다. 사주 정보는 함께 보내지 않습니다.",
    "signup.label": "받을 이메일",
    "signup.placeholder": "example@gmail.com",
    "signup.consent": "2027 무료 가이드와 시우명리 소식(한 달 두 번 정도)을 받겠습니다. 이메일 주소는 메일 발송 서비스 업체가 이 메일 발송에만 보관합니다. 모든 메일에 수신 거부 링크가 있습니다. 사주 정보는 함께 보내지 않습니다.",
    "signup.submit": "가이드 메일 받기",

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
    "faq.a5": "이 브라우저 안에서 사주를 계산하는 데만 쓰고, 서버로 보내거나 저장하거나 계정에 묶지 않습니다. 페이지를 한 번 불러오면 무료 사주는 오프라인에서도 계산됩니다. 다만 위 '크리스마스 무료 리포트 신청'에서 신청 버튼을 누르면, 동의하신 범위에서 이름·받을 이메일·계산된 사주 정보가 접수처(Google Forms)로 전송됩니다.",
    "faq.q6": "정밀 리포트는 가격이 얼마이고, 실제로 무엇을 받나요?",
    "faq.a6": "2027 정미년 개인 사주 마스터 리포트 1/1부터 정가 30,000원입니다. 12/25(금) 크리스마스 하루는 인원 제한 없이 1인 1회 무료(0원)로 접수합니다. 테스트 기간 무료로 보내드려요. 받아 보시고 편하게 후기 남겨주세요! 생년월일시로 새로 계산해 사주에 맞춰 엮은 열아홉 쪽 PDF입니다. 지장간까지 적은 여덟 글자 전체, 사주에 실제로 필요한 오행과 그 오행 곁에 서는 법, 일과 돈, 인연, 2027년 열두 달, 그리고 대운이 들어 있습니다. 같은 구성의 샘플 19쪽은 위 리포트 안내의 '샘플 19쪽 미리 보기'에서 바로 열립니다. 신청은 위 '크리스마스 무료 리포트 신청'에서 이미 계산된 사주 정보를 확인하고 이름·받을 이메일·개인정보 90일 보관 후 파기 동의만 체크하면 바로 접수됩니다. PDF는 24시간 이내에 butterfly0202@hanmail.net에서 이메일로 보내 드립니다. 개인정보 보호를 위해 PDF 파일은 생년월일 6자리(YYMMDD) 비밀번호로 잠겨 발송됩니다. 받아 보신 뒤 한 줄 후기도 편하게 남겨 주시면 큰 힘이 됩니다. 더 깊이 확인하고 싶으시면 마스터 리포트 구매 고객 전용 추가 특전(+20,000원, 통화 간명 30분·정리 메모)을 더한 1:1 정밀 간명(50,000원, 월 5건 한정)도 있습니다.",
    "faq.q7": "환불이나 청약철회는 어떻게 하나요?",
    "faq.a7": "마스터 리포트는 PDF를 이메일로 보내드리기 전에는 전액 환불해 드립니다. 보낸 뒤에는 디지털콘텐츠 제공이 시작되어 단순 변심 청약철회가 제한되지만, 받으신 내용이 안내와 다르거나 오류가 있으면 받은 날부터 3개월 이내(안 날부터 30일 이내) 환불·재제작을 요청하실 수 있습니다. 1:1 정밀 간명(50,000원)은 마스터 리포트(정가 30,000원) 구매 고객 전용 추가 특전(+20,000원, 통화 간명 30분·정리 메모)을 더한 상품입니다. 리포트를 보내드리기 전, 또는 실제 제작·상담을 시작하기 전에는 전액 환불해 드립니다. 리포트를 보낸 뒤 통화(또는 서면 풀이) 전이면 전용 추가 특전 금액인 20,000원을 환불해 드립니다. 통화를 시작하거나 서면 풀이를 보낸 뒤에는 제공이 개시되어 청약철회가 제한됩니다. 일반적인 청약철회 기간은 주문 내용을 받은 날부터 7일입니다. butterfly0202@hanmail.net 으로 주문번호와 함께 보내주세요.",
    "faq.q8": "주문하면서 보낸 개인정보는 어떻게 처리되나요?",
    "faq.a8": "성함·생년월일시·이메일은 리포트 제작과 발송, 1:1 간명 진행에만 씁니다. 다른 목적으로 쓰거나 제3자에게 넘기지 않고, 발송(간명 완료) 후 3개월(90일) 동안 보관한 뒤 파기합니다. 무료 사주 계산에 입력한 생년월일은 브라우저 밖으로 나가지 않으며, 무료 리포트를 신청하실 때만 동의하신 이름·이메일·사주 정보가 접수처(Google Forms)로 전송됩니다. 후기 한줄평은 별명·이니셜로 소개하는 데 동의하신 경우에만 외부에 소개합니다. 유료 결제 시 결제 정보는 리틀리를 통해 처리됩니다. 자세한 내용은 아래 '환불·개인정보 안내'와 개인정보 처리방침을 확인해 주세요.",

    "notice.html": NOTICE_HTML,
    "orderPrep.html": ORDER_PREP_HTML,
    "resultsCta.html": RESULTS_CTA_HTML,
    "foot.biz": FOOT_BIZ_HTML,

    "foot.tag": "네 기둥을 차분히 읽습니다.<br>사주팔자 · 시우명리학 · 인천 · 2026년부터",
    "foot.disclaimer": "사주는 전통 해석 체계입니다. 이 사이트는 사주를 돌아보고 즐기는 용도로 내놓으며, 의료·법률·재정·심리 상담이나 사건 예언으로 내놓지 않습니다. 당신의 삶을 가장 잘 아는 사람은 당신입니다.",
    "guide.foot": "2027 무료 가이드북 (5쪽 PDF) 바로 받기",
    "foot.copy":"© 2026 " + HZ("명성TCS (시우명리 · 사주팔자)") + ". 모든 사주는 브라우저 안에서 계산합니다."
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
      certNamingNote: "Personal info (cert no., birth date, photo, seal) redacted · For display only",
      signupSending: "Sending…",
      signupSent: "Check your inbox and click the confirmation link. The guide follows after that.",
      signupFail: "We could not send your request just now. Please try again in a few minutes."
    },
    ko: {
      eyebrow: "당신의 사주",
      timeHintKnown: "시주는 태어난 시각이 있어야 세웁니다. 시각을 모르면 세 기둥만 읽고 네 번째는 비워 둡니다.",
      timeHintUnknown: "세 기둥으로 읽습니다. 시주는 비워 두고, 리포트에도 그렇게 적습니다.",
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
      checkoutLater: "결제는 리틀리에서 열립니다. 크리스마스 무료 이벤트로 0원(정가 30,000원)이며, PDF를 결제 후 24시간 이내에 이메일로 보내 드립니다. ",
      certPhdTitle: "동양학 박사 학위증명서 · 국립공주대학교 (2025)",
      certMaTitle: "동양학 석사 학위증명서 · 국립공주대학교 (2019)",
      certNamingTitle: "작명사 자격증 (민간자격) · 한국작명가협회 (2014)",
      certNote: "개인정보(생년월일·발급번호·원본대조번호) 비공개 처리 · 열람용",
      certNamingNote: "개인정보(자격번호·생년월일·사진·직인) 비공개 처리 · 열람용",
      signupSending: "보내는 중입니다…",
      signupSent: "받은편지함에서 확인 링크를 눌러 주세요. 누르면 가이드가 메일로 옵니다.",
      signupFail: "지금은 신청을 보내지 못했습니다. 잠시 뒤에 다시 해 주세요."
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
