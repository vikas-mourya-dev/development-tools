import React from 'react';
import { AlertCircle, CheckCircle2, LucideIcon } from 'lucide-react';

interface PanelProps {
  title: string;
  actions?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}

export function Panel({ title, actions, className = '', children }: PanelProps) {
  return (
    <section className={`panel ${className}`} aria-label={title}>
      <div className="panel__head">
        <h2 className="text-sm font-semibold">{title}</h2>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
      <div className="panel__body">{children}</div>
    </section>
  );
}

interface StateMessageProps {
  tone?: 'empty' | 'error' | 'success';
  icon?: LucideIcon;
  title: string;
  children?: React.ReactNode;
}

export function StateMessage({ tone = 'empty', icon, title, children }: StateMessageProps) {
  const Icon = icon ?? (tone === 'success' ? CheckCircle2 : AlertCircle);
  return (
    <div className={`state-message state-message--${tone}`}>
      <Icon size={28} strokeWidth={1.5} aria-hidden />
      <p className="font-medium">{title}</p>
      {children && <div className="text-sm text-muted">{children}</div>}
    </div>
  );
}

interface OutputPanelProps extends PanelProps {
  /** Shown instead of the output until there is something to show. */
  empty?: { icon: LucideIcon; title: string; text?: string } | false;
  error?: string;
}

export function OutputPanel({ empty, error, children, ...panel }: OutputPanelProps) {
  return (
    <Panel {...panel}>
      {error ? (
        <StateMessage tone="error" title={error} />
      ) : empty ? (
        <StateMessage icon={empty.icon} title={empty.title}>{empty.text}</StateMessage>
      ) : null}
      {/* Kept mounted so tools that draw into a ref can recover from errors. */}
      <div className="contents" hidden={!!error || !!empty}>{children}</div>
    </Panel>
  );
}
