import type { Ctx } from '../../app';
import { countWords, detectTargets, speakingPrompt, writingPrompt } from '../../lib/prompts';
import { copy } from '../../lib/share';
import { tipFor } from '../../lib/tips';
import { el, flash } from '../dom';
import { tipCard, topbar } from '../shell';

export function challengeScreen(ctx: Ctx): HTMLElement[] {
  const r = ctx.record;
  const choice = (screen: 'writing' | 'speaking', icon: string, title: string, desc: string, done: boolean) =>
    el(
      'button',
      { class: `card choice ${done ? 'done' : ''}`, onclick: () => ctx.go(screen) },
      el('span', { class: 'choice-icon' }, done ? '✓' : icon),
      el('span', {}, el('strong', {}, title), el('small', {}, desc)),
    );
  return [
    topbar(ctx, 0.85),
    el(
      'section',
      { class: 'screen' },
      el('p', { class: 'script center' }, 'Prato principal'),
      el('h2', { class: 'center' }, 'Como você quer servir hoje?'),
      el('p', { class: 'center muted' }, 'Escolha um. Seu assistente de IA favorito corrige.'),
      choice('writing', '✍️', 'Escrever', `Um texto de ${ctx.lesson.writing.minWords}+ palavras`, r.writingDone),
      choice('speaking', '🗣️', 'Conversar', 'Role-play por voz com a IA', r.speakingDone),
      el('button', { class: 'btn ghost small-btn', onclick: () => ((ctx.card = 0), ctx.go('lesson')) }, '🥚 Rever os ingredientes'),
      tipCard(tipFor(ctx.puzzle, 5)),
    ),
  ];
}

export function writingScreen(ctx: Ctx): HTMLElement[] {
  const { lesson, record } = ctx;
  const textarea = el('textarea', { rows: '9', placeholder: 'Write your text in English…', spellcheck: 'false' });
  textarea.value = record.writing ?? '';
  const counter = el('span', { class: 'counter' });
  const chips = el('div', { class: 'chips' });
  const button = el('button', { class: 'btn big' }, record.writingDone ? 'Copiar de novo' : 'Copiar prompt de correção');

  let saveTimer: number | undefined;
  const refresh = () => {
    const words = countWords(textarea.value);
    counter.textContent = `${words}/${lesson.writing.minWords} palavras`;
    counter.classList.toggle('ok', words >= lesson.writing.minWords);
    button.disabled = words < lesson.writing.minWords;
    const used = detectTargets(lesson, textarea.value);
    chips.replaceChildren(...lesson.points.map((p, i) => el('span', { class: `chip-target ${used[i] ? 'on' : ''}` }, `${used[i] ? '✓ ' : ''}${p.expression}`)));
  };
  textarea.addEventListener('input', () => {
    refresh();
    record.writing = textarea.value;
    clearTimeout(saveTimer);
    saveTimer = window.setTimeout(ctx.persist, 400);
  });
  button.addEventListener('click', async () => {
    record.writing = textarea.value;
    if (!(await copy(writingPrompt(lesson, textarea.value)))) return flash(button, 'Não foi possível copiar');
    if (record.writingDone) return (ctx.persist(), flash(button, 'Copiado ✓'));
    record.writingDone = true;
    ctx.go('victory');
  });
  refresh();

  return [
    topbar(ctx, 0.9),
    el(
      'section',
      { class: 'screen' },
      el('span', { class: 'label' }, '✍️ Escrever'),
      el('p', { class: 'card task' }, lesson.writing.prompt),
      el('p', { class: 'muted small' }, 'Use os ingredientes do dia (acendem quando você usa):'),
      chips,
      textarea,
      el('div', { class: 'row' }, counter),
      button,
      el('p', { class: 'muted small center' }, 'O prompt vai para a área de transferência. Cole no ChatGPT, Claude ou Gemini.'),
    ),
  ];
}

export function speakingScreen(ctx: Ctx): HTMLElement[] {
  const { lesson, record } = ctx;
  const prompt = speakingPrompt(lesson);
  const copyBtn = el('button', { class: 'btn big' }, '📋 Copiar instruções para a IA');
  copyBtn.addEventListener('click', async () => flash(copyBtn, (await copy(prompt)) ? 'Copiado ✓ Agora cole na IA' : 'Não foi possível copiar'));
  return [
    topbar(ctx, 0.9),
    el(
      'section',
      { class: 'screen' },
      el('span', { class: 'label' }, '🗣️ Conversar'),
      el('div', { class: 'card task' }, el('p', {}, lesson.speaking.scenario), el('p', { class: 'muted small' }, `Você: ${lesson.speaking.userRole}`)),
      el(
        'ol',
        { class: 'how' },
        el('li', {}, el('b', {}, 'Copie'), ' as instruções e cole no seu assistente de IA.'),
        el('li', {}, el('b', {}, 'Ative o modo de voz'), ' e responda em inglês. Diga "hint" se travar.'),
        el('li', {}, el('b', {}, 'Diga "finish"'), ' para encerrar e receber o feedback.'),
      ),
      copyBtn,
      el('details', {}, el('summary', {}, 'Ver instruções completas'), el('pre', {}, prompt)),
      el(
        'button',
        {
          class: 'btn ghost',
          onclick: () => {
            record.speakingDone = true;
            ctx.go('victory');
          },
        },
        record.speakingDone ? 'Conversa concluída ✓' : 'Terminei a conversa',
      ),
    ),
  ];
}
