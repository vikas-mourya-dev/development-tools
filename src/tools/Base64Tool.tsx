import React, { useState } from 'react';
import { ArrowDownUp, Binary } from 'lucide-react';
import { CopyButton } from '../components/CopyButton';
import { ToolLayout } from '../components/ToolLayout';
import { Button } from '../components/ui/Button';
import { Textarea } from '../components/ui/Field';
import { OutputPanel, Panel } from '../components/ui/Panel';
import { SegmentedControl } from '../components/ui/SegmentedControl';

type Mode = 'encode' | 'decode';
const MODES: { value: Mode; label: string }[] = [
  { value: 'encode', label: 'Encode' },
  { value: 'decode', label: 'Decode' },
];

export function Base64Tool() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [mode, setMode] = useState<Mode>('encode');
  const [error, setError] = useState('');
  const isEncode = mode === 'encode';

  const process = () => {
    setError('');
    try {
      if (mode === 'encode') {
        setOutput(btoa(unescape(encodeURIComponent(input))));
      } else {
        setOutput(decodeURIComponent(escape(atob(input))));
      }
    } catch {
      setError(mode === 'decode' ? 'Invalid Base64 string. Please check your input.' : 'Encoding failed.');
      setOutput('');
    }
  };

  const swap = () => {
    setInput(output);
    setOutput('');
    setMode(m => m === 'encode' ? 'decode' : 'encode');
    setError('');
  };

  const clear = () => { setInput(''); setOutput(''); setError(''); };

  return (
    <ToolLayout id="base64">
      <div className="mb-4">
        <SegmentedControl
          label="Mode"
          options={MODES}
          value={mode}
          onChange={m => { setMode(m); setOutput(''); setError(''); }}
        />
      </div>
      <div className="tool-grid">
        <Panel
          title={isEncode ? 'Plain text' : 'Base64 string'}
          actions={<Button variant="ghost" size="sm" onClick={clear} disabled={!input}>Clear</Button>}
        >
          <Textarea
            hideLabel
            label={isEncode ? 'Plain text' : 'Base64 string'}
            className="h-56"
            placeholder={isEncode ? 'Enter text to encode' : 'Enter a Base64 string to decode'}
            value={input}
            error={error}
            onChange={e => { setInput(e.target.value); setOutput(''); setError(''); }}
          />
          <div className="flex flex-wrap gap-3">
            <Button variant="primary" onClick={process} disabled={!input.trim()}>{isEncode ? 'Encode' : 'Decode'}</Button>
            <Button onClick={swap} disabled={!output}><ArrowDownUp size={16} aria-hidden /> Swap</Button>
          </div>
        </Panel>

        <OutputPanel
          title={isEncode ? 'Base64 output' : 'Decoded text'}
          actions={<CopyButton text={output} />}
          empty={!output && {
            icon: Binary,
            title: error ? 'Nothing decoded' : `Your ${isEncode ? 'Base64' : 'decoded text'} appears here`,
          }}
        >
          <pre className="output-text">{output}</pre>
        </OutputPanel>
      </div>
    </ToolLayout>
  );
}
