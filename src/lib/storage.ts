import type { Answers, Result } from './hti';
import { isCode, QUESTION_COUNT } from './hti';

const PROGRESS = 'hti:progress:v1';
const RESULT = 'hti:result:v1';

export type Progress = { answers: Answers; index: number };
export type SavedResult = Result & { at: number; counted?: boolean };

// A browser can refuse to store anything, or have no room left. Then it is kept here, until the page is closed, so that a finished quiz still gets its result.
const kept = new Map<string, string>();
export const getItem = (k: string): string | null => { try { return kept.get(k) ?? localStorage.getItem(k); } catch { return null; } };
export const setItem = (k: string, v: string) => { try { localStorage.setItem(k, v); kept.delete(k); } catch { kept.set(k, v); } };
const removeItem = (k: string) => { kept.delete(k); try { localStorage.removeItem(k); } catch { /* there is nothing in it */ } };

const read = <T,>(k: string): T | null => {
  try { const v = getItem(k); return v ? (JSON.parse(v) as T) : null; } catch { return null; }
};
const write = (k: string, v: unknown) => setItem(k, JSON.stringify(v));

export function loadProgress(): Progress | null {
  const p = read<Progress>(PROGRESS);
  if (!p || !Array.isArray(p.answers) || p.answers.length !== QUESTION_COUNT) return null;
  if (!p.answers.every((a) => a === 0 || a === 1 || a === null)) return null;
  return { answers: p.answers, index: Math.max(0, Math.min(QUESTION_COUNT - 1, p.index | 0)) };
}
export const saveProgress = (p: Progress) => write(PROGRESS, p);
export const clearProgress = () => removeItem(PROGRESS);

export function loadResult(): SavedResult | null {
  const r = read<SavedResult>(RESULT);
  if (!r || !isCode(r.code) || !Number.isFinite(r.at)) return null;
  return Array.isArray(r.pct) && r.pct.length === 4 && r.pct.every((n) => Number.isInteger(n) && n >= 0 && n <= 100) ? r : null;
}
export const saveResult = (r: SavedResult) => write(RESULT, r);
