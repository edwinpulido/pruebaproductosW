import { detectCardBrand, formatCardNumber, formatMoney, isValidExpiry, luhnCheck, maskCard } from '../utils/card';

describe('card utils', () => {
  test('detects visa', () => {
    expect(detectCardBrand('4111111111111111')).toBe('visa');
  });

  test('detects mastercard', () => {
    expect(detectCardBrand('5105105105105100')).toBe('mastercard');
    expect(detectCardBrand('2221000000000009')).toBe('mastercard');
  });

  test('unknown brand', () => {
    expect(detectCardBrand('999999')).toBe('unknown');
  });

  test('formats card number', () => {
    expect(formatCardNumber('4111111111111111')).toBe('4111 1111 1111 1111');
  });

  test('luhn check', () => {
    expect(luhnCheck('4111111111111111')).toBe(true);
    expect(luhnCheck('4111111111111112')).toBe(false);
  });

  test('validates expiry', () => {
    expect(isValidExpiry('12', '29')).toBe(true);
    expect(isValidExpiry('01', '20')).toBe(false);
    expect(isValidExpiry('13', '29')).toBe(false);
  });

  test('formats money', () => {
    const out = formatMoney(150000);
    expect(out).toContain('1');
  });

  test('masks card', () => {
    expect(maskCard('4111111111111111')).toBe('•••• •••• •••• 1111');
  });
});
