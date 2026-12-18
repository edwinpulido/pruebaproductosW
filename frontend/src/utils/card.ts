export type CardBrand = 'visa' | 'mastercard' | 'unknown';

export function detectCardBrand(number: string): CardBrand {
  const digits = number.replace(/\D/g, '');
  if (/^4/.test(digits)) return 'visa';
  // Mastercard: 51-55 or 2221-2720
  if (/^(5[1-5])/.test(digits)) return 'mastercard';
  const first4 = Number(digits.slice(0, 4));
  const first2 = Number(digits.slice(0, 2));
  if (digits.length >= 4 && first4 >= 2221 && first4 <= 2720) return 'mastercard';
  if (digits.length >= 2 && first2 >= 51 && first2 <= 55) return 'mastercard';
  return 'unknown';
}

export function luhnCheck(number: string): boolean {
  const digits = number.replace(/\D/g, '');
  if (digits.length < 13 || digits.length > 19) return false;
  let sum = 0;
  let shouldDouble = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = Number(digits[i]);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
}

export function formatCardNumber(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 19);
  return digits.replace(/(.{4})/g, '$1 ').trim();
}

export function isValidExpiry(month: string, year: string): boolean {
  const m = Number(month);
  let y = Number(year);
  if (!m || m < 1 || m > 12) return false;
  if (!year) return false;
  if (year.length === 2) y = 2000 + y;
  if (y < 2024 || y > 2100) return false;
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  if (y < currentYear) return false;
  if (y === currentYear && m < currentMonth) return false;
  return true;
}

export function formatMoney(cents: number): string {
  return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(cents / 100);
}

export function maskCard(number: string): string {
  const digits = number.replace(/\D/g, '');
  if (digits.length < 4) return '••••';
  return `•••• •••• •••• ${digits.slice(-4)}`;
}
