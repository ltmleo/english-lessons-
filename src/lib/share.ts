import type { DayRecord } from '../types';
import type { Streak } from './progress';

/** 🟩 right · 🟨 right with the chef's hint (a yolk!) · 🟥 wrong. */
export function quizSquares(record: DayRecord): string {
  return record.quiz.map((ok, i) => (!ok ? '🟥' : record.hints?.[i] ? '🟨' : '🟩')).join('');
}

export function shareText(opts: {
  puzzle: number;
  title: string;
  record: DayRecord;
  streak: Streak;
  history: boolean[];
  url: string;
}): string {
  const { puzzle, title, record, streak, history, url } = opts;
  const quiz = quizSquares(record);
  const score = record.quiz.filter(Boolean).length;
  const challenges = [record.writingDone && '✍️ Escrita', record.speakingDone && '🗣️ Conversa']
    .filter(Boolean)
    .join(' · ');
  const days = history.map((d) => (d ? '🟧' : '⬜')).join('');
  return [
    `🍳 Omelette Au Fromage — Daily English #${puzzle}`,
    title,
    `🔥 Sequência: ${streak.current} ${streak.current === 1 ? 'dia' : 'dias'} · recorde ${streak.best}`,
    `Quiz ${quiz} ${score}/${record.quiz.length}`,
    challenges,
    days,
    url,
  ]
    .filter(Boolean)
    .join('\n');
}

/** Native share sheet on mobile; clipboard elsewhere. Returns what happened for UI feedback. */
export async function share(text: string): Promise<'shared' | 'copied' | 'failed'> {
  if (navigator.share && matchMedia('(pointer: coarse)').matches) {
    try {
      await navigator.share({ text });
      return 'shared';
    } catch (e) {
      if ((e as DOMException).name === 'AbortError') return 'shared';
    }
  }
  return (await copy(text)) ? 'copied' : 'failed';
}

export async function copy(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for non-secure contexts / older WebViews.
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.append(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  }
}
