export interface RegexSegment { text: string; isMatch: boolean; }
export interface RegexResult { segments: RegexSegment[]; count: number; error: string; }

/** Splits text into matched and unmatched parts for highlighting. */
export function runRegex(pattern: string, flags: string, text: string): RegexResult {
  const unmatched = (error = ''): RegexResult => ({ segments: [{ text, isMatch: false }], count: 0, error });
  if (!pattern) return unmatched();
  try {
    const isGlobal = flags.includes('g');
    const regex = new RegExp(pattern, isGlobal ? flags : flags + 'g');
    const segments: RegexSegment[] = [];
    let count = 0;
    let lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = regex.exec(text)) !== null) {
      segments.push({ text: text.slice(lastIndex, m.index), isMatch: false }, { text: m[0], isMatch: true });
      count++;
      lastIndex = m.index + m[0].length;
      // An empty match does not advance the regex, so step forward to avoid looping forever.
      if (m[0] === '') regex.lastIndex++;
      if (!isGlobal) break;
    }
    segments.push({ text: text.slice(lastIndex), isMatch: false });
    return { segments, count, error: '' };
  } catch (e: any) {
    return unmatched(e.message);
  }
}
