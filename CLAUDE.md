# CLAUDE.md — A Grande Caçada aos Códigos

> **Fontes da verdade: `SPEC.md` + `VISUAL.md` + `SPEC-02-PLATAFORMA.md` + `SPEC-03-EPISODIOS.md`** (o VISUAL.md **substitui a seção 9.6** do SPEC; o SPEC-02 traz as melhorias pós-MVP em partes A–F; o SPEC-03 traz os Ep. 2–5). Situação atual: `docs/STATUS.md`.
> Este arquivo é só o resumo das regras que valem SEMPRE. Em caso de conflito, valem o VISUAL.md (arte/fluxo) e o SPEC.md (o resto). Em caso de dúvida, **perguntar à May antes de inventar**.

## Como trabalhar

- Plano do SPEC (seção 14) **concluído**. Agora a ordem é (15/11): SPEC-02 A+B → Ep. 2 → SPEC-02 C → Ep. 3 → Ep. 4 → SPEC-02 D+E → Ep. 5 → SPEC-02 F. **Um item por vez**: no fim, rodar testes e aceite, atualizar `docs/STATUS.md` e `docs/IMAGENS.md`, dizer o que testar e **PARAR** até a May confirmar.
- Etapas pequenas, **commits em português**, mensagens claras (ex.: `feat: cria componente SpeechBubble`).
- Branch de trabalho: `claude/epic-galileo-ghdqav`. **Um PR no fim de cada item** (combinado com a May em 15/11); ela testa e faz o merge.
- Se uma decisão **[PADRÃO]** parecer ruim na prática, avisar e sugerir alternativa (não mudar sozinho).

## Stack (não trocar sem pedir)

- **Front:** React 18 + Vite + TypeScript, React Router, Zustand, Framer Motion, Tailwind CSS. Som 100% Web Audio (sem Howler). Certificados (SPEC-02 E): `html-to-image` + `jsPDF`.
- **Back:** Firebase Auth (Google p/ instrutores, **custom token** p/ duplas) + Firestore (tempo real via `onSnapshot`).
- **Funções:** Vercel Serverless Functions em `api/*` com `firebase-admin`. **Não usar Cloud Functions** (plano Spark).
- **Qualidade:** TypeScript **estrito**, sem `any` desnecessário; ESLint + Prettier; Vitest para o motor.
- **Alvo:** Chrome desktop 1366×768 (a tela de jogo cabe sem rolar); o site também é **responsivo** (celular e tablet, sem rolagem lateral).

## Regras inegociáveis

1. **Todos os números de regra** (pontos, forças de puxão, tempos, chances, limites, volumes) ficam em **`src/config/gameRules.ts`**. Nunca hardcodar número de regra em componente/motor.
2. **"Nada abre sem a Narradora" (RN-05):** fases só avançam por clique da instrutora. Tempos de fase são só **guia**; nada avança sozinho. Fora de sessão aberta, aluno vê _"A Narradora ainda não deu o sinal..."_.
3. **Desafios espelhados:** os dois lados trabalham o **mesmo conceito com a mesma dificuldade**, com **ações opostas** (Bando quebra/lê/cria; Piratas protegem/escrevem/depuram). Vale para conteúdo e para habilidades.
4. **Direitos de imagem:** usar só a **estética**. **PROIBIDO** usar logos, imagens, músicas ou a arte oficial de _La Casa de Papel_ ou _One Piece_ (nada de Jolly Roger oficial, máscara de Dalí, "Bella Ciao", etc.). **Exceção (decisão da May, 13/11):** os **nomes** dos personagens podem aparecer como **opção de nome de dupla** (`src/content/names.ts`), por ser atividade educacional. Os títulos das obras não aparecem na UI, e nenhum asset/arquivo usa esses nomes. Toda arte é **original**. Imagens de referência (séries, filmes, museus reais) servem só para inspirar: **nunca** entram no repositório.
5. **Conteúdo dirigido por JSON:** o motor não conhece episódio nenhum. Episódio = `src/content/episodes/epN.json` + registro em `src/content/season.ts` e no loader (`episodes/index.ts`). Todo JSON passa no `validateEpisode` e nos testes de conteúdo (`src/content/episodes.test.ts`, SPEC-03 §7). **Se um teste de conteúdo falhar, avisar a May antes de mudar o JSON.**
6. **LGPD:** nenhum dado pessoal de aluno (sem nome real, foto, e-mail, idade). Nomes de dupla só de listas fechadas (`src/content/names.ts`); personagem só da lista (`characters.ts`). Certificado **sem nome de aluno** (duas linhas "Nome:" em branco). Relatório e CSV **anonimizados por padrão** (`Dupla 01`...). Limpeza de sessões e "Encerrar temporada" apagam dados; ações registradas em `auditLog` (sem dado de aluno). Pesquisa acadêmica exige comitê de ética e termos (o sistema não substitui).
7. **Barra do cabo de guerra:** alterada **sempre** por `runTransaction`. Timers sempre a partir de `serverTimestamp()` + offset de relógio estimado.
8. **Pontos:** todo ponto gera entrada no `ledger`; `totalPoints` atualizado na mesma transação; total **nunca < 0**.
9. **Anti-trapaça MVP:** nunca logar respostas no console nem deixá-las em texto puro no HTML; build minificado.
10. **Toda a interface em português do Brasil.** Microcopy curta, divertida, **sem humilhar** quem erra.

