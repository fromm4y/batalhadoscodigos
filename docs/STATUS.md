# Status do projeto — A Grande Caçada aos Códigos

_Atualizado em 30/11/2026._

**Resumo:** os **5 episódios são jogáveis** e o **plano inteiro está pronto**: Partes A a F do SPEC-02 (a F, relatório da turma, entrou em 25/11). Também dá para **mesclar** fichas, turmas e bancos (reserva ↔ principal).

## ♟️ Ep. 5 mais difícil (08/12, pedido da May)

- Meta: **~20 minutos**, difícil mas não impossível (um aluno fez em 10).
- **Quiz:** uma pergunta a mais por etapa. **Enigma:** A com 4 alternativas; B (etapa 2) digitado.
- **Cofre (árvore de jogadas):** árvores maiores e com **iscas** (o número mais alto e a jogada com a maior média nunca são a resposta).
- **Máquina-chefão:** um pouco mais lenta (fator 0,85 em vez de 0,7) para a turma conseguir vencer com o conteúdo mais longo. Continua mais rápida que a máquina normal, puxando 1,5× e com contra-ataque nos erros.
- O apoio ao vivo do A e do B continua (decisão de 18/11).

## 🔌 Ep. 3 mais difícil (01/12, pedido da May)

- **Painel do ENIAC:** mais encaixes e módulos-pegadinha sobrando em todos os níveis; a conta ao vivo fica só na etapa 1 (A/B); no C, a etapa 2 do Cofre é uma sabotagem com dois pares trocados.
- **Quiz:** uma pergunta a mais em cada etapa. **Enigma/anagrama do B (etapa 2):** digitado / sem letra fixa. **Enigma do A:** 4 alternativas.
- Continua espelhado, com uma única ordem certa por painel e sem respostas repetidas entre os lados. O roteiro e o gabarito da Narradora se atualizam sozinhos.

## 🐛 Correção da aula de 01/12: ninguém mais à frente volta

- **O que aconteceu:** sessão no Ep. 2, uma aluna no Ep. 3 e um aluno no Ep. 4. Ao mudar a sessão para o Ep. 3, o aluno do Ep. 4 foi puxado de volta (e perdeu o progresso do Ep. 4).
- **Agora:** mudar a sessão para um episódio só mexe em quem está nele; "Passar a turma toda" só passa quem está **atrás**. Quem está à frente (ou atrás) continua exatamente onde está, com a fase dele, e aparece na metade "Grupo". O painel tem botões "Sessão no Ep. X (N duplas)" para cada episódio onde já há duplas, e o diálogo da dupla avisa quando a troca é para trás ("voltar: recomeça do zero").

## 📍 Onde cada dupla parou (01/12, pedido da May)

- **Painel da sessão:** cada dupla mostra a trilha (🔒1 🔒2 🔒3 🏛️ ⭐) e a frase "Cadeado 2 · etapa 2 de 2 — “nome do desafio”", com dicas usadas e erros no desafio atual (respeita a fase própria e o episódio da dupla).
- **Página da turma:** painel "📍 Onde cada dupla parou" com a última aula (data, episódio, trilha e frase de cada dupla, e quem faltou). Lê uma vez ao abrir (sem consulta periódica).

## 🖼️ Imagens completas (01/12)

- Chegaram `card-ep5`, `teaser-ep5` e os 15 personagens que faltavam: **todas as imagens do `docs/IMAGENS.md` estão no jogo** (40 personagens × 2 versões, 5 episódios com cartas e ganchos).

## 🆕 Trocar de episódio na mesma sessão (30/11, pedido da May)

