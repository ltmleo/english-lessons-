import type { Lesson } from '../types';

// Prompts are derived from lesson data rather than stored per lesson: one place to
// tune the pedagogy, and the content JSON stays focused on the lesson itself.

const LEARNER = 'I am a Brazilian Portuguese speaker at an advanced (C1) level of English.';

function targetList(lesson: Lesson): string {
  return lesson.points
    .map((p, i) => `${i + 1}. "${p.expression}" — ${p.meaning} (e.g. "${p.example}")`)
    .join('\n');
}

export function speakingPrompt(lesson: Lesson): string {
  const { scenario, aiRole, userRole, goal } = lesson.speaking;
  return `You are my English conversation partner for a spoken role-play. ${LEARNER}

TODAY'S LESSON: ${lesson.title} (${lesson.skill})
Target language I must practise:
${targetList(lesson)}

SCENARIO: ${scenario}
YOUR ROLE: ${aiRole}
MY ROLE: ${userRole}
MY GOAL: ${goal}

RULES
- Stay in character and talk like a native speaker at natural speed. Keep your turns short (2–4 sentences) so I do most of the talking.
- Steer the conversation so that I genuinely need every target expression at least once. If I haven't used one after a few turns, create a situation that calls for it instead of telling me to use it.
- Push back, ask follow-up questions and disagree when it fits your role, so I have to elaborate and defend my ideas.
- Don't correct me during the conversation unless a mistake makes me impossible to understand. Keep a silent note of my errors.
- If I say "hint", step out of character for one turn and suggest how I could rephrase my last idea using a target expression.
- The session ends when I say "finish" or after about 10 of my turns.

FEEDBACK (when the session ends, step out of character)
1. Target checklist: each expression used correctly, used incorrectly, or not used.
2. My 3–5 most important errors (grammar, vocabulary, collocation, register, pronunciation if you can tell): what I said → a better version → a one-line reason. Use Portuguese for the reason when the error comes from Portuguese interference.
3. Two or three phrases a native speaker would naturally have used in my place.
4. Scores from 1 to 10 for fluency, accuracy and range, with one sentence of justification each.

Start now: set the scene in one sentence, then say your first line in character and wait for my reply.`;
}

export function writingPrompt(lesson: Lesson, text: string): string {
  return `Act as an experienced English writing tutor. ${LEARNER} Please correct my text.

TODAY'S LESSON: ${lesson.title} (${lesson.skill})
THE TASK I WAS GIVEN: ${lesson.writing.prompt}
Target language I was supposed to use:
${targetList(lesson)}

Reply with:
1. A corrected version of my text. Keep my ideas and voice; only change what is wrong or unnatural, and mark changes in **bold**.
2. A table of my mistakes: original → correction → brief explanation (in Portuguese when the cause is interference from Portuguese).
3. Target checklist: each expression used well, used incorrectly, or missing — with a natural way to fit in any I missed or misused.
4. A native-like rewrite of my weakest paragraph.
5. A CEFR estimate for this text and the single most valuable thing I should work on next.

MY TEXT:
"""
${text.trim()}
"""`;
}

export function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

/** Which target points appear in the text (case- and apostrophe-insensitive). */
export function detectTargets(lesson: Lesson, text: string): boolean[] {
  const norm = (s: string) => s.toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, ' ');
  const hay = norm(text);
  return lesson.points.map((p) => p.detect.some((d) => hay.includes(norm(d))));
}
