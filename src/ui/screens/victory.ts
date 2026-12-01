import type { Ctx } from '../../app';
import { formatCountdown, msUntilTomorrow } from '../../lib/date';
import { computeStreak, isDayComplete, recentHistory } from '../../lib/progress';
import { quizSquares, share, shareText } from '../../lib/share';
import { el, flash } from '../dom';
import { topbar } from '../shell';

let timer: number | undefined;

export function victoryScreen(ctx: Ctx): HTMLElement[] {
  clearInterval(timer);
  if (!isDayComplete(ctx.record)) return [];
  const streak = computeStreak(ctx.state, ctx.today);
  const history = recentHistory(ctx.state, ctx.today, 14);
  const countdown = el('strong', {}, formatCountdown(msUntilTomorrow(new Date())));
  timer = window.setInterval(() => {
    const ms = msUntilTomorrow(new Date());
    countdown.textContent = formatCountdown(ms);
    if (ms < 1000) location.reload();
  }, 1000);

  const shareBtn = el('button', { class: 'btn big tomato' }, 'Compartilhar meu prato');
  shareBtn.addEventListener('click', async () => {
    const text = shareText({ puzzle: ctx.puzzle, title: ctx.lesson.title, record: ctx.record, streak, history, url: location.origin + import.meta.env.BASE_URL });
    const result = await share(text);
    if (result === 'copied') flash(shareBtn, 'Copiado! Cole onde quiser ✓');
    if (result === 'failed') flash(shareBtn, 'Não foi possível compartilhar');
  });

  const r = ctx.record;
  return [
    topbar(ctx),
    el(
      'section',
      { class: 'screen victory' },
      el('img', { class: 'plate wobble', src: `${import.meta.env.BASE_URL}omelette.png`, alt: '', width: '160', height: '108' }),
      el('p', { class: 'script big-script' }, 'Bon appétit!'),
      el('p', { class: 'center muted' }, `Daily English #${ctx.puzzle} concluído`),
      el('div', { class: 'squares' }, quizSquares(r)),
      el(
        'div',
        { class: 'stats' },
        stat(`🔥 ${streak.current}`, 'sequência'),
        stat(String(streak.best), 'recorde'),
        stat(String(streak.total), 'pratos'),
      ),
      el('div', { class: 'history', 'aria-label': 'Últimos dias' }, ...history.map((d) => el('span', { class: d ? 'on' : '' }))),
      shareBtn,
      el(
        'div',
        { class: 'nav-row' },
        !r.writingDone && el('button', { class: 'btn ghost grow', onclick: () => ctx.go('writing') }, '✍️ Escrever também'),
        !r.speakingDone && el('button', { class: 'btn ghost grow', onclick: () => ctx.go('speaking') }, '🗣️ Conversar também'),
      ),
      el('p', { class: 'center muted' }, 'Próxima receita em ', countdown),
    ),
  ];
}

const stat = (value: string, label: string) => el('div', { class: 'card stat' }, el('strong', {}, value), el('span', {}, label));
