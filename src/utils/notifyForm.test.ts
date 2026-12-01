import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatKoreanPhone,
  validateNotifyInput,
  maskKoreanPhone,
  createReservation,
  filterStoresByCategory,
} from './notifyForm';

test('formatKoreanPhone formats 11 digits with hyphens', () => {
  assert.equal(formatKoreanPhone('01012345678'), '010-1234-5678');
  assert.equal(formatKoreanPhone('010-1234-5678'), '010-1234-5678');
  assert.equal(formatKoreanPhone('010123'), '010-123');
});

test('validateNotifyInput rejects empty and malformed phone numbers', () => {
  const emptyResult = validateNotifyInput({
    phone: '',
    channel: 'convenience',
    agreed: true,
  });
  assert.equal(emptyResult.phone, '휴대폰 번호를 입력해주세요.');
  assert.equal(emptyResult.agreed, undefined);

  const invalidResult = validateNotifyInput({
    phone: '010-123',
    channel: 'online',
    agreed: false,
  });
  assert.equal(
    invalidResult.phone,
    '올바른 휴대폰 번호 형식(010-0000-0000)으로 입력해주세요.',
  );
  assert.equal(invalidResult.agreed, '출시 알림 문자 수신 동의가 필요합니다.');
});

test('validateNotifyInput accepts valid Korean mobile input with consent', () => {
  const result = validateNotifyInput({
    phone: '010-9876-5432',
    channel: 'mart',
    agreed: true,
  });
  assert.deepEqual(result, {});
});

test('maskKoreanPhone masks middle digits cleanly', () => {
  assert.equal(maskKoreanPhone('01012345678'), '010-****-5678');
});

test('createReservation returns structured launch alert record', () => {
  const res = createReservation(
    { phone: '01055557777', channel: 'online', agreed: true },
    new Date('2026-11-20T00:00:00.000Z'),
  );
  assert.equal(res.phone, '010-5555-7777');
  assert.equal(res.maskedPhone, '010-****-7777');
  assert.equal(res.channel, 'online');
  assert.equal(res.releaseDateLabel, '2026년 11월 24일(화) 오전 9시');
});

test('filterStoresByCategory filters offline and online stores accurately', () => {
  const sample = [
    { id: 'cu', category: 'convenience' as const },
    { id: 'emart', category: 'mart' as const },
    { id: 'coupang', category: 'online' as const },
  ];
  assert.equal(filterStoresByCategory(sample, 'all').length, 3);
  assert.equal(filterStoresByCategory(sample, 'offline').length, 2);
  assert.equal(filterStoresByCategory(sample, 'online').length, 1);
  assert.equal(filterStoresByCategory(sample, 'online')[0].id, 'coupang');
});
