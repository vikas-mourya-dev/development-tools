import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Tool } from '../types';

interface ToolCardProps {
  tool: Tool;
  index: number;
}

export function ToolCard({ tool, index }: ToolCardProps) {
  const navigate = useNavigate();

  return (
    <div
      className="tool-card animate-slide-up"
      style={{ animationDelay: `${index * 60}ms`, animationFillMode: 'both' }}
      onClick={() => navigate(tool.path)}
    >
      <div className="flex items-start justify-between mb-4">
        <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${tool.color} flex items-center justify-center text-white text-lg font-bold shadow-lg`}>
          {typeof tool.icon === 'string' && tool.icon.length <= 2 ? (
            <span className="text-base font-mono">{tool.icon}</span>
          ) : (
            <span>{tool.icon}</span>
          )}
        </div>
        <span className="badge bg-slate-100 dark:bg-surface-800 text-slate-500 dark:text-slate-400 text-xs">
          {tool.category}
        </span>
      </div>
      <h3 className="font-display text-base font-bold text-slate-900 dark:text-white mb-2 group-hover:text-brand-500 transition-colors">
        {tool.name}
      </h3>
      <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed mb-5">
        {tool.description}
      </p>
      <button className="flex items-center gap-2 text-brand-500 hover:text-brand-600 font-semibold text-sm transition-colors group/btn">
        Open Tool
        <ArrowRight size={14} className="transition-transform group-hover/btn:translate-x-1" />
      </button>
    </div>
  );
}
