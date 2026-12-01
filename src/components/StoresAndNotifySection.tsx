import { FormEvent, useEffect, useState } from 'react';
import { CheckCircle2, ExternalLink } from 'lucide-react';
import { STORE_CHANNELS, StoreItem } from '../data/campaignData';
import {
  CHANNEL_LABELS,
  createReservation,
  filterStoresByCategory,
  formatKoreanPhone,
  NotifyReservation,
  NotifyValidationErrors,
  PreferredChannel,
  STORAGE_KEY,
  validateNotifyInput,
} from '../utils/notifyForm';

type StoreFilter = 'all' | 'offline' | 'online';

interface StoresAndNotifySectionProps {
  phoneInputRef: React.RefObject<HTMLInputElement | null>;
}

export function StoresAndNotifySection({
  phoneInputRef,
}: StoresAndNotifySectionProps) {
  const [storeFilter, setStoreFilter] = useState<StoreFilter>('all');
  const [selectedStoreId, setSelectedStoreId] = useState<string>('orion-mall');

  const [phone, setPhone] = useState('');
  const [channel, setChannel] = useState<PreferredChannel>('convenience');
  const [agreed, setAgreed] = useState(false);
  const [errors, setErrors] = useState<NotifyValidationErrors>({});
  const [reservation, setReservation] = useState<NotifyReservation | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as NotifyReservation;
        if (parsed && parsed.phone && parsed.channel) {
          setReservation(parsed);
        }
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const visibleStores = filterStoresByCategory(STORE_CHANNELS, storeFilter);
  const selectedStore: StoreItem =
    visibleStores.find((item) => item.id === selectedStoreId) ??
    visibleStores[0] ??
    STORE_CHANNELS[0];

  const handleFilterChange = (nextFilter: StoreFilter) => {
    setStoreFilter(nextFilter);
    const nextList = filterStoresByCategory(STORE_CHANNELS, nextFilter);
    if (nextList.length > 0 && !nextList.some((s) => s.id === selectedStoreId)) {
      setSelectedStoreId(nextList[0].id);
    }
  };

  const handlePhoneChange = (value: string) => {
    setPhone(formatKoreanPhone(value));
    if (errors.phone) {
      setErrors((prev) => ({ ...prev, phone: undefined }));
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validateNotifyInput({ phone, channel, agreed });
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const nextReservation = createReservation({ phone, channel, agreed });
    setReservation(nextReservation);
    setErrors({});
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextReservation));
    } catch {
      // Ignore storage errors
    }
  };

  const handleEditReservation = () => {
    if (reservation) {
      setPhone(reservation.phone);
      setChannel(reservation.channel);
      setAgreed(true);
    }
    setReservation(null);
  };

  const handleCancelReservation = () => {
    setReservation(null);
    setPhone('');
    setAgreed(false);
    setErrors({});
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <section
      id="stores"
      aria-labelledby="stores-heading"
      className="py-20 sm:py-28 px-4 sm:px-6 bg-[#2C1A0E] border-t border-[#FAF4EB]/10"
    >
      <div className="max-w-6xl mx-auto space-y-16">
        {/* Release Date Headline */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 border-b border-[#FAF4EB]/12">
          <div>
            <p className="text-xs sm:text-sm font-semibold tracking-wider text-[#FBC02D] mb-2">
              판매처 · 출시일
            </p>
            <h2
              id="stores-heading"
              className="text-2xl sm:text-4xl font-bold tracking-tight text-[#FAF4EB]"
              style={{ textWrap: 'balance' }}
            >
              전국 온·오프라인 동시 판매 개시
            </h2>
          </div>

          <div className="lg:text-right">
            <p className="text-xs font-medium text-[#D7C5B3] mb-1">
              정식 판매 개시일
            </p>
            <p className="font-num text-2xl sm:text-3xl font-extrabold text-[#FBC02D]">
              2026년 11월 24일(화)
            </p>
          </div>
        </div>

        {/* Store Directory */}
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-sm sm:text-base text-[#D7C5B3]">
              편의점·대형마트 단품 구매부터 온라인 공식 판매처 박스 단위 주문까지 확인하세요.
            </p>

            <div
              role="group"
              aria-label="판매처 구분 필터"
              className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#22140B] border border-[#FAF4EB]/10 self-start"
            >
              {(
                [
                  { key: 'all', label: '전체' },
                  { key: 'offline', label: '오프라인 매장' },
                  { key: 'online', label: '온라인 공식몰' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => handleFilterChange(tab.key)}
                  aria-pressed={storeFilter === tab.key}
                  className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FBC02D] ${
                    storeFilter === tab.key
                      ? 'bg-[#C82A2D] text-white'
                      : 'text-[#D7C5B3] hover:text-[#FAF4EB]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div
            data-testid="store-grid"
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4"
          >
            {visibleStores.map((store) => {
              const isSelected = store.id === selectedStore.id;
              return (
                <button
                  key={store.id}
                  type="button"
                  onClick={() => setSelectedStoreId(store.id)}
                  aria-pressed={isSelected}
                  className={`text-left p-4 sm:p-5 rounded-xl border transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FBC02D] ${
                    isSelected
                      ? 'bg-[#3A2213] border-[#FBC02D]/80'
                      : 'bg-[#22140B] border-[#FAF4EB]/10 hover:border-[#FAF4EB]/30'
                  }`}
                >
                  <p className="text-xs text-[#D7C5B3] mb-1.5">
                    {store.categoryLabel}
                  </p>
                  <p className="text-base sm:text-lg font-bold text-[#FAF4EB] mb-1">
                    {store.name}
                  </p>
                  <p className="text-xs text-[#FBC02D]/90 font-medium">
                    {store.purchaseType}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Active Store Guidance Bar */}
          <div
            data-testid="selected-store-detail"
            className="rounded-xl bg-[#22140B] border border-[#FAF4EB]/12 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs text-[#D7C5B3]">
                <span>{selectedStore.categoryLabel}</span>
                <span aria-hidden="true">·</span>
                <span>{selectedStore.purchaseType}</span>
              </div>
              <h3 className="text-lg font-bold text-[#FAF4EB]">
                {selectedStore.name} 입점 및 판매 안내
              </h3>
              <p className="text-sm text-[#D7C5B3]">
                {selectedStore.availabilityNote}
              </p>
            </div>

            <a
              href={selectedStore.officialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#2C1A0E] bg-[#FBC02D] hover:bg-[#E5AE24] rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <span>{selectedStore.name} 바로가기</span>
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* SMS Launch Notification Form */}
        <div
          id="notify-form"
          className="rounded-2xl bg-[#22140B] border border-[#FAF4EB]/14 p-6 sm:p-10"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-5 space-y-3">
              <p className="text-xs sm:text-sm font-semibold text-[#FBC02D]">
                출시 알림 문자(SMS) 신청
              </p>
              <h3
                className="text-2xl sm:text-3xl font-bold text-[#FAF4EB] leading-snug"
                style={{ textWrap: 'balance' }}
              >
                11월 24일 판매 오픈 소식을 가장 먼저 받아보세요
              </h3>
              <p className="text-sm sm:text-base text-[#D7C5B3] leading-relaxed">
                휴대폰 번호를 남겨주시면 정식 판매가 시작되는 2026년 11월 24일(화) 오전 9시에
                구매 링크와 입고 안내 문자를 보내드립니다.
              </p>
            </div>

            <div className="lg:col-span-7">
              {reservation ? (
                <div
                  data-testid="notify-confirmation"
                  role="status"
                  className="rounded-xl bg-[#2C1A0E] border border-[#FBC02D]/50 p-6 space-y-4"
                >
                  <div className="flex items-start gap-3">
                    <CheckCircle2
                      className="w-6 h-6 text-[#FBC02D] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div className="space-y-1">
                      <h4 className="text-lg font-bold text-[#FAF4EB]">
                        출시 알림 문자 신청이 완료되었습니다
                      </h4>
                      <p className="text-sm text-[#D7C5B3]">
                        {reservation.releaseDateLabel}에 안내 문자를 발송해 드립니다.
                      </p>
                    </div>
                  </div>

                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#FAF4EB]/10 text-sm">
                    <div>
                      <dt className="text-xs text-[#D7C5B3]">신청 번호</dt>
                      <dd className="font-num font-semibold text-[#FAF4EB] mt-0.5">
                        {reservation.maskedPhone}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#D7C5B3]">선호 구매 채널</dt>
                      <dd className="font-semibold text-[#FBC02D] mt-0.5">
                        {CHANNEL_LABELS[reservation.channel]}
                      </dd>
                    </div>
                  </dl>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={handleEditReservation}
                      className="px-4 py-2 text-xs sm:text-sm font-medium text-[#FAF4EB] border border-[#FAF4EB]/25 hover:border-[#FAF4EB]/60 rounded-lg transition-colors cursor-pointer"
                    >
                      신청 정보 수정
                    </button>
                    <button
                      type="button"
                      onClick={handleCancelReservation}
                      className="px-4 py-2 text-xs sm:text-sm font-medium text-[#D7C5B3] hover:text-white transition-colors cursor-pointer"
                    >
                      알림 신청 취소
                    </button>
                  </div>
                </div>
              ) : (
                <form noValidate onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <label
                      htmlFor="notify-phone"
                      className="block text-sm font-semibold text-[#FAF4EB] mb-2"
                    >
                      휴대폰 번호
                    </label>
                    <input
                      ref={phoneInputRef}
                      id="notify-phone"
                      name="phone"
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel"
                      placeholder="010-0000-0000"
                      value={phone}
                      onChange={(e) => handlePhoneChange(e.target.value)}
                      aria-invalid={Boolean(errors.phone)}
                      aria-describedby={errors.phone ? 'notify-phone-error' : undefined}
                      className="w-full px-4 py-3 rounded-lg bg-[#2C1A0E] border border-[#FAF4EB]/25 text-[#FAF4EB] placeholder:text-[#D7C5B3]/45 font-num focus:outline-none focus:border-[#FBC02D] focus:ring-1 focus:ring-[#FBC02D]"
                    />
                    {errors.phone && (
                      <p
                        id="notify-phone-error"
                        role="alert"
                        className="mt-2 text-xs sm:text-sm font-medium text-[#FF8A80]"
                      >
                        {errors.phone}
                      </p>
                    )}
                  </div>

                  <div>
                    <span className="block text-sm font-semibold text-[#FAF4EB] mb-2">
                      희망 구매 채널
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {(Object.keys(CHANNEL_LABELS) as PreferredChannel[]).map(
                        (key) => {
                          const active = channel === key;
                          return (
                            <button
                              key={key}
                              type="button"
                              onClick={() => setChannel(key)}
                              aria-pressed={active}
                              className={`px-3.5 py-2.5 text-xs sm:text-sm font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                                active
                                  ? 'bg-[#3A2213] border-[#FBC02D] text-[#FBC02D]'
                                  : 'bg-[#2C1A0E] border-[#FAF4EB]/15 text-[#D7C5B3] hover:border-[#FAF4EB]/35'
                              }`}
                            >
                              {CHANNEL_LABELS[key]}
                            </button>
                          );
                        },
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="flex items-start gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={agreed}
                        onChange={(e) => {
                          setAgreed(e.target.checked);
                          if (errors.agreed) {
                            setErrors((prev) => ({ ...prev, agreed: undefined }));
                          }
                        }}
                        className="mt-1 w-4 h-4 accent-[#C82A2D] rounded cursor-pointer"
                      />
                      <span className="text-xs sm:text-sm text-[#D7C5B3] leading-relaxed">
                        출시 알림 문자(SMS) 발송을 위한 휴대폰 번호 수집 및 이용에 동의합니다.
                        (2026년 11월 24일 발송 후 파기)
                      </span>
                    </label>
                    {errors.agreed && (
                      <p
                        role="alert"
                        className="mt-2 text-xs sm:text-sm font-medium text-[#FF8A80]"
                      >
                        {errors.agreed}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="w-full sm:w-auto px-8 py-3.5 text-sm sm:text-base font-semibold text-white bg-[#C82A2D] hover:bg-[#AE2225] active:scale-[0.99] rounded-lg transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FBC02D]"
                  >
                    출시 알림 신청하기
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
