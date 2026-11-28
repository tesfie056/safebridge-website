const TOLL_FREE_AND_PREMIUM = new Set([
  "800",
  "833",
  "844",
  "855",
  "866",
  "877",
  "888",
  "900",
  "976",
]);

/**
 * Parse a United States mobile number to E.164.
 * Returns null when the value is not a 10-digit NANP number we can accept.
 */
export function parseUsPhone(input: string): string | null {
  const digits = input.replace(/\D/g, "");
  let national = digits;
  if (national.length === 11 && national.startsWith("1")) {
    national = national.slice(1);
  }
  if (national.length !== 10) return null;

  const area = national.slice(0, 3);
  const exchange = national.slice(3, 6);
  if (!/^[2-9]\d{2}$/.test(area) || !/^[2-9]\d{2}$/.test(exchange)) return null;
  if (/^[2-9]11$/.test(area) || /^[2-9]11$/.test(exchange)) return null;
  if (TOLL_FREE_AND_PREMIUM.has(area)) return null;

  return `+1${national}`;
}
