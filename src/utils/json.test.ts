import { errorSnippet, JsonError, readJson, writeJson } from './json';

const tokensOf = (text: string) => {
  const result = readJson(text);
  if (!result.ok) throw new Error(result.message);
  return result.tokens;
};
const errorOf = (text: string) => readJson(text) as JsonError;

const SAMPLE = { a: [1, -2.5, { b: null }], empty: {}, none: [], 'q"\\\n': 'é \u2713', t: true, nested: [[[]], [{}]] };

test('output matches JSON.stringify for formatting and minifying', () => {
  const tokens = tokensOf(JSON.stringify(SAMPLE));
  expect(writeJson(tokens, '  ')).toBe(JSON.stringify(SAMPLE, null, 2));
  expect(writeJson(tokens, '\t')).toBe(JSON.stringify(SAMPLE, null, '\t'));
  expect(writeJson(tokensOf(JSON.stringify(SAMPLE, null, 4)), '')).toBe(JSON.stringify(SAMPLE));
});

test('numbers and escapes stay exactly as written', () => {
  const text = '[12345678901234567890,1.0,1e5,"\\u00e9"]';
  expect(writeJson(tokensOf(text), '')).toBe(text);
});

test.each([
  ['{"a": 1,}', 1, 8, /trailing comma/],
  ['[1,\n 2,\n]', 2, 3, /trailing comma/],
  ["{'a': 1}", 1, 2, /double quotes/],
  ['{a: 1}', 1, 2, /Property names/],
  ['{"a" 1}', 1, 6, /colon/],
  ['{"a": }', 1, 7, /Expected a value/],
  ['[1 2]', 1, 4, /comma/],
  ['[1, 2', 1, 1, /never closed/],
  ['[1}', 1, 3, /Expected ]/],
  [']', 1, 1, /no matching/],
  ['{} {}', 1, 4, /extra content/],
  ['[01]', 1, 2, /not a valid JSON number/],
  ['[undefined]', 1, 2, /undefined is not valid/],
  ['{\n  "a": "x\n}', 2, 8, /closing quote/],
  ['["\\q"]', 1, 3, /backslash/],
  ['// hi\n{}', 1, 1, /comments/],
])('%j reports line %d, column %d', (text, line, column, message) => {
  expect(errorOf(text)).toMatchObject({ ok: false, line, column, message: expect.stringMatching(message) });
});

/** Any single edit of valid JSON must be accepted or rejected exactly as JSON.parse does. */
test('agrees with JSON.parse on thousands of damaged inputs', () => {
  const source = '{"a":[1,-2.5e3,{"b":null}],"c":"x\\n\\u00e9","d":{},"e":[true,false]}';
  const inserts = ['', ',', ':', '"', '{', '}', '[', ']', '0', '-', '.', 'e', '\\', ' ', '\n', 't', "'"];
  const mismatches: string[] = [];
  for (let i = 0; i <= source.length; i++) {
    for (const insert of inserts) {
      for (const removed of [0, 1]) {
        const text = source.slice(0, i) + insert + source.slice(i + removed);
        let isValid = true;
        try { JSON.parse(text); } catch { isValid = false; }
        if (readJson(text).ok !== isValid) mismatches.push(text);
      }
    }
  }
  expect(mismatches).toEqual([]);
});

test('very deep nesting does not overflow the stack', () => {
  const text = '['.repeat(50000) + ']'.repeat(50000);
  expect(writeJson(tokensOf(text), '')).toBe(text);
});

test('the snippet marks the error, including on long lines', () => {
  const short = '{\n  "a": 1,\n}';
  expect(errorSnippet(short, errorOf(short))).toBe('2 |   "a": 1,\n            ^');
  const long = `["${'x'.repeat(200)}", oops]`;
  const [line, marker] = errorSnippet(long, errorOf(long)).split('\n');
  expect(line.slice(marker.indexOf('^'))).toBe('oops]');
});
