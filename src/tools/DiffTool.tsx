import React, { useState } from 'react';
import * as Diff from 'diff';
import { GitCompare } from 'lucide-react';
import { CopyButton } from '../components/CopyButton';
import { ToolLayout } from '../components/ToolLayout';
import { Button } from '../components/ui/Button';
import { Textarea } from '../components/ui/Field';
import { OutputPanel, Panel, StateMessage } from '../components/ui/Panel';

type DiffLine = { type: 'added' | 'removed' | 'unchanged'; value: string };

const linePrefix = { added: '+', removed: '-', unchanged: ' ' };
const lineClass = { added: 'bg-accent-soft text-accent-text', removed: 'bg-danger-soft text-danger', unchanged: 'text-muted' };

export function DiffTool() {
  const [original, setOriginal] = useState('');
  const [modified, setModified] = useState('');
  const [diffResult, setDiffResult] = useState<DiffLine[]>([]);
  const [hasCompared, setHasCompared] = useState(false);

  const compare = () => {
    const changes = Diff.diffLines(original, modified);
    const lines: DiffLine[] = [];
    changes.forEach(part => {
      const partLines = part.value.split('\n').filter((_, i, arr) => !(i === arr.length - 1 && part.value.endsWith('\n')));
      partLines.forEach(line => {
        lines.push({
          type: part.added ? 'added' : part.removed ? 'removed' : 'unchanged',
          value: line,
        });
      });
    });
    setDiffResult(lines);
    setHasCompared(true);
  };

  const addedCount = diffResult.filter(l => l.type === 'added').length;
  const removedCount = diffResult.filter(l => l.type === 'removed').length;
  const isIdentical = addedCount + removedCount === 0;

  return (
    <ToolLayout id="diff">
      <div className="tool-grid">
        <Panel title="Original text">
          <Textarea hideLabel label="Original text" className="h-52" placeholder="Paste the original text" value={original} onChange={e => setOriginal(e.target.value)} />
        </Panel>
        <Panel title="Modified text">
          <Textarea hideLabel label="Modified text" className="h-52" placeholder="Paste the modified text" value={modified} onChange={e => setModified(e.target.value)} />
        </Panel>
      </div>

      <Button variant="primary" onClick={compare} className="my-4 w-full sm:w-auto">
        <GitCompare size={16} aria-hidden /> Compare
      </Button>

      <OutputPanel
        title="Differences"
        actions={hasCompared && !isIdentical && (
          <>
            <span className="badge bg-accent-soft text-accent-text">+{addedCount} added</span>
            <span className="badge bg-danger-soft text-danger">-{removedCount} removed</span>
            <CopyButton text={diffResult.map(l => `${linePrefix[l.type]} ${l.value}`).join('\n')} label="diff" />
          </>
        )}
        empty={!hasCompared && { icon: GitCompare, title: 'Nothing compared yet', text: 'Add text to both sides, then select Compare.' }}
      >
        {isIdentical ? (
          <StateMessage tone="success" title="No differences found">The texts are identical.</StateMessage>
        ) : (
          <div className="border rounded-md overflow-x-auto" tabIndex={0} role="region" aria-label="Changed lines">
            <table className="w-full text-sm font-mono">
              <tbody>
                {diffResult.map((line, i) => (
                  <tr key={i} className={lineClass[line.type]}>
                    <td className="px-3 py-1 text-xs select-none w-8 text-right border-r text-muted">{line.type !== 'removed' ? (i + 1) : ''}</td>
                    <td className="px-2 py-1 select-none w-5 font-bold text-center">{linePrefix[line.type]}</td>
                    <td className="px-3 py-1 whitespace-pre">{line.value || '\u00A0'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </OutputPanel>
    </ToolLayout>
  );
}
