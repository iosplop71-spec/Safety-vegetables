const DIGITS = /\D/g;

/** Normalize a Cambodia-first phone number to E.164. Default country code +855. */
export function toE164(input: string, defaultCountry = '855'): string {
  const trimmed = input.trim();
  const digits = trimmed.replace(DIGITS, '');
  if (!digits) return '';
  if (trimmed.startsWith('+')) return `+${digits}`;
  if (digits.startsWith(defaultCountry)) return `+${digits}`;
  if (digits.startsWith('0')) return `+${defaultCountry}${digits.slice(1)}`;
  return `+${defaultCountry}${digits}`;
}

export function looksLikePhone(input: string): boolean {
  const digits = input.replace(DIGITS, '');
  return digits.length >= 8 && digits.length <= 15;
}
