import React, { useState } from 'react';
import * as Diff from 'diff';
import { GitCompare } from 'lucide-react';
import { CopyButton } from '../components/CopyButton';

type DiffLine = { type: 'added' | 'removed' | 'unchanged'; value: string };

export function DiffTool() {
  const [original, setOriginal] = useState('');
  const [modified, setModified] = useState('');
  const [diffResult, setDiffResult] = useState<DiffLine[]>([]);
  const [hasCompared, setHasCompared] = useState(false);
  const [view, setView] = useState<'unified' | 'split'>('unified');

  const compare = () => {
    const changes = Diff.diffLines(original, modified);
    const lines: DiffLine[] = [];
    changes.forEach(part => {
      const partLines = part.value.split('\n').filter((_, i, arr) => !(i === arr.length - 1 && part.value.endsWith('\n')));
      partLines.forEach(line => {
        lines.push({
          type: part.added ? 'added' : part.removed ? 'removed' : 'unchanged',
          value: line,
        });
      });
    });
    setDiffResult(lines);
    setHasCompared(true);
  };

  const addedCount = diffResult.filter(l => l.type === 'added').length;
  const removedCount = diffResult.filter(l => l.type === 'removed').length;

  const lineClass = { added: 'bg-green-50 dark:bg-green-900/20 border-l-2 border-green-500', removed: 'bg-red-50 dark:bg-red-900/20 border-l-2 border-red-500', unchanged: '' };
  const linePrefix = { added: '+', removed: '-', unchanged: ' ' };
  const lineTextClass = { added: 'text-green-700 dark:text-green-300', removed: 'text-red-700 dark:text-red-300', unchanged: 'text-slate-600 dark:text-slate-400' };

  return (
    <div className="tool-page max-w-5xl">
      <div className="mb-8">
        <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white mb-1">Diff Checker</h2>
        <p className="text-slate-500 dark:text-slate-400 text-sm">Compare two text blocks and see the differences highlighted</p>
      </div>

      <div className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="section-card space-y-2">
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">Original Text</label>
            <textarea
              className="textarea-field h-52"
              placeholder="Paste original text here..."
              value={original}
              onChange={e => setOriginal(e.target.value)}
            />
          </div>
          <div className="section-card space-y-2">
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">Modified Text</label>
            <textarea
              className="textarea-field h-52"
              placeholder="Paste modified text here..."
              value={modified}
              onChange={e => setModified(e.target.value)}
            />
          </div>
        </div>

        <button
          onClick={compare}
          className="btn-primary w-full py-3 flex items-center justify-center gap-2 text-base"
        >
          <GitCompare size={16} />
          Compare
        </button>

        {hasCompared && (
          <div className="section-card space-y-4 animate-fade-in">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-3">
                <span className="badge bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 font-mono">+{addedCount} added</span>
                <span className="badge bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 font-mono">-{removedCount} removed</span>
              </div>
              <CopyButton
                text={diffResult.map(l => `${linePrefix[l.type]} ${l.value}`).join('\n')}
                label="Diff"
                variant="secondary"
              />
            </div>

            {diffResult.length === 0 ? (
              <div className="text-center py-12 text-slate-400">
                <p className="text-2xl mb-2">✓</p>
                <p className="font-medium">No differences found</p>
                <p className="text-sm">The texts are identical</p>
              </div>
            ) : (
              <div className="border border-slate-200 dark:border-surface-700 rounded-xl overflow-hidden overflow-x-auto">
                <table className="w-full text-sm font-mono">
                  <tbody>
                    {diffResult.map((line, i) => (
                      <tr key={i} className={lineClass[line.type]}>
                        <td className="px-3 py-1 text-xs text-slate-400 dark:text-slate-500 select-none w-8 text-right border-r border-slate-200 dark:border-surface-700">
                          {line.type !== 'removed' ? (i + 1) : ''}
                        </td>
                        <td className={`px-2 py-1 select-none w-5 font-bold text-center ${lineTextClass[line.type]}`}>
                          {linePrefix[line.type]}
                        </td>
                        <td className={`px-3 py-1 whitespace-pre ${lineTextClass[line.type]}`}>
                          {line.value || '\u00A0'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
