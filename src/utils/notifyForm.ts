export type PreferredChannel = 'convenience' | 'mart' | 'online';

export interface NotifyFormInput {
  phone: string;
  channel: PreferredChannel;
  agreed: boolean;
}

export interface NotifyReservation {
  id: string;
  phone: string;
  maskedPhone: string;
  channel: PreferredChannel;
  createdAt: string;
  releaseDateLabel: string;
}

export interface NotifyValidationErrors {
  phone?: string;
  agreed?: string;
}

export const STORAGE_KEY = 'orion_swingchip_soy_chicken_notify_v1';

export const CHANNEL_LABELS: Record<PreferredChannel, string> = {
  convenience: '가까운 편의점 구매',
  mart: '대형마트 장보기 구매',
  online: '온라인 공식몰 박스 구매',
};

/**
 * Normalizes digit input and formats Korean mobile numbers as 010-XXXX-XXXX.
 */
export function formatKoreanPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 3) {
    return digits;
  }
  if (digits.length <= 7) {
    return `${digits.slice(0, 3)}-${digits.slice(3)}`;
  }
  return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`;
}

/**
 * Validates Korean mobile number (010-XXXX-XXXX or 01[16789]-XXX(X)-XXXX) and consent.
 */
export function validateNotifyInput(input: NotifyFormInput): NotifyValidationErrors {
  const errors: NotifyValidationErrors = {};
  const digits = input.phone.replace(/\D/g, '');

  if (!digits) {
    errors.phone = '휴대폰 번호를 입력해주세요.';
  } else if (!/^01[016789]\d{7,8}$/.test(digits)) {
    errors.phone = '올바른 휴대폰 번호 형식(010-0000-0000)으로 입력해주세요.';
  }

  if (!input.agreed) {
    errors.agreed = '출시 알림 문자 수신 동의가 필요합니다.';
  }

  return errors;
}

/**
 * Masks the middle 4 digits of a formatted phone number for confirmation display.
 */
export function maskKoreanPhone(phone: string): string {
  const formatted = formatKoreanPhone(phone);
  const parts = formatted.split('-');
  if (parts.length !== 3) {
    return formatted;
  }
  return `${parts[0]}-${'*'.repeat(parts[1].length)}-${parts[2]}`;
}

export function createReservation(input: NotifyFormInput, now = new Date()): NotifyReservation {
  const formatted = formatKoreanPhone(input.phone);
  return {
    id: `REQ-${now.getTime()}`,
    phone: formatted,
    maskedPhone: maskKoreanPhone(formatted),
    channel: input.channel,
    createdAt: now.toISOString(),
    releaseDateLabel: '2026년 11월 24일(화) 오전 9시',
  };
}

export function filterStoresByCategory<T extends { category: 'convenience' | 'mart' | 'online' }>(
  stores: T[],
  filter: 'all' | 'offline' | 'online',
): T[] {
  if (filter === 'all') return stores;
  if (filter === 'offline') {
    return stores.filter((item) => item.category === 'convenience' || item.category === 'mart');
  }
  return stores.filter((item) => item.category === 'online');
}
