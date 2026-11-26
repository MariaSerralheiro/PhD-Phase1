# Construir a nossa IA — demonstrações dos cartões

Website estático editável em `dist/index.html`, `dist/style.css`, `dist/app.js`. Ilustrações SVG locais incluídas no JavaScript. Sem dependências externas nem LLM.

## Jogo da Fase 1 (`dist/jogo`)

Começa em `dist/fase1.html`. Ver `dist/jogo/LEIA-ME.md` para a ordem das páginas, a monitorização e a exportação de dados (`dist/jogo/equipa.html`).

## Atividades da Fase 1

Abrir `dist/fase1.html` para experimentar as atividades de autonomia, competência, relações, perceção do tempo, planeamento, acompanhamento de passos e ferramentas do dia a dia. Os materiais de competência e relações estão marcados como rascunhos para discussão; as escolhas não são uma escala nem recebem pontuação.

Há leitura em voz alta através da síntese de voz do navegador e uma opção experimental de resposta por voz, com confirmação da transcrição. A disponibilidade varia por navegador/dispositivo. A página não guarda nem envia escolhas para o site; o navegador pode tratar o áudio do microfone segundo as suas próprias definições. Não usar para recolher dados de investigação sem rever o protocolo e as condições de privacidade.

## Utilização
1. Abra a página e prepare um código fictício para testar (ex.: TESTE-V2), e uma atividade.
2. Área da equipa → abrir um cartão. O menu não aparece no ecrã do participante.
3. Experimente e confirme uma preferência em Guardar escolha.
4. Exporte CSV pela área da equipa. Novo participante começa uma nova sessão sem apagar os registos anteriores.

As ligações `?card=order`, `time`, `reminder`, `next`, `progress`, `change`, `duration`, `other` abrem diretamente a demonstração. Um QR com esse URL abre o cartão pelo leitor normal do telemóvel, sem acesso à câmara dentro do website. O código e a atividade ficam no localStorage da mesma origem/navegador. Num navegador privado, noutro navegador, dispositivo ou origem, a preparação tem de ser repetida. Não coloque nomes ou códigos de participante nos URLs.

## Dados
Registos v2 na chave `tm-codesign-records-v2`; contexto em `tm-codesign-context-v2`. Não há transmissão dos registos nem base central. Confirmar de novo o mesmo cartão/atividade/sessão atualiza esse registo, não preserva um histórico de mudanças. `explored` indica interações e não compreensão. Configuração, preferência, notas e apoio são exportados. Os dados da antiga versão (chave `tm-visual-preferences-v1`) permanecem intactos; não entram no CSV v2.

## Limites
- Tempos, sequências e sugestões são exemplos preparados, não valores pessoais, recomendações ou inferências da IA.
- Voz usa síntese disponível no dispositivo (português europeu quando disponível). Testar voz/som no Safari e Chrome em aparelhos reais; a disponibilidade varia. Não é usado microfone.
- Área da equipa é separação de interface, sem autenticação própria.
- Só existe armazenamento no navegador: exportar e transferir para o armazenamento aprovado antes de recolha real. Não é um instrumento validado.
- Publicação Sites mantém acesso privado. Um QR privado exige acesso da conta autorizada.

## Pré-visualização
Na pasta dist (é a pasta publicada): `python3 -m http.server 8766 --bind 127.0.0.1`. Abra http://127.0.0.1:8766/fase1.html no computador. As imagens do jogo estão em `dist/img`. Este endereço não é acessível no iPhone. Para telemóvel, usar o URL HTTPS publicado.
