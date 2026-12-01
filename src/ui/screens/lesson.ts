import { nextScreen, type Ctx } from '../../app';
import { el, paragraphs } from '../dom';
import { topbar } from '../shell';

/** Lesson as a short card carousel: why it matters → one card per expression ("ingredient"). */
export function lessonScreen(ctx: Ctx): HTMLElement[] {
  const { lesson } = ctx;
  const total = lesson.points.length + 1;
  const i = Math.min(ctx.card, total - 1);
  const last = i === total - 1;

  const body =
    i === 0
      ? el(
          'div',
          { class: 'card lesson-card' },
          el('span', { class: 'label' }, `🥚 ${lesson.skill}`),
          el('h2', {}, lesson.title),
          el('p', { class: 'hook' }, lesson.hook),
          el('div', { class: 'intro' }, ...paragraphs(lesson.intro)),
        )
      : (() => {
          const p = lesson.points[i - 1]!;
          return el(
            'div',
            { class: 'card lesson-card ingredient' },
            el('span', { class: 'label' }, `Ingrediente ${i}/${lesson.points.length}`),
            el('h2', { class: 'expression' }, p.expression),
            el('p', { class: 'meaning' }, p.meaning),
            el('blockquote', {}, p.example),
          );
        })();

  const next = () => {
    if (!last) {
      ctx.card = i + 1;
      return ctx.update();
    }
    ctx.record.lessonSeen = true;
    ctx.card = 0;
    ctx.go(nextScreen(ctx.record) === 'lesson' ? 'quiz' : nextScreen(ctx.record));
  };

  return [
    topbar(ctx, (i + 1) / total),
    el(
      'section',
      { class: 'screen' },
      body,
      el(
        'div',
        { class: 'nav-row' },
        i > 0 && el('button', { class: 'btn ghost', onclick: () => ((ctx.card = i - 1), ctx.update()) }, '←'),
        el('button', { class: 'btn grow', onclick: next }, last ? (ctx.record.quiz.length ? 'Continuar' : 'Bora pro quiz! 🍳') : 'Próximo'),
      ),
    ),
  ];
}
