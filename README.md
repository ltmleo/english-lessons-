# Omelette Au Fromage — Daily English 🍳🔥

Parte da família [Omelette Au Fromage](https://ltmleo.github.io/omeletteaufromage/): uma lição de inglês avançado (C1) por dia, no formato de jogo diário: todo mundo recebe a **mesma lição na mesma data**, há **uma tentativa por pergunta** e a sua **sequência** cresce a cada dia concluído.

Cada lição é uma "receita", jogada uma etapa por tela:

1. 🥚 **Ingredientes** — por que importa + um cartão por expressão-alvo.
2. 🍳 **Quiz** — 5 perguntas, uma tentativa cada. A **💡 Dica do Chef** elimina uma opção errada; acerto com dica vira 🟨 no compartilhamento (🟩 limpo, 🟥 erro).
3. 🧀 **Prato principal** (escolha um ou os dois):
   - ✍️ **Escrever** um texto cujo tema obriga a usar as expressões. Os "ingredientes" acendem quando usados e o app gera um **prompt de correção** para o seu assistente de IA.
   - 🗣️ **Conversar**: o app gera a **instrução completa para o agente** (personagem, cenário, regras, feedback final). Cole no ChatGPT/Claude/Gemini e use o modo de voz.

O dia conta para a sequência quando o quiz e pelo menos um prato estão completos. Na tela *Bon appétit!*, **Compartilhar meu prato** gera um texto com emojis (quiz, sequência, últimos 14 dias). Dicas do Chef rotativas aparecem no início e no desafio.

O app **não chama nenhuma IA** — só gera prompts. Funciona offline e pode ser **instalado como app** (PWA): no celular, "Adicionar à tela inicial"; no desktop, o ícone de instalar na barra de endereço.

## Desenvolvimento

```bash
npm install
npm run dev        # servidor local
npm run build      # valida lições + typecheck + build em dist/
```

## Deploy no GitHub Pages

1. Em **Settings → Pages → Build and deployment**, escolha **Source: GitHub Actions**.
2. Faça merge na `main`. O workflow `.github/workflows/deploy.yml` publica em `https://<usuario>.github.io/<repo>/`.

O caminho base é derivado do nome do repositório. Para domínio próprio, use `BASE_PATH=/`.

## Como funciona o calendário

- `LAUNCH_DATE` em `src/lib/date.ts` é o dia #1. O número do dia é calculado pela data **local** do usuário.
- Lição do dia = `((dia - 1) % totalDeLições) + 1`. Quando as lições acabam, o ciclo recomeça — **adicione lições antes disso** (hoje: 30 lições = 30 dias).
- Progresso fica no `localStorage` do navegador (não sincroniza entre dispositivos).

## Adicionando lições

Lições são JSON em `src/content/lessons/NNN.json` (numeração contínua). Veja o prompt de geração em [`docs/gerar-licoes.md`](docs/gerar-licoes.md). O `npm run build` roda `scripts/validate-lessons.mjs`, que bloqueia lições inválidas (resposta fora do intervalo, opções duplicadas, exemplo que não casa com a detecção etc.) e avisa se as respostas corretas se concentram numa mesma posição.

Os prompts de conversa e correção **não ficam no JSON**: são montados por `src/lib/prompts.ts` a partir dos dados da lição — para mudar a pedagogia de todas as lições, edite um único arquivo.
