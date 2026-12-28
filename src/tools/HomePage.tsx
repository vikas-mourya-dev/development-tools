import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { History, Search, SearchX, Star } from 'lucide-react';
import { ToolTile } from '../components/ToolTile';
import { Button } from '../components/ui/Button';
import { SegmentedControl } from '../components/ui/SegmentedControl';
import { toolById, tools } from '../data/tools';
import { useFlip } from '../hooks/useFlip';
import { useToolPrefs } from '../hooks/useToolPrefs';
import { ToolId } from '../types';
import { bentoSpans } from '../utils/bento';
import { matchesText } from '../utils/fuzzy';
import { shortcutLabel } from '../utils/platform';

const ALL = 'All';
const categories = [ALL, ...Array.from(new Set(tools.map(t => t.category)))].map(value => ({
  value,
  label: value,
  count: value === ALL ? tools.length : tools.filter(t => t.category === value).length,
}));

// The staggered reveal plays once per visit, not each time you return home.
let hasRevealed = false;

export function HomePage() {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState(ALL);
  const [reveal] = useState(!hasRevealed);
  const gridRef = useRef<HTMLUListElement>(null);
  const navigate = useNavigate();
  const { favorites, recents } = useToolPrefs();

  useEffect(() => { hasRevealed = true; }, []);

  const filtered = useMemo(
    () => tools.filter(t => (activeCategory === ALL || t.category === activeCategory) && matchesText(t, search)),
    [search, activeCategory],
  );
  const isFullSet = filtered.length === tools.length;
  const spans = useMemo(() => bentoSpans(filtered, isFullSet), [filtered, isFullSet]);
  useFlip(gridRef, filtered.map(t => t.id).join());

  // Only tiles present on first load take part in the reveal.
  const [touched, setTouched] = useState(false);
  const revealProps = (i: number) => (reveal && !touched ? { className: 'reveal', style: { '--i': i } as React.CSSProperties } : {});

  const reset = () => { setSearch(''); setActiveCategory(ALL); };
  const openFirst = (e: React.FormEvent) => {
    e.preventDefault();
    if (search.trim() && filtered[0]) navigate(filtered[0].path, { viewTransition: true });
  };

  return (
    <>
      <div className="hero">
        <div {...revealProps(0)}>
          <h1 className="font-display font-bold mb-2">Developer tools that stay in your browser</h1>
          <p className="text-muted mb-6">
            {tools.length} utilities. No sign-up, and nothing you type leaves this page.
          </p>
        </div>
        <div {...revealProps(1)}>
          <form role="search" className="hero-search" onSubmit={openFirst}>
            <Search size={20} aria-hidden className="absolute left-4 top-1/2 -translate-y-1/2 text-muted pointer-events-none" />
            <input
              type="search"
              aria-label="Search tools"
              placeholder="Search tools"
              autoComplete="off"
              value={search}
              onChange={e => { setTouched(true); setSearch(e.target.value); }}
              className="control"
            />
            <kbd className="kbd hidden sm:inline-flex absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">{shortcutLabel}</kbd>
          </form>
        </div>
        {(favorites.length > 0 || recents.length > 0) && (
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-3">
            <QuickLinks label="Favorites" icon={<Star size={16} aria-hidden />} ids={favorites} />
            <QuickLinks label="Recent" icon={<History size={16} aria-hidden />} ids={recents.filter(id => !favorites.includes(id))} />
          </div>
        )}
      </div>

      <div className="mb-4">
        <SegmentedControl
          label="Filter by category"
          options={categories}
          value={activeCategory}
          onChange={value => { setTouched(true); setActiveCategory(value); }}
        />
      </div>
      <p className="sr-only" role="status">{filtered.length} of {tools.length} tools shown</p>

      <ul ref={gridRef} className="bento">
        {filtered.map((tool, i) => (
          <ToolTile key={tool.id} tool={tool} span={spans.get(tool.id)!} revealIndex={reveal && !touched ? i + 2 : undefined} />
        ))}
      </ul>

      {filtered.length === 0 && (
        <div className="panel state-message py-10">
          <SearchX size={28} strokeWidth={1.5} aria-hidden />
          <p className="font-medium text-ink">
            No {activeCategory === ALL ? '' : `${activeCategory} `}tool matches “{search.trim()}”
          </p>
          <p className="text-sm">Try a task instead, such as “encode”, “sha256” or “compare”.</p>
          <Button className="mt-3" onClick={reset}>Show all {tools.length} tools</Button>
        </div>
      )}
    </>
  );
}

function QuickLinks({ label, icon, ids }: { label: string; icon: React.ReactNode; ids: ToolId[] }) {
  if (ids.length === 0) return null;
  return (
    <nav aria-label={label} className="flex flex-wrap items-center gap-2">
      <span className="flex items-center gap-2 text-sm text-muted">{icon} {label}</span>
      {ids.map(id => (
        <Link key={id} to={toolById[id].path} viewTransition className="quick-link">{toolById[id].shortName}</Link>
      ))}
    </nav>
  );
}
