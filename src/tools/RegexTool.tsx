import React, { useState, useMemo } from 'react';
import { ToolLayout } from '../components/ToolLayout';
import { Input, Textarea } from '../components/ui/Field';
import { OutputPanel, Panel } from '../components/ui/Panel';
import { Toggle } from '../components/ui/Toggle';
import { runRegex } from '../utils/regex';

const FLAGS = [
  { key: 'g', description: 'Global: find all matches' },
  { key: 'i', description: 'Ignore case' },
  { key: 'm', description: 'Multiline' },
  { key: 's', description: 'Dot matches new lines' },
];

export function RegexTool() {
  const [pattern, setPattern] = useState('\\b\\w+\\b');
  const [testText, setTestText] = useState('Hello world! This is a regex test.');
  const [flags, setFlags] = useState<Set<string>>(new Set(['g']));
  const flagText = Array.from(flags).join('');

  const toggleFlag = (f: string) => {
    setFlags(prev => {
      const next = new Set(prev);
      next.has(f) ? next.delete(f) : next.add(f);
      return next;
    });
  };

  const { segments, count, error } = useMemo(() => runRegex(pattern, flagText, testText), [pattern, testText, flagText]);

  return (
    <ToolLayout id="regex">
      <div className="tool-grid">
        <Panel title="Expression">
          <Input
            label="Pattern"
            prefixText="/"
            suffixText={`/${flagText}`}
            placeholder="\d+"
            autoCapitalize="off"
            autoComplete="off"
            spellCheck={false}
            value={pattern}
            error={error}
            onChange={e => setPattern(e.target.value)}
          />
          <fieldset>
            <legend className="text-sm font-medium mb-1">Flags</legend>
            <div className="grid sm:grid-cols-2 gap-x-5">
              {FLAGS.map(f => (
                <Toggle
                  key={f.key}
                  label={<><code className="font-mono text-accent-text mr-2">{f.key}</code>{f.description}</>}
                  checked={flags.has(f.key)}
                  onChange={() => toggleFlag(f.key)}
                />
              ))}
            </div>
          </fieldset>
          <Textarea
            label="Test string"
            className="h-40"
            placeholder="Enter text to test against"
            value={testText}
            onChange={e => setTestText(e.target.value)}
          />
        </Panel>

        <OutputPanel
          title="Matches"
          actions={
            <span role="status" className={`badge ${count > 0 ? 'bg-accent-soft text-accent-text' : 'bg-surface-2 text-muted'}`}>
              {count} match{count !== 1 ? 'es' : ''}
            </span>
          }
        >
          <pre className="output-text flex-1 max-h-[32rem]">
            {segments.map((s, i) => (s.isMatch ? <mark key={i} className="match">{s.text}</mark> : s.text))}
          </pre>
        </OutputPanel>
      </div>
    </ToolLayout>
  );
}
