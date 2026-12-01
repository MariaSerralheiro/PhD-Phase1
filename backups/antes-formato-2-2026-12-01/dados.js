// Dados partilhados pelo jogo e pela Área da equipa: guardar, transformar em linhas (igual ao CSV) e enviar para o Google Sheets.
(() => {
  const KEY = 'oMeuTempo.records.v1';
  const cfg = () => window.OMT_CONFIG || {};
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
  const write = records => { try { localStorage.setItem(KEY, JSON.stringify(records)); return true; } catch { return false; } };
  const statusOf = r => r.assent?.answer === 'não' ? ['Não quis participar','no'] : r.completed ? ['Terminada','ok'] : r.stoppedAt ? [`Parou (${r.stoppedAt.screen})`,'part'] : ['Incompleta','part'];
  const themeNames = { autonomy:'autonomia', competence:'competencia', relatedness:'relacoes', weekend:'fim_de_semana', tools:'ferramentas' };
  // Perguntas em que o Alex conta uma dificuldade: "Sim" = necessidade menos satisfeita.
  const NEGATIVE = ['autonomy.notChoosingTime','competence.timeDifficulty','relatedness.excludedPlanning'];
  // Perguntas em que o Alex conta algo que corre bem: "Sim" = necessidade satisfeita. As outras são preferências.
  const POSITIVE = ['autonomy.usual','competence.usual'];
  // Perguntas de controlo com resposta óbvia ("Não"). "Sim" pode indicar tendência para concordar com tudo.
  const CONTROL = ['autonomy.controlMoon','competence.controlFly'];
  const COLS = ['sessao','codigo','grupo','facilitador','local','aparelho','assentimento','inicio','fim','estado','seccao','item','ordem','resposta','sentido','posicao_escolhida','ordem_mostrada','duracao','proxima_atividade','da_rotina','primeira_escolha','n_mudancas','tempo_resposta_ms'];
  const rowsFor = r => {
    const rows = [], s = r.setup || {};
    const base = { sessao:r.sessionId, codigo:r.participantCode||'', grupo:s.group||'', facilitador:s.facilitator||'', local:s.place||'', aparelho:s.device||'', assentimento:r.assent?.answer||'', inicio:r.startedAt||'', fim:r.finishedAt||'', estado:statusOf(r)[0] };
    // só conta o horário se a pessoa pôs pelo menos uma atividade (as refeições fixas sozinhas não contam)
    if ((r.schedule||[]).some(item => item.kind === 'activity')) (r.schedule||[]).forEach(item => rows.push({ ...base, seccao:'horario', item:item.period, ordem:item.position, resposta:item.name, duracao:item.duration, da_rotina:item.kind==='meal'?'fixa':item.other?'outra':'escolhida' }));
    const answers = r.answers || {};
    ((answers.monitoring||{}).responses||[]).forEach((m,i) => rows.push({ ...base, seccao:'monitorizacao', item:m.activity, ordem:i+1, resposta:m.label||'', proxima_atividade:m.nextActivity||'', da_rotina:m.fromSchedule?'sim':'exemplo', primeira_escolha:m.firstChoiceLabel||'', n_mudancas:(m.history||[]).length, tempo_resposta_ms:m.responseTimeMs??'' }));
    Object.entries(answers).filter(([k]) => k !== 'monitoring').forEach(([theme, values]) => {
      Object.entries(values||{}).filter(([,v]) => typeof v === 'string').forEach(([group, value]) => { const shown=(r.answerOrders||{})[`${theme}.${group}`]||[]; const pos=shown.indexOf(value); rows.push({ ...base, seccao:themeNames[theme]||theme, item:group, resposta:value, sentido:NEGATIVE.includes(`${theme}.${group}`)?'negativo':POSITIVE.includes(`${theme}.${group}`)?'positivo':CONTROL.includes(`${theme}.${group}`)?'controlo':'', posicao_escolhida:pos>=0?pos+1:'', ordem_mostrada:shown.join(' | ') }); });
    });
    (r.pauses||[]).forEach((pz,i) => rows.push({ ...base, seccao:'pausa', item:pz.screen, ordem:i+1, resposta:`${pz.seconds} s`, tempo_resposta_ms:pz.seconds*1000 }));
    if (r.stoppedAt) rows.push({ ...base, seccao:'parou', item:r.stoppedAt.screen, resposta:r.stoppedAt.at });
    Object.entries(r.obsForm||{}).forEach(([k,v]) => rows.push({ ...base, seccao:'observacao_facilitador', item:k, resposta:v }));
    Object.entries(r.staffForm||{}).forEach(([k,v]) => rows.push({ ...base, seccao:'ficha_profissional', item:k, resposta:v }));
    if (!rows.length) rows.push({ ...base, seccao:'sessao', item:'sem respostas' });
    return rows;
  };
  const toCsv = records => {
    const cell = v => { const s = String(v ?? ''); return /[;"\n]/.test(s) ? `"${s.replace(/"/g,'""')}"` : s; };
    const rows = records.flatMap(rowsFor);
    return '﻿' + [COLS.join(';'), ...rows.map(row => COLS.map(c => cell(row[c])).join(';'))].join('\r\n');
  };
  const sendingOn = () => Boolean(cfg().sheetsUrl);
  const isSent = r => Boolean(r.sentAt) && (!r.updatedAt || r.sentAt >= r.updatedAt);
  // Envia uma sessão. Devolve true se o Google Sheets confirmou. Os dados ficam sempre também no computador.
  const send = async sessionId => {
    if (!sendingOn()) return false;
    const r = read().find(x => x.sessionId === sessionId); if (!r) return false;
    const version = r.updatedAt || new Date().toISOString();
    const payload = { token:cfg().token||'', sessionId:r.sessionId, participantCode:r.participantCode||'', status:statusOf(r)[0], updatedAt:version,
      header:COLS, rows:rowsFor(r).map(row => COLS.map(c => row[c] ?? '')), record:JSON.stringify(r) };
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
  window.OMT = { CONTROL, KEY, read, write, statusOf, COLS, rowsFor, toCsv, sendingOn, isSent, send, sendPending, normCode, codeUsedHere, codeUsedInSheets };
})();
