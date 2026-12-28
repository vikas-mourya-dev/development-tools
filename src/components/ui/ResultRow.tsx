import React from 'react';
import { CopyButton } from '../CopyButton';

/** One labelled value with its own copy button. Use inside a <dl>. */
export function ResultRow({ label, value, canCopy = true }: { label: string; value: string; canCopy?: boolean }) {
  return (
    <div className="flex items-center gap-3 py-2 border-b last:border-0 min-h-[3rem]">
      <dt className="w-28 flex-none text-sm text-muted">{label}</dt>
      <dd className="flex-1 min-w-0 font-mono text-sm" style={{ overflowWrap: 'anywhere' }}>{value}</dd>
      {canCopy && <CopyButton text={value} label={label} variant="ghost" iconOnly />}
    </div>
  );
}
