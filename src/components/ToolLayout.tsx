import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { toolById, tools } from '../data/tools';
import { recordVisit } from '../hooks/useToolPrefs';
import { ToolId } from '../types';
import { FavoriteButton } from './FavoriteButton';
import { ToolIcon } from './ToolIcon';

export function ToolLayout({ id, children }: { id: ToolId; children: React.ReactNode }) {
  const tool = toolById[id];
  useEffect(() => recordVisit(id), [id]);

  return (
    <>
      <div className="flex items-center gap-4 py-3 border-b mb-6">
        <Link to="/" viewTransition className="flex items-center gap-2 flex-none text-sm text-muted hover:text-ink rounded-sm min-h-[2.25rem]">
          <ArrowLeft size={16} aria-hidden /> <span className="hidden sm:inline">All tools</span><span className="sm:hidden">All</span>
        </Link>
        <ToolSwitcher current={id} />
      </div>
      <div className="flex items-start gap-4 mb-6">
        <ToolIcon tool={tool} size={48} style={{ viewTransitionName: 'tool-icon' }} />
        <div className="flex-1 min-w-0">
          <h1 className="font-display text-xl sm:text-2xl font-bold leading-tight">
            <span className="inline-block" style={{ viewTransitionName: 'tool-title' }}>{tool.name}</span>
          </h1>
          <p className="text-muted mt-1">{tool.description}</p>
        </div>
        <FavoriteButton tool={tool} />
      </div>
      {children}
    </>
  );
}

function ToolSwitcher({ current }: { current: ToolId }) {
  const ref = useRef<HTMLElement>(null);

  // Bring the current tool into view without moving the page itself.
  useLayoutEffect(() => {
    const nav = ref.current;
    const link = nav?.querySelector<HTMLElement>('[aria-current="page"]');
    if (nav && link) nav.scrollLeft = link.offsetLeft - nav.offsetLeft - (nav.clientWidth - link.offsetWidth) / 2;
  }, [current]);

  return (
    <nav ref={ref} aria-label="Switch tool" className="switcher min-w-0">
      {tools.map(({ id, path, shortName, icon: Icon }) => (
        <Link key={id} to={path} viewTransition aria-current={id === current ? 'page' : undefined}>
          <Icon size={16} strokeWidth={1.75} aria-hidden /> {shortName}
        </Link>
      ))}
    </nav>
  );
}
