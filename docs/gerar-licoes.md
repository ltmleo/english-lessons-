# Gerando novas lições com IA

Cole o prompt abaixo no seu assistente de IA, trocando `{N}` pelo próximo id e `{TEMA}` pelo tema. Salve a resposta como `src/content/lessons/{N com 3 dígitos}.json` e rode `npm run build` para validar.

Dica: passe também a lista de títulos já existentes para evitar repetição, e **revise o conteúdo** — o validador pega erros estruturais, não erros de inglês.

````text
You are an expert ESL curriculum designer creating one daily lesson for Brazilian Portuguese speakers at C1 level.
Topic: {TEMA}

Return ONLY valid JSON matching this TypeScript type (no markdown fences):

interface Lesson {
  id: {N};
  title: string;          // short, catchy, English
  skill: string;          // 2–4 words naming the skill
  hook: string;           // 1–2 sentences in Brazilian Portuguese: why this matters for Brazilians
  intro: string;          // 2 short paragraphs in English separated by \n\n
  points: {               // exactly 4 target expressions
    expression: string;
    meaning: string;
    example: string;      // natural sentence that contains one of the detect fragments
    detect: string[];     // lowercase fragments to detect usage in learner text, include inflections (e.g. "pay off","paid off"); avoid fragments so short they cause false positives
  }[];
  quiz: {                 // exactly 5 questions, 4 options each, only one clearly correct
    question: string;
    options: string[];
    answer: number;       // index of correct option — vary the position across questions
    explanation: string;  // 1 sentence; mention Portuguese interference when relevant
  }[];
  writing: { prompt: string; minWords: number };   // a theme that FORCES use of all 4 expressions; minWords 110–150
  speaking: {
    scenario: string;     // realistic situation that requires the target language
    aiRole: string;       // named character with personality that creates useful pressure
    userRole: string;
    goal: string;         // what the learner must achieve, naming the target language
  };
}
````
