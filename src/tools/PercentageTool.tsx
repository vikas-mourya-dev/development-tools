import React, { useState } from 'react';
import { AlertCircle, RotateCcw } from 'lucide-react';
import { CopyButton } from '../components/CopyButton';
import { ToolLayout } from '../components/ToolLayout';
import { Button } from '../components/ui/Button';
import { Input, Select } from '../components/ui/Field';
import { Panel } from '../components/ui/Panel';
import { SegmentedControl } from '../components/ui/SegmentedControl';
import {
  applyPercent, Calculation, findOriginal, parseNumber, percentChange, percentOf, roundTo, toPlainString, whatPercent,
} from '../utils/percentage';

const DECIMAL_MARK = (0.5).toLocaleString().includes(',') ? ',' : '.';

const format = (value: number) => value.toLocaleString(undefined, { maximumFractionDigits: 20 });
/** A number inside a formula, in brackets when its sign would be confusing. */
const term = (value: number) => (value < 0 ? `(${format(value)})` : format(value));

const MODES = ['percentOf', 'whatPercent', 'change', 'apply', 'original'] as const;
type Mode = typeof MODES[number];
interface Pair { x: string; y: string; }
const EMPTY = Object.fromEntries(MODES.map(m => [m, { x: '', y: '' }])) as Record<Mode, Pair>;

interface Answer {
  calculation: Calculation;
  /** The left side of the formula, before the equals sign. */
  formula: string;
  /** Text after the number, such as "increase". */
  note?: string;
  /** Show and copy the size only, because the note already says the direction. */
  unsigned?: boolean;
}

export function PercentageTool() {
  const [values, setValues] = useState(EMPTY);
  const [decimals, setDecimals] = useState(2);
  const [operation, setOperation] = useState<'plus' | 'minus'>('plus');
  const sign = operation === 'plus' ? '+' : '−';

  const row = (mode: Mode) => ({
    ...values[mode],
    decimals,
    onChange: (pair: Pair) => setValues(prev => ({ ...prev, [mode]: pair })),
  });

  return (
    <ToolLayout id="percentage">
      <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
        <div className="w-36">
          <Select label="Decimal places" value={decimals} onChange={e => setDecimals(+e.target.value)}>
            {[0, 1, 2, 3, 4, 5, 6].map(n => <option key={n} value={n}>{n}</option>)}
          </Select>
        </div>
        <Button onClick={() => setValues(EMPTY)}><RotateCcw size={16} aria-hidden /> Reset</Button>
      </div>

      <div className="grid gap-4">
        <CalculatorPanel
          {...row('percentOf')}
          title="Percent of a number"
          labels={['Percentage', 'Number']}
          sentence={(x, y) => <>What is <Unit>{x}%</Unit> of <Unit>{y}?</Unit></>}
          blankFormula="X / 100 × Y"
          answer={(x, y) => ({ calculation: percentOf(x, y), formula: `${term(x)} / 100 × ${term(y)}` })}
        />
        <CalculatorPanel
          {...row('whatPercent')}
          title="What percent"
          labels={['Part', 'Whole']}
          sentence={(x, y) => <>{x} is what percent of <Unit>{y}?</Unit></>}
          blankFormula="X / Y × 100"
          unit="%"
          answer={(x, y) => ({ calculation: whatPercent(x, y), formula: `${term(x)} / ${term(y)} × 100` })}
        />
        <CalculatorPanel
          {...row('change')}
          title="Percentage change"
          labels={['Starting value', 'New value']}
          sentence={(x, y) => <>From {x} to {y}</>}
          blankFormula="(Y − X) / |X| × 100"
          unit="%"
          answer={(x, y) => {
            const calculation = percentChange(x, y);
            return {
              calculation,
              formula: `(${format(y)} − ${term(x)}) / |${format(x)}| × 100`,
              note: calculation.ok ? calculation.direction : undefined,
              unsigned: true,
            };
          }}
        />
        <CalculatorPanel
          {...row('apply')}
          title="Add or subtract a percent"
          labels={['Number', 'Percentage']}
          sentence={(x, y) => (
            <>
              {x}
              <SegmentedControl
                label="Add or subtract"
                options={OPERATIONS}
                value={operation}
                onChange={setOperation}
              />
              <Unit>{y}%</Unit>
            </>
          )}
          blankFormula={`X × (1 ${sign} Y / 100)`}
          answer={(x, y) => {
            const calculation = applyPercent(x, y, operation);
            const difference = calculation.ok ? calculation.difference : 0;
            const isAdded = difference === 0 ? operation === 'plus' : difference > 0;
            return {
              calculation,
              formula: `${term(x)} × (1 ${sign} ${term(y)} / 100)`,
              note: `${format(roundTo(Math.abs(difference), decimals))} ${isAdded ? 'added' : 'removed'}`,
            };
          }}
        />
        <CalculatorPanel
          {...row('original')}
          title="Find the original"
          labels={['Part', 'Percentage']}
          sentence={(x, y) => <>{x} is <Unit>{y}%</Unit> of what number?</>}
          blankFormula="X / (Y / 100)"
          answer={(x, y) => ({ calculation: findOriginal(x, y), formula: `${term(x)} / (${term(y)} / 100)` })}
        />
      </div>
    </ToolLayout>
  );
}

