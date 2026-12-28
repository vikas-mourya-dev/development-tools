export interface TextStats {
  characters: number;
  charactersNoSpaces: number;
  words: number;
  sentences: number;
  lines: number;
  paragraphs: number;
  bytes: number;
}

const WORDS_PER_MINUTE = 225;
// Built from strings so the compiler does not expand them into huge tables.
const HAS_LETTER = new RegExp('[\\p{L}\\p{N}]', 'u');
/** Scripts that do not put spaces between words. */
const UNSPACED = new RegExp('[\\p{Script=Han}\\p{Script=Hiragana}\\p{Script=Katakana}\\p{Script=Thai}]', 'u');

const canSegment = typeof Intl !== 'undefined' && 'Segmenter' in Intl;

/** Characters as a reader sees them, so an emoji or accented letter counts once. */
function countCharacters(text: string): number {
  // eslint-disable-next-line no-control-regex
  if (/^[\x00-\x7F]*$/.test(text)) return text.length;
  if (!canSegment) return Array.from(text).length;
  return Array.from(new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text)).length;
}

function countWords(text: string): number {
  return text.split(/\s+/).reduce((total, token) => {
    if (!HAS_LETTER.test(token)) return total;
    if (!canSegment || !UNSPACED.test(token)) return total + 1;
    const segments = Array.from(new Intl.Segmenter(undefined, { granularity: 'word' }).segment(token));
    return total + segments.filter(s => s.isWordLike).length;
  }, 0);
}

export function getTextStats(text: string): TextStats {
  return {
    characters: countCharacters(text),
    charactersNoSpaces: countCharacters(text.replace(/\s/g, '')),
    words: countWords(text),
    sentences: text.split(/[.!?…]+(?=\s|$)|[。！？]+|\n\s*\n/).filter(s => HAS_LETTER.test(s)).length,
    lines: text ? text.split('\n').length : 0,
    paragraphs: text.split(/\n\s*\n/).filter(p => p.trim()).length,
    bytes: new TextEncoder().encode(text).length,
  };
}

export function readingTime(words: number): string {
  if (words === 0) return '0 min';
  const minutes = words / WORDS_PER_MINUTE;
  return minutes < 1 ? 'Under 1 min' : `${Math.round(minutes)} min`;
}
