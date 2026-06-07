import React from 'react';
import { Copy, Check } from 'lucide-react';
import { useClipboard } from '../hooks/useClipboard';

interface CopyButtonProps {
  text: string;
  label?: string;
  className?: string;
  variant?: 'primary' | 'secondary' | 'ghost';
}

export function CopyButton({ text, label, className = '', variant = 'secondary' }: CopyButtonProps) {
  const { copy, copied } = useClipboard();
  const isCopied = copied !== null;

  const variantClass = {
    primary: 'btn-primary',
    secondary: 'btn-secondary',
    ghost: 'text-slate-500 hover:text-brand-500 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-surface-800 transition-all',
  }[variant];

  return (
    <button
      onClick={() => copy(text, label)}
      className={`${variantClass} flex items-center gap-1.5 ${className}`}
      disabled={!text}
    >
      {isCopied ? <Check size={14} className="text-brand-500" /> : <Copy size={14} />}
      {variant !== 'ghost' && (label ? (isCopied ? 'Copied!' : `Copy ${label}`) : isCopied ? 'Copied!' : 'Copy')}
    </button>
  );
}
