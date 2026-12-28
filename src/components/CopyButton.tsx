import React from 'react';
import { Copy, Check } from 'lucide-react';
import { useClipboard } from '../hooks/useClipboard';
import { Button } from './ui/Button';

interface CopyButtonProps {
  text: string;
  /** What is being copied, e.g. "SHA-256". */
  label?: string;
  className?: string;
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'md' | 'sm';
  iconOnly?: boolean;
}

export function CopyButton({ text, label, className, variant = 'secondary', size = 'sm', iconOnly }: CopyButtonProps) {
  const { copy, copied } = useClipboard();
  const isCopied = copied !== null;
  const idle = label ? `Copy ${label}` : 'Copy';

  return (
    <Button
      variant={variant}
      size={size}
      iconOnly={iconOnly}
      className={className}
      onClick={() => copy(text, label)}
      disabled={!text}
      aria-label={iconOnly ? (isCopied ? 'Copied' : idle) : undefined}
    >
      {isCopied ? <Check size={16} className="copy-check" aria-hidden /> : <Copy size={16} aria-hidden />}
      {!iconOnly && (
        <span className="copy-label">
          <span aria-hidden={isCopied}>{idle}</span>
          <span aria-hidden={!isCopied}>Copied</span>
        </span>
      )}
    </Button>
  );
}
