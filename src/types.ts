export interface TargetPoint {
  /** Canonical form shown to the learner, e.g. "It would seem that…". */
  expression: string;
  meaning: string;
  example: string;
  /** Lowercase fragments used to detect usage in the learner's text. */
  detect: string[];
}

export interface QuizQuestion {
  question: string;
  options: string[];
  answer: number;
  explanation: string;
}

export interface Lesson {
  id: number;
  title: string;
  skill: string;
  /** Short Portuguese hook explaining why this matters. */
  hook: string;
  /** Core explanation, in English. */
  intro: string;
  points: TargetPoint[];
  quiz: QuizQuestion[];
  writing: {
    prompt: string;
    minWords: number;
  };
  speaking: {
    scenario: string;
    aiRole: string;
    userRole: string;
    goal: string;
  };
}

export interface DayRecord {
  lessonId: number;
  /** Stored so streaks can be computed without loading past lessons. */
  quizTotal: number;
  quiz: boolean[];
  /** Option index chosen per question, to highlight wrong picks after reload. */
  picks?: number[];
  /** Questions where the "Dica do Chef" hint was used (removes one wrong option). */
  hints?: boolean[];
  lessonSeen?: boolean;
  writing?: string;
  writingDone: boolean;
  speakingDone: boolean;
}

export interface SaveState {
  version: 1;
  days: Record<string, DayRecord>;
}