## Conteúdo novo (SPEC-02 e SPEC-03, 15/11)

- **Tipos de desafio novos** (`src/content/types.ts`, motor puro em `src/engine/`): `cipher` (Ep. 2, disco de cifra: decode/encode/crack/verify, `spokenKey`), `wiring` (Ep. 3, módulos "+3"/"x2"/"-1" em sequência, build/debug, `startSpoken`; uma única ordem certa), `priority` (Ep. 4, select com `pickSpoken` / budget com ótimo por força bruta, qualquer combinação ótima vale), `boardChoice` (Ep. 5, jogo da velha com a jogada falada) e `gameTree` (Ep. 5, minimax).
- **Campos novos em todo episódio:** `teaser` (descreve o episódio SEGUINTE da ordem longa), `recapOfThis` ("Anteriormente" do episódio seguinte), `card` (carta do Álbum). Arte: `card-epN`, `teaser-epN`.
- **Temporada:** ordens `long` (ep1–5) e `short` (ep1, ep2, ep3, ep5 — **sem o Apollo 11**, decisão da May em 17/11) em `season.ts`; a admin escolhe (`config/season`). O gancho do fim usa `hookFor`: o teaser que aponta para o próximo episódio da ordem ativa; sem próximo = encerramento da temporada.
- **Modo `coop` (Ep. 5):** sem lados; a turma vira "A Aliança"; um confronto `matches/coop` com barra Turma × Máquina; puxão = `15 / duplas conectadas`; turma vence se metade das duplas abrir o Cofre antes da máquina; Reforço manda uma Dica 1 grátis; fim da temporada com ranking, medalhas e certificados.
- **Alarme e máquina do coop:** disparados por **eleição por transação** em qualquer cliente conectado (não depende mais do painel aberto).
- **Álbum do Museu** (`/album`): carta por episódio (ganha, dourada se venceu, futura trancada, perdida se faltou — não recupera). **Anteriormente na Caçada** no começo do planejamento (a partir do Ep. 2), com números reais da aula anterior.
- **Ficha que evolui** (níveis por episódios jogados) e **selos** (sem pontos). **Certificado** da temporada (PNG por dupla, PDF da turma).
- **Relatório da turma:** `sessions/{id}/attempts` a cada envio; resumo agregado em `classes/{id}/reports/{episodeId}` sobrevive à limpeza.
- **Desafios espelhados sem respostas compartilhadas** (pedido da May, 15/11): a mesma lógica e dificuldade, mas **nenhuma resposta de um lado aparece na tela do outro**, e as alternativas aparecem embaralhadas (por dupla e desafio), para ninguém "passar cola" sem querer.
- **Cabo de guerra:** a cor de quem está ganhando cresce sobre a do outro (pedido da May, 15/11).

## Direção de arte v2 — "HQ Noir de assalto" (VISUAL.md)

**Meta:** parecer um **assalto à meia-noite num museu** (escuro, misterioso, tenso, com humor pontual). O aluno tem que sair pensando **"quero jogar mais"**. Nada de gibi infantil claro e amarelo.

- **Fundo sempre escuro.** Luz é a protagonista: holofotes, lanternas, brilho de vitrine, alarmes.
- **Quadros de HQ continuam:** borda preta grossa, cantos irregulares, rotação leve (−1° a 1°), mas agora em **grafite** ou **papel envelhecido** sobre a noite.
- **Paleta v2 (tokens em `src/index.css`):** noite `#0B0D14` · grafite `#171B26` · grafite claro `#252B3A` · papel envelhecido `#EDE3CC` · tinta `#0A0A0A` · Bando `#E63946`/`#7A0F18` · Piratas `#2F6BFF`/`#0B2A7A` · latão `#D4A537` · holofote `#FFF4C2` · sucesso `#2BB673`.
- Vermelho e azul **com brilho neon suave** (`box-shadow`/`drop-shadow`). Texto longo **só sobre papel envelhecido ou grafite**, contraste AA.
- **Tipografia:** **Bebas Neue** (títulos de assalto, timer) · **Special Elite** (dossiês, lore, transmissões, com efeito de digitação) · **Bangers** (onomatopeias/impacto) · **Nunito** (enunciados e respostas; corpo mín. **18 px** no nível A, **16 px** nos demais).
- **Texturas e cenário em CSS/SVG (sem imagem externa):** retícula escura, vinheta, holofotes varrendo, poeira na luz, lasers piscando, planta do museu (Bando), carta náutica (Piratas), documentos confidenciais (pasta, clipe, fita, carimbo CONFIDENCIAL, polaroide), moldura de vitrine em latão.
- **Balões de fala** (papel envelhecido, com rabicho) para Professor, Capitã, robô e Narradora. Professor com **glitch** nas transmissões.
- **Onomatopeias** (CLICK!, BOOM!, UÓ-UÓ!, ZZZT!, TCHÁ!, ERROU!) estouram **com brilho** sobre o escuro.
- **Trilha de progresso = planta (Bando) / mapa (Piratas)**: 3 pontos (cadeados) + Cofre/X; cada cadeado aberto acende o ponto.
- **Fim de episódio:** cliffhanger obrigatório ("TRANSMISSÃO INTERCEPTADA").
- **`prefers-reduced-motion`:** sem tremidas, sem lanterna seguindo o mouse, sem holofote varrendo; transições simples.
- **Acessibilidade:** foco visível, teclado, botões ≥ 44 px, nunca só cor (ícone + texto).

