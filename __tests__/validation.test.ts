import {
  formatCardNumber,
  formatExpiry,
  isCardNumber,
  isCvv,
  isEmail,
  isExpiry,
  isPhone,
} from '../src/utils/validation';

describe('form validation', () => {
  it('accepts a 16-digit card number with or without spaces, and Arabic digits', () => {
    expect(isCardNumber('4111111111111111')).toBe(true);
    expect(isCardNumber('4111 1111 1111 1111')).toBe(true);
    expect(isCardNumber('٤١١١١١١١١١١١١١١١')).toBe(true);
    expect(isCardNumber('4111 1111')).toBe(false);
    expect(formatCardNumber('4111111111111111')).toBe('4111 1111 1111 1111');
  });

  it('rejects an expired card and accepts a future one', () => {
    const now = new Date();
    const lastYear = String((now.getFullYear() - 1) % 100).padStart(2, '0');
    const nextYear = String((now.getFullYear() + 1) % 100).padStart(2, '0');
    expect(isExpiry(`12/${lastYear}`)).toBe(false);
    expect(isExpiry(`01/${nextYear}`)).toBe(true);
    expect(isExpiry('13/30')).toBe(false);
    expect(formatExpiry('1229')).toBe('12/29');
  });

  it('checks CVV, email and phone formats', () => {
    expect(isCvv('123')).toBe(true);
    expect(isCvv('12')).toBe(false);
    expect(isEmail('ziad@bue.edu.eg')).toBe(true);
    expect(isEmail('ziad@bue')).toBe(false);
    expect(isPhone('01012345678')).toBe(true);
    expect(isPhone('123')).toBe(false);
  });
});
