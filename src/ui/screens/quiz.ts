import type { Ctx } from '../../app';
import { el } from '../dom';
import { topbar } from '../shell';

const PRAISE = ['Mandou bem! 🧀', 'Perfeito! 🍳', 'Chef de cozinha! 👨‍🍳', 'Isso aí! ✨'];
const OOPS = ['Quase! 🥚', 'Passou do ponto… 🔥', 'Não foi dessa vez 🍅'];

/** Deterministic wrong option removed by the hint, so it's stable across reloads. */
const hintedOut = (answer: number, n: number) => (answer + 1) % n;

export function quizScreen(ctx: Ctx): HTMLElement[] {
  const { lesson, record } = ctx;
  const total = lesson.quiz.length;
  const i = ctx.reveal ?? Math.min(record.quiz.length, total - 1);
  const q = lesson.quiz[i]!;
  const answered = i < record.quiz.length;
  const hinted = !!record.hints?.[i];
  const pick = record.picks?.[i];

  const options = q.options.map((opt, oi) => {
    const removed = hinted && oi === hintedOut(q.answer, q.options.length);
    const cls = ['option', removed && 'removed', answered && oi === q.answer && 'correct', answered && oi === pick && oi !== q.answer && 'picked']
      .filter(Boolean)
      .join(' ');
    return el(
      'button',
      {
        class: cls,
        disabled: answered || removed,
        onclick: () => {
          record.quiz.push(oi === q.answer);
          (record.picks ??= []).push(oi);
          ctx.reveal = i;
          ctx.update();
        },
      },
      el('span', { class: 'key' }, 'ABCD'[oi] ?? ''),
      opt,
    );
  });

  const hintBtn =
    !answered &&
    !hinted &&
    el(
      'button',
      {
        class: 'btn hint-btn',
        onclick: () => {
          (record.hints ??= [])[i] = true;
          ctx.update();
        },
      },
      '💡 Dica do Chef',
      el('small', {}, 'elimina uma opção errada'),
    );

  const ok = record.quiz[i];
  const sheet =
    answered &&
    el(
      'div',
      { class: `sheet ${ok ? 'good' : 'bad'}` },
      el('strong', {}, ok ? PRAISE[i % PRAISE.length]! : OOPS[i % OOPS.length]!),
      el('p', {}, q.explanation),
      el(
        'button',
        {
          class: 'btn big',
          onclick: () => {
            ctx.reveal = null;
            if (record.quiz.length >= total) ctx.go('challenge');
            else ctx.update();
          },
        },
        record.quiz.length >= total ? 'Ir para o prato principal 🧀' : 'Continuar',
      ),
    );

  return [
    topbar(ctx, record.quiz.length / total),
    el(
      'section',
      { class: 'screen quiz' },
      el('span', { class: 'label center' }, `🍳 Pergunta ${i + 1} de ${total}`),
      el('h2', { class: 'question' }, q.question),
      el('div', { class: 'options' }, ...options),
      hintBtn,
      sheet,
    ),
  ];
}
