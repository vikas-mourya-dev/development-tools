const CONTROL_NAMES: [string, string][] = [
  ['NUL', 'Null'], ['SOH', 'Start of heading'], ['STX', 'Start of text'], ['ETX', 'End of text'],
  ['EOT', 'End of transmission'], ['ENQ', 'Enquiry'], ['ACK', 'Acknowledge'], ['BEL', 'Bell'],
  ['BS', 'Backspace'], ['HT', 'Horizontal tab'], ['LF', 'Line feed'], ['VT', 'Vertical tab'],
  ['FF', 'Form feed'], ['CR', 'Carriage return'], ['SO', 'Shift out'], ['SI', 'Shift in'],
  ['DLE', 'Data link escape'], ['DC1', 'Device control 1'], ['DC2', 'Device control 2'], ['DC3', 'Device control 3'],
  ['DC4', 'Device control 4'], ['NAK', 'Negative acknowledge'], ['SYN', 'Synchronous idle'], ['ETB', 'End of transmission block'],
  ['CAN', 'Cancel'], ['EM', 'End of medium'], ['SUB', 'Substitute'], ['ESC', 'Escape'],
  ['FS', 'File separator'], ['GS', 'Group separator'], ['RS', 'Record separator'], ['US', 'Unit separator'],
];

const SYMBOL_NAMES: Record<string, string> = {
  ' ': 'Space', '!': 'Exclamation mark', '"': 'Double quote', '#': 'Number sign', $: 'Dollar sign', '%': 'Percent sign',
  '&': 'Ampersand', "'": 'Single quote', '(': 'Left parenthesis', ')': 'Right parenthesis', '*': 'Asterisk', '+': 'Plus sign',
  ',': 'Comma', '-': 'Hyphen', '.': 'Full stop', '/': 'Slash', ':': 'Colon', ';': 'Semicolon', '<': 'Less than', '=': 'Equals sign',
  '>': 'Greater than', '?': 'Question mark', '@': 'At sign', '[': 'Left square bracket', '\\': 'Backslash',
  ']': 'Right square bracket', '^': 'Caret', _: 'Underscore', '`': 'Backtick', '{': 'Left curly bracket', '|': 'Vertical bar',
  '}': 'Right curly bracket', '~': 'Tilde',
};

const HTML_NAMES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', '\u00A0': '&nbsp;' };

export interface CharInfo {
  code: number;
  /** The character, or its abbreviation when it cannot be seen, such as "LF". */
  symbol: string;
  name: string;
  isControl: boolean;
  decimal: string;
  hex: string;
  octal: string;
  binary: string;
  unicode: string;
  utf8: string;
  /** Empty for control characters, which HTML does not allow. */
  html: string;
  escape: string;
}

const upperHex = (n: number, length: number) => n.toString(16).toUpperCase().padStart(length, '0');

function nameOf(code: number, char: string): string {
  if (code < 32) return CONTROL_NAMES[code][1];
  if (code === 127) return 'Delete';
  if (code < 128) {
    if (/\d/.test(char)) return `Digit ${char}`;
    if (/[A-Z]/.test(char)) return `Uppercase ${char}`;
    if (/[a-z]/.test(char)) return `Lowercase ${char}`;
    return SYMBOL_NAMES[char];
  }
  return code < 160 ? 'Control character' : 'Unicode character';
}

export function describeChar(code: number): CharInfo {
  const char = String.fromCodePoint(code);
  const isControl = code < 32 || (code >= 127 && code < 160);
  const abbreviation = code < 32 ? CONTROL_NAMES[code][0] : code === 127 ? 'DEL' : code === 32 ? 'SP' : '';
  const isWhitespace = !isControl && !char.trim();
  return {
    code,
    symbol: abbreviation || (isControl || isWhitespace ? `U+${upperHex(code, 4)}` : char),
    name: nameOf(code, char),
    isControl,
    decimal: String(code),
    hex: upperHex(code, 2),
    octal: code.toString(8).padStart(3, '0'),
    binary: code.toString(2).padStart(8, '0'),
    unicode: `U+${upperHex(code, 4)}`,
    utf8: Array.from(new TextEncoder().encode(char)).map(b => upperHex(b, 2)).join(' '),
    html: isControl && ![9, 10, 13].includes(code) ? '' : HTML_NAMES[char] || `&#${code};`,
    escape: code < 256 ? `\\x${upperHex(code, 2)}` : code < 0x10000 ? `\\u${upperHex(code, 4)}` : `\\u{${upperHex(code, 4)}}`,
  };
}

export const ASCII_TABLE = Array.from({ length: 128 }, (_, code) => describeChar(code));

/** Reads 65, 0x41, U+0041, 0o101 or 0b1000001. Returns null when it is not a character. */
export function parseCode(text: string): number | null {
  const s = text.trim().replace(/^(u\+|\\u|\\x)/i, '0x');
  if (!/^(\d+|0x[\da-f]+|0o[0-7]+|0b[01]+)$/i.test(s)) return null;
  const code = Number(s);
  const isSurrogate = code >= 0xd800 && code <= 0xdfff;
  return code <= 0x10ffff && !isSurrogate ? code : null;
}
