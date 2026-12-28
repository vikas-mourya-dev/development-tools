import React, { useId } from 'react';
import { AlertCircle, ChevronDown } from 'lucide-react';

interface FieldProps {
  label: string;
  hint?: React.ReactNode;
  error?: string;
  /** Keep the label for screen readers only, e.g. when a panel title shows it. */
  hideLabel?: boolean;
}

interface FieldFrameProps extends FieldProps {
  id: string;
  children: React.ReactNode;
}

function FieldFrame({ id, label, hint, error, hideLabel, children }: FieldFrameProps) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className={hideLabel ? 'sr-only' : 'block text-sm font-medium mb-2'}>{label}</label>
      {children}
      {error ? (
        <p id={`${id}-note`} role="alert" className="mt-2 flex items-start gap-2 text-sm text-danger">
          <AlertCircle size={16} className="mt-0.5 flex-none" aria-hidden /> {error}
        </p>
      ) : hint ? (
        <p id={`${id}-note`} className="mt-2 text-sm text-muted">{hint}</p>
      ) : null}
    </div>
  );
}

function controlProps(id: string, { error, hint }: FieldProps) {
  return {
    id,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error || hint ? `${id}-note` : undefined,
  };
}

type InputProps = FieldProps & React.ComponentProps<'input'> & { prefixText?: string; suffixText?: string };

export function Input({ label, hint, error, hideLabel, prefixText, suffixText, className = '', ...rest }: InputProps) {
  const id = useId();
  const field = { label, hint, error, hideLabel };
  const control = <input className={`control ${className}`} {...controlProps(id, field)} {...rest} />;
  return (
    <FieldFrame id={id} {...field}>
      {prefixText || suffixText ? (
        <div className="flex items-center gap-2 font-mono text-muted">
          <span aria-hidden>{prefixText}</span>
          {control}
          <span aria-hidden className="whitespace-nowrap">{suffixText}</span>
        </div>
      ) : control}
    </FieldFrame>
  );
}

export function Textarea({ label, hint, error, hideLabel, className = '', ...rest }: FieldProps & React.ComponentProps<'textarea'>) {
  const id = useId();
  const field = { label, hint, error, hideLabel };
  return (
    <FieldFrame id={id} {...field}>
      <textarea spellCheck={false} className={`control ${className}`} {...controlProps(id, field)} {...rest} />
    </FieldFrame>
  );
}

export function Select({ label, hint, error, hideLabel, className = '', ...rest }: FieldProps & React.ComponentProps<'select'>) {
  const id = useId();
  const field = { label, hint, error, hideLabel };
  return (
    <FieldFrame id={id} {...field}>
      <div className="relative">
        <select className={`control ${className}`} {...controlProps(id, field)} {...rest} />
        <ChevronDown size={16} aria-hidden className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-muted" />
      </div>
    </FieldFrame>
  );
}

type SliderProps = Omit<React.ComponentProps<'input'>, 'type'> & { label: string; valueText: string };

export function Slider({ label, valueText, ...rest }: SliderProps) {
  const id = useId();
  return (
    <div>
      <div className="flex justify-between mb-2 text-sm">
        <label htmlFor={id} className="font-medium">{label}</label>
        <output htmlFor={id} className="font-mono text-accent-text">{valueText}</output>
      </div>
      <input id={id} type="range" className="range" aria-valuetext={valueText} {...rest} />
    </div>
  );
}
