import type { Answers, Result } from './hti';
import { QUESTION_COUNT } from './hti';

const PROGRESS = 'hti:progress:v1';
const RESULT = 'hti:result:v1';

export type Progress = { answers: Answers; index: number };
export type SavedResult = Result & { at: number; counted?: boolean };

const read = <T,>(k: string): T | null => {
  try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as T) : null; } catch { return null; }
};
const write = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } };

export function loadProgress(): Progress | null {
  const p = read<Progress>(PROGRESS);
  if (!p || !Array.isArray(p.answers) || p.answers.length !== QUESTION_COUNT) return null;
  if (!p.answers.every((a) => a === 0 || a === 1 || a === null)) return null;
  return { answers: p.answers, index: Math.max(0, Math.min(QUESTION_COUNT - 1, p.index | 0)) };
}
export const saveProgress = (p: Progress) => write(PROGRESS, p);
export const clearProgress = () => { try { localStorage.removeItem(PROGRESS); } catch {} };

export const loadResult = () => read<SavedResult>(RESULT);
export const saveResult = (r: SavedResult) => write(RESULT, r);
