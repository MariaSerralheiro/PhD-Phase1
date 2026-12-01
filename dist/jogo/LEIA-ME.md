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

---------------------------------------------------------------------
# GUIA DE RECOLHA DE DADOS (fase 1)
---------------------------------------------------------------------

## Antes do primeiro dia
1. Publicar o site (pasta `dist`, incluindo `dist/img`).
2. Em cada aparelho (tablet/computador): abrir o site, fazer um teste completo, ver se o "Ouvir" fala português.
3. Na `equipa.html`, **apagar as sessões de teste** (botão "Apagar", carregar duas vezes).
4. Não usar navegação privada (apaga os dados ao fechar). Usar sempre o mesmo navegador no mesmo aparelho.

## Em cada participante
1. Abrir `jogo/equipa.html` → **Nova sessão**.
2. Ecrã "Preparar a sessão": código do participante (ex.: P01 — **nunca o nome**), grupo/sessão, iniciais do facilitador, local, aparelho.
3. Dar o aparelho ao participante. Ecrã de boas-vindas → **"Queres participar?"** (Sim, quero / Agora não). Se "Agora não", a sessão termina e fica registada como "Não quis participar".
4. Jogo: horário → rever o dia → imprevisto → conversa com o Alex → ferramentas → fim.
5. O botão **Pausa** está sempre no canto. Na pausa há "Quero parar o jogo" (fica registado onde parou).
6. No fim, a equipa preenche **em papel** (com o código do participante):
   - **Observação do facilitador** (como respondeu em cada parte: sozinho/a, depois de incentivo, com ajuda, não fez; leitura; se alguém respondeu por ele/a; notas);
   - **Ficha do profissional** (pode ser preenchida mais tarde pelo profissional de apoio).

## No fim de cada dia
1. `equipa.html` → **Exportar CSV** e **Exportar JSON** (o JSON é a cópia completa).
2. Guardar os ficheiros no armazenamento aprovado (cifrado) e apagar a cópia da pasta Transferências.
3. A área da equipa mostra ⚠ se houver dados por exportar.

## Onde ficam os dados
Só no navegador do aparelho (localStorage). Nada é enviado pela internet. Quem tiver o aparelho pode abrir a área da equipa (não tem palavra-passe): guardar os aparelhos em local seguro e exportar/apagar regularmente.

## Retirar consentimento
Na `equipa.html`, "Apagar" a sessão desse código. Se já tinha sido exportada, apagar também as linhas desse código nos ficheiros guardados.

## Dados: folhas do Google Sheets e ficheiros CSV (desde 1 dez 2026)
Uma folha (ou um ficheiro CSV) por tipo de dado. A 1.ª e 2.ª coluna são sempre `sessao` e `codigo`.
- `sessoes`: versao, grupo, facilitador, local, aparelho, assentimento, inicio, fim, duracao_min, estado, parou_em, n_pausas, pausas_s, controlo_sim, controlo_respondidas, atualizado (+ recebido e json no Google Sheets).
- `horario`: periodo, posicao, atividade, tipo (fixa / escolhida / outra), duracao, duracao_ord (1 = 5 min … 6 = mais de 1 hora), duracao_min ("Mais de 1 hora" e "Não sei" ficam vazios).
- `imprevistos`: n, atividade, do_horario (1/0), atividade_seguinte, primeira_escolha, escolha_final, n_mudancas, tempo_resposta_ms.
- `respostas`: item (código único, ex. `AUT_NEG`, `CTRL_LUA`, `FDS_QUEM`), tema, sentido (positivo / negativo / controlo / preferência), resposta, codigo_resposta (1 / 0 / …; vazio = Não sei), n_escolhidas, primeira_resposta, posicao_escolhida, n_opcoes, ordem_mostrada, n_mudancas, tempo_resposta_ms.
- `opcoes`: item, opcao, escolhida (1/0) — perguntas de escolha múltipla. Nas perguntas "Em que atividades…?" as opções são as atividades do horário da pessoa.
- `observacao` e `ficha_profissional`: uma coluna por pergunta da ficha.
- `dicionario`: texto de cada pergunta e significado dos códigos.
O tempo de resposta conta desde que a pergunta aparece até ao primeiro toque numa resposta. `n_mudancas` = quantas vezes mudou de resposta (ou tirou uma opção).
Versão do jogo: `const OMT_VERSION` no início de `jogo.js`. Muda a data sempre que mudares perguntas.

