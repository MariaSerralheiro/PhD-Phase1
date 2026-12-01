# Enviar os dados do jogo para o Google Sheets

> **Atualização de 1 dez 2026 — novo formato (uma folha por tipo de dado).**
> Se já tinhas o Apps Script a funcionar, só precisas de fazer isto (5 minutos):
> 1. Na folha de cálculo: **Extensões → Apps Script**. Apaga o código antigo e cola o novo `Codigo.gs` (desta pasta). A chave já é `phase1TM`. Guarda.
> 2. **Implementar → Gerir implementações → editar (lápis) → Versão: Nova versão → Implementar.** O URL mantém-se, não é preciso mudar o `config.js`.
> 3. Abre o URL `/exec` no navegador: deve dizer `"O meu tempo: pronto para receber dados (formato 2)."`
> 4. Faz uma sessão de teste (código `TESTE01`) até ao fim e confirma que aparecem as folhas novas. Depois apaga as linhas `TESTE01` em todas as folhas e a sessão na Área da equipa.
>
> As folhas antigas `respostas` e `sessoes` (dos testes) não são apagadas: o script muda-lhes o nome para `respostas_antigo_<data>` e `sessoes_antigo_<data>`. Podes apagá-las tu quando quiseres.
> Se um tablet ainda tiver a versão antiga do jogo aberta, o envio é recusado com "versão antiga do jogo": recarrega a página e carrega em "Enviar agora" na Área da equipa. Os dados não se perdem.

Faz-se uma vez, antes da recolha. Demora cerca de 10 minutos.

## 1. Criar a folha de cálculo
1. Entra no Google Drive com a conta aprovada pela comissão de ética.
2. Cria uma folha de cálculo nova, por exemplo "O meu tempo – fase 1 – dados".
3. Partilha-a **só** com a equipa de investigação.

## 2. Colar o código
1. Na folha: **Extensões → Apps Script**.
2. Apaga o que lá estiver e cola o conteúdo do ficheiro `Codigo.gs` (desta pasta).
3. Na linha `const TOKEN = 'phase1TM';` confirma que a chave é a mesma do `dist/jogo/config.js`. Guarda (ícone da disquete).

## 3. Publicar como aplicação web
1. **Implementar → Nova implementação**.
2. Tipo: **Aplicação Web**.
3. Executar como: **Eu** (a tua conta).
4. Quem tem acesso: **Qualquer pessoa** (é preciso para os computadores do centro enviarem sem iniciar sessão; só aceita dados com a chave secreta).
5. **Implementar** → autoriza o acesso → copia o **URL da aplicação Web** (termina em `/exec`).
6. Teste: abre esse URL no navegador. Deve aparecer `{"ok":true,"msg":"O meu tempo: pronto para receber dados (formato 2)."}`.

## 4. Ligar o site
1. Abre `dist/jogo/config.js`.
2. Cola o URL em `sheetsUrl: '...'` e a mesma chave em `token: '...'`.
3. Publica o site outra vez.

## 5. Testar antes da recolha
1. No computador do centro: Área da equipa → Nova sessão → código `TESTE` → joga até ao fim.
2. Na folha, devem aparecer estas folhas (a 1.ª e 2.ª coluna são sempre `sessao` e `codigo`, para ligar as folhas):
   - **sessoes** — uma linha por sessão (versão do jogo, datas, estado, pausas, perguntas de controlo, cópia JSON)
   - **horario** — uma linha por atividade do dia (com `duracao_min` em número)
   - **imprevistos** — uma linha por cenário "ficaste sem tempo"
   - **respostas** — uma linha por pergunta do Alex, fim de semana e ferramentas (código da pergunta, código da resposta, tempo de resposta, mudanças de ideia)
   - **opcoes** — uma linha por opção das perguntas de escolha múltipla (1 = escolhida, 0 = não)
   - **observacao** e **ficha_profissional** — uma linha por sessão, uma coluna por pergunta da ficha
   - **dicionario** — o que quer dizer cada código de pergunta e de resposta
3. Na Área da equipa, a sessão deve dizer "✔ Enviado".
4. Apaga as linhas `TESTE` na folha e a sessão na Área da equipa.

## Como funciona
- O jogo envia no fim de cada sessão (e quando alguém escolhe "Agora não").
- A Área da equipa envia o que estiver pendente quando é aberta, quando se mexe nas fichas, e com o botão **"Enviar agora"**.
- Se não houver internet, nada se perde: os dados ficam no computador e aparecem como "⚠ Por enviar".
- Reenviar a mesma sessão **substitui** as linhas dela (não duplica).
- O site continua a ter "Exportar CSV/JSON" como cópia de segurança. O CSV agora descarrega um ficheiro por folha (o navegador pode pedir autorização para vários ficheiros).
- Se mudares perguntas no jogo, muda também a data em `const OMT_VERSION` no início de `dist/jogo/jogo.js`, para separar as sessões na coluna `versao`.

## Retirar consentimento
Apaga a sessão na Área da equipa **e** as linhas desse código em **todas** as folhas (sessoes, horario, imprevistos, respostas, opcoes, observacao, ficha_profissional). Dica: filtra a coluna `codigo` em cada folha.

## Se mudares o código do Apps Script
Implementar → Gerir implementações → editar (lápis) → Versão: **Nova versão** → Implementar. O URL mantém-se.
