import { ChevronDown } from 'lucide-react';
import { HERO_ASSET } from '../data/campaignData';
import { ResilientImage } from './ResilientImage';

export function HeroSection() {
  return (
    <section
      id="hero"
      aria-label="오리온 스윙칩 간장치킨맛 재출시 첫 화면"
      className="relative min-h-svh pt-20 pb-10 px-4 sm:px-6 flex flex-col items-center justify-between overflow-hidden bg-[radial-gradient(ellipse_at_50%_42%,_#4A2A16_0%,_#2C1A0E_52%,_#180D06_100%)]"
    >
      {/* Subtle studio ambient glow behind the product */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[42%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] sm:w-[640px] sm:h-[640px] rounded-full bg-[radial-gradient(circle,_rgba(251,192,45,0.14)_0%,_rgba(200,42,45,0.08)_38%,_transparent_72%)] blur-2xl"
      />

      {/* SVG clip path tracing the exact real snack bag silhouette to eliminate black cutout corners */}
      <svg aria-hidden="true" className="absolute w-0 h-0 overflow-hidden">
        <defs>
          <clipPath id="swingchip-bag-silhouette" clipPathUnits="objectBoundingBox">
            <path d="M 0.004 0.002 L 0.996 0.002 L 0.992 0.085 C 0.965 0.165, 0.935 0.245, 0.928 0.340 C 0.922 0.450, 0.922 0.620, 0.920 0.740 C 0.926 0.835, 0.958 0.915, 0.996 0.992 L 0.004 0.992 C 0.036 0.915, 0.068 0.835, 0.074 0.745 C 0.066 0.640, 0.056 0.545, 0.064 0.440 C 0.076 0.365, 0.088 0.335, 0.076 0.275 C 0.052 0.200, 0.022 0.135, 0.004 0.075 Z" />
          </clipPath>
        </defs>
      </svg>

      <div className="relative z-10 flex-1 w-full max-w-4xl mx-auto flex flex-col items-center justify-center text-center py-4 sm:py-6">
        <div className="relative w-full max-w-[280px] sm:max-w-[330px] lg:max-w-[365px] mb-3">
          {/* Grounded surface contact shadow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-3 left-1/2 -translate-x-1/2 w-[86%] h-9 rounded-full bg-black/75 blur-xl"
          />

          {/* Free-standing clipped product silhouette with soft bottom studio blend */}
          <div
            className="relative aspect-[746/1020] w-full"
            style={{
              filter: 'drop-shadow(0 26px 38px rgba(0, 0, 0, 0.72))',
            }}
          >
            <div
              className="relative w-full h-full overflow-hidden"
              style={{
                clipPath: 'url(#swingchip-bag-silhouette)',
              }}
            >
              <ResilientImage
                src={HERO_ASSET.src}
                alt={HERO_ASSET.alt}
                loading="eager"
                fallbackLabel="오리온 스윙칩 간장치킨맛 공식 패키지 사진 (AI 업스케일링)"
                className="w-full h-full object-contain scale-[1.005]"
              />
              {/* Soft vignette around bottom & outer edge so bright bottom studio table reflects warmly into dark wood */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,_rgba(24,13,6,0.92)_0%,_rgba(24,13,6,0.35)_7%,_transparent_16%),radial-gradient(ellipse_at_center,_transparent_68%,_rgba(24,13,6,0.38)_100%)]"
              />
            </div>
          </div>
        </div>

        <p className="mb-5 sm:mb-6 text-[11px] sm:text-xs text-[#D7C5B3]/75 leading-relaxed max-w-md">
          출처: 오리온 스윙칩 간장치킨맛 공식 제품 사진 (AI 업스케일링 보정, 작은 표기 글씨는 보정 과정에서 일부 뭉개짐)
        </p>

        <h1
          className="font-display font-black tracking-tight text-[#FAF4EB] leading-[1.18]"
          style={{
            fontSize: 'clamp(2.125rem, 4.4vw, 3.625rem)',
            textWrap: 'balance',
          }}
        >
          오리온 스윙칩 간장치킨맛 재출시
        </h1>
      </div>

      <a
        href="#wishlist"
        aria-label="팬들의 염원 섹션으로 스크롤"
        className="relative z-10 inline-flex items-center justify-center w-11 h-11 rounded-full border border-[#FAF4EB]/25 text-[#FAF4EB]/80 hover:text-[#FBC02D] hover:border-[#FBC02D]/70 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FBC02D]"
      >
        <ChevronDown className="w-5 h-5 animate-bounce" aria-hidden="true" />
      </a>
    </section>
  );
}
