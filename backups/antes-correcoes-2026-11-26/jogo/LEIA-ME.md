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
- `concluido.html` — ecrã final

As perguntas e opções estão escritas diretamente no HTML de cada etapa. `jogo.css` controla o aspeto visual e `jogo.js` trata das interações e guarda as escolhas entre páginas na sessão do navegador. Na monitorização, a escolha é mostrada no horário atualizado; a verificação de compreensão fica reservada para o piloto.

## Adicionar uma imagem

Em `horario.html`, substitui um bloco como:

```html
<span class="image-placeholder">Imagem</span>
```

por:

```html
<img src="../../img/nome-da-imagem.png" alt="">
```

Guarda a imagem na pasta `img` do projeto. Para atualizar uma página, guarda o ficheiro e atualiza essa página no navegador; as escolhas continuam guardadas durante a sessão.
