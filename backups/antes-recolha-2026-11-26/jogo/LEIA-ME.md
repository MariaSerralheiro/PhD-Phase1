# Páginas do jogo

Cada etapa tem um ficheiro HTML que podes abrir e editar no Visual Studio Code:

- `horario.html` — peças e montagem do horário
- `rever-dia.html` — resumo do dia antes de continuar
- `pausa.html` — pausa escolhida pelo participante antes de continuar
- `monitorizacao.html` — escolha de uma atividade e resposta ao imprevisto
- `autonomy.html` — autonomia
- `competence.html` — competência
- `relacoes.html` — relações
- `ferramentas.html` — ferramentas
- `confirmar.html` — rever as respostas antes de terminar
- `concluido.html` — ecrã final

As perguntas e opções estão escritas diretamente no HTML de cada etapa. `jogo.css` controla o aspeto visual e `jogo.js` trata das interações e guarda as escolhas entre páginas na sessão do navegador. Na monitorização, a escolha é mostrada no horário atualizado; a verificação de compreensão fica reservada para o piloto.

## Adicionar uma imagem

Em `horario.html`, substitui um bloco como:

```html
<span class="image-placeholder">Imagem</span>
```

por:

```html
<img src="../img/nome-da-imagem.png" alt="">
```

Guarda a imagem na pasta `dist/img` (é a pasta que é publicada; a pasta `img` na raiz do projeto não vai para o site). Para atualizar uma página, guarda o ficheiro e atualiza essa página no navegador; as escolhas continuam guardadas durante a sessão.

## Ordem das páginas

horário → rever o dia → monitorização → autonomia → competência (inclui as perguntas de relações) → ferramentas → concluído. `confirmar.html` já não faz parte do percurso (era informação a mais para os participantes). `relacoes.html` já não faz parte do percurso (as perguntas de relações estão em `competence.html`).

## Monitorização

As situações são escolhidas a partir das atividades que o participante pôs no horário (até 3, espalhadas pelo dia). Os exemplos em `monitorizacao.html` só aparecem se o participante tiver posto menos de 3 atividades. No CSV, `da_rotina` = `sim` ou `exemplo`.

## Guardar e exportar

Cada sessão é guardada automaticamente neste navegador (localStorage, chave `oMeuTempo.records.v1`), também se ficar incompleta. “Começar de novo” não apaga as sessões. Abrir `equipa.html` (ligação discreta no ecrã final) para escrever o código do participante, exportar CSV/JSON e começar uma nova sessão. Exportar no fim de cada dia de recolha: limpar os dados do navegador ou usar navegação privada apaga as sessões.

## Aspeto (v2)

`jogo-v2.css` tem o novo aspeto da pausa, do imprevisto, da conversa com o Alex, das ferramentas e do ecrã final. Cada ecrã cabe sem scroll em computador e tablet. Na conversa aparece uma pergunta de cada vez; depois de escolher, passa sozinha à seguinte. As respostas sim / não / não sei têm um desenho; as outras só texto. O Alex está em `../img/amigo.svg` (o desenho antigo está em `backups/antes-redesenho-2026-11-26`).

## Respostas curtas e ordem baralhada

Na conversa com o Alex, o texto que o participante vê é curto (ex.: "Sim", "Não", "Não sei", "Juntos"). O valor guardado nos dados (`data-answer`) ficou igual ao anterior, para os dados continuarem comparáveis. Para mudar o texto visível, edita o texto do botão; não mudes `data-answer`.

A ordem das respostas é baralhada uma vez por participante (o "Não sei" fica sempre no fim) e mantém-se se a pessoa voltar atrás. No CSV: `ordem_mostrada` (ordem vista) e `posicao_escolhida` (1 = primeira opção à esquerda/em cima).

## Outra atividade

