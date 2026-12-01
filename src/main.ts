import './style.css';
import { registerSW } from 'virtual:pwa-register';
import type { Ctx, Screen } from './app';
import { lessonIdFor, puzzleNumber, toKey } from './lib/date';
import { TOTAL_LESSONS, loadLesson } from './lib/lessons';
import { isDayComplete } from './lib/progress';
import { getOrCreateDay, load, save } from './lib/storage';
import { el } from './ui/dom';
import { challengeScreen, speakingScreen, writingScreen } from './ui/screens/challenge';
import { home } from './ui/screens/home';
import { lessonScreen } from './ui/screens/lesson';
import { quizScreen } from './ui/screens/quiz';
import { victoryScreen } from './ui/screens/victory';

registerSW({ immediate: true });

const app = document.querySelector<HTMLElement>('#app')!;

const SCREENS: Record<Screen, (ctx: Ctx) => HTMLElement[]> = {
  home,
  lesson: lessonScreen,
  quiz: quizScreen,
  challenge: challengeScreen,
  writing: writingScreen,
  speaking: speakingScreen,
  victory: victoryScreen,
};

async function boot(): Promise<void> {
  const today = toKey(new Date());
  const puzzle = puzzleNumber(today);
  const lesson = await loadLesson(lessonIdFor(puzzle, TOTAL_LESSONS));
  const state = load();
  const record = getOrCreateDay(state, today, lesson.id, lesson.quiz.length);
  save(state);

  const ctx: Ctx = {
    today,
    puzzle,
    lesson,
    state,
    record,
    screen: 'home',
    card: 0,
    reveal: null,
    persist: () => save(state),
    update: () => {
      save(state);
      render(ctx);
    },
    go: (screen) => {
      // Guard: victory only makes sense once the day is complete.
      const target = screen === 'victory' && !isDayComplete(record) ? 'home' : screen;
      if (target !== 'home' && ctx.screen === 'home') history.pushState({ screen: target }, '');
      ctx.screen = target;
      save(state);
      render(ctx);
      window.scrollTo({ top: 0 });
    },
  };

  // Hardware/browser back returns to the home screen instead of leaving the installed app.
  window.addEventListener('popstate', () => {
    ctx.screen = 'home';
    ctx.reveal = null;
    render(ctx);
  });
  // An installed PWA can stay open across midnight: roll over to the new lesson.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && toKey(new Date()) !== today) location.reload();
  });

  render(ctx);
}

function render(ctx: Ctx): void {
  app.dataset.screen = ctx.screen;
  app.replaceChildren(...SCREENS[ctx.screen](ctx));
}

boot().catch((err: unknown) => {
  console.error(err);
  app.replaceChildren(el('section', { class: 'card' }, el('h2', {}, 'Algo deu errado'), el('p', {}, 'Recarregue a página para tentar de novo.')));
});