## Estrutura de pastas

```
api/                        # Vercel functions (firebase-admin)
public/audio/               # áudio + CREDITS.md (fonte/licença de cada arquivo)
src/
  app/                      # rotas e layouts
  components/comic/         # ComicPanel, SpeechBubble, Onomatopoeia, ComicButton, Halftone...
  components/game/          # TugBar, LockTrail, AbilityCards, Overlays...
  components/challenges/    # Quiz, Riddle, Anagram, PunchCardRead/Write, BlockBuild/Debug
  components/avatar/        # Avatar SVG em camadas + AvatarBuilder
  features/instructor/      # turmas, painel, projetor, admin
  engine/                   # fases, pontuação, barra, habilidades, máquina, executor de blocos
  content/                  # episodes/*.json, names.ts, season.ts
  config/gameRules.ts       # TODOS os números de regra
  lib/firebase.ts
  audio/
firestore.rules
```

## Convenções de código

- Componentes React em `PascalCase.tsx`, um componente principal por arquivo; hooks `useAlgo.ts`; funções puras do motor em `src/engine/` (testáveis, sem React/Firebase).
- Tipos do domínio espelham o SPEC (seções 6 e 11) — mesmos nomes de campos.
- Identificadores de código em inglês (como no SPEC: `lockIndex`, `vaultLeader`); textos de UI em pt-BR.
- Imports com alias `@/` → `src/`.
- Antes de commitar: `npm run lint`, `npm run typecheck`, `npm test` e, se mexeu em regras ou API, `npm run test:emu`.

## Testes e ambiente local

- `npm test`: unitários (Vitest) em `src/` e `api/`.
- `npm run test:emu`: regras do Firestore + rotas da API contra os emuladores (Auth + Firestore). Precisa de Java.
- `npm run dev:emu`: app completo local com emuladores e dados falsos (admin@teste.br / ana@teste.br). As rotas `/api/*` rodam dentro do Vite (`scripts/vite-api-plugin.ts`, só em dev). Login de teste: `window.__emuGoogleLogin(email)` (existe só no modo emulador; não vai para o build).
- Código de `api/` pode importar de `src/` só arquivos sem dependência de browser (`config/gameRules`, `content/names`, `content/season`, `types/domain`), com extensão `.js` no import.

## Decisões da May (sobrepõem o SPEC onde indicado)

