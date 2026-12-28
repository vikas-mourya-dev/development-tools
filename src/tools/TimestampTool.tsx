import React, { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';
import { ToolLayout } from '../components/ToolLayout';
import { Button } from '../components/ui/Button';
import { Input, Select } from '../components/ui/Field';
import { OutputPanel, Panel } from '../components/ui/Panel';
import { ResultRow } from '../components/ui/ResultRow';
import { SegmentedControl } from '../components/ui/SegmentedControl';
import { fromDateInput, parseTimestamp, relativeTime, TimestampUnit, toDateInput, toTimestamp, Zone } from '../utils/timestamp';

const UNITS: TimestampUnit[] = ['seconds', 'milliseconds', 'microseconds', 'nanoseconds'];
const ZONES: { value: Zone; label: string }[] = [{ value: 'local', label: 'Local time' }, { value: 'utc', label: 'UTC' }];
const LONG_DATE = { dateStyle: 'full', timeStyle: 'long' } as const;

const currentSecond = () => Math.floor(Date.now() / 1000) * 1000;

export function TimestampTool() {
  const [text, setText] = useState(() => toTimestamp(currentSecond(), 'seconds'));
  const [unit, setUnit] = useState<TimestampUnit | 'auto'>('auto');
  const [zone, setZone] = useState<Zone>('local');
  const [dateText, setDateText] = useState(() => toDateInput(currentSecond(), 'local'));
  const [now, setNow] = useState(Date.now);

  // Keeps "5 minutes ago" correct while the page stays open.
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const parsed = parseTimestamp(text, unit);
  const ms = parsed.state === 'date' ? parsed.ms : null;

  // The timestamp is the source of truth; the date box follows it, and writes back to it.
  const showDate = (nextText: string, nextUnit: TimestampUnit | 'auto', nextZone: Zone) => {
    const next = parseTimestamp(nextText, nextUnit);
    setDateText(next.state === 'date' ? toDateInput(next.ms, nextZone) : '');
  };
  const changeText = (value: string) => { setText(value); showDate(value, unit, zone); };
  const changeUnit = (value: TimestampUnit | 'auto') => { setUnit(value); showDate(text, value, zone); };
  const changeZone = (value: Zone) => { setZone(value); showDate(text, unit, value); };
  const changeDate = (value: string) => {
    setDateText(value);
    const next = fromDateInput(value, zone);
    setText(next === null ? '' : toTimestamp(next, unit === 'auto' ? 'seconds' : unit));
  };
  const setToNow = () => changeText(toTimestamp(currentSecond(), unit === 'auto' ? 'seconds' : unit));

  return (
    <ToolLayout id="timestamp">
      <div className="tool-grid">
        <Panel title="Convert" actions={<Button size="sm" onClick={setToNow}><Clock size={16} aria-hidden /> Use current time</Button>}>
          <Input
            label="Unix timestamp"
            inputMode="numeric"
            autoComplete="off"
            placeholder="1767225600"
            value={text}
            error={parsed.state === 'invalid' ? parsed.error : ''}
            hint={parsed.state === 'date' ? `Read as ${parsed.unit}` : 'Seconds or milliseconds since 1970'}
            onChange={e => changeText(e.target.value)}
          />
          <Select label="Unit" value={unit} onChange={e => changeUnit(e.target.value as TimestampUnit | 'auto')}>
            <option value="auto">Detect automatically</option>
            {UNITS.map(u => <option key={u} value={u}>{u[0].toUpperCase() + u.slice(1)}</option>)}
          </Select>
          <div className="border-t pt-5 space-y-3">
            <Input label="Date and time" type="datetime-local" step={1} value={dateText} onChange={e => changeDate(e.target.value)} />
            <SegmentedControl label="Time zone for the date" options={ZONES} value={zone} onChange={changeZone} />
          </div>
        </Panel>

        <OutputPanel
          title="Result"
          empty={ms === null && { icon: Clock, title: parsed.state === 'invalid' ? 'No date to show' : 'Enter a timestamp or pick a date' }}
        >
          {ms !== null && (
            <>
              <p className="text-2xl font-semibold">{relativeTime(ms, now)}</p>
              <dl>
                <ResultRow label="Local time" value={new Date(ms).toLocaleString(undefined, LONG_DATE)} />
                <ResultRow label="UTC" value={new Date(ms).toLocaleString(undefined, { ...LONG_DATE, timeZone: 'UTC' })} />
                <ResultRow label="ISO 8601" value={new Date(ms).toISOString()} />
                <ResultRow label="Seconds" value={toTimestamp(ms, 'seconds')} />
                <ResultRow label="Milliseconds" value={toTimestamp(ms, 'milliseconds')} />
              </dl>
            </>
          )}
        </OutputPanel>
      </div>
    </ToolLayout>
  );
}
