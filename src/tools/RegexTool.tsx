import React, { useState, useMemo } from 'react';
import { AlertCircle } from 'lucide-react';

interface Flag { key: string; label: string; description: string; }
const FLAGS: Flag[] = [
  { key: 'g', label: 'g', description: 'Global — find all matches' },
  { key: 'i', label: 'i', description: 'Ignore case' },
  { key: 'm', label: 'm', description: 'Multiline' },
  { key: 's', label: 's', description: 'Dot-all mode' },
];

export function RegexTool() {
  const [pattern, setPattern] = useState('\\b\\w+\\b');
  const [testText, setTestText] = useState('Hello world! This is a regex test.');
  const [flags, setFlags] = useState<Set<string>>(new Set(['g']));
  const [error, setError] = useState('');

  const toggleFlag = (f: string) => {
    setFlags(prev => {
      const next = new Set(prev);
      next.has(f) ? next.delete(f) : next.add(f);
      return next;
    });
  };

  const result = useMemo(() => {
    setError('');
    if (!pattern) return { html: testText, count: 0 };
    try {
      const flagStr = Array.from(flags).join('');
      const regex = new RegExp(pattern, flagStr.includes('g') ? flagStr : flagStr + 'g');
      const matches: { index: number; length: number }[] = [];
      let m: RegExpExecArray | null;
      const r = new RegExp(pattern, flagStr.includes('g') ? flagStr : flagStr + 'g');
      while ((m = r.exec(testText)) !== null) {
        matches.push({ index: m.index, length: m[0].length });
        if (!flagStr.includes('g')) break;
      }
      if (matches.length === 0) return { html: escapeHtml(testText), count: 0 };
      let html = '';
      let lastIndex = 0;
      for (const match of matches) {
        html += escapeHtml(testText.slice(lastIndex, match.index));
        html += `<mark class="bg-brand-200 dark:bg-brand-800 text-brand-900 dark:text-brand-100 rounded px-0.5">${escapeHtml(testText.slice(match.index, match.index + match.length))}</mark>`;
        lastIndex = match.index + match.length;
      }
      html += escapeHtml(testText.slice(lastIndex));
      return { html, count: matches.length };
    } catch (e: any) {
      setError(e.message);
      return { html: escapeHtml(testText), count: 0 };
    }
  }, [pattern, testText, flags]);

  return (
    <div className="tool-page">
      <div className="mb-8">
        <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white mb-1">Regex Tester</h2>
        <p className="text-slate-500 dark:text-slate-400 text-sm">Test regular expressions with live match highlighting</p>
      </div>

      <div className="space-y-5">
        <div className="section-card space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Pattern</label>
            <div className="flex items-center gap-0">
              <span className="px-3 py-3 bg-slate-100 dark:bg-surface-700 border border-r-0 border-slate-200 dark:border-surface-600 rounded-l-xl text-slate-500 font-mono text-sm">/</span>
              <input
                type="text"
                className="input-field !rounded-none flex-1 border-x-0 !rounded-none"
                placeholder="Enter regex pattern..."
                value={pattern}
                onChange={e => setPattern(e.target.value)}
              />
              <span className="px-3 py-3 bg-slate-100 dark:bg-surface-700 border border-l-0 border-slate-200 dark:border-surface-600 rounded-r-xl text-slate-500 font-mono text-sm">/{Array.from(flags).join('')}</span>
            </div>
            {error && (
              <div className="mt-2 flex items-center gap-2 text-red-500 text-sm">
                <AlertCircle size={14} />
                <span>{error}</span>
              </div>
            )}
          </div>

          <div>
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Flags</p>
            <div className="flex flex-wrap gap-2">
              {FLAGS.map(f => (
                <button
                  key={f.key}
                  onClick={() => toggleFlag(f.key)}
                  title={f.description}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-mono font-semibold border transition-all ${flags.has(f.key) ? 'bg-brand-500 border-brand-500 text-white' : 'border-slate-200 dark:border-surface-700 text-slate-600 dark:text-slate-400 hover:border-brand-400'}`}
                >
                  {f.label}
                  <span className="text-xs opacity-70 font-sans normal-case">{f.description}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="section-card space-y-2">
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">Test String</label>
            <textarea
              className="textarea-field h-40"
              placeholder="Enter text to test against..."
              value={testText}
              onChange={e => setTestText(e.target.value)}
            />
          </div>

          <div className="section-card space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300">Matches</label>
              <span className={`badge text-xs font-mono ${result.count > 0 ? 'bg-brand-100 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400' : 'bg-slate-100 dark:bg-surface-800 text-slate-500'}`}>
                {result.count} match{result.count !== 1 ? 'es' : ''}
              </span>
            </div>
            <div
              className="h-40 overflow-y-auto font-mono text-sm bg-slate-50 dark:bg-surface-800 border border-slate-200 dark:border-surface-700 rounded-xl px-4 py-3 text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed"
              dangerouslySetInnerHTML={{ __html: result.html }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function escapeHtml(text: string) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
