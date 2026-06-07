import { useState } from 'react';
import toast from 'react-hot-toast';

export function useClipboard() {
  const [copied, setCopied] = useState<string | null>(null);

  const copy = async (text: string, label?: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(label || text);
      toast.success('Copied to clipboard!');
      setTimeout(() => setCopied(null), 2000);
    } catch {
      toast.error('Failed to copy');
    }
  };

  return { copy, copied };
}
