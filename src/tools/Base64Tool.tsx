import React, { useState } from 'react';
import { ArrowDownUp } from 'lucide-react';
import { CopyButton } from '../components/CopyButton';

export function Base64Tool() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [mode, setMode] = useState<'encode' | 'decode'>('encode');
  const [error, setError] = useState('');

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
    <div className="tool-page">
      <div className="mb-8">
        <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white mb-1">Base64 Encoder / Decoder</h2>
        <p className="text-slate-500 dark:text-slate-400 text-sm">Encode text to Base64 or decode Base64 to plain text</p>
      </div>

      <div className="space-y-5">
        {/* Mode Toggle */}
        <div className="flex gap-2 p-1 bg-slate-100 dark:bg-surface-800 rounded-xl w-fit">
          {(['encode', 'decode'] as const).map(m => (
            <button
              key={m}
              onClick={() => { setMode(m); setOutput(''); setError(''); }}
              className={`px-5 py-2 rounded-lg text-sm font-semibold capitalize transition-all ${mode === m ? 'bg-white dark:bg-surface-900 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700'}`}
            >
              {m}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="section-card space-y-3">
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
              {mode === 'encode' ? 'Plain Text' : 'Base64 String'}
            </label>
            <textarea
              className="textarea-field h-48"
              placeholder={mode === 'encode' ? 'Enter text to encode...' : 'Enter Base64 string to decode...'}
              value={input}
              onChange={e => { setInput(e.target.value); setOutput(''); setError(''); }}
            />
            <div className="flex gap-2">
              <button onClick={clear} className="btn-secondary text-xs">Clear</button>
            </div>
          </div>

          <div className="section-card space-y-3">
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">
              {mode === 'encode' ? 'Base64 Output' : 'Decoded Text'}
            </label>
            <textarea
              readOnly
              className="textarea-field h-48 bg-slate-100 dark:bg-surface-950 text-slate-600 dark:text-slate-300"
              placeholder="Output will appear here..."
              value={output}
            />
            {error && <p className="text-xs text-red-500">{error}</p>}
            <div className="flex gap-2">
              <CopyButton text={output} variant="secondary" className="text-xs" />
            </div>
          </div>
        </div>

        <div className="flex gap-3 justify-center">
          <button onClick={process} disabled={!input.trim()} className="btn-primary px-8">
            {mode === 'encode' ? 'Encode' : 'Decode'}
          </button>
          <button onClick={swap} disabled={!output} className="btn-secondary flex items-center gap-2">
            <ArrowDownUp size={14} /> Swap
          </button>
        </div>
      </div>
    </div>
  );
}
