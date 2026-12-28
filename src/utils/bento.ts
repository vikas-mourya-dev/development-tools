import { Tool } from '../types';

/** Column and row spans for the 4-column (desktop) and 2-column (tablet) grids. */
export interface TileSpan { cols: 1 | 2 | 4; rows: 1 | 2; tabletCols: 1 | 2; }

const wantsSpace = (tool: Tool) => (tool.size === 'big' ? 2 : tool.size === 'wide' ? 1 : 0);

/**
 * Picks spans so any number of tiles fills complete rows, leaving no holes.
 * The full set uses each tool's own size. A filtered set uses one-row tiles and
 * widens just enough of them, larger tools first, to complete the last row.
 */
export function bentoSpans(visible: Tool[], isFullSet: boolean): Map<string, TileSpan> {
  if (isFullSet) {
    return new Map(visible.map(t => [t.id, {
      cols: t.size === 'full' ? 4 : t.size ? 2 : 1,
      rows: t.size === 'big' ? 2 : 1,
      tabletCols: t.size ? 2 : 1,
    } as TileSpan]));
  }

  const n = visible.length;
  const byPriority = [...visible].sort((a, b) => wantsSpace(b) - wantsSpace(a));
  const wideCount = (4 - (n % 4)) % 4;
  return new Map(byPriority.map((t, i) => [t.id, {
    cols: n === 1 ? 4 : i < wideCount ? 2 : 1,
    rows: 1,
    tabletCols: n % 2 === 1 && i === 0 ? 2 : 1,
  } as TileSpan]));
}
