import { ASCII_TABLE, describeChar, parseCode } from './charCodes';
import { getTextStats, readingTime } from './textStats';
import { detectUnit, fromDateInput, parseTimestamp, relativeTime, toDateInput, toTimestamp } from './timestamp';

describe('text counter', () => {
  test('counts ordinary text', () => {
    expect(getTextStats("Hello, world! It's a well-known test.\n\nVersion 3.14 is out - yes.")).toEqual({
      characters: 65, charactersNoSpaces: 53, words: 11, sentences: 3, lines: 3, paragraphs: 2, bytes: 65,
    });
  });
  test('empty text is all zeros', () => {
    expect(new Set(Object.values(getTextStats('')))).toEqual(new Set([0]));
    expect(getTextStats('   ')).toMatchObject({ characters: 3, charactersNoSpaces: 0, words: 0 });
  });
  test('emoji and accents count once, and bytes are real', () => {
    expect(getTextStats('👨‍👩‍👧 é')).toMatchObject({ characters: 3, bytes: 21, words: 1 });
  });
  test('words are found in scripts without spaces', () => {
    expect(getTextStats('今日は良い天気です').words).toBeGreaterThan(2);
  });
  test('reading time', () => {
    expect([0, 10, 225, 900].map(readingTime)).toEqual(['0 min', 'Under 1 min', '1 min', '4 min']);
  });
});

describe('character codes', () => {
  test('A in every form', () => {
    expect(describeChar(65)).toMatchObject({
      symbol: 'A', name: 'Uppercase A', decimal: '65', hex: '41', octal: '101', binary: '01000001', html: '&#65;', unicode: 'U+0041', utf8: '41', escape: '\\x41',
    });
  });
  test('control, reserved and emoji characters', () => {
    expect(describeChar(10)).toMatchObject({ symbol: 'LF', name: 'Line feed', isControl: true });
    expect(describeChar(0).html).toBe('');
    expect(describeChar(38).html).toBe('&amp;');
    expect(describeChar(0x1f600)).toMatchObject({ symbol: '😀', utf8: 'F0 9F 98 80', escape: '\\u{1F600}' });
  });
  test('the table is complete and every row is named', () => {
    expect(ASCII_TABLE).toHaveLength(128);
    expect(ASCII_TABLE.filter(c => !c.name || !c.symbol)).toEqual([]);
    expect(ASCII_TABLE.filter(c => c.isControl)).toHaveLength(33);
  });
  test.each([['65', 65], ['0x41', 65], ['U+0041', 65], ['\\x41', 65], ['0b1000001', 65], ['0', 0], ['U+D800', null], ['1114112', null], ['4G', null], ['-1', null]])(
    'reads code %s', (text, code) => expect(parseCode(text as string)).toBe(code),
  );
});

describe('timestamps', () => {
  const NEW_YEAR = 1767225600000;
  test.each([['1767225600', 'seconds'], ['1767225600000', 'milliseconds'], ['1767225600000000', 'microseconds'], ['1767225600000000000', 'nanoseconds']])(
    '%s is detected as %s', (text, unit) => {
      expect(parseTimestamp(text, 'auto')).toEqual({ state: 'date', ms: NEW_YEAR, unit });
      expect(toTimestamp(NEW_YEAR, unit as any)).toBe(text);
    },
  );
  test('negative, fractional and small values', () => {
    expect(parseTimestamp('-1', 'auto')).toMatchObject({ ms: -1000 });
    expect(parseTimestamp('1.5', 'auto')).toMatchObject({ ms: 1500 });
    expect(parseTimestamp('1000', 'milliseconds')).toMatchObject({ ms: 1000 });
    expect(detectUnit(0)).toBe('seconds');
  });
  test('empty and bad input', () => {
    expect(parseTimestamp(' ', 'auto').state).toBe('empty');
    ['abc', '1e9', '99999999999999999999999999'].forEach(t => expect(parseTimestamp(t, 'auto').state).toBe('invalid'));
  });
  test('date box round trips in both zones', () => {
    expect(toDateInput(NEW_YEAR, 'utc')).toBe('2026-01-01T00:00:00');
    expect(fromDateInput('2026-01-01T00:00', 'utc')).toBe(NEW_YEAR);
    expect(fromDateInput(toDateInput(NEW_YEAR, 'local'), 'local')).toBe(NEW_YEAR);
    // A year still being typed must not jump to the 1900s.
    expect(toDateInput(fromDateInput('0020-05-06T07:08:09', 'utc')!, 'utc')).toBe('0020-05-06T07:08:09');
    expect(fromDateInput('', 'utc')).toBeNull();
  });
  test('relative time', () => {
    expect(relativeTime(NEW_YEAR - 300000, NEW_YEAR, 'en')).toBe('5 minutes ago');
    expect(relativeTime(NEW_YEAR + 86400000 * 3, NEW_YEAR, 'en')).toBe('in 3 days');
    expect(relativeTime(NEW_YEAR, NEW_YEAR, 'en')).toBe('now');
  });
});