const OPERATIONS = [{ value: 'plus' as const, label: 'plus' }, { value: 'minus' as const, label: 'minus' }];

/** Keeps an input and its punctuation on the same line. */
function Unit({ children }: { children: React.ReactNode }) {
  return <span className="inline-flex items-center gap-1">{children}</span>;
}

interface CalculatorPanelProps extends Pair {
  title: string;
  labels: [string, string];
  sentence: (x: React.ReactNode, y: React.ReactNode) => React.ReactNode;
  blankFormula: string;
  unit?: '%';
  decimals: number;
  onChange: (pair: Pair) => void;
  answer: (x: number, y: number) => Answer;
}

function CalculatorPanel({ title, labels, sentence, blankFormula, unit, decimals, x, y, onChange, answer }: CalculatorPanelProps) {
  const a = parseNumber(x, DECIMAL_MARK);
  const b = parseNumber(y, DECIMAL_MARK);
  const current = a.state === 'number' && b.state === 'number' ? answer(a.value, b.value) : null;
  const isInvalid = a.state === 'invalid' || b.state === 'invalid';

  let error = isInvalid ? `Enter numbers only, such as ${format(12.5)}` : '';
  let rounded = 0;
  let isExact = true;
  if (current?.calculation.ok) {
    rounded = roundTo(current.calculation.value, decimals);
    isExact = rounded === roundTo(current.calculation.value, 15);
  } else if (current && !current.calculation.ok) {
    error = current.calculation.error;
  }
  const hasResult = !!current && !error;
  const shown = current?.unsigned ? Math.abs(rounded) : rounded;

  const input = (name: 'x' | 'y') => (
    <span className="inline-block w-32 sm:w-40">
      <Input
        label={labels[name === 'x' ? 0 : 1]}
        hideLabel
        type="text"
        inputMode="decimal"
        autoComplete="off"
        placeholder={name.toUpperCase()}
        className="text-base"
        aria-invalid={(name === 'x' ? a : b).state === 'invalid' || undefined}
        value={name === 'x' ? x : y}
        onChange={e => onChange({ x, y, [name]: e.target.value })}
      />
    </span>
  );

  return (
    <Panel title={title} actions={<CopyButton text={hasResult ? toPlainString(shown) : ''} label="result" />}>
      <div className="grid md:grid-cols-2 gap-5 md:items-center">
        <div className="flex flex-wrap items-center gap-2 text-lg">{sentence(input('x'), input('y'))}</div>
        <div className="min-w-0">
          <div aria-live="polite" aria-atomic="true" className="min-h-[2.75rem] flex flex-wrap items-baseline gap-x-3">
            {error ? (
              <p className="flex items-center gap-2 self-center text-danger"><AlertCircle size={18} className="flex-none" aria-hidden /> {error}</p>
            ) : hasResult ? (
              <>
                <strong className="text-4xl font-semibold min-w-0" style={{ overflowWrap: 'anywhere' }}>{format(shown)}{unit}</strong>
                {/* The space keeps screen readers from joining two numbers. */}
                {current.note && <>{' '}<span className="text-lg text-muted">{current.note}</span></>}
              </>
            ) : (
              <span aria-hidden className="text-4xl text-muted">–</span>
            )}
          </div>
          {/* No ligatures: the code font would merge the signs in "|-50|". */}
          <p className="mt-1 font-mono text-sm text-muted" style={{ overflowWrap: 'anywhere', fontVariantLigatures: 'none' }}>
            {hasResult ? `${current.formula} ${isExact ? '=' : '≈'} ${format(rounded)}` : blankFormula}
          </p>
        </div>
      </div>
    </Panel>
  );
}
