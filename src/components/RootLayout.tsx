import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Outlet, ScrollRestoration, useLocation, useNavigation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { tools } from '../data/tools';
import { CommandPalette } from './CommandPalette';
import { Navbar } from './Navbar';

export function RootLayout({ children }: { children?: React.ReactNode }) {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const mainRef = useRef<HTMLElement>(null);
  const { pathname } = useLocation();
  const lastPath = useRef(pathname);
  const isLoading = useNavigation().state !== 'idle';
  const closePalette = useCallback(() => setPaletteOpen(false), []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen(open => !open);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const tool = tools.find(t => t.path === pathname);
    document.title = tool ? `${tool.name} · DevToolbox` : 'DevToolbox';
    // Move keyboard and screen reader users to the new page's content.
    if (lastPath.current !== pathname) mainRef.current?.focus({ preventScroll: true });
    lastPath.current = pathname;
  }, [pathname]);

  return (
    <div className="min-h-screen flex flex-col">
      <a href="#main" className="skip-link btn btn--primary">Skip to content</a>
      {isLoading && <div className="nav-progress" />}
      <Navbar onOpenPalette={() => setPaletteOpen(true)} />
      <main id="main" ref={mainRef} tabIndex={-1} className="page-width flex-1 pb-12">
        {children ?? <Outlet />}
      </main>
      <footer className="border-t">
        <p className="page-width py-5 text-sm text-muted">Every tool runs in your browser. Favorites and recent tools are saved on this device only.</p>
      </footer>
      {paletteOpen && <CommandPalette onClose={closePalette} />}
      <ScrollRestoration />
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: 'var(--surface)',
            color: 'var(--text)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-md)',
            boxShadow: 'var(--shadow-md)',
            fontSize: '14px',
          },
          success: { iconTheme: { primary: 'var(--accent)', secondary: 'var(--accent-ink)' } },
          error: { iconTheme: { primary: 'var(--danger)', secondary: 'var(--surface)' } },
        }}
      />
    </div>
  );
}
