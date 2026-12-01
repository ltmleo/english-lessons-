/** Day #1 of the global calendar. Everyone sees the same lesson on the same local date. */
export const LAUNCH_DATE = '2026-12-01';
const MS_PER_DAY = 86_400_000;

/** Local calendar date as YYYY-MM-DD (en-CA formats ISO-style). */
export function toKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Calendar arithmetic in UTC so DST shifts never produce 23h/25h "days". */
function keyToUtc(key: string): number {
  const [y, m, d] = key.split('-').map(Number) as [number, number, number];
  return Date.UTC(y, m - 1, d);
}

export function addDays(key: string, delta: number): string {
  const t = new Date(keyToUtc(key) + delta * MS_PER_DAY);
  return t.toISOString().slice(0, 10);
}

export function daysBetween(from: string, to: string): number {
  return Math.round((keyToUtc(to) - keyToUtc(from)) / MS_PER_DAY);
}

/** Global puzzle number (#1 on launch day). Clamped so pre-launch clocks still work. */
export function puzzleNumber(key: string): number {
  return Math.max(1, daysBetween(LAUNCH_DATE, key) + 1);
}

/** Maps a puzzle number onto the finite lesson bank, cycling when it runs out. */
export function lessonIdFor(puzzle: number, totalLessons: number): number {
  return ((puzzle - 1) % totalLessons) + 1;
}

export function msUntilTomorrow(now: Date): number {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return next.getTime() - now.getTime();
}

export function formatCountdown(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  const hh = String(Math.floor(s / 3600)).padStart(2, '0');
  const mm = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}
