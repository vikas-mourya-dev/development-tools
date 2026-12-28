import React, { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { RefreshCw, Download } from 'lucide-react';
import toast from 'react-hot-toast';
import { CopyButton } from '../components/CopyButton';
import { ToolLayout } from '../components/ToolLayout';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Field';
import { OutputPanel, Panel } from '../components/ui/Panel';

export function UUIDTool() {
  const [uuids, setUuids] = useState<string[]>(() => [uuidv4()]);
  const [count, setCount] = useState(5);
  const isBulk = uuids.length > 1;

  const generateOne = () => setUuids([uuidv4()]);
  const generateBulk = () => setUuids(Array.from({ length: count }, () => uuidv4()));

  const downloadAll = () => {
    const blob = new Blob([uuids.join('\n')], { type: 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'uuids.txt';
    a.click();
    toast.success('UUIDs downloaded');
  };

  return (
    <ToolLayout id="uuid">
      <div className="tool-grid">
        <Panel title="Generate">
          <Button variant="primary" onClick={generateOne}><RefreshCw size={16} aria-hidden /> Generate one UUID</Button>
          <div className="border-t pt-5 flex flex-wrap items-end gap-3">
            <div className="w-24">
              <Input
                label="How many"
                type="number" min={1} max={100} value={count}
                onChange={e => setCount(Math.max(1, Math.min(100, +e.target.value)))}
              />
            </div>
            <Button onClick={generateBulk} className="min-h-[2.75rem]">
              <RefreshCw size={16} aria-hidden /> Generate {count} UUID{count === 1 ? '' : 's'}
            </Button>
          </div>
          <p className="text-sm text-muted">Up to 100 at a time. Each one is a random version 4 UUID.</p>
        </Panel>

        <OutputPanel
          title={isBulk ? `${uuids.length} UUIDs` : 'UUID'}
          actions={isBulk && (
            <>
              <Button size="sm" onClick={downloadAll}><Download size={16} aria-hidden /> Download TXT</Button>
              <CopyButton key={uuids[0]} text={uuids.join('\n')} label="all" variant="primary" />
            </>
          )}
        >
          <ol className="-my-2 max-h-[28rem] overflow-y-auto">
            {uuids.map((id, i) => (
              <li key={id} className="flex items-center gap-3 py-1 border-b last:border-0">
                {isBulk && <span className="w-6 text-right font-mono text-xs text-muted">{i + 1}</span>}
                <code className={`flex-1 min-w-0 font-mono break-all ${isBulk ? 'text-sm' : 'text-base text-accent-text py-2'}`}>{id}</code>
                <CopyButton text={id} variant={isBulk ? 'ghost' : 'primary'} iconOnly={isBulk} label={isBulk ? `UUID ${i + 1}` : undefined} />
              </li>
            ))}
          </ol>
        </OutputPanel>
      </div>
    </ToolLayout>
  );
}