## ENVIO PARA O GOOGLE SHEETS (atualização)
Os dados podem ser enviados automaticamente para uma folha Google da investigação. Configuração: ver `../../recolha-google-sheets/LEIA-ME-GOOGLE-SHEETS.md` e preencher `config.js` (URL `/exec` + chave secreta).
- Envio: no fim do jogo, quando alguém escolhe "Agora não", ao abrir a Área da equipa, ao preencher as fichas, e com o botão "Enviar agora".
- Sem internet: fica guardado no computador e aparece "⚠ Por enviar". Nada se perde.
- Reenviar substitui as linhas da sessão (não duplica). Folhas criadas: ver "Dados: folhas do Google Sheets e ficheiros CSV".
- Ficheiros: `config.js` (configuração), `dados.js` (linhas e envio, usado pelo jogo e pela Área da equipa).
- Com o envio ligado, no fim do dia basta confirmar na Área da equipa "✔ Todas as sessões estão no Google Sheets" e depois apagar as sessões do computador do centro.
- Retirar consentimento: apagar a sessão na Área da equipa E as linhas desse código em todas as folhas do Google Sheets.

## ÁREA DA EQUIPA (nova versão)
- `equipa.html` — um cartão por participante: estado, o que falta (observação, ficha do profissional) e se já está no Google Sheets. **Abrir →** leva à página do participante.
- `sessao.html` — página de cada participante, em 3 partes:
  1. **O que a pessoa fez**: o dia em imagens (manhã/tarde/noite, com a duração em barras), as escolhas no imprevisto, a conversa com o Alex (com leitura simples: necessidade satisfeita / menos satisfeita) e as ferramentas com imagens. Pode imprimir-se.
  2. **Observação do facilitador** — no fim da sessão.
  3. **Ficha do profissional** — pode ser noutro dia.
  Guarda sozinho e envia para o Google Sheets. "Apagar esta sessão" está no fim da página.
- `rotinas.html` — **Rotinas de todos**: os dias de todos lado a lado, com filtro por grupo. Pode usar os dados deste computador ou **abrir um ficheiro**: o JSON exportado na Área da equipa, ou o CSV da folha "sessoes" do Google Sheets (Ficheiro → Transferir → CSV). Assim vês as rotinas no teu computador, sem precisar dos computadores do centro.
- Ficheiros: `ver.js` (desenha o dia e as fichas), `equipa.css` (aspeto das páginas da equipa).

## Fichas em papel (atualização)
A **observação do facilitador** e a **ficha do profissional** já não estão no site: são preenchidas em papel, identificadas só com o código do participante. A página de cada participante (`sessao.html`) mostra apenas o que a pessoa fez. (O código das fichas continua em `ver.js`, sem uso, caso se queira voltar a pôr no site.)

## Perguntas de seguimento "Em que atividades?" (opção c)
- Autonomia (`notChoosingTime`): "Às vezes são outras pessoas que escolhem a hora das minhas atividades. E contigo, isso também acontece?" → se **Sim**: "Em que atividades são outras pessoas a escolher a hora?" (`notChoosingTimeWhich`)
- Competência (`timeDifficulty`): "Às vezes é difícil para mim saber quanto tempo tenho para fazer as coisas. E para ti, também é difícil?" → se **Sim**: "Em que atividades é difícil saber quanto tempo tens?" (`timeDifficultyWhich`)
- As opções são as atividades do horário da própria pessoa (incluindo acordar, refeições, dormir), sem repetir, + "Não sei". Pode escolher várias.
- Se mudar a resposta de "Sim" para "Não", a resposta de seguimento é apagada. As perguntas de seguimento não contam como passo novo (continua "9 perguntas").
- Nos dados: `item` = `AUT_NEG_QUAIS` / `COMP_NEG_QUAIS` na folha `respostas`, e uma linha por atividade na folha `opcoes`.
- Impressão: as páginas da equipa imprimem com cores e com as 3 colunas em A4 (mesmo sem "gráficos de fundo").

## Código do participante único
- No ecrã "Preparar a sessão" o código passa a maiúsculas e sem espaços ("p 01" = "P01").
- Não deixa começar se o código já foi usado **neste computador**, nem se já existe no **Google Sheets** (usado noutro computador).
- Sem internet: avisa que não conseguiu confirmar no Google Sheets; carregar outra vez em "Começar" usa o código mesmo assim.
- Se é a mesma pessoa a repetir: apagar primeiro a sessão antiga (Área da equipa → Abrir → Apagar) e as linhas dela no Google Sheets.
- Para a verificação no Google Sheets funcionar, o Apps Script tem de estar atualizado (ver `recolha-google-sheets/LEIA-ME-GOOGLE-SHEETS.md`, "Se mudares o código do Apps Script").
