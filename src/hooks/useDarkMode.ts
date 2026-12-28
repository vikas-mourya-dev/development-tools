import { useLayoutEffect, useState } from 'react';
import { withViewTransition } from '../utils/viewTransition';

/** The first theme is applied by the inline script in public/index.html. */
export function useDarkMode() {
  const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains('dark'));

  useLayoutEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  const toggle = () => {
    const next = !isDark;
    try {
      localStorage.setItem('theme', next ? 'dark' : 'light');
    } catch {
      // Storage can be blocked; the theme still changes for this visit.
    }
    withViewTransition(() => setIsDark(next));
  };

  return { isDark, toggle };
}
