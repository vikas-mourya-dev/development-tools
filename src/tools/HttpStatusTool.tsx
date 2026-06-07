import React, { useState, useMemo } from 'react';
import { Search } from 'lucide-react';
import { httpStatusCodes } from '../data/httpStatus';

const categoryColors: Record<string, string> = {
  '1xx': 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400',
  '2xx': 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400',
  '3xx': 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400',
  '4xx': 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400',
  '5xx': 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400',
};

const categoryLabels: Record<string, string> = {
  '1xx': 'Informational',
  '2xx': 'Success',
  '3xx': 'Redirection',
  '4xx': 'Client Error',
  '5xx': 'Server Error',
};

export function HttpStatusTool() {
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<typeof httpStatusCodes[0] | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>('All');

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return httpStatusCodes.filter(s => {
      const matchSearch = !q || s.code.toString().includes(q) || s.message.toLowerCase().includes(q);
      const matchCat = activeCategory === 'All' || s.category === activeCategory;
      return matchSearch && matchCat;
    });
  }, [search, activeCategory]);

  return (
    <div className="tool-page max-w-5xl">
      <div className="mb-8">
        <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white mb-1">HTTP Status Codes</h2>
        <p className="text-slate-500 dark:text-slate-400 text-sm">Search and explore HTTP status codes with detailed descriptions</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="relative">
            <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input type="text" placeholder="Search code or description..." className="input-field pl-10" value={search} onChange={e => setSearch(e.target.value)} />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {['All', '1xx', '2xx', '3xx', '4xx', '5xx'].map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                  activeCategory === cat
                    ? cat === 'All' ? 'bg-brand-500 text-white' : categoryColors[cat] + ' ring-2 ring-offset-1 ring-current'
                    : cat === 'All' ? 'btn-secondary !px-3 !py-1 text-xs' : categoryColors[cat] + ' opacity-60 hover:opacity-100'
                }`}
              >
                {cat === 'All' ? 'All' : cat}
              </button>
            ))}
          </div>

          <div className="section-card !p-0 overflow-hidden max-h-[60vh] overflow-y-auto">
            {filtered.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-sm">No results found</div>
            ) : (
              filtered.map(sc => (
                <button
                  key={sc.code}
                  onClick={() => setSelected(sc)}
                  className={`w-full text-left px-4 py-3 border-b border-slate-100 dark:border-surface-800 last:border-0 flex items-center gap-3 hover:bg-slate-50 dark:hover:bg-surface-800 transition-colors ${selected?.code === sc.code ? 'bg-brand-50 dark:bg-brand-900/20 border-l-2 border-l-brand-500' : ''}`}
                >
                  <span className={`badge font-mono font-bold ${categoryColors[sc.category]}`}>{sc.code}</span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 dark:text-white truncate">{sc.message}</p>
                    <p className="text-xs text-slate-400">{categoryLabels[sc.category]}</p>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        <div className="lg:col-span-3">
          {selected ? (
            <div className="section-card space-y-5 animate-fade-in">
              <div className="flex items-start gap-4">
                <div className={`text-4xl font-display font-bold badge px-4 py-3 ${categoryColors[selected.category]}`}>
                  {selected.code}
                </div>
                <div>
                  <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">{selected.message}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`badge text-xs ${categoryColors[selected.category]}`}>{selected.category}</span>
                    <span className="text-xs text-slate-400">{categoryLabels[selected.category]}</span>
                  </div>
                </div>
              </div>
              <div className="bg-slate-50 dark:bg-surface-800 rounded-xl p-4">
                <p className="text-sm font-semibold text-slate-600 dark:text-slate-400 mb-2">Description</p>
                <p className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed">{selected.description}</p>
              </div>
              <div className="bg-slate-50 dark:bg-surface-800 rounded-xl p-4">
                <p className="text-sm font-mono font-semibold text-slate-500">HTTP/{' '}
                  <span className="text-brand-500">{selected.code}</span>{' '}
                  <span className="text-slate-700 dark:text-slate-300">{selected.message}</span>
                </p>
              </div>
            </div>
          ) : (
            <div className="section-card flex flex-col items-center justify-center min-h-[300px] text-slate-400 dark:text-slate-500">
              <p className="text-4xl mb-3">🌐</p>
              <p className="font-medium">Select a status code</p>
              <p className="text-sm mt-1">Click any code from the list to see details</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
