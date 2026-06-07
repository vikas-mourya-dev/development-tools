import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Moon, Sun, ArrowLeft, Terminal } from 'lucide-react';
import { useDarkMode } from '../hooks/useDarkMode';
import { tools } from '../data/tools';

export function Navbar() {
  const { isDark, toggle } = useDarkMode();
  const navigate = useNavigate();
  const location = useLocation();
  const isHome = location.pathname === '/';
  const currentTool = tools.find(t => t.path === location.pathname);

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 dark:border-surface-800 bg-white/80 dark:bg-surface-950/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {!isHome && (
            <button
              onClick={() => navigate('/')}
              className="btn-secondary !px-2 !py-2 mr-1"
              aria-label="Back"
            >
              <ArrowLeft size={16} />
            </button>
          )}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center shadow-lg shadow-brand-500/30">
              <Terminal size={14} className="text-white" />
            </div>
            <div>
              <span className="font-display text-sm font-bold text-slate-900 dark:text-white">
                DevToolbox
              </span>
              {currentTool && (
                <span className="text-slate-400 dark:text-slate-500 text-sm font-normal"> / {currentTool.name}</span>
              )}
            </div>
          </Link>
        </div>

        <div className="flex items-center gap-3">
          {!isHome && currentTool && (
            <span className="hidden sm:flex badge bg-slate-100 dark:bg-surface-800 text-slate-600 dark:text-slate-400">
              {currentTool.category}
            </span>
          )}
          <button
            onClick={toggle}
            className="btn-secondary !px-2.5 !py-2.5"
            aria-label="Toggle dark mode"
          >
            {isDark ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </div>
      </div>
    </header>
  );
}