Último botão da lista em `horario.html` (`data-activity="outra"`, imagem `../img/outra.svg`). Depois de pôr no horário abre uma caixa "Como se chama esta atividade?": a pessoa escreve, usa o microfone do teclado, ou pede ajuda. "Sem nome" guarda "Outra atividade". Aparece no resumo do dia e pode aparecer nas situações de imprevisto. No CSV, `da_rotina` = `outra` e `resposta` = o nome escrito. Atenção: texto livre pode ter nomes de pessoas ou locais — prever isto no protocolo de proteção de dados.

## Pausa

Já não há um ecrã fixo de pausa no percurso (`pausa.html` ficou, mas não é usado). Em todos os ecrãs do jogo há um botão "Pausa" no canto superior direito. O profissional decide quando fazer pausa (ou não fazer nenhuma). Ao carregar, aparece o Alex com "Vamos fazer uma pausa"; "Estou pronto/a" volta exatamente ao mesmo sítio. Cada pausa fica nos dados: no CSV, `seccao` = `pausa`, `item` = ecrã onde foi feita, `resposta` = duração em segundos.

## Imagens e emojis na conversa; ferramentas

- No balão do Alex aparece a imagem da atividade de que ele fala (`class="bubble-pic"`) e cada frase começa com um emoji. Os emojis estão dentro de `<span aria-hidden="true">` para não serem lidos em voz alta.
- As respostas usam as imagens do projeto (`eu.png`, `nos.png`, `outro.png`, `naosei.png`, `roupa.png`, `vestir.png`, `Tasktime.png`, `actividades.png`) e `relogio.svg` / `temporizador.svg`.
- Na última pergunta de cada parte, as respostas continuam visíveis (a pessoa vê o que escolheu e pode mudar).
- `ferramentas.html` é agora uma conversa com o Alex (2 perguntas). Pode escolher-se mais do que uma resposta; "Nada / não sei" desliga as outras. No CSV, várias respostas ficam juntas com ` | `.
- Não há forma de passar um tema: todas as perguntas são obrigatórias (há sempre "Não sei").

## Frases em que o Alex conta uma dificuldade

Em cada necessidade, a 2.ª pergunta tem o Alex a contar algo difícil (para ele não ser sempre positivo e a pessoa não se sentir mal):
- Autonomia (`notChoosingTime`): "Hoje não pude escolher a hora de me vestir. Alguém escolheu por mim. E contigo, isso também acontece?"
- Competência (`timeDifficulty`): "Às vezes é difícil para mim saber quanto tempo tenho para me vestir. E para ti, também é difícil?"
- Relações (`excludedPlanning`): "Às vezes combinam a hora sem me perguntar. Fico triste. E contigo, isso também acontece?"

Nestas, "Sim" = necessidade MENOS satisfeita. No CSV, coluna `sentido`: `negativo` nestas três, `positivo` em `autonomy.usual` e `competence.usual`, vazio nas perguntas de preferência. As perguntas antigas (ter ajuda a preparar a roupa; decidir juntos a hora) estão em `backups/antes-frases-dificeis-2026-11-26`.

## Ferramentas (6 perguntas) e ficha da equipa

`ferramentas.html` tem 6 perguntas do Alex, todas com várias escolhas possíveis:
1. `usual` — o que usa agora para organizar o dia
2. `devices` — aparelhos que tem ou usa
3. `deviceControl` — quem decide o que tem no telemóvel/tablet
4. `helpPlaces` — onde precisa de mais ajuda com o tempo
5. `futureDevice` — onde gostaria de falar com o Alex (a futura ferramenta)
6. `talkMode` — como gostaria de comunicar com ele (falar / escrever / imagens)
"Nada / não sei", "Nenhum" e "Não sei" desligam as outras escolhas.

Na `equipa.html`, cada sessão tem uma "Ficha do profissional" curta (fase 1: profissionais de apoio; os familiares entram na fase 2) (telemóvel próprio, autorização para apps, acesso a tablet/computador, internet, autonomia com aparelhos, apoios atuais, quem pode ajudar, observações). Guarda-se sozinha. No CSV: `seccao` = `ficha_equipa`.
