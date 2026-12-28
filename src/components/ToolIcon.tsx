import React from 'react';
import { Tool } from '../types';

interface ToolIconProps { tool: Tool; size?: number; style?: React.CSSProperties; }

export function ToolIcon({ tool, size = 40, style }: ToolIconProps) {
  const Icon = tool.icon;
  return (
    <span className="tool-icon" style={{ width: size, height: size, ...style }} aria-hidden>
      <Icon size={Math.round(size * 0.5)} strokeWidth={1.75} />
    </span>
  );
}
