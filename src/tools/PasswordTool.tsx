import React, { useState, useCallback } from 'react';
import { RefreshCw, Eye, EyeOff } from 'lucide-react';
import { CopyButton } from '../components/CopyButton';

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
  if (score <= 2) return { label: 'Weak', score, color: 'bg-red-500' };
  if (score <= 4) return { label: 'Medium', score, color: 'bg-yellow-500' };
  return { label: 'Strong', score, color: 'bg-brand-500' };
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

  return (
    <div className="tool-page">
      <div className="mb-8">
        <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white mb-1">Password Generator</h2>
        <p className="text-slate-500 dark:text-slate-400 text-sm">Generate cryptographically secure random passwords</p>
      </div>

      <div className="space-y-5">
        <div className="section-card space-y-5">
          <div>
            <div className="flex justify-between mb-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Length</label>
              <span className="font-mono text-sm font-bold text-brand-500">{length}</span>
            </div>
            <input
              type="range" min={4} max={64} value={length}
              onChange={e => setLength(+e.target.value)}
              className="w-full accent-brand-500"
            />
            <div className="flex justify-between text-xs text-slate-400 mt-1">
              <span>4</span><span>64</span>
            </div>
          </div>

          <div>
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">Character Sets</p>
            <div className="grid grid-cols-2 gap-3">
              {(Object.keys(CHARS) as Array<keyof typeof CHARS>).map(key => (
                <label
                  key={key}
                  className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                    options[key]
                      ? 'border-brand-400 bg-brand-50 dark:bg-brand-900/20'
                      : 'border-slate-200 dark:border-surface-700 hover:border-slate-300 dark:hover:border-surface-600'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={options[key]}
                    onChange={() => toggleOption(key)}
                    className="accent-brand-500"
                  />
                  <div>
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300 capitalize">{key}</p>
                    <p className="text-xs text-slate-400 font-mono">
                      {CHARS[key].slice(0, 12)}{CHARS[key].length > 12 ? '…' : ''}
                    </p>
                  </div>
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="section-card space-y-4">
          {password ? (
            <>
              <div className="relative">
                <div className={`font-mono text-base bg-slate-50 dark:bg-surface-800 border border-slate-200 dark:border-surface-700 rounded-xl px-4 py-4 pr-12 break-all tracking-wider ${showPassword ? '' : 'text-transparent select-none'} text-slate-800 dark:text-slate-200`}>
                  {showPassword ? password : '•'.repeat(password.length)}
                </div>
                <button
                  onClick={() => setShowPassword(p => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>

              {strength && (
                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="font-medium text-slate-600 dark:text-slate-400">Strength</span>
                    <span className={`font-bold ${strength.label === 'Weak' ? 'text-red-500' : strength.label === 'Medium' ? 'text-yellow-500' : 'text-brand-500'}`}>
                      {strength.label}
                    </span>
                  </div>
                  <div className="flex gap-1">
                    {Array.from({ length: 6 }).map((_, i) => (
                      <div
                        key={i}
                        className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${i < strength.score ? strength.color : 'bg-slate-200 dark:bg-surface-700'}`}
                      />
                    ))}
                  </div>
                </div>
              )}

              <div className="flex gap-3">
                <CopyButton text={password} variant="secondary" className="flex-1 justify-center" />
              </div>
            </>
          ) : (
            <div className="text-center py-8 text-slate-400 dark:text-slate-500">
              <p className="text-sm">Click generate to create a password</p>
            </div>
          )}
        </div>

        <button
          onClick={generate}
          disabled={!Object.values(options).some(Boolean)}
          className="btn-primary w-full py-3 flex items-center justify-center gap-2 text-base"
        >
          <RefreshCw size={16} />
          Generate Password
        </button>
      </div>
    </div>
  );
}
