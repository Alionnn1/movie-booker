export function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function isPhone(value: string): boolean {
  return /^\+?[0-9]{10,14}$/.test(value.replace(/\s/g, ''));
}

export function minLength(value: string, n: number): boolean {
  return value.length >= n;
}

export function toLatinDigits(value: string): string {
  return value
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06f0-\u06f9]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
}

export function onlyDigits(value: string): string {
  return toLatinDigits(value).replace(/[^0-9]/g, '');
}

export function formatCardNumber(value: string): string {
  return onlyDigits(value)
    .slice(0, 16)
    .replace(/(.{4})(?=.)/g, '$1 ');
}

export function formatExpiry(value: string): string {
  const digits = onlyDigits(value).slice(0, 4);
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
}

export function isCardNumber(value: string): boolean {
  return /^[0-9]{16}$/.test(onlyDigits(value));
}

export function isExpiry(value: string): boolean {
  const m = /^(0[1-9]|1[0-2])\/([0-9]{2})$/.exec(toLatinDigits(value).trim());
  if (!m) return false;
  const year = 2000 + Number(m[2]);
  const month = Number(m[1]);
  const now = new Date();
  return year > now.getFullYear() || (year === now.getFullYear() && month >= now.getMonth() + 1);
}

export function isCvv(value: string): boolean {
  return /^[0-9]{3,4}$/.test(toLatinDigits(value).trim());
}
