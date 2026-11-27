/**
 * O meu tempo — receber os dados do jogo no Google Sheets.
 * Cola este código em Extensões → Apps Script, na folha de cálculo da investigação.
 * Muda o TOKEN para uma palavra secreta tua (a mesma que pões em dist/jogo/config.js).
 */
const TOKEN = 'MUDA-ESTA-CHAVE';

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const data = JSON.parse(e.postData.contents);
    if (data.token !== TOKEN) return out_({ ok: false, error: 'chave errada' });
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const received = new Date().toISOString();

    // Folha "respostas": uma linha por resposta (igual ao CSV). Reenviar a mesma sessão substitui as linhas antigas.
    const resp = sheet_(ss, 'respostas', data.header);
    const keep = resp.getLastRow() > 1 ? resp.getRange(2, 1, resp.getLastRow() - 1, data.header.length).getValues().filter(r => r[0] !== data.sessionId).map(r => r.map(safe_)) : [];
    const rows = keep.concat(data.rows.map(r => r.map(safe_)));
    if (resp.getLastRow() > 1) resp.getRange(2, 1, resp.getLastRow() - 1, data.header.length).clearContent();
    if (rows.length) resp.getRange(2, 1, rows.length, data.header.length).setValues(rows);

    // Folha "sessoes": uma linha por sessão, com a cópia completa (JSON) como segurança.
    const head = ['sessao', 'codigo', 'estado', 'atualizado_no_jogo', 'recebido', 'json'];
    const ses = sheet_(ss, 'sessoes', head);
    const ids = ses.getLastRow() > 1 ? ses.getRange(2, 1, ses.getLastRow() - 1, 1).getValues().map(r => r[0]) : [];
    const line = [data.sessionId, data.participantCode, data.status, data.updatedAt, received, data.record].map(safe_);
    const i = ids.indexOf(data.sessionId);
    if (i >= 0) ses.getRange(i + 2, 1, 1, head.length).setValues([line]); else ses.appendRow(line);

    return out_({ ok: true, rows: data.rows.length });
  } catch (err) {
    return out_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// Para testar no navegador: abrir o endereço /exec deve mostrar {"ok":true,"msg":"..."}
// Com ?code=P01&token=... responde se esse código de participante já existe (para os códigos serem únicos).
function doGet(e) {
  const code = e && e.parameter && e.parameter.code;
  if (!code) return out_({ ok: true, msg: 'O meu tempo: pronto para receber dados.' });
  if (e.parameter.token !== TOKEN) return out_({ ok: false, error: 'chave errada' });
  const norm = v => String(v || '').trim().toUpperCase().replace(/\s+/g, '');
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('sessoes');
  const codes = sh && sh.getLastRow() > 1 ? sh.getRange(2, 2, sh.getLastRow() - 1, 1).getValues().map(r => norm(r[0])) : [];
  return out_({ ok: true, exists: codes.indexOf(norm(code)) >= 0 });
}

function sheet_(ss, name, header) {
  let sh = ss.getSheetByName(name);
  if (!sh) { sh = ss.insertSheet(name); }
  if (sh.getLastRow() === 0) { sh.appendRow(header); sh.setFrozenRows(1); }
  return sh;
}
// Evita que textos começados por = + - @ sejam lidos como fórmulas
function safe_(v) { const s = v === null || v === undefined ? '' : v; return (typeof s === 'string' && /^[=+\-@]/.test(s)) ? "'" + s : s; }
function out_(obj) { return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON); }
