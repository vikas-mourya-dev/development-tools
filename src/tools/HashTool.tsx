import React, { useState, useEffect } from 'react';
import CryptoJS from 'crypto-js';
import { CopyButton } from '../components/CopyButton';

interface HashResult { algorithm: string; hash: string; }

export function HashTool() {
  const [input, setInput] = useState('');
  const [hashes, setHashes] = useState<HashResult[]>([]);

  useEffect(() => {
    if (!input) { setHashes([]); return; }
    setHashes([
      { algorithm: 'MD5', hash: CryptoJS.MD5(input).toString() },
      { algorithm: 'SHA-1', hash: CryptoJS.SHA1(input).toString() },
      { algorithm: 'SHA-256', hash: CryptoJS.SHA256(input).toString() },
      { algorithm: 'SHA-512', hash: CryptoJS.SHA512(input).toString() },
    ]);
  }, [input]);

  const algoColor: Record<string, string> = {
    'MD5': 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400',
    'SHA-1': 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400',
    'SHA-256': 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400',
    'SHA-512': 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400',
  };

  return (
    <div className="tool-page">
      <div className="mb-8">
        <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white mb-1">Hash Generator</h2>
        <p className="text-slate-500 dark:text-slate-400 text-sm">Generate MD5, SHA-1, SHA-256, and SHA-512 hashes from text</p>
      </div>

      <div className="space-y-5">
        <div className="section-card">
          <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Input Text</label>
          <textarea
            className="textarea-field h-36"
            placeholder="Enter text to hash..."
            value={input}
            onChange={e => setInput(e.target.value)}
          />
          {input && (
            <p className="mt-2 text-xs text-slate-400">{input.length} character{input.length !== 1 ? 's' : ''}</p>
          )}
        </div>

        {hashes.length > 0 ? (
          <div className="space-y-3">
            {hashes.map(({ algorithm, hash }) => (
              <div key={algorithm} className="section-card space-y-3">
                <div className="flex items-center justify-between">
                  <span className={`badge font-mono text-xs font-bold ${algoColor[algorithm]}`}>{algorithm}</span>
                  <CopyButton text={hash} label={algorithm} variant="secondary" />
                </div>
                <code className="block font-mono text-sm bg-slate-50 dark:bg-surface-800 border border-slate-200 dark:border-surface-700 rounded-xl px-4 py-3 text-slate-600 dark:text-slate-400 break-all leading-relaxed">
                  {hash}
                </code>
              </div>
            ))}
          </div>
        ) : (
          <div className="section-card flex flex-col items-center justify-center min-h-[200px] text-slate-300 dark:text-slate-600">
            <p className="text-4xl mb-3">#</p>
            <p className="text-sm">Enter text above to generate hashes</p>
          </div>
        )}
      </div>
    </div>
  );
}
