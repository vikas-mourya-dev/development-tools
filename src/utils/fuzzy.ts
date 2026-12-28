import { Tool } from '../types';

export interface FuzzyMatch { score: number; indices: number[]; }

/** Subsequence match. Rewards word starts and runs of consecutive letters. */
export function fuzzyMatch(query: string, target: string): FuzzyMatch | null {
  const q = query.toLowerCase().replace(/\s+/g, '');
  const t = target.toLowerCase();

  const exact = t.indexOf(query.trim().toLowerCase());
  if (exact >= 0) {
    const length = query.trim().length;
    return {
      score: 100 - exact + (exact === 0 || t[exact - 1] === ' ' ? 50 : 0),
      indices: Array.from({ length }, (_, i) => exact + i),
    };
  }

  const indices: number[] = [];
  let score = 0;
  let from = 0;
  for (const char of Array.from(q)) {
    const at = t.indexOf(char, from);
    if (at < 0) return null;
    if (at === 0 || /[^a-z0-9]/.test(t[at - 1])) score += 8;
    if (indices.length && at === indices[indices.length - 1] + 1) score += 5;
    score -= (at - from) * 0.5;
    indices.push(at);
    from = at + 1;
  }
  return { score, indices };
}

export interface ToolResult { tool: Tool; indices: number[]; }

export function searchTools(tools: Tool[], query: string): ToolResult[] {
  if (!query.trim()) return tools.map(tool => ({ tool, indices: [] }));
  const results: (ToolResult & { score: number })[] = [];
  tools.forEach(tool => {
    const name = fuzzyMatch(query, tool.name);
    if (name) results.push({ tool, ...name });
    else if (matchesText(tool, query)) results.push({ tool, indices: [], score: -50 });
  });
  return results.sort((a, b) => b.score - a.score);
}

/** Plain substring search used by the home page filter. */
export function matchesText(tool: Tool, query: string): boolean {
  const text = `${tool.name} ${tool.description} ${tool.category} ${tool.keywords}`.toLowerCase();
  return text.includes(query.trim().toLowerCase());
}
