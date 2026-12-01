import './style.css';
import { registerSW } from 'virtual:pwa-register';
import type { DayRecord, Lesson, SaveState } from './types';
import { formatCountdown, lessonIdFor, msUntilTomorrow, puzzleNumber, toKey } from './lib/date';
import { TOTAL_LESSONS, loadLesson } from './lib/lessons';
import { computeStreak, isChallengeDone, isDayComplete, isQuizDone, recentHistory } from './lib/progress';
import { countWords, detectTargets, speakingPrompt, writingPrompt } from './lib/prompts';
import { copy, share, shareText } from './lib/share';
import { getOrCreateDay, load, save } from './lib/storage';
import { el, flash, paragraphs } from './ui/dom';

registerSW({ immediate: true });

interface Ctx {
  today: string;
  puzzle: number;
  lesson: Lesson;
  state: SaveState;
  record: DayRecord;
  tab: 'writing' | 'speaking';
}

const app = document.querySelector<HTMLElement>('#app')!;
let countdownTimer: number | undefined;

async function boot(): Promise<void> {
  const today = toKey(new Date());
  const puzzle = puzzleNumber(today);
  const lesson = await loadLesson(lessonIdFor(puzzle, TOTAL_LESSONS));
  const state = load();
  const record = getOrCreateDay(state, today, lesson.id, lesson.quiz.length);
  save(state);
  const ctx: Ctx = { today, puzzle, lesson, state, record, tab: 'writing' };
  render(ctx);

  // An installed PWA can stay open across midnight: roll over to the new lesson.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && toKey(new Date()) !== today) location.reload();
  });
}

function render(ctx: Ctx): void {
  const persist = () => save(ctx.state);
  const rerender = () => {
    persist();
    render(ctx);
  };
  app.replaceChildren(
    header(ctx),
    lessonSection(ctx.lesson),
    quizSection(ctx, rerender),
    challengeSection(ctx, rerender, persist),
    isDayComplete(ctx.record) ? doneSection(ctx) : el('div'),
  );
}

function header(ctx: Ctx): HTMLElement {
  const streak = computeStreak(ctx.state, ctx.today);
  const date = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
  return el(
    'header',
    { class: 'top' },
    el(
      'div',
      { class: 'brand' },
      el('img', { src: `${import.meta.env.BASE_URL}omelette.png`, alt: '', width: '56', height: '38' }),
      el(
        'div',
        {},
        el('span', { class: 'eyebrow' }, 'Omelette Au Fromage'),
        el('h1', {}, 'Daily English ', el('span', { class: 'num' }, `#${ctx.puzzle}`)),
        el('p', { class: 'muted' }, date),
      ),
    ),
    el('div', { class: 'streak', title: `Recorde: ${streak.best}` }, `🔥 ${streak.current}`),
  );
}

function lessonSection(lesson: Lesson): HTMLElement {
  return el(
    'section',
    { class: 'card' },
    el('span', { class: 'tag' }, `Aula · ${lesson.skill}`),
    el('h2', {}, lesson.title),
    el('p', { class: 'hook' }, lesson.hook),
    ...paragraphs(lesson.intro),
    el(
      'ul',
      { class: 'points' },
      ...lesson.points.map((p) =>
        el('li', {}, el('strong', {}, p.expression), el('span', { class: 'muted' }, ` — ${p.meaning}`), el('em', {}, p.example)),
      ),
    ),
  );
}

