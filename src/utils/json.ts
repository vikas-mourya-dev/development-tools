export interface JsonError {
  ok: false;
  message: string;
  index: number;
  line: number;
  column: number;
}
export type JsonResult = { ok: true; tokens: string[] } | JsonError;

type Expected = 'value' | 'firstItem' | 'key' | 'firstKey' | 'colon' | 'commaOrEnd' | 'nothing';

const ESCAPES = '"\\/bfnrt';
const LITERALS = ['true', 'false', 'null'];

class Problem {
  constructor(public message: string, public index: number) {}
}

/** Returns the index just after the string that opens at `start`. */
function endOfString(text: string, start: number): number {
  for (let i = start + 1; i < text.length; i++) {
    const c = text[i];
    if (c === '"') return i + 1;
    if (c === '\n' || c === '\r') throw new Problem('This text is missing its closing quote', start);
    if (c < ' ') throw new Problem('Tabs and control characters inside text must be escaped, such as \\t', i);
    if (c !== '\\') continue;
    const next = text[i + 1];
    if (next === 'u') {
      if (!/^[\da-f]{4}$/i.test(text.slice(i + 2, i + 6))) throw new Problem('\\u needs four hex digits after it', i);
      i += 5;
    } else if (next !== undefined && ESCAPES.includes(next)) i++;
    else throw new Problem('This backslash does not start a valid escape. Use \\\\ for a plain backslash', i);
  }
  throw new Problem('This text is missing its closing quote', start);
}

/** Reads a number or a word such as true. */
function readWord(text: string, start: number): string {
  let end = start;
  while (end < text.length && /[\w$.+-]/.test(text[end])) end++;
  return text.slice(start, end);
}

function unexpected(c: string, expected: Expected, index: number): Problem {
  if (c === '/') return new Problem('JSON does not allow comments', index);
  if (c === "'") return new Problem('Use double quotes instead of single quotes', index);
  if (expected === 'nothing') return new Problem('There is extra content after the end of the JSON', index);
  if (expected === 'colon') return new Problem('Expected a colon after the property name', index);
  if (expected === 'commaOrEnd') return new Problem('Expected a comma or a closing bracket', index);
  if (expected === 'key' || expected === 'firstKey') return new Problem('Property names must be in double quotes', index);
  return new Problem('Expected a value here', index);
}

/**
 * Checks JSON and splits it into tokens, keeping every number and string as
 * written. JSON.parse would change large numbers and does not reliably say
 * where an error is.
 */
export function readJson(text: string): JsonResult {
  const tokens: string[] = [];
  const open: { bracket: string; index: number }[] = [];
  let expected = 'value' as Expected;
  let lastComma = -1;
  let i = text[0] === '\uFEFF' ? 1 : 0;

  try {
    while (i < text.length) {
      const c = text[i];
      if (c === ' ' || c === '\n' || c === '\r' || c === '\t') { i++; continue; }

      const wantsValue: boolean = expected === 'value' || expected === 'firstItem';
      const wantsKey: boolean = expected === 'key' || expected === 'firstKey';
      let token = c;

      if (c === '}' || c === ']') {
        const top = open[open.length - 1];
        if (!top) throw new Problem(`This ${c} has no matching opening bracket`, i);
        if ((top.bracket === '{') !== (c === '}')) throw new Problem(`Expected ${top.bracket === '{' ? '}' : ']'} but found ${c}`, i);
        if (tokens[tokens.length - 1] === ',') throw new Problem('Remove this trailing comma', lastComma);
        if (expected === 'colon' || expected === 'value') throw unexpected(c, expected, i);
        open.pop();
        expected = open.length ? 'commaOrEnd' : 'nothing';
      } else if (c === ',' && expected === 'commaOrEnd') {
        lastComma = i;
        expected = open[open.length - 1].bracket === '{' ? 'key' : 'value';
      } else if (c === ':' && expected === 'colon') {
        expected = 'value';
      } else if ((c === '{' || c === '[') && wantsValue) {
        open.push({ bracket: c, index: i });
        expected = c === '{' ? 'firstKey' : 'firstItem';
      } else if (c === '"' && (wantsValue || wantsKey)) {
        token = text.slice(i, endOfString(text, i));
        expected = wantsKey ? 'colon' : open.length ? 'commaOrEnd' : 'nothing';
      } else if (wantsValue && /[\w$.+-]/.test(c)) {
        token = readWord(text, i);
        if (/^[\d.+-]/.test(token)) {
          if (!/^-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?$/.test(token)) throw new Problem(`${token} is not a valid JSON number`, i);
        } else if (!LITERALS.includes(token)) {
          throw new Problem(`${token} is not valid here. Text must be in double quotes`, i);
        }
        expected = open.length ? 'commaOrEnd' : 'nothing';
      } else {
        throw unexpected(c, expected, i);
      }
      tokens.push(token);
      i += token.length;
    }
    if (expected !== 'nothing') {
      const top = open[open.length - 1];
      throw top ? new Problem(`This ${top.bracket} is never closed`, top.index) : new Problem('Expected a value here', text.length);
    }
    return { ok: true, tokens };
  } catch (e) {
    if (!(e instanceof Problem)) throw e;
    const before = text.slice(0, e.index).split('\n');
    return { ok: false, message: e.message, index: e.index, line: before.length, column: before[before.length - 1].length + 1 };
  }
}

/** Writes tokens back out. An empty indent gives the shortest form. */
export function writeJson(tokens: string[], indent: string): string {
  if (!indent) return tokens.join('');
  const out: string[] = [];
  let depth = 0;
  const newLine = () => `\n${indent.repeat(depth)}`;
  tokens.forEach((token, i) => {
    const isOpen = token === '{' || token === '[';
    const isClose = token === '}' || token === ']';
    const previous = tokens[i - 1];
    if (isClose) {
      depth--;
      if (previous !== '{' && previous !== '[') out.push(newLine());
    } else if (previous === '{' || previous === '[' || previous === ',') out.push(newLine());
    if (isOpen) depth++;
    out.push(token === ':' ? ': ' : token);
  });
  return out.join('');
}

/** The part of the failing line around the error, with a marker beneath it. */
export function errorSnippet(text: string, error: JsonError): string {
  const line = text.split('\n')[error.line - 1].replace(/\t/g, ' ').replace(/\r/g, '');
  const start = Math.max(0, error.column - 1 - 24);
  const prefix = `${error.line} | ${start > 0 ? '…' : ''}`;
  return `${prefix}${line.slice(start, start + 48)}\n${' '.repeat(prefix.length + error.column - 1 - start)}^`;
}
