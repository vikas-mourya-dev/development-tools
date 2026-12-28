import React from 'react';

interface ToggleProps {
  label: React.ReactNode;
  description?: string;
  checked: boolean;
  onChange: () => void;
}

export function Toggle({ label, description, checked, onChange }: ToggleProps) {
  return (
    <label className="toggle">
      <input type="checkbox" role="switch" checked={checked} onChange={onChange} />
      <span className="min-w-0 text-sm">
        <span className="block font-medium">{label}</span>
        {description && <span className="block text-muted font-mono text-xs break-all">{description}</span>}
      </span>
    </label>
  );
}