- Quem terminou passa para o próximo episódio enquanto a turma continua: botão "Passar quem abriu o Cofre" no painel **📺 Episódios na sessão**, ou uma dupla de cada vez pelo diálogo da dupla.
- Ao passar: o episódio anterior fecha para a dupla (carta, carimbo e selos; contra a máquina, resultado pela barra; contra outra dupla, o robô assume o lugar dela).
- Cada grupo em outro episódio tem as próprias fases, o próprio roteiro e o botão "📻 Já falei a pista". No painel, a dupla mostra "📺 Ep. N".
- O projetor e os botões da turma (formar confrontos, Cofre, Fim) mexem só no episódio da turma. O relatório separa os números por episódio. "Continuar de onde pararam" mantém a dupla no episódio dela.
- **Tela dividida (30/11, noite):** com grupo em outro episódio, o painel mostra a turma de um lado e o grupo do outro (fases, pista, duplas e confrontos de cada um).
- **Turma toda mudou:** "Passar a turma toda" (ou a última dupla que passa) troca o episódio da **sessão**: fases, transmissão, botões e alarme do museu seguem o episódio novo; os confrontos antigos ficam marcados com o episódio deles; o Álbum sabe que a turma jogou os dois.
- ⚠️ Publicar o `firestore.rules` nos dois bancos.

## 🆕 Novidades de 30/11 (pedidos da May)

- **Mesclar turmas destravado:** sessão que já venceu (passou das 3 h) e ficou "aberta" no banco não bloqueia mais; ela é encerrada na hora. Só bloqueia sessão em andamento de verdade.
- **Primeiro nome dos alunos** (só o primeiro nome, 1 ou 2 por dupla): perguntado ao criar a dupla (passo "Quem joga") e no lobby para as duplas antigas. Aparece **pequeno embaixo do codinome** nas telas da Narradora e na ficha da própria dupla; a Narradora corrige pelo ✏️. **Nunca** no projetor, certificado ou CSV; apagado no "Encerrar temporada".
- **Banco reserva por turma:** no Admin, "🔎 Ver turmas do outro banco" lista as turmas; marque as que quer e digite COPIAR (ou "Trazer tudo").
- **Pistas na mescla:** o painel 🔀 sugere fichas que parecem da mesma dupla (mesmos nomes ou mesmo personagem); um clique preenche a mescla. Mostra quantas duplas ainda estão sem nome.
- **Relatório:** "acertou de primeira" agora segue o tempo da tentativa (antes dependia da ordem do banco).
- ⚠️ **Publicar o `firestore.rules` nos DOIS bancos** (principal e reserva): a dupla só consegue salvar o nome no lobby com as regras novas.

## 🗺️ Plano em andamento (15/11)

