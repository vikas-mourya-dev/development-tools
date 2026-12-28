import { tools } from '../data/tools';
import { bentoSpans } from './bento';
import { searchTools } from './fuzzy';
import { runRegex } from './regex';

/** Places tiles the way `grid-auto-flow: dense` does and counts empty cells. */
function countHoles(columns: number, spans: { cols: number; rows: number }[]) {
  const grid: boolean[][] = [];
  const isFree = (y: number, x: number) => !(grid[y] && grid[y][x]);
  spans.forEach(({ cols, rows }) => {
    for (let y = 0; ; y++) {
      for (let x = 0; x + cols <= columns; x++) {
        const cells = Array.from({ length: cols * rows }, (_, i) => [y + Math.floor(i / cols), x + (i % cols)]);
        if (!cells.every(([cy, cx]) => isFree(cy, cx))) continue;
        cells.forEach(([cy, cx]) => { (grid[cy] = grid[cy] || Array(columns).fill(false))[cx] = true; });
        return;
      }
    }
  });
  return grid.reduce((holes, row) => holes + row.filter(filled => !filled).length, 0);
}

test('no combination of visible tools leaves a hole in the grid', () => {
  for (let mask = 1; mask < 2 ** tools.length; mask++) {
    const visible = tools.filter((_, i) => mask & (1 << i));
    const spans = bentoSpans(visible, visible.length === tools.length);
    const ordered = visible.map(t => spans.get(t.id)!);
    const holes = countHoles(4, ordered) + countHoles(2, ordered.map(s => ({ cols: s.tabletCols, rows: 1 })));
    if (holes) throw new Error(`${holes} holes for ${visible.map(t => t.id).join()}`);
  }
});

test.each([['uid', 'uuid'], ['rgx', 'regex'], ['sha256', 'hash'], ['htp', 'http-status'], ['qr', 'qrcode'], ['pass', 'password'],
  ['json', 'json'], ['epoch', 'timestamp'], ['word counter', 'text-counter'], ['character code', 'ascii'],
  ...['percent', 'discount', 'increase', 'decrease', '%'].map(query => [query, 'percentage'])])(
  'fuzzy search for "%s" puts %s first',
  (query, id) => expect(searchTools(tools, query)[0].tool.id).toBe(id),
);

test('regex finds matches with and without the global flag', () => {
  expect(runRegex('\\b\\w+\\b', 'g', 'Hello world!').count).toBe(2);
  expect(runRegex('\\w+', '', 'Hello world!').count).toBe(1);
  expect(runRegex('(', 'g', 'a').error).toMatch(/invalid/i);
});

test.each([['x*', 4], ['a|', 4], ['^', 1], ['\\b', 2]])('regex %s, which can match nothing, finishes', (pattern, count) => {
  const result = runRegex(pattern, 'g', 'abc');
  expect(result.count).toBe(count);
  expect(result.segments.map(s => s.text).join('')).toBe('abc');
});