- **(10/11) Puxão de cadeado = 20** (era 15), para a trava de ±60 antes do Cofre ter efeito (3 × 20 + 10 = 70).
- **(10/11) Rate limit do `/api/join-session`:** conta só **códigos inválidos**, por IP (30/min). Escolas saem todas pelo mesmo IP, então limitar entradas válidas travaria a turma.
- **(10/11) Temporada** gerada automaticamente pela data (`2026-T4`), em `seasonFromDate`.
- **(10/11 e 12/11) Áudio 100% sintetizado** via Web Audio: efeitos **e música de fundo** (sem arquivos, sem problema de licença).
- **(12/11) Clima "HQ Noir" aprovado** pela May (protótipo `/prototipo`).
- **(10/11) Ilustrações:** a May gera as imagens (lista em `docs/IMAGENS.md`). Código usa placeholder até a imagem existir.
- **(13/11) Personagens-imagem das duplas:** 12 meninas + 12 meninos (20 + 20 desde 18/11) (`src/content/characters.ts`), cada um com arte `avatar-{id}-bando` e `avatar-{id}-piratas`. A dupla escolhe um; `avatar.character` guarda o id (a API só aceita ids da lista). Só aparecem os personagens com as duas artes; sem nenhum, vale o criador em SVG (que continua como opção "montar do meu jeito" e como reserva).
- **(13/11) Abertura:** `/` começa com o museu no escuro + lanterna seguindo o mouse (`SplashScreen`); "Começar" leva ao código da sala. Quem já está numa missão pula a abertura.
- **(13/11) Nomes em abas:** Bando = Personagens | Cidades do Brasil; Piratas = Personagens | Nomes piratas. **(15/11) A May manteve** os nomes dos personagens (o SPEC-02 A1 pedia para tirar: decisão dela prevalece).
- **(10/11) Seed:** `GET /api/setup` (um clique, idempotente) ou `npm run seed` criam escolas + admin. Lógica única em `api/_lib/seed.ts`.
- **Versões:** React 18 (SPEC) → por isso **React Router 7** (o 8 exige React 19). **firebase-admin 13** (o 14 puxa `jose` 6 em ESM e quebra no carregador da Vercel com `ERR_REQUIRE_ESM`; não atualizar sem testar com `node --no-experimental-require-module`). Funções em **Node 22.x**. TypeScript 6 (o typescript-eslint ainda não suporta o 7). Tailwind v4 (tokens em `src/index.css`, bloco `@theme`).
- **Regras do Firestore:** começam "nega tudo"; cada coleção abre na etapa em que é usada.
- **(12/11) Rota extra `POST /api/session-open`** (além das 4 da SPEC 8.1): o código precisa ser único entre todas as sessões abertas, e a Narradora só enxerga as próprias. Só a dona da turma abre sessão.
- **(12/11) PIN resetado:** no próximo login, o PIN digitado (com confirmação) vira o novo PIN.
- **(13/11) Pontos pelo cliente (Etapa 3):** a dupla grava ledger + total em transação (`src/features/game/actions.ts`); as regras limitam valores (−5 a +5 por lançamento, total ≥ 0, só a própria dupla, só com sessão aberta). O ledger guarda o valor efetivo (com a trava do zero), então a soma sempre bate com o total. Conferência: `scripts/check-ledger-emulator.ts`.
- **(13/11) Bônus da 1ª dupla:** documento `sessions/{id}/firsts/lockN` que só pode ser criado uma vez.
- **(13/11) Tela de jogo em 1366×768 (Etapa 7, resolvida):** a tela tem altura fixa (`h-screen`); só a área do desafio rola, e só como rede de segurança. O cartão perfurado é limitado pela altura; os botões do tear ficam embaixo do tear.
- **(13/11) Confrontos (Etapa 4):** ids determinísticos (`pvp_{red}_{blue}`, `maq_{teamId}`). Puxão do cadeado, habilidade ganha e pontos na MESMA transação (`openLock`). O primeiro a resolver o Cofre grava `winner` (regra impede trocar depois). A Narradora: forma confrontos, marca `vaultLeader` ao liberar o Cofre e resolve pela barra ao liberar o fim (+5 vencedor, +2 empate; a máquina não pontua).
- **(13/11) Quem não escolheu lado** vai para o lado com menos gente (modo pessoas). **Dupla que chega depois da formação** escolhe o lado e cria o próprio confronto contra a máquina.
- **(13/11) Robô:** roda no navegador da dupla (`src/features/game/machine.ts`), estado em `match.machine`. Interferência contra o robô atrasa o próximo desafio dele; Âncora/Escudo/Disfarce valem como efeito. Só no emulador: `localStorage['cacada.machineSpeed']` acelera o robô para testes.
- **(13/11) Relógio do servidor:** `src/lib/serverClock.ts` calibrado pelo `lastSeenAt` da presença; efeitos (`until`) usam `serverNow()`.
- **(12/11) Presença:** a dupla marca `connected/lastSeenAt` a cada `GAME_RULES.presence.heartbeatSeconds`; o painel considera desconectada após 2,5× esse tempo.
- **(13/11) Login que não cai:** um app Firebase por papel (`getFirebase('instructor'|'student')`). Instrutora com persistência local (só sai pelo botão "Sair"); duplas com persistência **por aba** (cada aba é uma dupla, recarregar não desloga). Código de aluno/jogo usa sempre `getFirebase('student')`.
- **(13/11 → 15/11) Evento automático:** `autoEventAt` sorteado ao liberar os Cadeados. Desde 15/11 (SPEC-02 A1) dispara por **eleição por transação** (`src/features/game/museumElection.ts`): duplas, painel e projetor conferem a cada `electionCheckSeconds`; as regras deixam a dupla só fazer idle→running automático depois do horário. Acontece uma vez por sessão.
- **(13/11) Botão de ajuda** se chama "🙋 Chamar a Narradora" (1 por dupla por sessão).
- **(13/11) Congelar telas** desconta o tempo congelado: ao descongelar, `phaseStartedAt`, `autoEventAt` e o `nextAt` do robô andam pra frente.
- **(13/11) Fase por dupla:** `players/{id}.phaseOverride` (dupla atrasada/adiantada); a fase efetiva é `phaseOverride ?? session.phase`.
- **(13/11) Ranking (Etapa 6):** pelo `totalPoints` da temporada (`src/engine/ranking.ts`); empate divide a posição (1, 2, 2, 4). O aluno vê o pódio só no planejamento (passo "Ranking") e no fim (RN-25); projetor e painel mostram sempre.
- **(13/11) Fim do episódio em 4 capítulos** (Resultado+extrato → Ranking → Revelação+carta do Álbum → "???" Transmissão interceptada), cada um cabe em 1366×768. Arte: `episode.card.art` (`card-epN`) e o `teaser.art` escolhido por `hookFor` (`teaser-epN`).
- **(13/11) Projetor no fim:** a Narradora alterna Ranking/Gancho por botões discretos no canto (nada troca sozinho). Fundo do projetor: `telhado-museu`.
- **(13/11) Destaque da aula** (pedido da May): ao lado do ranking da temporada, a(s) dupla(s) com mais `episodePoints` na sessão (`sessionHighlights`). Para o aluno ver, as regras liberam ler `players` da própria sessão **só na fase `end`**.
- **(13/11) Áudio (Etapa 7):** `src/audio/engine.ts` (Web Audio sintetizado: efeitos + música por fase: lobby, planning, red, blue, vault, end). Preferências (música, efeitos, mudo) em `localStorage['cacada.audio']` via `useAudio`. Música para em transmissão e telas congeladas.
- **(13/11) Narração:** botão "🔊 Ouvir" (Web Speech, voz pt-BR) nos desafios e na abertura; some sem voz pt-BR; abaixa a música enquanto fala; nunca lê respostas.
- **(15/11) Fim de ano (SPEC-02 A2–A4):** turma arquivada é somente leitura (regras: só desarquivar; a admin também arquiva). `POST /api/admin-cleanup` apaga sessões vencidas há mais de `GAME_RULES.cleanup.olderThanDays` (Narradora: as próprias; admin: todas). `POST /api/season-close` exige o nome da turma, apaga duplas/ledger/PINs/sessões e arquiva (o CSV do ranking é baixado antes, no navegador). Tudo vai para `auditLog` (só a admin lê). Lógica em `api/_lib/dataLifecycle.ts`.
- **(15/11) Personagens:** os 24 estão completos (lista em `docs/IMAGENS.md` §6). Recorte do fundo e da marca d'água por script; o personagem só aparece com as duas versões. **Toda imagem nova que o jogo precisar vai para o `docs/IMAGENS.md` antes de entrar no código.**
- **(15/11) Conta nova do Firebase:** roteiro em `docs/CONFIGURACAO-FIREBASE.md` (projeto, Auth Google, Firestore em São Paulo, regras, 2 índices, app web, conta de serviço, variáveis da Vercel, Redeploy, `/api/setup`).
- **(15/11) Escolas:** 17, agrupadas por professor(a) em `api/_lib/schools.ts` (a José Emidio de Aguiar é da Mayara e do Julio).
- **(15/11) Roteiro em nova aba:** `/instrutor/roteiro/:episodeId` (`ScriptPage`), lido do JSON do episódio; gabarito por `src/engine/answerKey.ts`.
- **(15/11) Responsivo:** sem largura mínima; telas empilham abaixo de `lg`. No computador (`lg+`) a tela de jogo mantém altura fixa (`lg:h-screen`) e cabe em 1366×768. Conferência: nenhum elemento passa da borda em 390, 820 e 1366 px.
- **Dupla = 2 alunos no mesmo computador** (SPEC); o confronto é dupla contra dupla (ou contra o robô). Com 1 computador por aluno, o aluno joga sozinho como uma "dupla" de 1.
- **(13/11) Classes conflitantes:** o `cn` só junta strings (sem tailwind-merge). Nunca passar duas classes da mesma propriedade (ex.: `relative` + `fixed`); usar ternário ou uma prop (`compact`, `tight`, `onDark`).
- **(13/11) Ensaio geral (Etapa 8, aprovado no teste):** aula real de 43 min (entrada 3 + planejamento 5 + cadeados 20 + Cofre 12 + fim 3) com 3 duplas, painel e projetor, robô em velocidade real, sem erro no console, memória estável (~40–55 MB por tela). O orçamento fica protegido por teste (`src/engine/lessonTiming.ts`: tempos guia + entrada ≤ `GAME_RULES.lesson.totalMinutes`; pior caso do robô cabe nos tempos guia). Roteiro prático para a Narradora: `docs/ROTEIRO-DA-AULA.md`.
- **(16/11) Diversão e desafio (pedido da May: "mistura todas as ideias"):** números em `gameRules`.
  - **Combo:** abrir o cadeado de primeira, sem erro e sem dica (Plano B/Bússola contam como dica), puxa `pull.comboBonus` a mais. Erros por desafio em `players.misses`.
  - **Dica mais cara no C** (`points.hintsByLevel`: A e B −2/−4, C −3/−5; o B voltou ao normal em 17/11).
  - **Cofre Relâmpago:** resolver o Cofre até `vaultLightningMinutes[nível]` depois da liberação dá `points.vaultFast` (vencendo ou não). Não vale para dupla com fase própria (`phaseOverride`).
  - **Missão bônus:** `sides.{red,blue}.bonus` no JSON (opcional, os dois lados ou nenhum, espelhada e sem resposta compartilhada). Aparece depois do Cofre; sem dicas; errar não tira ponto; vale `points.bonusMission` (`bonusSolvedAt`). Ep. 1, 2 e 3 têm; cada episódio novo ganha a sua. Dá o selo 🌟 Missão Bônus (Parte D).
  - **Corrida até o Cofre** no projetor (`src/engine/race.ts`): posição por passos (3 cadeados + Cofre) e quem chegou antes, sem pontos.