| #   | Item                                                                                                   | Situação                    |
| --- | ------------------------------------------------------------------------------------------------------ | --------------------------- |
| 1   | SPEC-02 **A** (correções + LGPD) e **B** (temporada dinâmica) + pedidos da May                         | ✅ pronto (PR #16)          |
| 1b  | **Diversão e desafio** (combo, dica mais cara, Relâmpago, missão bônus, corrida)                       | ✅ pronto (PR #17)          |
| 2   | SPEC-03 **Ep. 2** — Enigma, tipo `cipher` (disco de cifra)                                             | ✅ pronto (PR #18)          |
| 3   | SPEC-02 **C** — "Anteriormente na Caçada" + Álbum + cartas com poder + certificado do episódio         | ✅ pronto (PR #19)          |
| 4   | SPEC-03 **Ep. 3** — ENIAC, tipo `wiring`                                                               | ✅ pronto (PR #21/#22)      |
| 5   | SPEC-03 **Ep. 4** — Apollo 11, tipo `priority` (fora da temporada curta)                               | ✅ pronto (PR #24)          |
| 3b  | **Duas etapas por desafio** + mais fácil no A/mediano no B + continuar a aula + personagens recortados | ✅ pronto (PR #20–#22)      |
| 6   | SPEC-02 **D** + **E** — ficha, selos e certificado da temporada                                        | ✅ pronto, **para testar**  |
| 7   | SPEC-03 **Ep. 5** — Deep Blue, modo `coop`                                                             | ✅ pronto (PR #25) + chefão |
| 8   | SPEC-02 **F** — relatório da turma                                                                     | ✅ pronto, **para testar**  |

---

## ✅ O que está pronto

### Para a dupla (aluno)

- Abertura com o museu no escuro e a lanterna; código da sala; criar dupla (**personagem-imagem** ou desenho, codinome, nome pirata e PIN) ou entrar com o PIN.
- Nomes em abas: personagens da série e do anime **ou** cidades do Brasil / nomes piratas.
- Planejamento: HQ de abertura, dossiê, ranking, escolha de lado e de modo, tela VERSUS.
- **7 tipos de desafio** espelhados (quiz, enigma, anagrama, cartão perfurado ler/furar, blocos montar/consertar), em 3 níveis.
- **Lados sem respostas compartilhadas (15/11):** os Piratas têm palavras e números próprios nos Ep. 1–4; as alternativas aparecem em ordem diferente para cada dupla. Um teste garante isso em todo conteúdo novo.
- Cabo de guerra ao vivo (**a cor de quem ganha cresce sobre a do outro**), 6 habilidades, dicas, pista falada.
- Robô adversário com falas; alarme do museu e prisão; fim em 4 capítulos com ranking, ⭐ destaque da aula, carta do episódio e gancho.
- Som gerado pelo jogo, com mudo e volumes salvos; botão 🔊 "Ouvir".

### Para a Narradora (instrutora)

- Turmas, duplas, resetar PIN, ranking da temporada; painel ao vivo completo; projetor por fase.
- **Alarme automático sem depender do painel aberto** (qualquer tela conectada dispara).
- **Fim de ano (LGPD):** arquivar turma (somente leitura, dá para desarquivar; a admin também arquiva); **limpar sessões antigas** (mais de 30 dias; não mexe no ranking); **encerrar temporada** (baixa o ranking em CSV, pede o nome da turma, apaga duplas/pontos/PINs/sessões e arquiva). Tudo registrado no `auditLog`.
- **Admin:** professoras liberadas, escolas, **temporada longa ou curta** (muda o gancho do fim de cada episódio), limpeza geral.
- Roteiro prático da aula: `docs/ROTEIRO-DA-AULA.md`.

### Novidades da tarde de 15/11

- **Passo a passo do Firebase/Vercel numa conta nova:** `docs/CONFIGURACAO-FIREBASE.md`.
- **17 escolas** (Mayara, Guilherme, Francisco, Dante e Julio) no `/api/setup`.
- **24 personagens completos** (12 meninas + 12 meninos).
- **Roteiro da Narradora em nova aba**, um por episódio (`/instrutor/roteiro/ep1`...), com linha do tempo, pistas por nível, respostas do alarme, curiosidades e **gabarito** escondido. Dá para imprimir.
- **Painéis da turma e do admin** com números-resumo no topo; escolas em grade.
- **Site responsivo:** celular e tablet sem nada cortado; no computador o jogo continua cabendo em 1366×768.

### Novidades de 25/11 — mesclar e relatório da turma 📊

- **Mesclar fichas da mesma dupla** (página da turma → 🔀 Mesclar): a ficha repetida (criada numa sessão separada) entra na original com o extrato de pontos, as cartas (a dourada vale), os selos, os carimbos e o progresso/habilidades das sessões. Nome, personagem e PIN são os da ficha que fica; a repetida é apagada.
- **Trazer outra turma** (mesmo painel): as duplas (com pontos e PIN) e as sessões da outra turma passam para esta, confirmando com o nome da turma que vai sumir. Depois dá para mesclar as fichas repetidas.
- **Banco reserva ↔ principal agora MESCLA:** nada do destino é apagado; a dupla que jogou nos dois soma os pontos sem contar duas vezes (cada lançamento tem id único). Vale nos dois sentidos.
- **Sessão vencida:** a tela da dupla usa a hora do servidor e avisa "⏰ A sessão terminou..." (em vez de "conexão falhou"); o painel mostra quanto falta e avisa nos últimos 15 min.
- **Relatório da turma (SPEC-02 F):** cada resposta vira uma "tentativa" (só números). Página **📊 Relatório da turma**: acerto de primeira por episódio (temporada) e, por desafio, acerto de primeira, tentativas, Dica 1/2, tempo médio e pedidos de ajuda; lados, modos, vitórias e alarme. **CSV anonimizado por padrão** ("Dupla 01"...). O resumo fica guardado na turma e **sobrevive à limpeza**.
- ⚠️ **Publicar o `firestore.rules` novo** (tentativas e resumo do relatório).

### Correção de 23/11 — a cota grátis do Firebase estourou 🔥

- **O que aconteceu:** o log da Vercel mostrou `RESOURCE_EXHAUSTED: Quota exceeded` (limite diário do plano grátis). Tudo falhava: abrir sessão, entrar com o código, jogar ("a conexão falhou").
- **Causa:** o robô consultava o banco **1 vez por segundo** em cada computador que jogava contra ele (e, no Ep. 5, em todos), e o alarme automático consultava a cada 5 s em cada tela. Duas aulas no mesmo dia passavam das 50 mil leituras.
- **Correção:** cada tela usa os dados que já recebe ao vivo e só vai ao banco **quando é a vez do robô** (ou quando chega a hora do alarme). O jogo não muda; o custo desses dois cai mais de 99%. Teste: o robô abre os 3 cadeados e o Cofre sozinho, e o alarme dispara no horário.
- A cota zera todo dia por volta das **5h** (horário de Brasília).

### Novidades de 18/11 (madrugada) — certificado da temporada e o CHEFÃO 😈

- **Certificado da temporada (SPEC-02 E):** medalha de ouro, prata e bronze para as 3 primeiras duplas do ranking (empate divide) e participação para todas. Traz escola, turma, temporada, avatar, codinome e nome pirata, nível, pontos, cartas (dourada com ★) e selos, com duas linhas "Nome:" em branco (LGPD). A dupla baixa em **PNG** (Álbum, ou no fim do último episódio); a Narradora baixa o **PDF da turma** (uma página por dupla) na página da turma.
- **Ep. 5 = CHEFÃO FINAL (pedido da May):** a máquina resolve 30% mais rápido, puxa 1,5× mais forte e **contra-ataca** (+3 para ela) a cada resposta errada de qualquer dupla. A turma agora precisa de **2 de cada 3 duplas** no Cofre (era metade). O Cofre da etapa 2 ficou mais difícil nos 3 níveis (o B virou árvore de 3 níveis; o C tem 4 jogadas com isca). A barra mostra "CHEFÃO 😈" e o erro estoura "CONTRA-ATAQUE!".
- ⚠️ **Publicar o `firestore.rules` novo** (a dupla lê o nome da escola para o certificado).

### Novidades de 18/11 (noite) — Ep. 5: Deep Blue, a Aliança 🤝

- **Modo cooperativo:** no planejamento ninguém escolhe lado; a dupla clica em "Entrar na Aliança" e a Narradora em **"Formar a Aliança"**. Um confronto só, **TURMA × MÁQUINA**: cada desafio de qualquer dupla puxa pela turma (o puxão é dividido pelo número de duplas). A máquina joga sozinha (sem habilidades, para não congelar a turma inteira).
- **Cadeado 3 — jogo da velha neon:** a jogada da máquina chega pela transmissão; a dupla clica onde a máquina jogou (casa errada só avisa, sem perder ponto) e depois escolhe a casa dela. A: a linha em perigo acende; B: aviso "a máquina ameaça uma linha"; C: armadilha dupla, sem ajuda.
- **Cofre — árvore de jogadas (minimax):** galhos com rascunho em cada um (no A e no B o rascunho fica verde quando acerta); ao acertar, os valores "sobem" pela árvore.
- **A turma vence** se metade das duplas abrir o Cofre antes da máquina. Quem abriu vira **Reforço** e manda uma Dica 1 para outra dupla. No fim, **+5 para todas** (ou +2 de participação) e carta dourada para todas se a turma venceu.
- **Projetor:** barra gigante TURMA × MÁQUINA, "x de y duplas abriram o Cofre" e a lista de Reforços. **Fim da temporada:** "🏆 RANKING FINAL DA TEMPORADA" com pódio e medalhas, e o carimbo "FIM DA TEMPORADA".
- Duas etapas em todos os desafios e missão bônus (árvore extra), como nos outros episódios.
- **8 personagens novos** no jogo (e a versão Bando da `menina-16`).
- ⚠️ **Publicar o `firestore.rules` novo** (a Aliança tem regras próprias).

### Novidades de 18/11 (tarde) — Ep. 4: Apollo 11 🚀

- **Console de missão** (tipo `priority`): painel verde da NASA com o **ALARME 1202** piscando. Cadeado 3: chaves de liga/desliga, **"Chaves ligadas: x de ?"** até a Narradora falar quantas tarefas cabem (depois não deixa ligar a mais). Cofre: cada tarefa custa ⏱️ minutos (Bando) ou ⚡ energia (Piratas) e vale ⭐; a barra do limite enche e trava; **qualquer combinação que chega no máximo de estrelas vale**. Errou? "Ainda dá para fazer melhor! Faltam X estrelas" (sem dizer quais).
- **Duas etapas em tudo**, como no Ep. 3: quiz com mais perguntas, enigma/anagrama novos, plano de fuga (Bando) e volta para a Terra (Piratas) com a **mesma quantidade falada** (sem nova transmissão), e um Cofre maior.
- **Mais fácil no A e no B:** o Cofre mostra a **meta de estrelas** ao vivo (⭐ 7 / meta 13). No C, sem meta, e na etapa 2 o "pegar o que rende mais primeiro" não funciona: tem que testar combinações.
- **Missão bônus:** o plano dos sonhos (Bando) e a carga dos sonhos (Piratas).
- **Mais vagas de personagens:** 20 meninas + 20 meninos (16 novos, ids `menina-13` a `menina-20` e `menino-13` a `menino-20`). Cada um aparece sozinho assim que as duas artes existirem (lista e prompts no `docs/IMAGENS.md` §6).

### Novidades de 18/11 — ficha que evolui, selos e tudo mais fácil 🏅

- **Ficha que evolui:** no lobby, a ficha do Bando e o cartaz dos Piratas mostram o **nível** (Novato → Recruta → Agente → Especialista → Mestre do Plano → Lenda; nos Piratas, Aprendiz → Grumete → Marujo → Imediato → Capitão de Fragata → Lenda dos Mares) e um **carimbo por episódio** jogado, com o lado e o resultado (🏆 venceu, 🤝 empatou, 💪 lutou).
- **7 selos** (não dão pontos): ⚡ Cofre Relâmpago (o Cofre mais rápido da turma), 🧠 Sem Dicas, 🔄 Virada (venceu começando o Cofre atrás), 🎭 Duas Caras (jogou nos dois lados), 🎧 Ouvido Atento (pista falada de primeira), 🗂️ Colecionador (todas as cartas da temporada) e 🌟 Missão Bônus. Aparecem estourando no fim do episódio, na ficha, no Álbum e no painel da turma.
- **Todos os episódios mais fáceis no A e no B:** prévia ao vivo do tecido no tear (Ep. 1), disco já girado e pista no Cofre no B (Ep. 2), conta ao vivo no painel (Ep. 3).
- Correção: "episódios jogados" agora conta de verdade (antes ficava sempre 0).
- ⚠️ **Publicar o `firestore.rules` novo** (a Narradora grava carimbos e selos).

### Novidades de 17/11 (mais tarde) — continuar a aula, ENIAC mais fácil, temporada curta com o ENIAC

- **▶️ Continuar de onde pararam:** ao abrir a sessão do MESMO episódio na página da turma, marque a opção. Cada dupla volta ao cadeado e à etapa (e ao Cofre) onde parou, com lado, dicas, habilidades, carta e pontos do dia. Os confrontos são formados de novo e a Narradora transmite a pista de novo se precisar.
- **Painel do ENIAC mais fácil:** nos níveis A e B, a conta parcial aparece embaixo de cada módulo enquanto a dupla monta; no C, as sabotagens da etapa 2 têm só uma troca. O disco de cifra do Ep. 2 não mudou.
- **Temporada curta agora é Ep. 1 → 2 → 3 (ENIAC) → 5** (sem o Apollo 11).

### Novidades de 17/11 (noite) — Ep. 3: ENIAC 🔌

- **Painel do ENIAC:** ENTRADA → módulos ("+3", "×2", "−1") ligados por cabos → SAÍDA. "Ligar a máquina" mostra a conta passo a passo (2 → +3 → 5 → ×2 → 10).
- **Bando monta** o circuito (no Cofre do B e do C sobra um módulo pegadinha); **Piratas consertam** a sabotagem trocando módulos de lugar.
- **Entrada pelo rádio** no cadeado 3: a tomada mostra 🎧 até a transmissão; depois a dupla digita o número ouvido. A etapa 2 usa a MESMA entrada.
- Duas etapas em tudo, missão bônus de cabos, quizzes e enigmas novos; níveis na régua nova (A curto, B mediano, C desafio).
- Cada painel tem **uma única ordem certa** (conferido por teste).

### Novidades de 17/11 (tarde) — mais fácil no A, mediano no B 🎚️

- **Nível A:** a etapa 2 ficou curta e guiada: quiz de 3 perguntas fáceis, enigma com alternativas, anagrama de uma palavra, conserto do tear com 1 erro. No Ep. 2: disco já girado na chave, pista (crib) no Cofre do Bando e só 3 mensagens no Cofre dos Piratas.
- **Nível B (mediano):** quiz de 4, enigma com 4 alternativas, anagrama com a primeira letra no lugar, cartão de 6 colunas (era 8), tear com uma repetição só, conserto com 1 erro, frases de cifra mais curtas e 4 mensagens no Cofre dos Piratas.
- **Dica no nível B voltou ao preço normal** (−2 / −4). Só o C paga mais.
- **O nível C não mudou.**
- **30 imagens novas dos Ep. 2 a 5** (quadros de HQ, cartas e ganchos). Faltam só `card-ep5` e `teaser-ep5`.

### Novidades de 17/11 — mais desafio: duas etapas 🔐🔐

- **Todo cadeado e o Cofre têm 2 etapas.** A etapa 1 é o desafio de antes; a etapa 2 é **mais difícil e mais longa** (quizzes de 5 perguntas, enigma sem alternativas, anagrama maior, cartões com mais colunas, tear com duas repetições, conserto com 2–3 erros, cifras com a mensagem inteira, Cofre do Ep. 2 sem pista e com mais mensagens falsas).
- Terminar a etapa 1 já dá **meio puxão** na corda (10) e aparece **ETAPA 2/2**; o cadeado só abre (e dá ponto) na etapa 2. O combo vale se as **duas** etapas saírem de primeira e sem dica.
- **Sem transmissão extra:** a etapa 2 do cartão é um cartão inteiro (sem coluna rasgada), e a etapa 2 da cifra usa a **mesma chave** falada.
- **O robô ficou mais lento** junto (as duas etapas), e o **Cofre Relâmpago** agora é 10/9/8 min (A/B/C).
- Pronto no **Ep. 1 e no Ep. 2**; os Ep. 3–5 já vão nascer com as duas etapas.
- **Personagens das duplas recortados de novo**, sem falhas no cabelo, nos contornos e nas roupas.

### Novidades de 16/11 (madrugada) — Álbum, cartas com poder e certificado 🃏🎓

- **Figurinha rara por episódio:** quem jogou ganha a carta no fim (a Narradora entrega ao liberar o Fim). **Dourada holográfica (★ RARA)** para quem venceu o confronto. A carta vira na tela com som.
- **Poder da carta:** no planejamento, a dupla escolhe **uma carta de outro episódio** para levar ("Carta da missão") e usa o poder no jogo pelo botão **Usar**. Normal = 1 uso por episódio; dourada = 2 usos.
  - Ep. 1 **Cartão Perfurado Extra**: Dica 1 grátis · Ep. 2 **Bombe Turbinada**: próximo cadeado puxa +10 · Ep. 3 **Válvula Reserva**: o próximo erro não tira ponto · Ep. 4 **Contagem Regressiva**: +2 min no Cofre Relâmpago · Ep. 5 **Jogada de Mestre**: Dica 1 e 2 grátis.
- **Álbum do Museu** (`/album`): ganha, dourada, "em jogo hoje", futura (trancada) e perdida (faltou: não volta). Atalhos no lobby, na espera e no fim.
- **Certificado de conhecimento** de cada episódio, em A4 deitado, **sem nome de aluno** (duas linhas "Nome:" para escrever à mão): a dupla imprime pelo fim/álbum; a Narradora imprime **a turma toda** pelo botão "🎓 Certificados deste episódio" na página da turma.
- **"Anteriormente na Caçada"** (a partir do Ep. 2): abre o planejamento com o resumo do episódio anterior e os **números reais da aula passada** (vitórias de cada lado, dupla destaque, quantas abriram o Cofre). Até 30 s, com "Pular". No projetor, a Narradora alterna 📼 Anteriormente / 🏆 Ranking.
- ⚠️ **Publicar o `firestore.rules` novo** (a Narradora grava as cartas; a dupla grava a carta equipada).

### Novidades de 16/11 (noite) — Ep. 2: Máquina Enigma 🔐

- **Disco de cifra:** dois anéis de letras (fora: original · dentro: cifrado). Gira arrastando, pelas setas ◀ ▶ ou pelo teclado.
- **Bando:** decifrar uma palavra → decifrar com a **chave falada** pela Narradora → **quebrar o código** no Cofre (gira o disco até o "Teste rápido" fazer sentido; no nível C tem uma pista: a mensagem começa com TURING).
- **Piratas:** cifrar uma palavra → cifrar com a **chave falada** → **verificar** no Cofre: entre 3 ou 4 mensagens de rádio, só uma foi cifrada com a chave do dia (ordem própria de cada dupla; erro = −2).
- **Chave pelo rádio:** no cadeado 3 o disco fica travado com 🎧 até a Narradora fazer a transmissão (igual aos cartões do Ep. 1; o painel mostra quem está esperando).
- **Missão bônus do Ep. 2:** a chave vem disfarçada numa continha (ex.: "letras de ENIGMA × 3 − 1").
- A mensagem se escreve **letra por letra**, numa caixinha embaixo de cada letra da fita.
- Testado nos níveis A, B e C, nos dois lados, no computador (1366×768) e no celular.

### Novidades de 16/11 — mais diversão e mais desafio

- **🔥 Combo:** abrir o cadeado de primeira, sem erro e sem dica, puxa a corda **+5** a mais (25 em vez de 20). A tela avisa "COMBO valendo" e o painel mostra quem fez.
- **💌 Dica mais cara no B e no C:** Dica 1 = −3 e Dica 2 = −5 (no A continua −2 e −4).
- **⚡ Cofre Relâmpago:** cronômetro no Cofre (A 7 min · B 6 min · C 5 min). Quem resolve antes de zerar ganha **+2**, vencendo ou não.
- **🌟 Missão bônus:** quem abre o Cofre ganha um enigma extra difícil (sem dicas, errar não tira ponto) que vale **+2**. Hoje existe no Ep. 1; cada episódio novo ganha a sua. O selo entra com a Parte D (selos).
- **🏁 Corrida até o Cofre no projetor:** quem está mais perto do Cofre, sem mostrar pontos.
- Correção: no projetor, o lado Piratas agora mostra o **nome pirata** (antes aparecia a cidade).
- ⚠️ **Precisa publicar o `firestore.rules` de novo** (ou só publicar o novo, já que a conta é nova).

### Por baixo

- Regras do Firestore fechadas por padrão, com testes; pontos sempre com extrato; sem dados pessoais de aluno.
- **Conteúdo validado por teste:** formato de todos os episódios e as conferências do SPEC-03 §7 (cifras, uma única ordem dos cabos, combinação ótima, jogo da velha, minimax).
- **Testes:** 144 unitários + 73 de regras/API no emulador + testes ponta a ponta de cada etapa + ensaio geral de 43 min.

---

## ⏳ O que falta

### Com você

| O quê                                                                                            | Por quê                                                                                                              |
| ------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------- |
| **Configurar a conta nova** (`docs/CONFIGURACAO-FIREBASE.md`) e **publicar o `firestore.rules`** | Sem isso: alarme pelas duplas, `config/season`, arquivar e `auditLog` não funcionam                                  |
| **Testar num computador da escola**                                                              | Som, voz do "Ouvir" e desempenho em máquina mais fraca                                                               |
| **Imagens** (`docs/IMAGENS.md`)                                                                  | 31 dos personagens (faltam os pares de `menina-05`, `menino-04`, `menino-05` e mais 14 personagens) e 32 dos Ep. 2–5 |

### No código

- Itens 2 a 8 do plano acima.
- Certificados no "Encerrar temporada": entram com a Parte E (hoje só o CSV do ranking).
