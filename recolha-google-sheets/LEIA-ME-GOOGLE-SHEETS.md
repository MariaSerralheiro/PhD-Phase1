# Enviar os dados do jogo para o Google Sheets

Faz-se uma vez, antes da recolha. Demora cerca de 10 minutos.

## 1. Criar a folha de cálculo
1. Entra no Google Drive com a conta aprovada pela comissão de ética.
2. Cria uma folha de cálculo nova, por exemplo "O meu tempo – fase 1 – dados".
3. Partilha-a **só** com a equipa de investigação.

## 2. Colar o código
1. Na folha: **Extensões → Apps Script**.
2. Apaga o que lá estiver e cola o conteúdo do ficheiro `Codigo.gs` (desta pasta).
3. Na linha `const TOKEN = 'MUDA-ESTA-CHAVE';` escreve uma chave secreta tua (ex.: `omt-2026-x7k9q`). Guarda (ícone da disquete).

## 3. Publicar como aplicação web
1. **Implementar → Nova implementação**.
2. Tipo: **Aplicação Web**.
3. Executar como: **Eu** (a tua conta).
4. Quem tem acesso: **Qualquer pessoa** (é preciso para os computadores do centro enviarem sem iniciar sessão; só aceita dados com a chave secreta).
5. **Implementar** → autoriza o acesso → copia o **URL da aplicação Web** (termina em `/exec`).
6. Teste: abre esse URL no navegador. Deve aparecer `{"ok":true,"msg":"O meu tempo: pronto para receber dados."}`.

## 4. Ligar o site
1. Abre `dist/jogo/config.js`.
2. Cola o URL em `sheetsUrl: '...'` e a mesma chave em `token: '...'`.
3. Publica o site outra vez.

## 5. Testar antes da recolha
1. No computador do centro: Área da equipa → Nova sessão → código `TESTE` → joga até ao fim.
2. Na folha, devem aparecer duas folhas novas: **respostas** (uma linha por resposta) e **sessoes** (uma linha por sessão).
3. Na Área da equipa, a sessão deve dizer "✔ Enviado".
4. Apaga as linhas `TESTE` na folha e a sessão na Área da equipa.

## Como funciona
- O jogo envia no fim de cada sessão (e quando alguém escolhe "Agora não").
- A Área da equipa envia o que estiver pendente quando é aberta, quando se mexe nas fichas, e com o botão **"Enviar agora"**.
- Se não houver internet, nada se perde: os dados ficam no computador e aparecem como "⚠ Por enviar".
- Reenviar a mesma sessão **substitui** as linhas dela (não duplica).
- O site continua a ter "Exportar CSV/JSON" como cópia de segurança.

## Retirar consentimento
Apaga a sessão na Área da equipa **e** as linhas desse código nas folhas "respostas" e "sessoes".

## Se mudares o código do Apps Script
Implementar → Gerir implementações → editar (lápis) → Versão: **Nova versão** → Implementar. O URL mantém-se.
