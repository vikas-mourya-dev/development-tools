import React, { useDeferredValue, useMemo, useRef, useState } from 'react';
import { Braces } from 'lucide-react';
import { CopyButton } from '../components/CopyButton';
import { ToolLayout } from '../components/ToolLayout';
import { Button } from '../components/ui/Button';
import { Select, Textarea } from '../components/ui/Field';
import { OutputPanel, Panel } from '../components/ui/Panel';
import { SegmentedControl } from '../components/ui/SegmentedControl';
import { errorSnippet, readJson, writeJson } from '../utils/json';

type Mode = 'format' | 'minify';
const MODES: { value: Mode; label: string }[] = [{ value: 'format', label: 'Format' }, { value: 'minify', label: 'Minify' }];
const INDENTS = { '2': '  ', '4': '    ', tab: '\t' };
type Indent = keyof typeof INDENTS;

export function JsonTool() {
  const [text, setText] = useState('');
  const [mode, setMode] = useState<Mode>('format');
  const [indent, setIndent] = useState<Indent>('2');
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Large files are read after typing pauses instead of blocking it.
  const source = useDeferredValue(text);
  const result = useMemo(() => (source.trim() ? readJson(source) : null), [source]);
  const output = useMemo(
    () => (result?.ok ? writeJson(result.tokens, mode === 'format' ? INDENTS[indent] : '') : ''),
    [result, mode, indent],
  );
  const error = result && !result.ok ? result : null;

  const goToError = () => {
    if (!error || !inputRef.current) return;
    inputRef.current.focus();
    inputRef.current.setSelectionRange(error.index, error.index + 1);
  };

  return (
    <ToolLayout id="json">
      <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
        <SegmentedControl label="Mode" options={MODES} value={mode} onChange={setMode} />
        <div className={`w-36 ${mode === 'minify' ? 'invisible' : ''}`}>
          <Select label="Indent" value={indent} onChange={e => setIndent(e.target.value as Indent)}>
            <option value="2">2 spaces</option>
            <option value="4">4 spaces</option>
            <option value="tab">Tab</option>
          </Select>
        </div>
      </div>
      <div className="tool-grid">
        <Panel title="JSON" actions={<Button variant="ghost" size="sm" onClick={() => setText('')} disabled={!text}>Clear</Button>}>
          <Textarea
            ref={inputRef}
            hideLabel
            label="JSON"
            className="h-96"
            placeholder={'{"name": "Ada", "active": true}'}
            value={text}
            error={error ? `Line ${error.line}, column ${error.column}: ${error.message}` : ''}
            onChange={e => setText(e.target.value)}
          />
        </Panel>

        <OutputPanel
          title={mode === 'format' ? 'Formatted' : 'Minified'}
          actions={
            <>
              {result?.ok && <span role="status" className="badge bg-accent-soft text-accent-text">Valid JSON</span>}
              <CopyButton text={output} />
            </>
          }
          empty={!result && { icon: Braces, title: 'Your JSON appears here', text: 'It is checked as you type.' }}
        >
          {error ? (
            <div className="space-y-4">
              <p className="font-medium text-danger">{error.message}</p>
              <pre className="output-text" style={{ whiteSpace: 'pre', fontVariantLigatures: 'none' }} tabIndex={0}>{errorSnippet(source, error)}</pre>
              <Button onClick={goToError}>Go to line {error.line}</Button>
            </div>
          ) : (
            <pre className="output-text flex-1 max-h-[32rem]" style={{ fontVariantLigatures: 'none' }}>{output}</pre>
          )}
        </OutputPanel>
      </div>
    </ToolLayout>
  );
}
