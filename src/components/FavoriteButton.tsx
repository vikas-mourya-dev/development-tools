import React from 'react';
import { Star } from 'lucide-react';
import { toggleFavorite, useToolPrefs } from '../hooks/useToolPrefs';
import { Tool } from '../types';
import { Button } from './ui/Button';

export function FavoriteButton({ tool, className }: { tool: Tool; className?: string }) {
  const isFavorite = useToolPrefs().favorites.includes(tool.id);
  return (
    <Button
      variant="ghost"
      size="sm"
      iconOnly
      className={className}
      aria-pressed={isFavorite}
      aria-label={`Favorite ${tool.name}`}
      onClick={() => toggleFavorite(tool.id)}
    >
      <Star size={16} aria-hidden className={isFavorite ? 'fill-current text-accent-text' : ''} />
    </Button>
  );
}
