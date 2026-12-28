export type Calculation<Extra = {}> = ({ ok: true; value: number } & Extra) | { ok: false; error: string };
export type Direction = 'increase' | 'decrease' | 'no change';

function result<Extra>(value: number, extra: Extra): Calculation<Extra> {
  return Number.isFinite(value)
    ? { ok: true, value, ...extra }
    : { ok: false, error: 'The result is too large to show' };
}

/** What is `percent`% of `number`? */
export function percentOf(percent: number, number: number): Calculation {
  return result((percent / 100) * number, {});
}

/** `part` is what percent of `whole`? */
export function whatPercent(part: number, whole: number): Calculation {
  if (whole === 0) return { ok: false, error: "The second number can't be 0" };
  return result((part / whole) * 100, {});
}

/** Signed change from `from` to `to`, relative to the size of `from`. */
export function percentChange(from: number, to: number): Calculation<{ direction: Direction }> {
  if (from === 0) return { ok: false, error: "The starting value can't be 0" };
  const direction = to > from ? 'increase' : to < from ? 'decrease' : 'no change';
  return result(((to - from) / Math.abs(from)) * 100, { direction });
}

/** Adds or subtracts `percent`% of `number`. `difference` is the signed amount applied. */
export function applyPercent(number: number, percent: number, operation: 'plus' | 'minus'): Calculation<{ difference: number }> {
  const sign = operation === 'plus' ? 1 : -1;
  return result(number * (1 + (sign * percent) / 100), { difference: sign * number * (percent / 100) });
}

/** `part` is `percent`% of what number? */
export function findOriginal(part: number, percent: number): Calculation {
  if (percent === 0) return { ok: false, error: "The percentage can't be 0" };
  return result(part / (percent / 100), {});
}

/** Moves the decimal point using text, which avoids the error of multiplying by 10. */
function shift(value: number, places: number): number {
  const [digits, exponent = '0'] = String(value).split('e');
  return Number(`${digits}e${Number(exponent) + places}`);
}

/**
 * Rounds a finished result for display or copy, halves away from zero. Doubles
 * are exact to 15 digits, so dropping the rest first removes noise like
 * 0.30000000000000004.
 */
export function roundTo(value: number, decimals: number): number {
  const clean = Number(value.toPrecision(15));
  const scaled = shift(Math.abs(clean), decimals);
  if (!Number.isFinite(scaled)) return clean;
  // `|| 0` turns -0 into 0.
  return Math.sign(clean) * shift(Math.round(scaled), -decimals) || 0;
}

/** Plain digits for the clipboard: no separators and no exponent. */
export function toPlainString(value: number): string {
  const [digits, exponent] = String(value).split('e');
  if (!exponent) return digits;
  const [whole, fraction = ''] = digits.replace('-', '').split('.');
  const places = Number(exponent);
  const plain = places < 0
    ? `0.${'0'.repeat(-places - 1)}${whole}${fraction}`
    : `${whole}${fraction.padEnd(places, '0')}`;
  return (value < 0 ? '-' : '') + plain;
}

export type ParsedNumber = { state: 'empty' } | { state: 'invalid' } | { state: 'number'; value: number };

/**
 * Reads typed or pasted text. Accepts thousands separators when they are placed
 * correctly, and treats a lone sign or decimal point as still being typed.
 */
export function parseNumber(text: string, decimal: '.' | ',' = '.'): ParsedNumber {
  let s = text.replace(/[\s'’]/g, '').replace('−', '-');
  if (/^[+-]?[.,]?$/.test(s)) return { state: 'empty' };

  const group = decimal === '.' ? ',' : '.';
  const grouped = new RegExp(`^[+-]?[1-9]\\d{0,2}(\\${group}\\d{2,3})*\\${group}\\d{3}(\\${decimal}\\d*)?$`);
  if (grouped.test(s)) s = s.split(group).join('');
  // In comma locales a point that cannot be a separator is still a decimal point.
  if (decimal === ',') s = s.replace(',', '.');

  if (!/^[+-]?(\d+\.?\d*|\.\d+)$/.test(s)) return { state: 'invalid' };
  const value = Number(s);
  return Number.isFinite(value) ? { state: 'number', value } : { state: 'invalid' };
}
