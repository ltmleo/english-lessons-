import type { Lesson } from '../types';

// Each lesson becomes its own lazy chunk: the page only downloads today's lesson,
// while the service worker still precaches them all for offline use.
const modules = import.meta.glob<Lesson>('../content/lessons/*.json', { import: 'default' });

const loaders = new Map<number, () => Promise<Lesson>>();
for (const [path, loader] of Object.entries(modules)) {
  const id = Number(path.match(/(\d+)\.json$/)?.[1]);
  if (Number.isInteger(id)) loaders.set(id, loader);
}

export const TOTAL_LESSONS = loaders.size;

export async function loadLesson(id: number): Promise<Lesson> {
  const loader = loaders.get(id);
  if (!loader) throw new Error(`Lesson ${id} not found`);
  return loader();
}