function quizSection(ctx: Ctx, rerender: () => void): HTMLElement {
  const { lesson, record } = ctx;
  const answered = record.quiz.length;
  const items = lesson.quiz.slice(0, answered + 1).map((q, i) => {
    const done = i < answered;
    const result = record.quiz[i];
    return el(
      'div',
      { class: `question ${done ? (result ? 'right' : 'wrong') : ''}` },
      el('p', { class: 'q' }, el('span', { class: 'muted' }, `${i + 1}/${lesson.quiz.length} `), q.question),
      el(
        'div',
        { class: 'options' },
        ...q.options.map((opt, oi) =>
          el(
            'button',
            {
              class: `option ${done && oi === q.answer ? 'correct' : ''} ${done && oi === record.picks?.[i] && oi !== q.answer ? 'picked' : ''}`,
              disabled: done,
              onclick: () => {
                record.quiz.push(oi === q.answer);
                (record.picks ??= []).push(oi);
                rerender();
              },
            },
            opt,
          ),
        ),
      ),
      done && el('p', { class: 'explain' }, `${result ? '✅ Correto. ' : '❌ Não foi dessa vez. '}${q.explanation}`),
    );
  });
  const score = record.quiz.filter(Boolean).length;
  return el(
    'section',
    { class: 'card' },
    el('span', { class: 'tag' }, 'Desafio 1 · Quiz'),
    el('h2', {}, 'Teste o que aprendeu'),
    el('p', { class: 'muted' }, 'Uma tentativa por pergunta — como nos jogos diários.'),
    ...items,
    isQuizDone(record) && el('p', { class: 'score' }, `Resultado: ${score}/${lesson.quiz.length}`),
  );
}

function challengeSection(ctx: Ctx, rerender: () => void, persist: () => void): HTMLElement {
  const { lesson, record } = ctx;
  if (!isQuizDone(record)) {
    return el(
      'section',
      { class: 'card locked' },
      el('span', { class: 'tag' }, 'Desafio 2 · Produção'),
      el('h2', {}, '🔒 Escrever ou conversar'),
      el('p', { class: 'muted' }, 'Termine o quiz para liberar.'),
    );
  }
  const tabButton = (id: Ctx['tab'], label: string, done: boolean) =>
    el(
      'button',
      { class: `tab ${ctx.tab === id ? 'active' : ''}`, onclick: () => ((ctx.tab = id), render(ctx)) },
      `${label}${done ? ' ✓' : ''}`,
    );
  return el(
    'section',
    { class: 'card' },
    el('span', { class: 'tag' }, 'Desafio 2 · Produção'),
    el('h2', {}, isChallengeDone(record) ? 'Desafio concluído 🎉' : 'Agora use na prática'),
    el('p', { class: 'muted' }, 'Escolha um (ou os dois). Seu assistente de IA favorito faz a correção.'),
    el('div', { class: 'tabs' }, tabButton('writing', '✍️ Escrever', record.writingDone), tabButton('speaking', '🗣️ Conversar', record.speakingDone)),
    ctx.tab === 'writing' ? writingPanel(lesson, record, rerender, persist) : speakingPanel(lesson, record, rerender),
  );
}

function writingPanel(lesson: Lesson, record: DayRecord, rerender: () => void, persist: () => void): HTMLElement {
  const textarea = el('textarea', { rows: '10', placeholder: 'Write your text in English…', spellcheck: 'false' });
  textarea.value = record.writing ?? '';
  const counter = el('span', { class: 'counter' });
  const checklist = el('ul', { class: 'checklist' });
  const button = el('button', { class: 'primary' }, record.writingDone ? 'Copiar de novo' : 'Copiar prompt de correção');

  let saveTimer: number | undefined;
  const update = () => {
    const words = countWords(textarea.value);
    counter.textContent = `${words}/${lesson.writing.minWords} palavras`;
    counter.classList.toggle('ok', words >= lesson.writing.minWords);
    button.disabled = words < lesson.writing.minWords;
    const used = detectTargets(lesson, textarea.value);
    checklist.replaceChildren(
      ...lesson.points.map((p, i) => el('li', { class: used[i] ? 'used' : '' }, `${used[i] ? '✓' : '○'} ${p.expression}`)),
    );
  };
  textarea.addEventListener('input', () => {
    update();
    record.writing = textarea.value;
    clearTimeout(saveTimer);
    saveTimer = window.setTimeout(persist, 400);
  });
  button.addEventListener('click', async () => {
    record.writing = textarea.value;
    const ok = await copy(writingPrompt(lesson, textarea.value));
    if (!ok) return flash(button, 'Não foi possível copiar');
    if (!record.writingDone) {
      record.writingDone = true;
      rerender();
    } else {
      persist();
      flash(button, 'Copiado ✓');
    }
  });
  update();

  return el(
    'div',
    { class: 'panel' },
    el('p', { class: 'task' }, lesson.writing.prompt),
    el('p', { class: 'muted small' }, 'Tente usar todas as expressões da aula:'),
    checklist,
    textarea,
    el('div', { class: 'row' }, counter, button),
    record.writingDone &&
      el('p', { class: 'hint' }, 'Prompt copiado! Cole no ChatGPT, Claude, Gemini… e leia a correção com atenção — é ali que o aprendizado acontece.'),
  );
}

