import { useState } from 'react';
import { ArrowDown } from 'lucide-react';
import { ENJOY_MOMENTS, MomentItem } from '../data/campaignData';

export function MomentsSection() {
  const [activeId, setActiveId] = useState<MomentItem['id']>('solo');
  const activeMoment =
    ENJOY_MOMENTS.find((item) => item.id === activeId) ?? ENJOY_MOMENTS[0];

  return (
    <section
      id="moments"
      aria-labelledby="moments-heading"
      className="py-20 sm:py-28 px-4 sm:px-6 bg-[#22140B] border-t border-[#FAF4EB]/10"
    >
      <div className="max-w-6xl mx-auto">
        <div className="max-w-2xl mb-12 sm:mb-16">
          <p className="text-xs sm:text-sm font-semibold tracking-wider text-[#FBC02D] mb-2">
            즐기는 순간
          </p>
          <h2
            id="moments-heading"
            className="text-2xl sm:text-4xl font-bold tracking-tight text-[#FAF4EB] leading-tight"
            style={{ textWrap: 'balance' }}
          >
            일상 속 간장치킨맛이 가장 빛나는 3가지 순간
          </h2>
        </div>

        <div
          role="tablist"
          aria-label="상황별 페어링 가이드 선택"
          className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 mb-8"
        >
          {ENJOY_MOMENTS.map((moment) => {
            const isSelected = moment.id === activeId;
            return (
              <button
                key={moment.id}
                type="button"
                role="tab"
                id={`moment-tab-${moment.id}`}
                aria-selected={isSelected}
                aria-controls={`moment-panel-${moment.id}`}
                onClick={() => setActiveId(moment.id)}
                className={`text-left p-6 rounded-xl border transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FBC02D] ${
                  isSelected
                    ? 'bg-[#362012] border-[#FBC02D]/80 shadow-[0_12px_32px_rgba(0,0,0,0.35)]'
                    : 'bg-[#2A190E] border-[#FAF4EB]/10 hover:border-[#FAF4EB]/30 hover:bg-[#311D10]'
                }`}
              >
                <p className="font-num text-xs font-bold text-[#FBC02D] mb-2">
                  {moment.indexLabel}
                </p>
                <h3 className="text-lg sm:text-xl font-bold text-[#FAF4EB] mb-1.5">
                  {moment.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#D7C5B3]">
                  {moment.situation}
                </p>
              </button>
            );
          })}
        </div>

        <div
          role="tabpanel"
          id={`moment-panel-${activeMoment.id}`}
          aria-labelledby={`moment-tab-${activeMoment.id}`}
          className="rounded-2xl bg-[#2C1A0E] border border-[#FAF4EB]/12 p-6 sm:p-10"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-4">
              <p className="text-xs sm:text-sm font-medium text-[#FBC02D]">
                {activeMoment.situation}
              </p>
              <h3
                className="text-xl sm:text-3xl font-bold text-[#FAF4EB] leading-snug"
                style={{ textWrap: 'balance' }}
              >
                {activeMoment.headline}
              </h3>
              <p className="text-sm sm:text-base text-[#D7C5B3] leading-[1.75]">
                {activeMoment.description}
              </p>
            </div>

            <div className="lg:col-span-5 space-y-5 lg:border-l lg:border-[#FAF4EB]/12 lg:pl-8">
              <div>
                <p className="text-xs font-semibold text-[#D7C5B3]/80 mb-1">
                  추천 페어링 음료
                </p>
                <p className="text-sm sm:text-base font-semibold text-[#FAF4EB]">
                  {activeMoment.pairingDrink}
                </p>
              </div>
              <div className="pt-4 border-t border-[#FAF4EB]/10">
                <p className="text-xs font-semibold text-[#D7C5B3]/80 mb-1">
                  더 맛있게 즐기는 팁
                </p>
                <p className="text-sm text-[#D7C5B3] leading-relaxed">
                  {activeMoment.pairingTip}
                </p>
              </div>
              <div className="pt-4 border-t border-[#FAF4EB]/10">
                <p className="text-xs font-semibold text-[#D7C5B3]/80 mb-1">
                  핵심 포인트
                </p>
                <p className="text-sm font-semibold text-[#FBC02D]">
                  {activeMoment.benefitPoint}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 sm:mt-16 text-center">
          <a
            href="#stores"
            className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 text-sm sm:text-base font-semibold text-white bg-[#C82A2D] hover:bg-[#AE2225] rounded-lg transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FBC02D]"
          >
            <span>11월 24일 판매처 바로 확인하기</span>
            <ArrowDown className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
