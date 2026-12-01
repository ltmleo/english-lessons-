import type { DayRecord, Lesson, SaveState } from './types';
import { isChallengeDone, isQuizDone } from './lib/progress';

export type Screen = 'home' | 'lesson' | 'quiz' | 'challenge' | 'writing' | 'speaking' | 'victory';

export interface Ctx {
  today: string;
  puzzle: number;
  lesson: Lesson;
  state: SaveState;
  record: DayRecord;
  screen: Screen;
  /** Current card in the lesson carousel. */
  card: number;
  /** Index of the quiz question whose feedback sheet is open (transient UI state). */
  reveal: number | null;
  go: (screen: Screen) => void;
  /** Persist and re-render the current screen. */
  update: () => void;
  /** Persist without re-rendering (e.g. typing). */
  persist: () => void;
}

/** Where "continue" should take the player, based on what's already done today. */
export function nextScreen(r: DayRecord): Screen {
  if (!r.lessonSeen) return 'lesson';
  if (!isQuizDone(r)) return 'quiz';
  if (!isChallengeDone(r)) return 'challenge';
  return 'victory';
}
