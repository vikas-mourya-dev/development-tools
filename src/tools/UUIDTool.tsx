import React, { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { RefreshCw, Download, Copy, Check } from 'lucide-react';
import { useClipboard } from '../hooks/useClipboard';
import toast from 'react-hot-toast';

export function UUIDTool() {
  const [uuids, setUuids] = useState<string[]>([uuidv4()]);
  const [count, setCount] = useState(5);
  const { copy, copied } = useClipboard();

  const generateOne = () => setUuids([uuidv4()]);
  const generateBulk = () => setUuids(Array.from({ length: count }, () => uuidv4()));

  const downloadAll = () => {
    const blob = new Blob([uuids.join('\n')], { type: 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'uuids.txt';
    a.click();
    toast.success('Downloaded UUIDs!');
  };

  return (
    <div className="tool-page">
      <div className="mb-8">
        <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white mb-1">UUID Generator</h2>
        <p className="text-slate-500 dark:text-slate-400 text-sm">Generate UUID v4 identifiers — single or in bulk</p>
      </div>

      <div className="space-y-5">
        {/* Single UUID */}
        <div className="section-card">
          <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">Single UUID</label>
          <div className="flex gap-3 flex-wrap">
            <code className="flex-1 font-mono text-sm bg-slate-50 dark:bg-surface-800 border border-slate-200 dark:border-surface-700 rounded-xl px-4 py-3 text-brand-600 dark:text-brand-400 min-w-0 break-all">
              {uuids[0]}
            </code>
            <div className="flex gap-2">
              <button onClick={() => copy(uuids[0])} className="btn-secondary flex items-center gap-1.5">
                {copied === uuids[0] ? <Check size={14} /> : <Copy size={14} />} Copy
              </button>
              <button onClick={generateOne} className="btn-primary flex items-center gap-1.5">
                <RefreshCw size={14} /> Regenerate
              </button>
            </div>
          </div>
        </div>

        {/* Bulk */}
        <div className="section-card space-y-4">
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-3">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 whitespace-nowrap">Count:</label>
              <input
                type="number" min={1} max={100} value={count}
                onChange={e => setCount(Math.max(1, Math.min(100, +e.target.value)))}
                className="input-field !w-20"
              />
            </div>
            <button onClick={generateBulk} className="btn-primary flex items-center gap-2">
              <RefreshCw size={14} /> Generate {count} UUIDs
            </button>
            {uuids.length > 1 && (
              <>
                <button onClick={() => copy(uuids.join('\n'), 'all')} className="btn-secondary flex items-center gap-2">
                  <Copy size={14} /> Copy All
                </button>
                <button onClick={downloadAll} className="btn-secondary flex items-center gap-2">
                  <Download size={14} /> Download TXT
                </button>
              </>
            )}
          </div>

          {uuids.length > 1 && (
            <div className="max-h-80 overflow-y-auto space-y-2">
              {uuids.map((id, i) => (
                <div key={i} className="flex items-center gap-3 group">
                  <span className="text-xs text-slate-400 dark:text-slate-500 w-6 text-right font-mono">{i + 1}</span>
                  <code className="flex-1 font-mono text-sm bg-slate-50 dark:bg-surface-800 border border-slate-200 dark:border-surface-700 rounded-xl px-4 py-2.5 text-slate-700 dark:text-slate-300 hover:border-brand-400 transition-colors">
                    {id}
                  </code>
                  <button
                    onClick={() => copy(id, id)}
                    className="opacity-0 group-hover:opacity-100 btn-secondary !px-2.5 !py-2.5 transition-all"
                  >
                    {copied === id ? <Check size={13} className="text-brand-500" /> : <Copy size={13} />}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
