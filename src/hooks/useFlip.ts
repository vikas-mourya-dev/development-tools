import { RefObject, useLayoutEffect, useRef } from 'react';

type Position = { x: number; y: number };

/** Reads a duration token in ms. Minified CSS may write 320ms as .32s. */
function readDuration(token: string) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(token).trim();
  return parseFloat(value) * (value.endsWith('ms') ? 1 : 1000) || 0;
}

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function readPositions(root: HTMLElement) {
  const positions = new Map<string, Position>();
  root.querySelectorAll<HTMLElement>('[data-flip]').forEach(el => {
    positions.set(el.dataset.flip!, { x: el.offsetLeft, y: el.offsetTop });
  });
  return positions;
}

/** Slides `[data-flip]` children to their new place whenever `signature` changes. */
export function useFlip(ref: RefObject<HTMLElement | null>, signature: string) {
  const previous = useRef<Map<string, Position> | null>(null);

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    const before = previous.current;
    const after = readPositions(root);
    previous.current = after;

    if (before && !reducedMotion() && typeof root.animate === 'function') {
      const timing = { duration: readDuration('--duration-slow'), easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' };
      root.querySelectorAll<HTMLElement>('[data-flip]').forEach(el => {
        const from = before.get(el.dataset.flip!);
        const to = after.get(el.dataset.flip!)!;
        if (!from) {
          el.animate([{ opacity: 0, transform: 'scale(0.96)' }, { opacity: 1, transform: 'none' }], timing);
        } else if (from.x !== to.x || from.y !== to.y) {
          el.animate([{ transform: `translate(${from.x - to.x}px, ${from.y - to.y}px)` }, { transform: 'none' }], timing);
        }
      });
    }

    // Keep positions current when the window, not the filter, moves tiles.
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => { previous.current = readPositions(root); });
    observer.observe(root);
    return () => observer.disconnect();
  }, [ref, signature]);
}
