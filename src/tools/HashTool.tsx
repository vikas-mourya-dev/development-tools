import React, { useState, useEffect } from 'react';
import CryptoJS from 'crypto-js';
import { Hash } from 'lucide-react';
import { CopyButton } from '../components/CopyButton';
import { ToolLayout } from '../components/ToolLayout';
import { Textarea } from '../components/ui/Field';
import { OutputPanel, Panel } from '../components/ui/Panel';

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

  return (
    <ToolLayout id="hash">
      <div className="tool-grid">
        <Panel title="Input">
          <Textarea
            label="Text to hash"
            className="h-56"
            placeholder="Enter text to hash"
            value={input}
            hint={`${input.length} character${input.length !== 1 ? 's' : ''}`}
            onChange={e => setInput(e.target.value)}
          />
        </Panel>

        <OutputPanel
          title="Hashes"
          empty={hashes.length === 0 && { icon: Hash, title: 'Hashes appear as you type', text: 'MD5, SHA-1, SHA-256 and SHA-512' }}
        >
          <dl className="space-y-4">
            {hashes.map(({ algorithm, hash }) => (
              <div key={algorithm}>
                <dt className="flex items-center justify-between mb-2 font-mono text-sm font-semibold">
                  {algorithm}
                  <CopyButton text={hash} label={algorithm} />
                </dt>
                <dd className="output-text break-all">{hash}</dd>
              </div>
            ))}
          </dl>
        </OutputPanel>
      </div>
    </ToolLayout>
  );
}
