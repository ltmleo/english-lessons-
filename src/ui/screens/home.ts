import { nextScreen, type Ctx } from '../../app';
import { isChallengeDone, isQuizDone } from '../../lib/progress';
import { tipFor } from '../../lib/tips';
import { el } from '../dom';
import { tipCard, topbar } from '../shell';

export function home(ctx: Ctx): HTMLElement[] {
  const r = ctx.record;
  const steps: [string, string, boolean][] = [
    ['🥚', 'Ingredientes', !!r.lessonSeen],
    ['🍳', 'Quiz', isQuizDone(r)],
    ['🧀', 'Prato', isChallengeDone(r)],
  ];
  const next = nextScreen(r);
  const started = r.lessonSeen || r.quiz.length > 0;
  const label = next === 'victory' ? 'Ver meu prato 🏆' : started ? 'Continuar' : 'Bora cozinhar!';
  const date = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });

  return [
    topbar(ctx),
    el(
      'section',
      { class: 'screen home' },
      el('img', { class: 'plate', src: `${import.meta.env.BASE_URL}omelette.png`, alt: 'Omelette Au Fromage', width: '160', height: '108' }),
      el('p', { class: 'script' }, 'Omelette au Fromage'),
      el('h1', {}, 'Daily English'),
      el('p', { class: 'date' }, date),
      el(
        'div',
        { class: 'card recipe' },
        el('span', { class: 'label' }, `Receita do dia · #${ctx.puzzle}`),
        el('h2', {}, ctx.lesson.title),
        el('ol', { class: 'steps-row' }, ...steps.map(([icon, name, done]) => el('li', { class: done ? 'done' : '' }, el('span', { class: 'step-icon' }, done ? '✓' : icon), name))),
      ),
      el('button', { class: 'btn big', onclick: () => ctx.go(next) }, label),
      tipCard(tipFor(ctx.puzzle)),
    ),
  ];
}
