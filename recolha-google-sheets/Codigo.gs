/**
 * O meu tempo — receber os dados do jogo no Google Sheets (formato 2: uma folha por tipo de dado).
 * Cola este código em Extensões → Apps Script, na folha de cálculo da investigação, no lugar do código antigo.
 * O TOKEN tem de ser igual ao de dist/jogo/config.js.
 *
 * Folhas criadas (a 1.ª e 2.ª coluna são sempre "sessao" e "codigo", para ligar as folhas entre si):
 *   sessoes            uma linha por sessão (+ cópia completa em JSON)
 *   horario            uma linha por atividade do dia
 *   imprevistos        uma linha por cenário "ficaste sem tempo"
 *   respostas          uma linha por pergunta (Alex, fim de semana, ferramentas)
 *   opcoes             uma linha por opção das perguntas de escolha múltipla (1 = escolhida, 0 = não)
 *   observacao         uma linha por sessão (ficha do facilitador)
 *   ficha_profissional uma linha por sessão (ficha do profissional)
 *   dicionario         o significado de cada código de pergunta (reescrita a cada envio)
 *
 * Nada é apagado: se uma folha já existir com colunas diferentes (por exemplo, a "respostas" antiga),
 * ela é renomeada para "<nome>_antigo_<data>" e é criada uma folha nova.
 * Reenviar a mesma sessão substitui só as linhas dessa sessão.
 */
const TOKEN = 'phase1TM';
const JSON_PARTS = 3;          // uma célula do Sheets aceita até 50 000 caracteres; o JSON é dividido por 3 colunas se for preciso
const CELL_MAX = 49000;

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const data = JSON.parse(e.postData.contents);
    if (data.token !== TOKEN) return out_({ ok: false, error: 'chave errada' });
    if (data.format !== 2 || !data.tables || !data.rows) {
      return out_({ ok: false, error: 'versão antiga do jogo: recarregue a página no tablet e envie outra vez' });
    }
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const received = new Date().toISOString();
    let total = 0;

    Object.keys(data.tables).forEach(function (name) {
      let header = data.tables[name].slice();
      let rows = (data.rows[name] || []).map(function (r) { return r.slice(); });
      if (name === 'sessoes') {
        const parts = splitJson_(data.record);
        header = header.concat(['recebido']).concat(jsonCols_());
        rows = rows.map(function (r) { return r.concat([received]).concat(parts); });
      }
      replaceSession_(sheetWithHeader_(ss, name, header), data.sessionId, rows);
      total += rows.length;
    });

    if (data.dictionary) {
      const dict = sheetWithHeader_(ss, 'dicionario', data.dictionary.header);
      if (dict.getLastRow() > 1) dict.getRange(2, 1, dict.getLastRow() - 1, dict.getLastColumn()).clearContent();
      const d = data.dictionary.rows.map(function (r) { return r.map(safe_); });
      if (d.length) dict.getRange(2, 1, d.length, data.dictionary.header.length).setValues(d);
    }
    return out_({ ok: true, rows: total });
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
  if (!code) return out_({ ok: true, msg: 'O meu tempo: pronto para receber dados (formato 2).' });
  if (e.parameter.token !== TOKEN) return out_({ ok: false, error: 'chave errada' });
  const norm = function (v) { return String(v || '').trim().toUpperCase().replace(/\s+/g, ''); };
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('sessoes');
  const codes = sh && sh.getLastRow() > 1 ? sh.getRange(2, 2, sh.getLastRow() - 1, 1).getValues().map(function (r) { return norm(r[0]); }) : [];
  return out_({ ok: true, exists: codes.indexOf(norm(code)) >= 0 });
}

// Devolve a folha com este cabeçalho. Se existir com outro cabeçalho e tiver dados, guarda-a com outro nome e cria uma nova.
function sheetWithHeader_(ss, name, header) {
  let sh = ss.getSheetByName(name);
  if (sh && sh.getLastRow() > 0) {
    const current = sh.getRange(1, 1, 1, Math.max(sh.getLastColumn(), 1)).getValues()[0].map(String);
    const same = current.length === header.length && current.every(function (c, i) { return c === header[i]; });
    if (!same) {
      if (sh.getLastRow() > 1) {
        const stamp = Utilities.formatDate(new Date(), 'Europe/Lisbon', 'yyyy-MM-dd_HHmm');
        sh.setName(name + '_antigo_' + stamp);
        sh = null;
      } else {
        sh.clear();
      }
    }
  }
  if (!sh) sh = ss.insertSheet(name);
  if (sh.getLastRow() === 0) {
    sh.getRange(1, 1, 1, header.length).setValues([header]);
    sh.setFrozenRows(1);
  }
  return sh;
}

// Apaga as linhas desta sessão (coluna A) e acrescenta as novas no fim.
function replaceSession_(sh, sessionId, rows) {
  const last = sh.getLastRow();
  if (last > 1) {
    const ids = sh.getRange(2, 1, last - 1, 1).getValues().map(function (r) { return r[0]; });
    // apaga de baixo para cima, em blocos seguidos
    let i = ids.length - 1;
    while (i >= 0) {
      if (ids[i] !== sessionId) { i--; continue; }
      let start = i;
      while (start - 1 >= 0 && ids[start - 1] === sessionId) start--;
      sh.deleteRows(start + 2, i - start + 1);
      i = start - 1;
    }
  }
  if (rows.length) {
    const width = rows[0].length;
    sh.getRange(sh.getLastRow() + 1, 1, rows.length, width).setValues(rows.map(function (r) { return r.map(safe_); }));
  }
}

function jsonCols_() { const c = ['json']; for (let i = 2; i <= JSON_PARTS; i++) c.push('json_' + i); return c; }
function splitJson_(text) {
  const s = String(text || ''), parts = [];
  for (let i = 0; i < JSON_PARTS; i++) parts.push(s.slice(i * CELL_MAX, (i + 1) * CELL_MAX));
  return parts;
}
// Evita que textos começados por = + - @ sejam lidos como fórmulas
function safe_(v) { const s = v === null || v === undefined ? '' : v; return (typeof s === 'string' && /^[=+\-@]/.test(s)) ? "'" + s : s; }
function out_(obj) { return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON); }