- **(16/11) Ep. 2 jogável (tipo `cipher`):** `CipherWheel` (SVG, anel de fora fixo = original, de dentro gira = cifrado; arrastar, ◀ ▶ ou setas; `role="slider"`) + `CipherChallenge` (fita de telégrafo com uma caixinha por letra). `crack` mostra o "Teste rápido" ao vivo; `verify` **não** decifra sozinho: a dupla escolhe a mensagem (ordem embaralhada por dupla) e tem um rascunho opcional. `spokenKey` usa o mesmo `heardTransmission` dos cartões (`needsTransmission`). Missão bônus do Ep. 2: chave escondida numa continha.
- **(16/11) Cartas com poder + certificado (pedido da May, junto com a Parte C):**
  - A carta do episódio é uma **figurinha** (`CollectibleCard`): `card.power` no JSON (ids em `CardPowerId`: freeHint, freeHint2, extraPull, forgiveMiss, lightningPlus). A Narradora entrega no fim (`grantEpisodeCards`, depois de `resolveOpenMatches`, usando os vencedores devolvidos por ela, sem cache); `teams.cards: {episodeId, variant, earnedAt}[]`, normal só vira dourada.
  - Uso: no planejamento a dupla equipa UMA carta de outro episódio (`players.equippedCard`); no jogo, `activateCard` (dicas na hora ou `cardBoost` guardado até o momento certo); usos por episódio em `GAME_RULES.cards.usesPerEpisode` (dourada vale mais).
  - **Certificado de conhecimento** por episódio (`certificate {skill, learned}` no JSON; `KnowledgeCertificate`, A4 deitado, papel claro, sem nome de aluno). Dupla: `/certificado/:episodeId`; Narradora: `/instrutor/turmas/:classId/certificados/:episodeId` (uma folha por dupla).
  - **Histórico da turma** gravado na sessão pelo `/api/session-open` (`session.history.played` + `previously`, em `api/_lib/history.ts`): Álbum ("perdida") e "Anteriormente na Caçada" (`PreviouslyPanel`, aluno e projetor).
