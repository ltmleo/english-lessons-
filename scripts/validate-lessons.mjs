// Validates the lesson bank before build. AI-generated content is the main source of
// defects (wrong answer index, duplicated options, missing fields), so fail loudly in CI.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const dir = new URL('../src/content/lessons/', import.meta.url).pathname;
const files = readdirSync(dir).filter((f) => f.endsWith('.json')).sort();
const errors = [];
const err = (file, msg) => errors.push(`${file}: ${msg}`);
const str = (v) => typeof v === 'string' && v.trim().length > 0;

files.forEach((file, i) => {
  const expectedId = i + 1;
  let l;
  try {
    l = JSON.parse(readFileSync(join(dir, file), 'utf8'));
  } catch (e) {
    return err(file, `invalid JSON: ${e.message}`);
  }
  if (file !== `${String(expectedId).padStart(3, '0')}.json`) err(file, `expected file ${String(expectedId).padStart(3, '0')}.json (ids must be contiguous)`);
  if (l.id !== expectedId) err(file, `id ${l.id} != ${expectedId}`);
  for (const k of ['title', 'skill', 'hook', 'intro']) if (!str(l[k])) err(file, `missing ${k}`);

  if (!Array.isArray(l.points) || l.points.length < 3) err(file, 'needs >= 3 points');
  l.points?.forEach((p, pi) => {
    for (const k of ['expression', 'meaning', 'example']) if (!str(p[k])) err(file, `points[${pi}].${k} missing`);
    if (!Array.isArray(p.detect) || p.detect.length === 0) err(file, `points[${pi}].detect empty`);
    else if (!p.detect.some((d) => p.example.toLowerCase().replace(/[’‘]/g, "'").includes(d.toLowerCase())))
      err(file, `points[${pi}] example does not match any detect fragment`);
  });

  if (!Array.isArray(l.quiz) || l.quiz.length < 4) err(file, 'needs >= 4 quiz questions');
  l.quiz?.forEach((q, qi) => {
    if (!str(q.question) || !str(q.explanation)) err(file, `quiz[${qi}] missing text`);
    if (!Array.isArray(q.options) || q.options.length < 3) err(file, `quiz[${qi}] needs >= 3 options`);
    else if (new Set(q.options).size !== q.options.length) err(file, `quiz[${qi}] duplicate options`);
    if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= (q.options?.length ?? 0)) err(file, `quiz[${qi}] answer out of range`);
  });

  if (!str(l.writing?.prompt) || !(l.writing?.minWords > 0)) err(file, 'writing incomplete');
  for (const k of ['scenario', 'aiRole', 'userRole', 'goal']) if (!str(l.speaking?.[k])) err(file, `speaking.${k} missing`);
});

// Answer-position bias makes quizzes guessable; warn if one index dominates.
const positions = files.flatMap((f) => JSON.parse(readFileSync(join(dir, f), 'utf8')).quiz?.map((q) => q.answer) ?? []);
const counts = positions.reduce((m, a) => ((m[a] = (m[a] ?? 0) + 1), m), {});
const max = Math.max(...Object.values(counts));
if (positions.length > 20 && max / positions.length > 0.4) console.warn(`⚠ answer position bias: ${JSON.stringify(counts)}`);

if (files.length === 0) errors.push('no lessons found');
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`✓ ${files.length} lessons valid · answer positions ${JSON.stringify(counts)}`);
