import type { DayRecord, SaveState } from '../types';

const KEY = 'daily-english:v1';

const empty = (): SaveState => ({ version: 1, days: {} });

// localStorage can throw (private mode, blocked storage); the app must still run.
export function load(): SaveState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return empty();
    const parsed = JSON.parse(raw) as SaveState;
    return parsed?.version === 1 && parsed.days ? parsed : empty();
  } catch {
    return empty();
  }
}

export function save(state: SaveState): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* progress is best-effort */
  }
}

export function getOrCreateDay(state: SaveState, key: string, lessonId: number, quizTotal: number): DayRecord {
  const existing = state.days[key];
  // If the lesson bank changed under a stored day, start that day fresh.
  if (existing && existing.lessonId === lessonId) return existing;
  const fresh: DayRecord = { lessonId, quizTotal, quiz: [], writingDone: false, speakingDone: false };
  state.days[key] = fresh;
  return fresh;
}
