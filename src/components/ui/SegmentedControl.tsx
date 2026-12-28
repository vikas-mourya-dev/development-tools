import React, { useLayoutEffect, useRef, useState } from 'react';

interface Option<T extends string> { value: T; label: string; count?: number; }

interface SegmentedControlProps<T extends string> {
  label: string;
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
}

interface Box { x: number; y: number; width: number; height: number; }

export function SegmentedControl<T extends string>({ label, options, value, onChange }: SegmentedControlProps<T>) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<Box | null>(null);
  const [ready, setReady] = useState(false);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const measure = () => {
      const active = root.querySelector<HTMLElement>('[aria-pressed="true"]');
      if (active) setBox({ x: active.offsetLeft, y: active.offsetTop, width: active.offsetWidth, height: active.offsetHeight });
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    // Also covers the late web font swap, which changes button widths.
    const observer = new ResizeObserver(measure);
    Array.from(root.children).forEach(child => child.tagName === 'BUTTON' && observer.observe(child));
    return () => observer.disconnect();
  }, [value, options]);

  const select = (next: T) => {
    setReady(true);
    onChange(next);
  };

  return (
    <div ref={rootRef} role="group" aria-label={label} className="segmented">
      {box && (
        <span
          aria-hidden
          data-ready={ready}
          className="segmented__indicator"
          style={{ transform: `translate(${box.x}px, ${box.y}px)`, width: box.width, height: box.height }}
        />
      )}
      {options.map(o => (
        <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => select(o.value)}>
          {o.label}
          {o.count !== undefined && <span className="segmented__count">{o.count}</span>}
        </button>
      ))}
    </div>
  );
}
