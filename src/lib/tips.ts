/** "Dicas do Chef": short study tips rotated daily. */
export const TIPS = [
  'Leia o exemplo de cada expressão em voz alta. Falar fixa muito mais do que só ler.',
  'Na conversa com a IA, peça para ela falar mais devagar: "Could you slow down a bit?" também é prática!',
  'Travou na conversa? Diga "hint" e a IA te dá uma ajuda sem quebrar o clima.',
  'Use as expressões do dia em uma mensagem real hoje — no trabalho, no LinkedIn ou com um amigo.',
  'Errou no quiz? Ótimo. Erros com explicação são os que mais ficam na memória.',
  'Releia a correção da IA no dia seguinte. A revisão espaçada é o que transforma estudo em fluência.',
  'Não traduza palavra por palavra: aprenda a expressão inteira, como um bloco.',
  'Grave sua voz no desafio de conversa e escute depois. Você vai notar coisas que não percebe falando.',
  'Escreva rápido primeiro e corrija depois. Perfeccionismo trava a fluência.',
  'Copie para um caderno (ou app de notas) as 2 correções mais importantes de cada dia.',
  'Ouça o Omelette Au Fromage no caminho do trabalho: repetição é a base do aprendizado.',
  'Peça para a IA explicar a diferença entre duas expressões parecidas. É um ótimo exercício extra.',
  'Pense em inglês em pequenas situações do dia: o que você vai comer, o que vai fazer depois.',
  'Sequência vale mais que intensidade: 10 minutos por dia batem 2 horas no domingo.',
];

export function tipFor(day: number, offset = 0): string {
  return TIPS[(day + offset) % TIPS.length]!;
}
