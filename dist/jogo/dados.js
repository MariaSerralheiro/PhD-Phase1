// Dados partilhados pelo jogo e pela Área da equipa: guardar, organizar em folhas (sessoes, horario, imprevistos, respostas, opcoes, observacao, ficha_profissional, dicionario) e enviar para o Google Sheets.
(() => {
  const KEY = 'oMeuTempo.records.v1';
  const cfg = () => window.OMT_CONFIG || {};
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
  const write = records => { try { localStorage.setItem(KEY, JSON.stringify(records)); return true; } catch { return false; } };
  const statusOf = r => r.assent?.answer === 'não' ? ['Não quis participar','no'] : r.completed ? ['Terminada','ok'] : r.stoppedAt ? [`Parou (${r.stoppedAt.screen})`,'part'] : ['Incompleta','part'];
  // ---------- Dicionário de itens: cada pergunta tem um código único, um tema, um sentido e códigos numéricos ----------
  const yesNo = (yes, no) => ({ [yes]:1, [no]:0 });
  const SIMNAO = yesNo('Sim','Não'), SINTO = yesNo('Também sinto isso','Não sinto isso'), GOSTAVA = yesNo('Também gostava','Não gostava');
  const ITEMS = {
    'autonomy.usual':              { id:'AUT_POS',       tema:'autonomia',     sentido:'positivo', codes:SINTO, texto:'Hoje, depois do almoço, escolhi o que queria fazer. E tu, também podes escolher uma atividade?' },
    'autonomy.controlMoon':        { id:'CTRL_LUA',      tema:'controlo',      sentido:'controlo', codes:SIMNAO, texto:'Ontem eu almocei na lua! E tu, também almoças na lua?' },
    'autonomy.notChoosingTime':    { id:'AUT_NEG',       tema:'autonomia',     sentido:'negativo', codes:SIMNAO, texto:'Às vezes são outras pessoas que escolhem a hora das minhas atividades. E contigo, isso também acontece?' },
    'autonomy.notChoosingTimeWhich':{ id:'AUT_NEG_QUAIS', tema:'autonomia',    sentido:'', multi:true, schedule:true, texto:'Em que atividades são outras pessoas a escolher a hora? (só se AUT_NEG = Sim; opções = atividades do horário da pessoa)' },
    'autonomy.preferred':          { id:'AUT_PREF',      tema:'autonomia',     sentido:'preferência', codes:GOSTAVA, texto:'Há outras coisas no meu dia que gostava de poder escolher. E tu, também gostavas de escolher mais coisas?' },
    'competence.usual':            { id:'COMP_POS',      tema:'competência',   sentido:'positivo', codes:SINTO, texto:'Hoje preparei a roupa que queria vestir. Consegui lembrar-me do que precisava. E tu, também consegues preparar a roupa para te vestires?' },
    'competence.timeDifficulty':   { id:'COMP_NEG',      tema:'competência',   sentido:'negativo', codes:SIMNAO, texto:'Às vezes é difícil para mim saber quanto tempo tenho para fazer as coisas. E para ti, também é difícil?' },
    'competence.timeDifficultyWhich':{ id:'COMP_NEG_QUAIS', tema:'competência', sentido:'', multi:true, schedule:true, texto:'Em que atividades é difícil saber quanto tempo tens? (só se COMP_NEG = Sim; opções = atividades do horário da pessoa)' },
    'competence.controlFly':       { id:'CTRL_VOAR',     tema:'controlo',      sentido:'controlo', codes:SIMNAO, texto:'Eu consigo voar como um pássaro! E tu, também consegues voar?' },
    'competence.preferred':        { id:'COMP_PREF',     tema:'competência',   sentido:'preferência', codes:{ 'Ajuda para escolher a roupa':1, 'Ajuda para preparar a roupa':2, 'Ajuda para me vestir':3, 'Prefiro vestir-me sem ajuda':4 }, texto:'Às vezes, gosto que me ajudem de maneiras diferentes. E tu, que ajuda gostavas de ter para te vestires?' },
    'relatedness.company':         { id:'REL_COMPANHIA', tema:'relações',      sentido:'preferência', codes:{ 'Gosto de algumas atividades com alguém':1, 'Prefiro fazer atividades só':2, 'Gosto das duas maneiras':3 }, texto:'Gosto de fazer algumas atividades com outras pessoas. Também gosto de ter momentos só para mim. E tu, gostas de fazer atividades com alguém?' },
    'relatedness.excludedPlanning':{ id:'REL_NEG',       tema:'relações',      sentido:'negativo', codes:SIMNAO, texto:'Às vezes combinam a hora sem me perguntar. Fico triste. E contigo, isso também acontece?' },
    'relatedness.takingPart':      { id:'REL_PREF',      tema:'relações',      sentido:'preferência', codes:{ 'Quero escolher eu':1, 'Gostamos de decidir juntos':2, 'Prefiro que a outra pessoa escolha':3 }, texto:'Quando alguém me ajuda a organizar uma atividade, gosto que me pergunte o que prefiro. E tu, como gostas de participar nessa decisão?' },
    'weekend.different':           { id:'FDS_DIFERENTE', tema:'fim de semana', sentido:'', codes:{ 'Diferente':1, 'Igual':0 }, texto:'Ao fim de semana, o meu dia é diferente dos outros dias. E o teu fim de semana, é diferente do dia que fizeste?' },
    'weekend.activities':          { id:'FDS_ATIVIDADES',tema:'fim de semana', sentido:'', multi:true, texto:'Ao fim de semana, gosto de passear e de estar com a minha família. E tu, o que fazes ao fim de semana?' },
    'weekend.whoChooses':          { id:'FDS_QUEM',      tema:'fim de semana', sentido:'', codes:{ 'Eu escolho':1, 'Escolhemos juntos':2, 'Outra pessoa escolhe':3 }, texto:'Ao fim de semana, às vezes sou eu que escolho o que faço. E tu, quem escolhe o que fazes ao fim de semana?' },
    'tools.timeGivers':            { id:'FER_AVISA',     tema:'ferramentas',   sentido:'', multi:true, texto:'No meu dia, há coisas que me avisam que está na hora de mudar de atividade. E a ti, quem ou o quê te avisa?' },
    'tools.usual':                 { id:'FER_USA',       tema:'ferramentas',   sentido:'', multi:true, texto:'Eu uso um relógio para saber as horas. E tu, o que usas para organizar o teu dia?' },
    'tools.devices':               { id:'FER_APARELHOS', tema:'ferramentas',   sentido:'', multi:true, texto:'Eu tenho um telemóvel. E tu, o que tens ou usas?' },
    'tools.deviceControl':         { id:'FER_QUEM_DECIDE',tema:'ferramentas',  sentido:'', multi:true, texto:'Os meus pais ajudam-me a pôr coisas no telemóvel. E contigo, quem decide o que tens no telemóvel ou tablet?' },
    'tools.helpPlaces':            { id:'FER_ONDE_AJUDA',tema:'ferramentas',   sentido:'', multi:true, texto:'Às vezes atraso-me de manhã em casa. E tu, onde precisas de mais ajuda com o tempo?' },
    'tools.futureDevice':          { id:'FER_APARELHO_ALEX', tema:'ferramentas', sentido:'', multi:true, texto:'Imagina que eu, o Alex, te podia ajudar com o teu dia. Onde gostavas de falar comigo?' },
  };
  // Opções das perguntas de escolha múltipla (para a folha "opcoes": 1 = escolhida, 0 = não escolhida)
  const MULTI_OPTIONS = {
    'weekend.activities':['Descansar','Ver televisão','Passear','Estar com a família','Estar com amigos','Tarefas de casa','Outra coisa','Não sei'],
    'tools.timeGivers':['Uma campainha','Os técnicos','A minha família','Um alarme','O relógio','A televisão','A hora das refeições','Eu sei sozinho/a','Não sei'],
    'tools.usual':['Relógio ou telemóvel','Horário ou calendário','Alarme ou temporizador','Lista ou imagens','Ajuda de alguém','Nada / não sei'],
    'tools.devices':['Telemóvel','Tablet','Computador','Relógio inteligente','Coluna que fala','Nenhum'],
    'tools.deviceControl':['Eu','A minha família','Os técnicos','Não sei'],
    'tools.helpPlaces':['Em casa','No centro','No trabalho','Na rua / transportes','Não sei'],
    'tools.futureDevice':['Telemóvel','Tablet','Computador','Relógio inteligente','Coluna que fala','Não sei'],
  };
  const CONTROL = Object.keys(ITEMS).filter(k => ITEMS[k].sentido === 'controlo');
  const DURATIONS = { '5 minutos':[1,5], '10 minutos':[2,10], '15 minutos':[3,15], '30 minutos':[4,30], '1 hora':[5,60], 'Mais de 1 hora':[6,''] };
  const OBS_FIELDS = ['horario','duracoes','duracoes_como','imprevisto','conversa_alex','fim_de_semana','ferramentas','leitura','ajuda_de_outros','notas'];
  const STAFF_FIELDS = ['quem','telemovel_proprio','pode_instalar_apps','acesso_tablet_computador','internet','autonomia_aparelhos','apoios_tempo','quem_pode_ajudar','observacoes'];
  const MONITOR_LABELS = { continue:'continuar', next:'próxima atividade', later:'mais tarde', help:'pedir ajuda' };

  // ---------- Folhas (uma por tipo de dado). A 1.ª e 2.ª coluna são sempre sessao e codigo. ----------
  const TABLES = {
    sessoes:     ['sessao','codigo','versao','grupo','facilitador','local','aparelho','assentimento','inicio','fim','duracao_min','estado','parou_em','n_pausas','pausas_s','controlo_sim','controlo_respondidas','atualizado'],
    horario:     ['sessao','codigo','periodo','posicao','atividade','tipo','duracao','duracao_ord','duracao_min'],
    imprevistos: ['sessao','codigo','n','atividade','do_horario','atividade_seguinte','primeira_escolha','escolha_final','n_mudancas','tempo_resposta_ms'],
    respostas:   ['sessao','codigo','item','tema','sentido','resposta','codigo_resposta','n_escolhidas','primeira_resposta','posicao_escolhida','n_opcoes','ordem_mostrada','n_mudancas','tempo_resposta_ms'],
    opcoes:      ['sessao','codigo','item','opcao','escolhida'],
    observacao:  ['sessao','codigo',...OBS_FIELDS],
    ficha_profissional: ['sessao','codigo',...STAFF_FIELDS],
  };
  const DICT_COLS = ['item','tema','sentido','texto','codigos'];
  const dictionaryRows = () => Object.entries(ITEMS).map(([key, it]) => [it.id, it.tema, it.sentido, it.texto,
    it.multi ? `escolha múltipla: ver folha "opcoes" (1 = escolhida, 0 = não)${it.schedule ? '; opções = atividades do horário da pessoa' : ''}` : Object.entries(it.codes).map(([label, c]) => `${c} = ${label}`).join(' · ') + ' · vazio = Não sei / depende']);
  const minutesBetween = (a, b) => { const d = (Date.parse(b) - Date.parse(a)) / 60000; return Number.isFinite(d) && d >= 0 ? Math.round(d) : ''; };
  const asText = v => Array.isArray(v) ? v.join(' | ') : (v ?? '');

  const tablesFor = r => {
    const s = r.setup || {}, A = r.answers || {}, meta = r.answerMeta || {}, orders = r.answerOrders || {};
    const id = { sessao:r.sessionId, codigo:r.participantCode || '' };
    const T = Object.fromEntries(Object.keys(TABLES).map(k => [k, []]));
    const ctrl = CONTROL.map(k => { const [t, g] = k.split('.'); return (A[t] || {})[g]; }).filter(Boolean);
    const pauses = r.pauses || [];
    T.sessoes.push({ ...id, versao:r.version || '', grupo:s.group || '', facilitador:s.facilitator || '', local:s.place || '', aparelho:s.device || '',
      assentimento:r.assent?.answer || '', inicio:r.startedAt || '', fim:r.finishedAt || '', duracao_min:r.finishedAt ? minutesBetween(r.startedAt, r.finishedAt) : '',
      estado:statusOf(r)[0], parou_em:r.stoppedAt?.screen || '', n_pausas:pauses.length, pausas_s:pauses.reduce((n, p) => n + (p.seconds || 0), 0),
      controlo_sim:ctrl.filter(v => v === 'Sim').length, controlo_respondidas:ctrl.length, atualizado:r.updatedAt || '' });
    // horário: só conta se a pessoa pôs pelo menos uma atividade (as refeições fixas sozinhas não contam)
    const sched = r.schedule || [];
    if (sched.some(it => it.kind === 'activity')) sched.forEach(it => {
      const [ord, min] = DURATIONS[it.duration] || ['', ''];
      T.horario.push({ ...id, periodo:it.period, posicao:it.position, atividade:it.name, tipo:it.kind === 'meal' ? 'fixa' : it.other ? 'outra' : 'escolhida', duracao:it.duration || '', duracao_ord:ord, duracao_min:min });
    });
    ((A.monitoring || {}).responses || []).forEach((m, i) => T.imprevistos.push({ ...id, n:i + 1, atividade:m.activity || '', do_horario:m.fromSchedule ? 1 : 0, atividade_seguinte:m.nextActivity || '',
      primeira_escolha:MONITOR_LABELS[m.firstChoice] || m.firstChoiceLabel || '', escolha_final:MONITOR_LABELS[m.choice] || m.label || '', n_mudancas:(m.history || []).length, tempo_resposta_ms:m.responseTimeMs ?? '' }));
    const scheduleNames = sched.filter(it => it.kind === 'activity').map(it => it.name);
    Object.entries(ITEMS).forEach(([key, it]) => {
      const [theme, group] = key.split('.');
      const value = (A[theme] || {})[group];
      if (!value || typeof value !== 'string') return;
      const m = meta[key] || {}, shown = orders[key] || [];
      const row = { ...id, item:it.id, tema:it.tema, sentido:it.sentido, resposta:value, n_mudancas:m.changes ?? '', tempo_resposta_ms:m.responseTimeMs ?? '', primeira_resposta:m.firstAnswer || '' };
      if (it.multi) {
        const chosen = value.split(' | ');
        const offered = it.schedule ? [...new Set([...scheduleNames, ...chosen])] : [...new Set([...(MULTI_OPTIONS[key] || []), ...chosen])];
        row.n_escolhidas = chosen.length; row.n_opcoes = offered.length;
        offered.forEach(o => T.opcoes.push({ ...id, item:it.id, opcao:o, escolhida:chosen.includes(o) ? 1 : 0 }));
      } else {
        row.codigo_resposta = it.codes[value] ?? '';
        const pos = shown.indexOf(value);
        row.posicao_escolhida = pos >= 0 ? pos + 1 : ''; row.n_opcoes = shown.length || ''; row.ordem_mostrada = shown.join(' | ');
      }
      T.respostas.push(row);
    });
    if (r.obsForm && Object.keys(r.obsForm).length) T.observacao.push({ ...id, ...Object.fromEntries(OBS_FIELDS.map(f => [f, asText(r.obsForm[f])])) });
    if (r.staffForm && Object.keys(r.staffForm).length) T.ficha_profissional.push({ ...id, ...Object.fromEntries(STAFF_FIELDS.map(f => [f, asText(r.staffForm[f])])) });
    return T;
  };
  // Tabelas como listas de linhas (arrays), na ordem das colunas
  const tableRows = r => Object.fromEntries(Object.entries(tablesFor(r)).map(([name, rows]) => [name, rows.map(row => TABLES[name].map(c => row[c] ?? ''))]));
  // CSV de uma folha, para todas as sessões (exportação a partir do computador)
  const toCsv = (records, name = 'respostas') => {
    const cell = v => { const s = String(v ?? ''); return /[;"\n]/.test(s) ? `"${s.replace(/"/g,'""')}"` : s; };
    const cols = name === 'dicionario' ? DICT_COLS : TABLES[name];
    const rows = name === 'dicionario' ? dictionaryRows() : records.flatMap(r => tableRows(r)[name]);
    return '﻿' + [cols.join(';'), ...rows.map(row => row.map(cell).join(';'))].join('\r\n');
  };
  const sendingOn = () => Boolean(cfg().sheetsUrl);
  const isSent = r => Boolean(r.sentAt) && (!r.updatedAt || r.sentAt >= r.updatedAt);
  // Envia uma sessão. Devolve true se o Google Sheets confirmou. Os dados ficam sempre também no computador.
  const send = async sessionId => {
    if (!sendingOn()) return false;
    const r = read().find(x => x.sessionId === sessionId); if (!r) return false;
    const version = r.updatedAt || new Date().toISOString();
    // formato 2: uma folha por tipo de dado (ver Codigo.gs)
    const payload = { format:2, token:cfg().token||'', sessionId:r.sessionId, participantCode:r.participantCode||'', status:statusOf(r)[0], updatedAt:version,
      tables:TABLES, rows:tableRows(r), dictionary:{ header:DICT_COLS, rows:dictionaryRows() }, record:JSON.stringify(r) };
    const ctrl = new AbortController(); const timer = setTimeout(() => ctrl.abort(), 20000);
    try {
      // text/plain evita o pedido prévio (CORS) que o Apps Script não aceita
      const res = await fetch(cfg().sheetsUrl, { method:'POST', headers:{ 'Content-Type':'text/plain;charset=utf-8' }, body:JSON.stringify(payload), signal:ctrl.signal, redirect:'follow' });
      const out = await res.json();
      if (!out || !out.ok) { console.warn('Google Sheets recusou:', out); return false; }
      const records = read(); const rec = records.find(x => x.sessionId === sessionId);
      if (rec) { rec.sentAt = version; rec.sendError = ''; write(records); }
      return true;
    } catch (err) {
      const records = read(); const rec = records.find(x => x.sessionId === sessionId);
      if (rec) { rec.sendError = String(err && err.name === 'AbortError' ? 'sem resposta' : 'sem ligação'); write(records); }
      return false;
    } finally { clearTimeout(timer); }
  };
  const sendPending = async () => {
    let ok = 0, fail = 0;
    for (const r of read().filter(x => !isSent(x))) { (await send(r.sessionId)) ? ok++ : fail++; }
    return { ok, fail };
  };
  // Códigos de participante únicos: "p 01" = "P01"
  const normCode = v => String(v || '').trim().toUpperCase().replace(/\s+/g, '');
  const codeUsedHere = (code, exceptSessionId) => read().some(r => normCode(r.participantCode) === normCode(code) && r.sessionId !== exceptSessionId);
  // Pergunta ao Google Sheets se o código já foi usado noutro computador. Devolve true / false, ou null se não conseguiu confirmar.
  const codeUsedInSheets = async code => {
    if (!sendingOn()) return false;
    const ctrl = new AbortController(); const timer = setTimeout(() => ctrl.abort(), 10000);
    try {
      const url = `${cfg().sheetsUrl}?code=${encodeURIComponent(normCode(code))}&token=${encodeURIComponent(cfg().token || '')}`;
      const out = await (await fetch(url, { signal:ctrl.signal, redirect:'follow' })).json();
      return out && out.ok ? Boolean(out.exists) : null;
    } catch { return null; } finally { clearTimeout(timer); }
  };
  window.OMT = { CONTROL, ITEMS, TABLES, KEY, read, write, statusOf, tablesFor, tableRows, dictionaryRows, toCsv, sendingOn, isSent, send, sendPending, normCode, codeUsedHere, codeUsedInSheets };
})();
