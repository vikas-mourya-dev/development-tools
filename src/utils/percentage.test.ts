import {
  applyPercent, Calculation, findOriginal, parseNumber, percentChange, percentOf, roundTo, toPlainString, whatPercent,
} from './percentage';

/** The value as displayed at the most precise setting. */
const shown = (calculation: Calculation) => {
  if (!calculation.ok) throw new Error(calculation.error);
  return roundTo(calculation.value, 6);
};

test('percent of a number', () => {
  expect(shown(percentOf(15, 200))).toBe(30);
  expect(shown(percentOf(-15, 200))).toBe(-30);
});

test('what percent', () => expect(shown(whatPercent(30, 200))).toBe(15));

test.each([
  [80, 100, 25, 'increase'],
  [100, 80, -20, 'decrease'],
  [-50, -25, 50, 'increase'],
  [50, 50, 0, 'no change'],
] as const)('change from %d to %d is %d, %s', (from, to, value, direction) => {
  const change = percentChange(from, to);
  expect(change).toMatchObject({ ok: true, direction });
  expect(shown(change)).toBe(value);
});

test('plus and minus a percent, with the amount', () => {
  const plus = applyPercent(200, 10, 'plus');
  const minus = applyPercent(200, 10, 'minus');
  expect(shown(plus)).toBe(220);
  expect(shown(minus)).toBe(180);
  expect(plus).toMatchObject({ difference: 20 });
  expect(minus).toMatchObject({ difference: -20 });
});

test('find the original', () => expect(shown(findOriginal(30, 15))).toBe(200));

test('floating-point noise never shows', () => {
  expect(toPlainString(shown(percentOf(0.1, 0.3)))).toBe('0.0003');
  expect(toPlainString(roundTo(0.1 + 0.2, 6))).toBe('0.3');
  expect(shown(percentChange(0.1, 0.3))).toBe(200);
  expect(shown(applyPercent(1.1, 10, 'plus'))).toBe(1.21);
});

test.each([
  ['change from 0', percentChange(0, 10)],
  ['percent of 0', whatPercent(10, 0)],
  ['0% of what number', findOriginal(10, 0)],
  ['a result beyond the number range', percentOf(1e308, 1e308)],
])('%s is an error', (_, calculation) => expect(calculation.ok).toBe(false));

test('rounding is correct for halves, negatives and zero', () => {
  expect(roundTo(1.005, 2)).toBe(1.01);
  expect(roundTo(-1.005, 2)).toBe(-1.01);
  expect(roundTo(2.5, 0)).toBe(3);
  expect(Object.is(roundTo(-0.001, 2), 0)).toBe(true);
});

test('plain strings never use an exponent', () => {
  expect(toPlainString(1234567.5)).toBe('1234567.5');
  expect(toPlainString(-1.5e21)).toBe('-1500000000000000000000');
  expect(toPlainString(1.5e-7)).toBe('0.00000015');
});

test.each([
  ['12.5', '.', 12.5], ['-.5', '.', -0.5], ['7.', '.', 7], ['1,234.5', '.', 1234.5], ['1,00,000', '.', 100000],
  ['12,5', ',', 12.5], ['1.234,5', ',', 1234.5], ['12.5', ',', 12.5], ['0.125', ',', 0.125],
] as const)('reads "%s" with "%s" as the decimal mark', (text, decimal, value) => {
  expect(parseNumber(text, decimal)).toEqual({ state: 'number', value });
});

test('unfinished input is empty and other text is invalid', () => {
  ['', ' ', '-', '.', '-.'].forEach(text => expect(parseNumber(text).state).toBe('empty'));
  ['abc', '1,5', '1.2.3', '1e5', '5%'].forEach(text => expect(parseNumber(text).state).toBe('invalid'));
});
