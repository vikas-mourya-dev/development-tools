import React, { useState, useCallback } from 'react';
import { AlertCircle, Eye, EyeOff, KeyRound, RefreshCw } from 'lucide-react';
import { CopyButton } from '../components/CopyButton';
import { ToolLayout } from '../components/ToolLayout';
import { Button } from '../components/ui/Button';
import { Slider } from '../components/ui/Field';
import { OutputPanel, Panel } from '../components/ui/Panel';
import { Toggle } from '../components/ui/Toggle';

const CHARS = {
  uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lowercase: 'abcdefghijklmnopqrstuvwxyz',
  numbers: '0123456789',
  symbols: '!@#$%^&*()-_=+[]{}|;:,.<>?',
};

function getStrength(password: string): { label: string; score: number; color: string } {
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 16) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[a-z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  if (score <= 2) return { label: 'Weak', score, color: 'bg-danger' };
  if (score <= 4) return { label: 'Medium', score, color: 'bg-warn' };
  return { label: 'Strong', score, color: 'bg-accent' };
}

export function PasswordTool() {
  const [length, setLength] = useState(16);
  const [options, setOptions] = useState({ uppercase: true, lowercase: true, numbers: true, symbols: false });
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(true);

  const generate = useCallback(() => {
    const charset = Object.entries(CHARS)
      .filter(([key]) => options[key as keyof typeof options])
      .map(([, chars]) => chars)
      .join('');
    if (!charset) return;
    const array = new Uint32Array(length);
    crypto.getRandomValues(array);
    setPassword(Array.from(array).map(n => charset[n % charset.length]).join(''));
  }, [length, options]);

  const strength = password ? getStrength(password) : null;

  const toggleOption = (key: keyof typeof options) => {
    setOptions(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const hasCharset = Object.values(options).some(Boolean);

  return (
    <ToolLayout id="password">
      <div className="tool-grid">
        <Panel title="Rules">
          <Slider label="Length" valueText={`${length} characters`} min={4} max={64} value={length} onChange={e => setLength(+e.target.value)} />
          <fieldset>
            <legend className="text-sm font-medium mb-1">Character sets</legend>
            <div className="grid sm:grid-cols-2 gap-x-5">
              {(Object.keys(CHARS) as Array<keyof typeof CHARS>).map(key => (
                <Toggle
                  key={key}
                  label={<span className="capitalize">{key}</span>}
                  description={`${CHARS[key].slice(0, 12)}${CHARS[key].length > 12 ? '…' : ''}`}
                  checked={options[key]}
                  onChange={() => toggleOption(key)}
                />
              ))}
            </div>
            {!hasCharset && (
              <p role="alert" className="mt-2 flex items-center gap-2 text-sm text-danger">
                <AlertCircle size={16} aria-hidden /> Turn on at least one character set.
              </p>
            )}
          </fieldset>
          <Button variant="primary" onClick={generate} disabled={!hasCharset}>
            <RefreshCw size={16} aria-hidden /> Generate password
          </Button>
        </Panel>

        <OutputPanel
          title="Password"
          actions={password && (
            <>
              <Button variant="ghost" size="sm" onClick={() => setShowPassword(p => !p)}>
                {showPassword ? <EyeOff size={16} aria-hidden /> : <Eye size={16} aria-hidden />} {showPassword ? 'Hide' : 'Show'}
              </Button>
              <CopyButton key={password} text={password} variant="primary" />
            </>
          )}
          empty={!password && { icon: KeyRound, title: 'No password yet', text: 'Pick your rules, then select Generate password.' }}
        >
          <div className="output-text text-lg break-all tracking-wide">{showPassword ? password : '•'.repeat(password.length)}</div>
          {strength && (
            <div>
              <p className="flex justify-between text-sm mb-2"><span className="text-muted">Strength</span> <strong>{strength.label}</strong></p>
              <div className="flex gap-1" aria-hidden>
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className={`h-1.5 flex-1 rounded-full transition-colors duration-slow ${i < strength.score ? strength.color : 'bg-surface-3'}`} />
                ))}
              </div>
            </div>
          )}
        </OutputPanel>
      </div>
    </ToolLayout>
  );
}
