import type { DayRecord, SaveState } from '../types';
import { LAUNCH_DATE, addDays, daysBetween } from './date';

export const isQuizDone = (r: DayRecord) => r.quiz.length >= r.quizTotal;
export const isChallengeDone = (r: DayRecord) => r.writingDone || r.speakingDone;

/** A day counts once the quiz and at least one production challenge are done. */
export function isDayComplete(r: DayRecord | undefined): boolean {
  return !!r && isQuizDone(r) && isChallengeDone(r);
}

export interface Streak {
  current: number;
  best: number;
  total: number;
}

export function computeStreak(state: SaveState, today: string): Streak {
  const done = (k: string) => isDayComplete(state.days[k]);
  // Today still in progress doesn't break the streak; it starts counting from yesterday.
  let cursor = done(today) ? today : addDays(today, -1);
  let current = 0;
  while (done(cursor)) {
    current++;
    cursor = addDays(cursor, -1);
  }

  const keys = Object.keys(state.days).filter(done).sort();
  let best = 0;
  let run = 0;
  let prev: string | undefined;
  for (const k of keys) {
    run = prev && daysBetween(prev, k) === 1 ? run + 1 : 1;
    best = Math.max(best, run);
    prev = k;
  }
  return { current, best: Math.max(best, current), total: keys.length };
}

/** Last `n` days ending today, never before launch: true = completed. */
export function recentHistory(state: SaveState, today: string, n: number): boolean[] {
  const span = Math.min(n, daysBetween(LAUNCH_DATE, today) + 1);
  const out: boolean[] = [];
  for (let i = Math.max(span, 1) - 1; i >= 0; i--) out.push(isDayComplete(state.days[addDays(today, -i)]));
  return out;
}