- **(17/11) Duas etapas por desafio (pedido da May: "os alunos estão fazendo muito rápido"):** todo cadeado e o Cofre têm `stage2` no JSON (key `…-2`, mesmo formato, **mais perguntas e mais difícil**, espelhada e sem resposta compartilhada). Etapa 1 = o desafio de antes; ao concluir, `finishStageOne` dá `pull.stageOne` (meio puxão, sem ponto) e passa para a etapa 2; o cadeado abre/pontua só na etapa 2 (`openLock` com as `stageKeys`, combo exige as duas sem erro/dica). Progresso: `progress.step` (cadeado) e `progress.vaultStep` (Cofre, separado por causa do RN-09). Cartão da etapa 2 usa `spokenColumn: -1` (sem nova pista falada); cifra falada da etapa 2 reusa a mesma chave. Robô (`machineSolveSeconds`) e Cofre Relâmpago ficaram mais longos. **Todo episódio novo (Ep. 3–5) já nasce com etapa 2.**
- **(17/11, tarde) Mais fácil no A, mediano no B (May: "os alunos estão achando muito difícil"):** na etapa 2, o nível A ficou curto e guiado (quiz de 3, enigma com alternativas, anagrama de uma palavra, conserto com 1 erro; no Ep. 2 disco já girado, crib no Cofre do Bando, 3 mensagens no Cofre dos Piratas) e o B mediano (quiz de 4, enigma com 4 alternativas, anagrama com a 1ª letra fixa, cartão de 6 colunas, tear com uma repetição, conserto com 1 erro, frases menores). Dica no B voltou a −2/−4 (só o C paga −3/−5). O C não mudou. **Regra para os próximos episódios:** etapa 2 do A ≈ etapa 1 com um passo a mais; do B, um pouco além; o C é o desafio de verdade.
- **(17/11) Ep. 3 jogável (tipo `wiring`):** `WiringChallenge` (painel do ENIAC: tomada ENTRADA → encaixes ligados por cabos → visor SAÍDA). `build`: clicar no módulo encaixa no primeiro livre, clicar no encaixe tira; `debug`: clicar num encaixe e depois em outro (ou num módulo sobrando) troca. "Ligar a máquina" mostra a conta passo a passo. `checkWiring` exige todos os encaixes, só peças do painel e a entrada certa (com `startSpoken`, a dupla digita o número ouvido; a etapa 2 usa a MESMA entrada). Peças geradas por busca exaustiva: cada painel tem uma única ordem certa. Missão bônus do Ep. 3 também é de cabos.
- **(17/11, noite) Continuar a aula anterior (pedido da May):** na página da turma, "▶️ Continuar de onde pararam" ao abrir a sessão. O `/api/session-open` guarda `session.resumeFrom` (a última sessão da turma com o MESMO episódio que saiu do lobby, `api/_lib/resume.ts`); no `/api/team-login`, a dupla que entra ganha de volta progresso (cadeado, etapa, Cofre), lado, modo, dicas, erros, habilidades, carta equipada e pontos do dia (`resumeFields`). Recomeçam: confronto/barra, transmissão ouvida, ajuda e prisão. A dupla vê "Vocês continuam de onde pararam".
- **(17/11, noite) Painel do ENIAC mais fácil:** `livePreview` (níveis A e B) mostra a conta parcial embaixo de cada encaixe enquanto monta; no C, as sabotagens da etapa 2 têm só 1 troca. O disco de cifra do Ep. 2 continua igual.
- **(18/11) Todos os episódios mais fáceis no A e no B:** prévia ao vivo do tecido no tear do Ep. 1 (`livePreview` em blockBuild/blockDebug), disco já girado no B do Ep. 2 quando a chave está no enunciado e crib no Cofre do Bando no B; ENIAC com conta ao vivo. **Regra para os próximos (Ep. 4–5): A e B sempre com algum "apoio visual" ao vivo.**
- **(18/11) Ficha que evolui e selos (SPEC-02 D, item 6):** motor puro em `src/engine/badges.ts` (nível por episódios jogados com nomes do Bando/Piratas, carimbo `{episodeId, side, result}`, 7 selos: Cofre Relâmpago, Sem Dicas, Virada, Duas Caras, Ouvido Atento, Colecionador e Missão Bônus; um teste por selo). A Narradora entrega carimbo + selos + `episodesPlayed` junto com a carta (`grantEpisodeCards`, que agora recebe `leaders`, episódio, nível e episódios da temporada ativa). `teams.badges: {id, episodeId, at}[]` (Duas Caras e Colecionador só uma vez). Tela: `TeamRecord` (LevelTag, StampRow, BadgeRow, NewBadges) no lobby (ficha do Bando / cartaz dos Piratas), no Álbum, no painel da turma e no fim do episódio ("SELOS NOVOS!").
- **(18/11) Ep. 4 jogável (tipo `priority`):** `PriorityChallenge` (console verde da Apollo com "ALARME 1202"). `select`: chaves `role="switch"`, contador "x de ?" até a transmissão (`needsTransmission`), depois trava no `pick`; a etapa 2 usa a MESMA quantidade falada (validado). `budget`: barra do limite que não deixa passar, ⭐ ao vivo, qualquer combinação ótima vale, erro mostra "Faltam X estrelas". `livePreview` (A e B) mostra a meta de estrelas. Na etapa 2 do Cofre no C, o guloso por estrela/custo NÃO chega no ótimo (testado em `ep4.test.ts`). Missão bônus do Ep. 4 também é `budget`.
- **(18/11, noite) Ep. 5 jogável (modo `coop`):** o loader entrega o cooperativo no formato do jogo (`asVersus` em `src/engine/coop.ts`: conteúdo da Aliança nos dois lados, `episode.alliance = true`). A turma joga pelo lado `red` (TURMA) e a máquina pelo `blue` (MÁQUINA), num único confronto `matches/coop` com `coop: {teams, vaultSolvers, reinforcements}`. Puxão = força normal × `coop.pullTotal / pull.lockOpen / duplas` (`coopPull`; Interferência contra a máquina também é dividida). A máquina roda em todas as duplas (eleição por transação) e não usa habilidade. Cofre: `solveVault` coloca a dupla em `vaultSolvers`; com `vaultGoal` (metade, para cima) grava `winner: 'red'`. Fim: `resolveOpenMatches` dá `coop_win` +5 (ou `coop_play` +2) a TODAS as duplas da Aliança (`coopAwarded`, idempotente). Reforço: `sendReinforcement` (só quem abriu o Cofre, 1 vez) e `applyReinforcement` (a dupla que recebe ganha a Dica 1 do desafio atual; `players.reinforcedBy`). Narradora: "Formar a Aliança" (`formAlliance`). Regras: `inAlliance(matchId)` + `allianceGrows()` (listas só crescem e cada dupla só se coloca a si mesma). Desafios: `BoardChoiceChallenge` (clicar onde a máquina jogou, depois jogar; etapa 2 `revealed`) e `GameTreeChallenge` (rascunho por galho; `livePreview` no A/B). Selo Duas Caras ignora o carimbo da Aliança.
- **(18/11) Certificado da temporada (SPEC-02 E):** `SeasonCertificate` (A4 deitado, papel claro, medalha por `seasonMedal(posição, pontos)` em `engine/ranking.ts`, sem nome de aluno). Dupla: `/certificado-temporada` (PNG); Narradora: `/instrutor/turmas/:classId/certificados-temporada` (PDF da turma). Exportação em `src/lib/exportCertificates.ts` (`html-to-image` + `jsPDF`, import dinâmico; a cópia sai sem margem). O link das fontes do Google tem `crossorigin` para a exportação ler o CSS. A dupla lê `schools` (nome da escola).
- **(18/11) Ep. 5 = CHEFÃO FINAL (pedido da May: "precisa estar BEM difícil"):** `GAME_RULES.coop.boss` (`speedFactor` 0,7 no tempo da máquina, `pullFactor` 1,5 no puxão dela, `counterPull` 3 a cada resposta errada de qualquer dupla, em `registerWrongAnswer`) e `coop.winShare` = 2/3 (era metade). Cofre da etapa 2 mais difícil nos 3 níveis. Telas: "CHEFÃO 😈" na barra e "CONTRA-ATAQUE!" no erro.
- **(23/11) Economia do Firebase (a cota grátis estourou):** nada de consulta periódica ao banco. O robô só abre transação quando `machineDue(match, fase, serverNow(), evento)` (em `engine/match.ts`) diz que é a vez dele, usando o confronto que a tela já recebe por `onSnapshot`; o alarme automático só tenta depois de `autoEventAt`. **Regra para código novo:** timers no cliente checam o estado local e só leem/gravam quando há algo a fazer.
- **(23/11) Banco reserva (pedido da May):** `POST /api/admin-import` (só a admin, confirma com "COPIAR") copia do projeto de ORIGEM (`FIREBASE_SOURCE_SERVICE_ACCOUNT_JSON`, app `source` em `getSourceDb`) para este: `allowedInstructors`, `schools`, `config`, `instructors`, `classes` (com teams, ledger e `private/auth`) e `sessions` (sem `feed`/`helpRequests`). O dono (`instructorId`) é traduzido pelo e-mail (`getUserByEmail` no destino). Sobrescreve doc a doc, não apaga nada. `getAdmin` usa sempre o app `[DEFAULT]`. Painel: `ImportPanel` no Admin. Roteiro: `docs/CONFIGURACAO-FIREBASE.md`.
- **(25/11) Mesclar (pedido da May):** `POST /api/merge` (`kind: teams | classes`, lógica em `api/_lib/merge.ts`): ficha repetida na original (extrato por id, `mergeCards` dourada vence, `mergeBadges`, `mergeStamps` melhor resultado, players/matches das sessões trocam de dono, repetida apagada) e turma na turma (duplas com subcoleções + `sessions.classId`; bloqueia com sessão aberta; confirma com o nome). A importação entre bancos usa a mesma regra e **mescla** (nada do destino é apagado). Painel `MergePanel` na página da turma. **Limite da Vercel grátis: 12 funções** (hoje 11): juntar rotas novas numa só quando der.
- **(30/11) Primeiro nome dos alunos (decisão da May, LGPD):** `teams.firstNames` (1–2 palavras, só o primeiro nome, `parseFirstNames` em `content/names.ts`, regra `validFirstNames`). Pedido ao criar a dupla e no lobby (duplas antigas); a Narradora edita pelo ✏️. Aparece pequeno embaixo do codinome só nas telas da Narradora e da própria dupla; **nunca** no projetor, certificado ou CSV. Serve para achar fichas repetidas (`engine/duplicates.ts`, pistas no `MergePanel`).
- **(30/11) Mescla de turmas:** sessão "open" com `expiresAt` vencido não bloqueia (é encerrada na hora); só bloqueia sessão em andamento. **Banco reserva por turma:** `/api/admin-import` com `action: 'list'` (lista turmas da origem) e `classIds` (traz só essas turmas e as sessões delas).
- **(30/11) Trocar de episódio na mesma sessão (pedido da May):** `players.episodeOverride` (episódio da dupla = `episodeOverride ?? session.episodeId`, motor puro em `engine/episodeSwitch.ts`). A Narradora passa a dupla (`moveTeamToEpisode` em `episodeOps.ts`: fecha o episódio anterior com carta/carimbo/selos; robô assume o lugar numa disputa contra dupla; `freshEpisodeFields` recomeça tudo menos pontos do dia e alarme) e libera as fases do grupo (`setGroupPhase`: Cadeados cria `maq_{dupla}_epN` com `episodeId`, ou a Aliança; Fim resolve e dá a carta) + `markGroupHeard` (pista falada pelo grupo, a transmissão da turma não vale). Botões da turma (`formSessionMatches`, `markVaultLeaders`, `resolveOpenMatches`, `grantEpisodeCards`) só mexem no episódio da turma (`inScope`). Bônus da 1ª dupla por episódio (`firstLockId`). Relatório por episódio (`splitSessionByEpisode`). **Ids sempre com o episódio** (`maq_{dupla}_epN`, `pvp_a_b_epN`, `epN-lockN`) e campo `episodeId` nos confrontos novos. **Turma toda no mesmo outro episódio** → `promoteIfWholeClass` (plano puro `promotionPlan`): `session.episodeId` muda, fase = a mais atrasada (quem está à frente fica com `phaseOverride`), alarme volta a `idle` (`eventResult` pending), transmissão desliga, confrontos antigos ganham `episodeId`, `session.alsoPlayed` (o histórico conta os dois). Painel: sem grupo = 3 colunas; com grupo = **tela dividida** (sessão · turma `ClassEpisodePanel` · grupo `GroupPanel`).
- **(25/11) Relatório da turma (SPEC-02 F):** `recordAttempt` a cada envio (PlayScreen, só números, regra própria); motor puro `src/engine/report.ts` (imports relativos `.js`, usado também pela API); página `/instrutor/turmas/:classId/relatorio` (`ReportPage`, CSV anonimizado por padrão, ";" para o Excel); resumo em `classes/{id}/reports/{episodeId}` gravado pela página (dona) e pela limpeza antes de apagar (`api/_lib/report.ts`). Sessão vencida: tela da dupla usa `serverNow()` e mostra o motivo do erro; painel mostra o tempo restante (`session.expiryWarnMinutes`).
- **(18/11) Mais personagens:** `CHARACTERS_PER_GROUP = 20` (vagas `menina-13…20`, `menino-13…20`); só aparecem com as duas artes. Lista e prompts em `docs/IMAGENS.md` §6.
- **(17/11) Personagens recortados de novo** com `rembg` (isnet) a partir dos originais: o recorte antigo por cor fazia buracos no cabelo escuro e nos contornos. Para imagem nova de personagem, usar o mesmo método (recorte por forma + preencher buracos fechados que não têm a cor do fundo + tirar marca d'água).
- **(13/11) Pista falada:** dupla que chega ao cadeado da pista depois da transmissão fica esperando; o painel mostra "N dupla(s) aguardando" e a Narradora transmite de novo (está no roteiro).