function speakingPanel(lesson: Lesson, record: DayRecord, rerender: () => void): HTMLElement {
  const prompt = speakingPrompt(lesson);
  const copyBtn = el('button', { class: 'primary' }, 'Copiar instruções para a IA');
  copyBtn.addEventListener('click', async () => flash(copyBtn, (await copy(prompt)) ? 'Copiado ✓' : 'Não foi possível copiar'));
  return el(
    'div',
    { class: 'panel' },
    el('p', { class: 'task' }, lesson.speaking.scenario),
    el(
      'ol',
      { class: 'steps' },
      el('li', {}, 'Copie as instruções abaixo e cole no seu assistente de IA (ChatGPT, Claude, Gemini…).'),
      el('li', {}, 'Ative o modo de voz e responda em inglês. Diga "hint" se travar.'),
      el('li', {}, 'Diga "finish" para encerrar e receber o feedback.'),
    ),
    el('div', { class: 'row' }, copyBtn),
    el('details', {}, el('summary', {}, 'Ver instruções completas'), el('pre', {}, prompt)),
    record.speakingDone
      ? el('p', { class: 'hint' }, 'Conversa concluída ✓')
      : el(
          'button',
          {
            class: 'secondary',
            onclick: () => {
              record.speakingDone = true;
              rerender();
            },
          },
          'Concluí a conversa',
        ),
  );
}

function doneSection(ctx: Ctx): HTMLElement {
  const streak = computeStreak(ctx.state, ctx.today);
  const history = recentHistory(ctx.state, ctx.today, 14);
  const countdown = el('strong', {}, formatCountdown(msUntilTomorrow(new Date())));
  clearInterval(countdownTimer);
  countdownTimer = window.setInterval(() => {
    const ms = msUntilTomorrow(new Date());
    countdown.textContent = formatCountdown(ms);
    if (ms < 1000) location.reload();
  }, 1000);

  const shareBtn = el('button', { class: 'primary big' }, 'Compartilhar meu diário');
  shareBtn.addEventListener('click', async () => {
    const text = shareText({
      puzzle: ctx.puzzle,
      title: ctx.lesson.title,
      record: ctx.record,
      streak,
      history,
      url: location.origin + import.meta.env.BASE_URL,
    });
    const result = await share(text);
    if (result === 'copied') flash(shareBtn, 'Copiado! Cole onde quiser ✓');
    if (result === 'failed') flash(shareBtn, 'Não foi possível compartilhar');
  });

  return el(
    'section',
    { class: 'card done' },
    el('h2', {}, 'Lição de hoje concluída 🏆'),
    el(
      'div',
      { class: 'stats' },
      stat(String(streak.current), 'sequência'),
      stat(String(streak.best), 'recorde'),
      stat(String(streak.total), 'lições'),
    ),
    el('div', { class: 'history', 'aria-label': 'Últimos dias' }, ...history.map((d) => el('span', { class: d ? 'on' : '' }))),
    shareBtn,
    el('p', { class: 'muted center' }, 'Próxima lição em ', countdown),
  );
}

const stat = (value: string, label: string) => el('div', {}, el('strong', {}, value), el('span', {}, label));

boot().catch((err: unknown) => {
  console.error(err);
  app.replaceChildren(el('section', { class: 'card' }, el('h2', {}, 'Algo deu errado'), el('p', {}, 'Recarregue a página para tentar de novo.')));
});
