import React, { useDeferredValue, useMemo, useState } from 'react';
import { CopyButton } from '../components/CopyButton';
import { ToolLayout } from '../components/ToolLayout';
import { Button } from '../components/ui/Button';
import { Input, Textarea } from '../components/ui/Field';
import { OutputPanel, Panel } from '../components/ui/Panel';
import { getTextStats, readingTime } from '../utils/textStats';

export function TextCounterTool() {
  const [text, setText] = useState('');
  const [limitText, setLimitText] = useState('');
  // Counting a very long text waits for typing instead of blocking it.
  const deferredText = useDeferredValue(text);
  const stats = useMemo(() => getTextStats(deferredText), [deferredText]);

  const limit = Number(limitText) || 0;
  const left = limit - stats.characters;

  const details: [string, string][] = [
    ['Characters without spaces', stats.charactersNoSpaces.toLocaleString()],
    ['Sentences', stats.sentences.toLocaleString()],
    ['Lines', stats.lines.toLocaleString()],
    ['Paragraphs', stats.paragraphs.toLocaleString()],
    ['Size in UTF-8', `${stats.bytes.toLocaleString()} byte${stats.bytes === 1 ? '' : 's'}`],
    ['Reading time', readingTime(stats.words)],
  ];
  const summary = [
    ['Characters', stats.characters.toLocaleString()], ['Words', stats.words.toLocaleString()], ...details,
  ].map(([label, value]) => `${label}: ${value}`).join('\n');

  return (
    <ToolLayout id="text-counter">
      <div className="tool-grid">
        <Panel title="Text" actions={<Button variant="ghost" size="sm" onClick={() => setText('')} disabled={!text}>Clear</Button>}>
          <Textarea hideLabel label="Text" className="h-72" placeholder="Type or paste text" value={text} onChange={e => setText(e.target.value)} />
          <div className="max-w-[16rem]">
            <Input
              label="Character limit (optional)"
              inputMode="numeric"
              autoComplete="off"
              placeholder="160"
              hint="For example, 160 for a meta description"
              value={limitText}
              onChange={e => setLimitText(e.target.value.replace(/\D/g, '').slice(0, 9))}
            />
          </div>
        </Panel>

        <OutputPanel title="Counts" actions={<CopyButton text={text ? summary : ''} label="counts" />}>
          <dl className="grid grid-cols-2 gap-4">
            <BigCount label="Characters" value={stats.characters} />
            <BigCount label="Words" value={stats.words} />
          </dl>
          {limit > 0 && (
            <div>
              <p role="status" className={`mb-2 text-sm ${left < 0 ? 'text-danger font-medium' : 'text-muted'}`}>
                {left < 0 ? `${(-left).toLocaleString()} over the limit` : `${left.toLocaleString()} left of ${limit.toLocaleString()}`}
              </p>
              <div className="h-1.5 rounded-full bg-surface-3 overflow-hidden" aria-hidden>
                <div
                  className={`h-full origin-left transition-transform ${left < 0 ? 'bg-danger' : 'bg-accent'}`}
                  style={{ transform: `scaleX(${Math.min(1, stats.characters / limit)})` }}
                />
              </div>
            </div>
          )}
          <dl>
            {details.map(([label, value]) => (
              <div key={label} className="flex justify-between gap-3 py-2 border-b last:border-0">
                <dt className="text-muted">{label}</dt>
                <dd className="font-mono text-sm text-right">{value}</dd>
              </div>
            ))}
          </dl>
        </OutputPanel>
      </div>
    </ToolLayout>
  );
}

function BigCount({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-col-reverse min-w-0">
      <dt className="text-muted">{label}</dt>
      <dd className="text-4xl font-semibold" style={{ overflowWrap: 'anywhere' }}>{value.toLocaleString()}</dd>
    </div>
  );
}
