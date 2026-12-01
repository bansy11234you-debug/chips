import {
  BOTTOM_MARQUEE_QUOTES,
  CHARACTER_BADGE_ASSET,
  TOP_MARQUEE_QUOTES,
} from '../data/campaignData';
import { ResilientImage } from './ResilientImage';

function MarqueeTrack({ quotes }: { quotes: string[] }) {
  const repeated = [...quotes, ...quotes, ...quotes, ...quotes];
  return (
    <div className="flex items-center shrink-0">
      {repeated.map((quote, idx) => (
        <span
          key={`${quote}-${idx}`}
          className="inline-flex items-center whitespace-nowrap text-base sm:text-xl font-semibold tracking-tight text-[#EBDCCB]"
        >
          <span className="px-5 sm:px-7">“{quote}”</span>
          <span aria-hidden="true" className="text-[#FBC02D]/60 font-normal">
            ·
          </span>
        </span>
      ))}
    </div>
  );
}

export function WishlistMarqueeSection() {
  return (
    <section
      id="wishlist"
      aria-labelledby="wishlist-heading"
      className="py-20 sm:py-28 bg-[#22140B] border-y border-[#FAF4EB]/10 overflow-hidden"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 mb-10 text-center">
        <p className="text-xs sm:text-sm font-semibold tracking-wider text-[#FBC02D] mb-2">
          팬들의 염원
        </p>
        <h2
          id="wishlist-heading"
          className="text-2xl sm:text-3xl font-bold tracking-tight text-[#FAF4EB]"
          style={{ textWrap: 'balance' }}
        >
          기다림이 현실이 된 순간
        </h2>
      </div>

      <div className="marquee-wrapper space-y-8 sm:space-y-10">
        {/* Top Rolling Ticker: Leftward */}
        <div
          aria-label="팬들의 재출시 요청 메시지 상단 티커"
          className="w-full overflow-hidden border-y border-[#FAF4EB]/10 bg-[#2C1A0E]/80 py-4"
        >
          <div className="animate-marquee-left">
            <MarqueeTrack quotes={TOP_MARQUEE_QUOTES} />
            <MarqueeTrack quotes={TOP_MARQUEE_QUOTES} />
          </div>
        </div>

        {/* Center Fixed Core Record */}
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 text-center">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-0 md:divide-x md:divide-[#FAF4EB]/15 items-center py-6 sm:py-8 border-y border-[#FBC02D]/25">
            <div className="px-4 sm:px-6">
              <p className="text-sm font-medium text-[#D7C5B3] mb-2">
                팬들의 재출시 요청
              </p>
              <p className="font-num text-3xl sm:text-4xl lg:text-[2.5rem] font-extrabold tracking-tight text-[#FBC02D] whitespace-nowrap">
                1,000건 돌파
              </p>
            </div>
            <div className="px-4 sm:px-6">
              <p className="text-sm font-medium text-[#D7C5B3] mb-2">
                출시 6개월 만에 판매 기록
              </p>
              <p className="font-num text-2xl sm:text-4xl lg:text-[2.35rem] font-extrabold tracking-tight text-[#FAF4EB]">
                신화 <span className="text-[#C82A2D]">1,000만 봉</span> 판매의 귀환
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Rolling Ticker: Rightward (opposite direction) */}
        <div
          aria-label="팬들의 재출시 기대 메시지 하단 티커"
          className="w-full overflow-hidden border-y border-[#FAF4EB]/10 bg-[#2C1A0E]/80 py-4"
        >
          <div className="animate-marquee-right">
            <MarqueeTrack quotes={BOTTOM_MARQUEE_QUOTES} />
            <MarqueeTrack quotes={BOTTOM_MARQUEE_QUOTES} />
          </div>
        </div>
      </div>

      {/* Nostalgic Character Circular Sticker Badge + Thank-You Copy */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 mt-14 sm:mt-16">
        <div className="flex flex-col sm:flex-row items-center justify-center gap-6 sm:gap-8 text-center sm:text-left">
          <div className="relative w-32 h-32 sm:w-36 sm:h-36 shrink-0 rounded-full overflow-hidden bg-[#FFF3C4] ring-2 ring-[#FBC02D]/70 shadow-xl">
            <ResilientImage
              src={CHARACTER_BADGE_ASSET.src}
              alt={CHARACTER_BADGE_ASSET.alt}
              fallbackLabel="스윙칩 간장치킨맛 캐릭터 배지"
              className="w-full h-full object-cover scale-[1.03]"
            />
          </div>
          <div className="max-w-md space-y-2">
            <p className="text-base sm:text-lg font-bold text-[#FAF4EB]">
              기다려 주신 모든 팬분들께 진심으로 감사드립니다.
            </p>
            <p className="text-sm sm:text-base text-[#D7C5B3] leading-relaxed">
              여러분이 남긴 한 마디 한 마디가 스윙칩 간장치킨맛을 다시 세상으로 불러냈습니다.
              그때 그 맛 그대로, 더 깊어진 풍미로 보답합니다.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
