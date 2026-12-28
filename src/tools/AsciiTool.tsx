import React, { useMemo, useState } from 'react';
import { CaseSensitive, SearchX } from 'lucide-react';
import { ToolLayout } from '../components/ToolLayout';
import { Input } from '../components/ui/Field';
import { OutputPanel, Panel, StateMessage } from '../components/ui/Panel';
import { ResultRow } from '../components/ui/ResultRow';
import { SegmentedControl } from '../components/ui/SegmentedControl';
import { ASCII_TABLE, describeChar, parseCode } from '../utils/charCodes';

type Filter = 'All' | 'Printable' | 'Control';
const FILTERS = (['All', 'Printable', 'Control'] as Filter[]).map(value => ({ value, label: value }));

export function AsciiTool() {
  const [codes, setCodes] = useState<number[]>([65]);
  const [codeText, setCodeText] = useState('65');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<Filter>('All');

  const infos = useMemo(() => codes.map(describeChar), [codes]);
  const info = infos[0];
  const codeError = codeText.trim() && parseCode(codeText) === null ? 'Enter a code such as 65, 0x41 or U+0041' : '';

  const select = (next: number[]) => {
    setCodes(next);
    setCodeText(next.length ? String(next[0]) : '');
  };
  const changeCode = (value: string) => {
    setCodeText(value);
    const code = parseCode(value);
    setCodes(code === null ? [] : [code]);
  };

  const rows = useMemo(() => {
    const raw = search.trim();
    const q = raw.toLowerCase();
    return ASCII_TABLE.filter(c => {
      if (filter !== 'All' && c.isControl !== (filter === 'Control')) return false;
      // One character finds itself; a longer search looks at codes and names.
      if (raw.length === 1 && !/\d/.test(raw)) return c.symbol === raw;
      return !q || c.decimal === q || c.hex.toLowerCase() === q.replace(/^0x/, '') || c.symbol.toLowerCase() === q || c.name.toLowerCase().includes(q);
    });
  }, [search, filter]);

  return (
    <ToolLayout id="ascii">
      <div className="tool-grid mb-4">
        <Panel title="Look up">
          <Input
            label="Character"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            placeholder="A"
            hint="Letters, symbols and emoji all work. Several at once show every code."
            // Control characters have nothing to show in a text box.
            value={infos.some(c => c.isControl) ? '' : String.fromCodePoint(...codes)}
            onChange={e => select(Array.from(e.target.value).slice(0, 200).map(c => c.codePointAt(0)!))}
          />
          <Input
            label="Code"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            placeholder="65"
            hint="Decimal, hex (0x41) or Unicode (U+0041)"
            error={codeError}
            value={codeText}
            onChange={e => changeCode(e.target.value)}
          />
        </Panel>

        <OutputPanel
          title="Codes"
          empty={!info && { icon: CaseSensitive, title: codeError ? 'No character to show' : 'Enter a character or a code' }}
        >
          {info && (
            <div aria-live="polite">
              <p className="flex items-center gap-4 mb-3">
                <span className="grid place-items-center min-w-[4rem] h-16 px-3 rounded-md bg-accent-soft text-accent-text text-3xl font-mono font-semibold">{info.symbol}</span>
                <span className="text-lg font-medium">{info.name}</span>
              </p>
              <dl>
                {infos.length > 1 && <ResultRow label="All codes" value={infos.map(c => c.decimal).join(' ')} />}
                {infos.length > 1 && <ResultRow label="All in hex" value={infos.map(c => c.hex).join(' ')} />}
                <ResultRow label="Decimal" value={info.decimal} />
                <ResultRow label="Hex" value={info.hex} />
                <ResultRow label="Octal" value={info.octal} />
                <ResultRow label="Binary" value={info.binary} />
                <ResultRow label="HTML" value={info.html || 'Not allowed in HTML'} canCopy={!!info.html} />
                <ResultRow label="Unicode" value={info.unicode} />
                <ResultRow label="UTF-8 bytes" value={info.utf8} />
                <ResultRow label="JavaScript" value={info.escape} />
              </dl>
            </div>
          )}
        </OutputPanel>
      </div>

      <Panel title="ASCII table" actions={<span role="status" className="text-sm text-muted pr-2">{rows.length} shown</span>}>
        <div className="flex flex-wrap items-center gap-4">
          <div className="w-full sm:w-72">
            <Input label="Search the table" hideLabel type="search" placeholder="Search by code or name" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <SegmentedControl label="Filter characters" options={FILTERS} value={filter} onChange={setFilter} />
        </div>
        {rows.length === 0 ? (
          <StateMessage icon={SearchX} title="No character matches">Try a number such as 10, or a name such as “tab”.</StateMessage>
        ) : (
          <div className="max-h-[28rem] overflow-y-auto">
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 bg-surface text-muted">
                <tr>
                  <th scope="col" className="py-2 pr-3 font-medium">Char</th>
                  <th scope="col" className="py-2 pr-3 font-medium">Dec</th>
                  <th scope="col" className="py-2 pr-3 font-medium">Hex</th>
                  <th scope="col" className="py-2 pr-3 font-medium hidden sm:table-cell">Octal</th>
                  <th scope="col" className="py-2 pr-3 font-medium hidden sm:table-cell">Binary</th>
                  <th scope="col" className="py-2 font-medium">Name</th>
                </tr>
              </thead>
              <tbody className="font-mono">
                {rows.map(c => (
                  <tr key={c.code} className={`border-t ${codes[0] === c.code ? 'bg-surface-3' : 'hover:bg-surface-2'}`}>
                    <td className="py-1 pr-3">
                      <button
                        type="button"
                        aria-label={`Show codes for ${c.name}`}
                        aria-pressed={codes[0] === c.code}
                        onClick={() => select([c.code])}
                        className="min-w-[2.75rem] h-8 px-2 rounded-sm bg-accent-soft text-accent-text font-semibold -outline-offset-2"
                      >
                        {c.symbol}
                      </button>
                    </td>
                    <td className="pr-3">{c.decimal}</td>
                    <td className="pr-3">{c.hex}</td>
                    <td className="pr-3 hidden sm:table-cell">{c.octal}</td>
                    <td className="pr-3 hidden sm:table-cell">{c.binary}</td>
                    <td className="font-sans">{c.name}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </ToolLayout>
  );
}
