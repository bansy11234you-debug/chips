import { ArrowDown } from 'lucide-react';
import { FLAVOR_SECRETS } from '../data/campaignData';
import { ResilientImage } from './ResilientImage';
import { SwingChip3DViewer } from './SwingChip3DViewer';

export function FlavorSecretsSection() {
  return (
    <section
      id="secret"
      aria-labelledby="secret-heading"
      className="py-20 sm:py-28 px-4 sm:px-6 bg-[#2C1A0E]"
    >
      <div className="max-w-6xl mx-auto">
        <div className="max-w-2xl mb-14 sm:mb-20">
          <p className="text-xs sm:text-sm font-semibold tracking-wider text-[#FBC02D] mb-2">
            간장치킨맛의 비결
          </p>
          <h2
            id="secret-heading"
            className="text-2xl sm:text-4xl font-bold tracking-tight text-[#FAF4EB] leading-tight"
            style={{ textWrap: 'balance' }}
          >
            대체할 수 없었던 요리맛 스낵의 세 가지 이유
          </h2>
        </div>

        <div className="space-y-16 sm:space-y-24">
          {FLAVOR_SECRETS.map((secret, idx) => {
            const isImageRight = secret.imagePosition === 'right';
            return (
              <article
                key={secret.id}
                className={`grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center ${
                  idx > 0 ? 'pt-12 sm:pt-16 border-t border-[#FAF4EB]/10' : ''
                }`}
              >
                <div
                  className={`lg:col-span-6 ${
                    isImageRight ? 'lg:order-2' : 'lg:order-1'
                  }`}
                >
                  {secret.id === 'secret-2' ? (
                    <SwingChip3DViewer />
                  ) : (
                    <div className="aspect-[4/3] w-full rounded-2xl overflow-hidden bg-[#1D1008] ring-1 ring-[#FAF4EB]/10 shadow-[0_18px_45px_rgba(0,0,0,0.45)]">
                      <ResilientImage
                        src={secret.imageSrc}
                        alt={secret.imageAlt}
                        fallbackLabel={secret.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                </div>

                <div
                  className={`lg:col-span-6 space-y-4 sm:space-y-5 ${
                    isImageRight ? 'lg:order-1 lg:pr-4' : 'lg:order-2 lg:pl-4'
                  }`}
                >
                  <p className="font-num text-sm font-bold text-[#FBC02D]">
                    {secret.indexLabel}
                  </p>
                  <h3
                    className="text-2xl sm:text-3xl font-bold tracking-tight text-[#FAF4EB]"
                    style={{ textWrap: 'balance' }}
                  >
                    {secret.title}
                  </h3>
                  <p className="text-base sm:text-lg font-medium text-[#EBDCCB]">
                    {secret.subtitle}
                  </p>
                  <p className="text-sm sm:text-base text-[#D7C5B3] leading-[1.75]">
                    {secret.description}
                  </p>
                  <p className="pt-2 text-xs sm:text-sm text-[#D7C5B3]/90 border-t border-[#FAF4EB]/10">
                    {secret.highlightNote}
                  </p>
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-16 sm:mt-24 text-center">
          <a
            href="#moments"
            className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 text-sm sm:text-base font-semibold text-white bg-[#C82A2D] hover:bg-[#AE2225] rounded-lg transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FBC02D]"
          >
            <span>간장치킨맛, 이렇게 즐겨보세요</span>
            <ArrowDown className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
