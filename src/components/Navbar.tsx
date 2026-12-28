import React from 'react';
import { Link } from 'react-router-dom';
import { Moon, Search, Sun, Terminal } from 'lucide-react';
import { useDarkMode } from '../hooks/useDarkMode';
import { shortcutLabel } from '../utils/platform';
import { Button } from './ui/Button';

export function Navbar({ onOpenPalette }: { onOpenPalette: () => void }) {
  const { isDark, toggle } = useDarkMode();

  return (
    <header className="sticky top-0 z-50 border-b bg-bg" style={{ viewTransitionName: 'site-header' }}>
      <div className="page-width h-14 flex items-center justify-between">
        <Link to="/" viewTransition className="flex items-center gap-3 rounded-md font-display font-bold">
          <span className="grid place-items-center w-8 h-8 rounded-md bg-accent text-accent-ink">
            <Terminal size={16} strokeWidth={2.25} aria-hidden />
          </span>
          DevToolbox
        </Link>
        <div className="flex items-center gap-2">
          <Button variant="ghost" onClick={onOpenPalette} aria-label="Open a tool" aria-keyshortcuts="Control+K Meta+K">
            <Search size={18} aria-hidden />
            <kbd className="kbd hidden sm:inline-flex">{shortcutLabel}</kbd>
          </Button>
          <Button variant="ghost" iconOnly onClick={toggle} aria-label={isDark ? 'Use light theme' : 'Use dark theme'}>
            {isDark ? <Sun size={18} aria-hidden /> : <Moon size={18} aria-hidden />}
          </Button>
        </div>
      </div>
    </header>
  );
}
