import React, { useState, useMemo } from 'react';
import { Globe, SearchX } from 'lucide-react';
import { CopyButton } from '../components/CopyButton';
import { ToolLayout } from '../components/ToolLayout';
import { Input } from '../components/ui/Field';
import { OutputPanel, Panel, StateMessage } from '../components/ui/Panel';
import { SegmentedControl } from '../components/ui/SegmentedControl';
import { httpStatusCodes, StatusCode } from '../data/httpStatus';

type Category = StatusCode['category'];

const categoryColors: Record<Category, string> = {
  '1xx': 'bg-surface-3 text-ink',
  '2xx': 'bg-accent-soft text-accent-text',
  '3xx': 'bg-info-soft text-info',
  '4xx': 'bg-warn-soft text-warn',
  '5xx': 'bg-danger-soft text-danger',
};

const categoryLabels: Record<Category, string> = {
  '1xx': 'Informational',
  '2xx': 'Success',
  '3xx': 'Redirection',
  '4xx': 'Client Error',
  '5xx': 'Server Error',
};

const FILTERS = (['All', '1xx', '2xx', '3xx', '4xx', '5xx'] as const).map(value => ({ value, label: value }));

export function HttpStatusTool() {
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<StatusCode | null>(null);
  const [activeCategory, setActiveCategory] = useState<'All' | Category>('All');

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return httpStatusCodes.filter(s => {
      const matchSearch = !q || s.code.toString().includes(q) || s.message.toLowerCase().includes(q);
      const matchCat = activeCategory === 'All' || s.category === activeCategory;
      return matchSearch && matchCat;
    });
  }, [search, activeCategory]);

  return (
    <ToolLayout id="http-status">
      <div className="tool-grid">
        <Panel title="Status codes" actions={<span className="text-sm text-muted pr-2" role="status">{filtered.length} shown</span>}>
          <Input label="Search" hideLabel type="search" placeholder="Search by code or name" value={search} onChange={e => setSearch(e.target.value)} />
          <SegmentedControl label="Filter by class" options={FILTERS} value={activeCategory} onChange={setActiveCategory} />
          {filtered.length === 0 ? (
            <StateMessage icon={SearchX} title="No status code matches">Try a number such as 404, or a word such as “timeout”.</StateMessage>
          ) : (
            <ul className="-mx-2 h-[40vh] lg:h-[28rem] overflow-y-auto">
              {filtered.map(sc => (
                <li key={sc.code}>
                  <button
                    type="button"
                    aria-pressed={selected?.code === sc.code}
                    onClick={() => setSelected(sc)}
                    className={`w-full text-left px-2 py-2 rounded-md flex items-center gap-3 transition-colors -outline-offset-2 ${selected?.code === sc.code ? 'bg-surface-3' : 'hover:bg-surface-2'}`}
                  >
                    <span className={`badge ${categoryColors[sc.category]}`}>{sc.code}</span>
                    <span className="min-w-0 truncate">{sc.message}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <OutputPanel
          title="Details"
          // On phones the details sit above the list, where a tap can reveal them.
          className={selected ? 'order-first md:order-none' : ''}
          actions={selected && <CopyButton text={`${selected.code} ${selected.message}`} label="status" />}
          empty={!selected && { icon: Globe, title: 'Select a status code', text: 'Its meaning and status line appear here.' }}
        >
          {selected && (
            <div aria-live="polite" className="space-y-5">
              <div className="flex flex-wrap items-center gap-4">
                <span className={`font-mono text-4xl font-bold rounded-md px-4 py-3 ${categoryColors[selected.category]}`}>{selected.code}</span>
                <div>
                  <h3 className="text-xl font-semibold">{selected.message}</h3>
                  <p className="text-muted">{selected.category} {categoryLabels[selected.category]}</p>
                </div>
              </div>
              <p className="leading-relaxed max-w-prose">{selected.description}</p>
              <pre className="output-text">HTTP/ {selected.code} {selected.message}</pre>
            </div>
          )}
        </OutputPanel>
      </div>
    </ToolLayout>
  );
}
