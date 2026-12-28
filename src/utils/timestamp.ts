export type TimestampUnit = 'seconds' | 'milliseconds' | 'microseconds' | 'nanoseconds';
export type Zone = 'local' | 'utc';

const PER_MS: Record<TimestampUnit, number> = { seconds: 0.001, milliseconds: 1, microseconds: 1000, nanoseconds: 1e6 };
/** The furthest a JavaScript date can be from 1970. */
const MAX_MS = 8.64e15;

/** Guesses the unit from the size, which is right for dates from 1973 to 5138. */
export function detectUnit(value: number): TimestampUnit {
  const size = Math.abs(value);
  if (size < 1e11) return 'seconds';
  if (size < 1e14) return 'milliseconds';
  return size < 1e17 ? 'microseconds' : 'nanoseconds';
}

export type ParsedTimestamp = { state: 'empty' } | { state: 'invalid'; error: string } | { state: 'date'; ms: number; unit: TimestampUnit };

export function parseTimestamp(text: string, unit: TimestampUnit | 'auto'): ParsedTimestamp {
  const s = text.trim();
  if (!s || s === '-') return { state: 'empty' };
  if (!/^-?\d+(\.\d*)?$/.test(s)) return { state: 'invalid', error: 'Enter digits only, such as 1767225600' };
  const value = Number(s);
  const used = unit === 'auto' ? detectUnit(value) : unit;
  const ms = used === 'seconds' ? Math.round(value * 1000) : Math.floor(value / PER_MS[used]);
  if (Math.abs(ms) > MAX_MS) return { state: 'invalid', error: 'This is too far from 1970 to be a date' };
  return { state: 'date', ms, unit: used };
}

export function toTimestamp(ms: number, unit: TimestampUnit): string {
  if (unit === 'seconds') return String(Math.floor(ms / 1000));
  // Zeros are added as text because these can pass the safe number range.
  const zeros = unit === 'microseconds' ? '000' : unit === 'nanoseconds' ? '000000' : '';
  return ms === 0 ? '0' : `${ms}${zeros}`;
}

const pad = (n: number, length = 2) => String(n).padStart(length, '0');

/** Value for a datetime-local input, or '' when the year does not fit one. */
export function toDateInput(ms: number, zone: Zone): string {
  const d = new Date(ms);
  const [year, month, day, hour, minute, second] = zone === 'utc'
    ? [d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), d.getUTCHours(), d.getUTCMinutes(), d.getUTCSeconds()]
    : [d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes(), d.getSeconds()];
  if (year < 1 || year > 9999) return '';
  return `${pad(year, 4)}-${pad(month + 1)}-${pad(day)}T${pad(hour)}:${pad(minute)}:${pad(second)}`;
}

export function fromDateInput(value: string, zone: Zone): number | null {
  const m = /^(\d{4,})-(\d\d)-(\d\d)T(\d\d):(\d\d)(?::(\d\d))?/.exec(value);
  if (!m) return null;
  const [year, month, day, hour, minute, second] = m.slice(1).map(part => Number(part || 0));
  // Set the year separately: the Date constructor reads 0-99 as 1900-1999.
  const d = new Date(0);
  if (zone === 'utc') {
    d.setUTCFullYear(year, month - 1, day);
    d.setUTCHours(hour, minute, second, 0);
  } else {
    d.setFullYear(year, month - 1, day);
    d.setHours(hour, minute, second, 0);
  }
  return Number.isNaN(d.getTime()) ? null : d.getTime();
}

const STEPS: [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 31557600], ['month', 2629800], ['day', 86400], ['hour', 3600], ['minute', 60], ['second', 1],
];

export function relativeTime(ms: number, now: number, locale?: string): string {
  const seconds = Math.round((ms - now) / 1000);
  const [unit, size] = STEPS.find(([, s]) => Math.abs(seconds) >= s) || STEPS[STEPS.length - 1];
  return new Intl.RelativeTimeFormat(locale, { numeric: 'auto' }).format(Math.trunc(seconds / size), unit);
}
