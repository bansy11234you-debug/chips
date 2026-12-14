import { NUTRITION_SPECS } from '../data/campaignData';

export function FooterSection() {
  return (
    <footer
      id="info"
      aria-labelledby="footer-heading"
      className="py-16 sm:py-20 px-4 sm:px-6 bg-[#1B0F07] border-t border-[#FAF4EB]/12 text-[#D7C5B3]"
    >
      <div className="max-w-6xl mx-auto space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Customer Contact & Official SNS */}
          <div className="lg:col-span-5 space-y-4">
            <h2
              id="footer-heading"
              className="text-lg font-extrabold text-[#FAF4EB]"
            >
              (주)오리온 고객 문의 및 공식 채널
            </h2>
            <dl className="space-y-2.5 text-sm">
              <div className="flex items-center gap-3">
                <dt className="text-[#D7C5B3]/75 w-28 shrink-0">고객센터</dt>
                <dd className="font-num font-bold text-[#FAF4EB]">
                  <a
                    href="tel:080-023-5700"
                    className="hover:text-[#FBC02D] transition-colors"
                  >
                    080-023-5700
                  </a>
                </dd>
              </div>
              <div className="flex items-center gap-3">
                <dt className="text-[#D7C5B3]/75 w-28 shrink-0">공식 인스타그램</dt>
                <dd className="font-medium text-[#FAF4EB]">
                  <a
                    href="https://www.instagram.com/orion_world/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#FBC02D] transition-colors underline underline-offset-4 decoration-[#FAF4EB]/30"
                  >
                    @orion_world
                  </a>
                </dd>
              </div>
            </dl>
          </div>

          {/* Product Nutrition & Spec */}
          <div className="lg:col-span-7 space-y-4">
            <h3 className="text-base font-bold text-[#FAF4EB]">
              제품 규격 및 영양정보
            </h3>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-5 rounded-xl bg-[#22140B] border border-[#FAF4EB]/10">
              {NUTRITION_SPECS.map((spec) => (
                <div key={spec.label}>
                  <dt className="text-xs text-[#D7C5B3]/75 mb-1">{spec.label}</dt>
                  <dd className="font-num text-sm sm:text-base font-semibold text-[#FAF4EB]">
                    {spec.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* Transparent Data & Source Disclosure */}
        <div className="pt-8 border-t border-[#FAF4EB]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#D7C5B3]/80 leading-relaxed">
          <div className="space-y-1">
            <p>
              집계 기준 안내: 누적 1,000만 봉 판매량은 과거 스윙칩 간장치킨맛 출시 6개월 기준이며,
              재출시 요청 1,000건 돌파는 오리온 공식 고객센터·공식 SNS·온라인 커뮤니티 등 소비자 재출시 요청
              누적 합산 기준입니다.
            </p>
            <p>
              제품 성분 표기: 스윙칩 간장치킨맛 60g / 343kcal (간장 0.20%, 치킨 0.02% 함유)
            </p>
          </div>
          <p className="whitespace-nowrap shrink-0 text-[#D7C5B3]/65">
            © ORION Corp. All rights reserved.
          </p>
        </div>

        {/* Credits */}
        <section
          id="credits"
          aria-labelledby="credits-heading"
          className="pt-8 border-t border-[#FAF4EB]/10 space-y-4"
        >
          <h3
            id="credits-heading"
            className="text-base font-bold text-[#FAF4EB]"
          >
            Credits
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm leading-relaxed">
            <div className="p-5 rounded-xl bg-[#22140B] border border-[#FAF4EB]/10 space-y-2">
              <h4 className="font-bold text-[#FBC02D]">내가 한 일</h4>
              <p className="text-[#D7C5B3]/90">
                오리온 스윙칩 간장치킨맛 재출시 주제 선정, 공식 패키지 사진 업스케일링 적용, Google AI Studio·Tripo AI 직접 실행 및 파일 업로드, 결과 화면 점검(뒷면 민무늬·조각 겹침·질감 어색함 확인), 부자연스러운 수정본 되돌리기 및 버전 전환 검수
              </p>
            </div>

            <div className="p-5 rounded-xl bg-[#22140B] border border-[#FAF4EB]/10 space-y-2">
              <h4 className="font-bold text-[#FBC02D]">AI가 한 일</h4>
              <ul className="space-y-1.5 text-[#D7C5B3]/90">
                <li>
                  · <span className="font-semibold text-[#FAF4EB]">Gemini</span>: 기획안 초안 구성, 프롬프트 문장 작성·수정안 제안, Credits 문구 초안 작성
                </li>
                <li>
                  · <span className="font-semibold text-[#FAF4EB]">Google AI Studio(바이브코딩)</span>: 웹페이지 프로토타입 코드 구현, Three.js 코드 기반 3D 감자칩 제작, 버전 전환 스위치 연결
                </li>
              </ul>
            </div>

            <div className="p-5 rounded-xl bg-[#22140B] border border-[#FAF4EB]/10 space-y-2">
              <h4 className="font-bold text-[#FBC02D]">AI 생성·보정 표시</h4>
              <ul className="space-y-1.5 text-[#D7C5B3]/90">
                <li>
                  · <span className="font-semibold text-[#FAF4EB]">봉지 패키지 사진</span>: 오리온 공식 제품 사진에 AI 업스케일링 적용
                </li>
                <li>
                  · <span className="font-semibold text-[#FAF4EB]">그 외 제품·연출 이미지</span>: Gemini로 생성 (실제 제품 사진이 아닌 이해를 돕기 위한 생성 이미지입니다)
                </li>
                <li>
                  · <span className="font-semibold text-[#FAF4EB]">3D 모델 (&quot;비결 02&quot; 3D 모델링 버전)</span>: Tripo AI로 생성 (무료 플랜, 공개·비상업 조건)
                </li>
              </ul>
            </div>

            <div className="p-5 rounded-xl bg-[#22140B] border border-[#FAF4EB]/10 space-y-2">
              <h4 className="font-bold text-[#FBC02D]">원본 출처</h4>
              <p className="text-[#D7C5B3]/90">
                오리온 스윙칩 간장치킨맛 공식 제품 패키지 사진 및 제품명·표기 정보 (저작권은 원저작권자에 있으며, 비공식 재출시 소개 과제용 프로토타입)
              </p>
            </div>
          </div>
        </section>
      </div>
    </footer>
  );
}
