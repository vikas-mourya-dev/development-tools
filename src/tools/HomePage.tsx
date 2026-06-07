import React, { useState, useMemo } from 'react';
import { Search, Zap } from 'lucide-react';
import { ToolCard } from '../components/ToolCard';
import { tools } from '../data/tools';

const categories = ['All', ...Array.from(new Set(tools.map(t => t.category)))];

export function HomePage() {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');

  const filtered = useMemo(() => {
    return tools.filter(tool => {
      const matchesSearch = search === '' ||
        tool.name.toLowerCase().includes(search.toLowerCase()) ||
        tool.description.toLowerCase().includes(search.toLowerCase());
      const matchesCat = activeCategory === 'All' || tool.category === activeCategory;
      return matchesSearch && matchesCat;
    });
  }, [search, activeCategory]);

  return (
    <main className="max-w-7xl mx-auto px-4 py-12">
      {/* Hero */}
      <div className="text-center mb-12 animate-fade-in">
        <div className="inline-flex items-center gap-2 badge bg-brand-100 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400 mb-5 px-3 py-1.5">
          <Zap size={12} />
          <span className="text-xs font-semibold">9 tools, all offline</span>
        </div>
        <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-slate-900 dark:text-white mb-4 leading-tight">
          Developer{' '}
          <span className="bg-gradient-to-r from-brand-400 to-brand-600 bg-clip-text text-transparent">
            Toolbox
          </span>
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-lg max-w-xl mx-auto">
          Essential utilities for developers. No backend, no sign-up, no data leaves your browser.
        </p>
      </div>

      {/* Search */}
      <div className="max-w-lg mx-auto mb-8 animate-slide-up">
        <div className="relative">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search tools..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="input-field pl-11"
          />
        </div>
      </div>

      {/* Category Filters */}
      <div className="flex flex-wrap gap-2 justify-center mb-10 animate-slide-up">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-4 py-1.5 rounded-xl text-sm font-medium transition-all duration-150 ${
              activeCategory === cat
                ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/25'
                : 'bg-white dark:bg-surface-900 border border-slate-200 dark:border-surface-800 text-slate-600 dark:text-slate-400 hover:border-brand-400'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Tools Grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((tool, i) => (
            <ToolCard key={tool.id} tool={tool} index={i} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 text-slate-400 dark:text-slate-500">
          <p className="text-4xl mb-3">🔍</p>
          <p className="text-lg font-medium">No tools found</p>
          <p className="text-sm">Try a different search term</p>
        </div>
      )}

      {/* Footer */}
      <footer className="mt-16 text-center text-sm text-slate-400 dark:text-slate-500 border-t border-slate-200 dark:border-surface-800 pt-8">
        Developer Toolbox · All tools run entirely in your browser · No data stored
      </footer>
    </main>
  );
}
