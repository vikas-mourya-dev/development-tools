import React, { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CornerDownLeft, Search } from 'lucide-react';
import { toolById, tools } from '../data/tools';
import { useToolPrefs } from '../hooks/useToolPrefs';
import { searchTools } from '../utils/fuzzy';
import { ToolIcon } from './ToolIcon';

export function CommandPalette({ onClose }: { onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const navigate = useNavigate();
  const { favorites, recents } = useToolPrefs();

  // A native modal dialog traps focus and restores it on close.
  useLayoutEffect(() => {
    const dialog = dialogRef.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  const results = useMemo(() => {
    // Favorites and recents come first until you type.
    const ids = Array.from(new Set([...favorites, ...recents, ...tools.map(t => t.id)]));
    return searchTools(ids.map(id => toolById[id]), query);
  }, [query, favorites, recents]);

  useLayoutEffect(() => {
    listRef.current?.children[active]?.scrollIntoView({ block: 'nearest' });
  }, [active, results]);

  const open = (index: number) => {
    const result = results[index];
    if (!result) return;
    onClose();
    navigate(result.tool.path, { viewTransition: true });
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.nativeEvent.isComposing) return;
    const last = results.length - 1;
    if (e.key === 'ArrowDown') setActive(i => (i >= last ? 0 : i + 1));
    else if (e.key === 'ArrowUp') setActive(i => (i <= 0 ? Math.max(last, 0) : i - 1));
    else if (e.key === 'Enter') open(active);
    else return;
    e.preventDefault();
  };

  return (
    <dialog
      ref={dialogRef}
      className="palette"
      aria-label="Open a tool"
      onCancel={e => { e.preventDefault(); onClose(); }}
      onClick={e => { if (e.target === dialogRef.current) onClose(); }}
    >
      <div className="flex items-center gap-3 px-4 border-b">
        <Search size={20} aria-hidden className="text-muted flex-none" />
        <input
          autoFocus
          type="text"
          role="combobox"
          aria-expanded="true"
          aria-controls="palette-list"
          aria-activedescendant={results[active] && `palette-${results[active].tool.id}`}
          aria-label="Search tools"
          placeholder="Open a tool"
          autoComplete="off"
          value={query}
          onChange={e => { setQuery(e.target.value); setActive(0); }}
          onKeyDown={onKeyDown}
          className="flex-1 min-w-0 h-14 bg-transparent outline-none placeholder:text-muted"
        />
        <kbd className="kbd">Esc</kbd>
      </div>
      <ul ref={listRef} id="palette-list" role="listbox" aria-label="Tools" className="p-2 overflow-y-auto">
        {results.map(({ tool, indices }, i) => (
          <li
            key={tool.id}
            id={`palette-${tool.id}`}
            role="option"
            aria-selected={i === active}
            className="palette__option"
            onMouseMove={() => setActive(i)}
            onClick={() => open(i)}
          >
            <ToolIcon tool={tool} size={32} />
            <span className="flex-1 min-w-0 truncate">
              {indices.length === 0 ? tool.name : tool.name.split('').map((c, n) => (indices.includes(n) ? <mark key={n}>{c}</mark> : c))}
            </span>
            {i === active
              ? <CornerDownLeft size={16} aria-hidden className="text-muted" />
              : <span className="text-sm text-muted">{tool.category}</span>}
          </li>
        ))}
      </ul>
      {results.length === 0 && (
        <p role="status" className="px-4 pb-6 text-center text-muted">No tool matches “{query.trim()}”</p>
      )}
    </dialog>
  );
}
