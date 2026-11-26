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

horário → rever o dia → pausa → monitorização → autonomia → competência (inclui as perguntas de relações) → ferramentas → confirmar → concluído. `relacoes.html` já não faz parte do percurso (as perguntas de relações estão em `competence.html`).

## Monitorização

As situações são escolhidas a partir das atividades que o participante pôs no horário (até 3, espalhadas pelo dia). Os exemplos em `monitorizacao.html` só aparecem se o participante tiver posto menos de 3 atividades. No CSV, `da_rotina` = `sim` ou `exemplo`.

## Guardar e exportar

Cada sessão é guardada automaticamente neste navegador (localStorage, chave `oMeuTempo.records.v1`), também se ficar incompleta. “Começar de novo” não apaga as sessões. Abrir `equipa.html` (ligação discreta no ecrã final) para escrever o código do participante, exportar CSV/JSON e começar uma nova sessão. Exportar no fim de cada dia de recolha: limpar os dados do navegador ou usar navegação privada apaga as sessões.
