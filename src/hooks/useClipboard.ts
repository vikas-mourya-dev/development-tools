import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';

export function useClipboard() {
  const [copied, setCopied] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async (text: string, label?: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(label || text);
      toast.success('Copied to clipboard', { id: 'clipboard' });
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(null), 2000);
    } catch {
      toast.error('Could not copy. Select the text and copy it manually.', { id: 'clipboard' });
    }
  };

  return { copy, copied };
}
