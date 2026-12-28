import { useSyncExternalStore } from 'react';
import { toolById } from '../data/tools';
import { ToolId } from '../types';

interface ToolPrefs { favorites: ToolId[]; recents: ToolId[]; }

const KEY = 'devtoolbox:tools';
const MAX_RECENTS = 4;
const listeners = new Set<() => void>();

function readIds(value: unknown): ToolId[] {
  return Array.isArray(value) ? value.filter((id): id is ToolId => typeof id === 'string' && id in toolById) : [];
}

function load(): ToolPrefs {
  try {
    const stored = JSON.parse(localStorage.getItem(KEY) || '{}');
    return { favorites: readIds(stored?.favorites), recents: readIds(stored?.recents) };
  } catch {
    return { favorites: [], recents: [] };
  }
}

let prefs = load();

function save(next: ToolPrefs) {
  prefs = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage can be full or blocked; keep the choice for this visit.
  }
  listeners.forEach(notify => notify());
}

function subscribe(notify: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY && e.key !== null) return;
    prefs = load();
    notify();
  };
  listeners.add(notify);
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(notify);
    window.removeEventListener('storage', onStorage);
  };
}

export function toggleFavorite(id: ToolId) {
  const { favorites } = prefs;
  save({ ...prefs, favorites: favorites.includes(id) ? favorites.filter(f => f !== id) : [...favorites, id] });
}

export function recordVisit(id: ToolId) {
  if (prefs.recents[0] === id) return;
  save({ ...prefs, recents: [id, ...prefs.recents.filter(r => r !== id)].slice(0, MAX_RECENTS) });
}

export function useToolPrefs() {
  return useSyncExternalStore(subscribe, () => prefs);
}
