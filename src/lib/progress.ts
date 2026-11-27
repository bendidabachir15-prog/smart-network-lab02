// Local learning progress, persisted in localStorage and observable from React.
import { useSyncExternalStore } from 'react';

export interface QuizResult {
  score: number; // points obtained
  total: number; // points possible
  out20: number; // normalised to /20
  date: string; // ISO
  attempts: number;
}

export interface Progress {
  visited: string[]; // page ids (lessons / labs)
  quiz: Record<string, QuizResult>;
  studentName: string;
}

const KEY = 'snl.progress.v1';
export const OWNER = 'Bendida Bachir';
const empty = (): Progress => ({ visited: [], quiz: {}, studentName: OWNER });

let state: Progress = load();
const listeners = new Set<() => void>();

function load(): Progress {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const p = JSON.parse(raw);
      return { ...empty(), ...p };
    }
  } catch {}
  return empty();
}

function commit(next: Progress) {
  state = next;
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
  listeners.forEach((l) => l());
}

export function markVisited(id: string) {
  if (state.visited.includes(id)) return;
  commit({ ...state, visited: [...state.visited, id] });
}

export function saveQuiz(id: string, score: number, total: number) {
  const prev = state.quiz[id];
  const out20 = total > 0 ? Math.round((score / total) * 200) / 10 : 0;
  commit({
    ...state,
    quiz: { ...state.quiz, [id]: { score, total, out20, date: new Date().toISOString(), attempts: (prev?.attempts ?? 0) + 1 } },
  });
}

export function setStudentName(name: string) {
  commit({ ...state, studentName: name });
}

export function resetProgress() {
  commit(empty());
}

export function useProgress(): Progress {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => state,
  );
}
