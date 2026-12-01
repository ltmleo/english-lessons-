import type { Ctx } from '../app';
import { computeStreak } from '../lib/progress';
import { el } from './dom';

/** Persistent game bar: back to home · progress · streak. */
export function topbar(ctx: Ctx, progress?: number): HTMLElement {
  const streak = computeStreak(ctx.state, ctx.today);
  const left =
    ctx.screen === 'home'
      ? el('span', { class: 'chip' }, `#${ctx.puzzle}`)
      : el('button', { class: 'icon-btn', 'aria-label': 'Voltar ao início', onclick: () => ctx.go('home') }, '✕');
  const middle =
    progress === undefined
      ? el('span', { class: 'topbar-title' }, 'Daily English')
      : el(
          'div',
          { class: 'progress', role: 'progressbar', 'aria-valuenow': String(Math.round(progress * 100)) },
          el('span', { style: `width:${Math.max(4, progress * 100)}%` }),
        );
  return el('div', { class: 'topbar' }, left, middle, el('span', { class: 'chip streak', title: `Recorde: ${streak.best}` }, `🔥 ${streak.current}`));
}

export function tipCard(text: string): HTMLElement {
  return el('aside', { class: 'tip' }, el('span', { class: 'tip-label' }, '💡 Dica do Chef'), el('p', {}, text));
}
