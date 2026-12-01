// Vistas da EQUIPA: o dia do participante em imagens, respostas e fichas.
// Usado por equipa.html, sessao.html e rotinas.html.
(() => {
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fmt = iso => iso ? new Date(iso).toLocaleString('pt-PT', { dateStyle:'short', timeStyle:'short' }) : '';
  const IMG = '../img/';

  // Imagens por nome (para sessões antigas e para as respostas)
  const BY_NAME = {
    'acordar':'acordar.png','almoçar':'almocar.png','jantar':'jantar.png','dormir':'dormir.png',
    'arrumar mochila':'arrumar.png','atividade divertida':'entretenimento.png','comer pequeno-almoço':'pequenoalmoco.png',
    'cozinhar':'cozinhar.png','limpar a casa':'limpar.png','preparar mochila':'arrumar.png','tomar banho':'banho.png',
    'trabalhar':'trabalho.svg','vestir para o dia':'vestir.png','vestir pijama':'pijama.png','outra atividade':'outra.svg',
    'relógio ou telemóvel':'relogio.svg','horário ou calendário':'Tasktime.png','alarme ou temporizador':'temporizador.svg',
    'lista ou imagens':'actividades.png','ajuda de alguém':'nos.png','nada / não sei':'naosei.png','não sei':'naosei.png',
    'depende / não sei':'naosei.png','não sei / depende':'naosei.png','telemóvel':'telemovel.svg','tablet':'tablet.svg',
    'computador':'computador.svg','relógio inteligente':'relogio-inteligente.svg','coluna que fala':'coluna.svg','nenhum':'nenhum.svg',
    'eu':'eu.png','a minha família':'familia.svg','os técnicos':'tecnico.svg','em casa':'casa.svg','no centro':'centro.svg',
    'no trabalho':'trabalho.svg','na rua / transportes':'rua.svg','a falar':'falar.svg','a escrever':'escrever.svg',
    'carregando em imagens':'actividades.png','ajuda para escolher a roupa':'roupa.png','ajuda para preparar a roupa':'roupa.png',
    'ajuda para me vestir':'vestir.png','prefiro vestir-me sem ajuda':'eu.png','gosto de algumas atividades com alguém':'nos.png',
    'prefiro fazer atividades só':'eu.png','gosto das duas maneiras':'nos.png','quero escolher eu':'eu.png',
    'gostamos de decidir juntos':'nos.png','prefiro que a outra pessoa escolha':'outro.png',
    'os técnicos':'tecnico.svg','um alarme':'temporizador.svg','o relógio':'relogio.svg','a televisão':'entretenimento.png',
    'a hora das refeições':'almocar.png','eu sei sozinho/a':'eu.png','descansar':'dormir.png','ver televisão':'entretenimento.png',
    'passear':'rua.svg','estar com a família':'familia.svg','estar com amigos':'nos.png','tarefas de casa':'limpar.png','outra coisa':'outra.svg',
    'eu escolho':'eu.png','escolhemos juntos':'nos.png','outra pessoa escolhe':'outro.png'
  };
  const imgFor = (name, image) => {
    if (image) return image;
    const f = BY_NAME[String(name || '').trim().toLowerCase()];
    return f ? IMG + f : '';
  };

  const PERIOD_COLORS = { 'Manhã':'#d9ebf8', 'Tarde':'#d7eee0', 'Noite':'#e5def7' };
  const PERIOD_ICONS = { 'Manhã':'manha.png', 'Tarde':'tarde.png', 'Noite':'noite.png' };
  const DUR = { '5 minutos':1, '10 minutos':2, '15 minutos':3, '30 minutos':4, '1 hora':5, 'Mais de 1 hora':6 };
  const durBar = d => !d ? ''
    : d === 'Não sei' ? '<span class="dur unknown">? não sabe</span>'
    : `<span class="dur"><span class="dur-bar" style="--n:${DUR[d] || 0}"></span>${esc(d)}</span>`;

  // ---------- o dia em imagens ----------
  const dayMarkup = (r, compact) => {
    const sched = r.schedule || [];
    if (!sched.some(i => i.kind === 'activity')) return '<p class="empty">Ainda não montou o horário.</p>';
    const known = ['Manhã','Tarde','Noite'].filter(p => sched.some(i => i.period === p));
    const others = [...new Set(sched.map(i => i.period))].filter(p => !PERIOD_COLORS[p]);
    return `<div class="day${compact ? ' compact' : ''}">${known.concat(others).map(p => `
      <section class="day-col" style="--c:${PERIOD_COLORS[p] || '#eee'}">
        <h4>${PERIOD_ICONS[p] ? `<img src="${IMG + PERIOD_ICONS[p]}" alt="">` : ''}${esc(p)}</h4>
        ${sched.filter(i => i.period === p).sort((a, b) => a.position - b.position).map(i => {
          const src = imgFor(i.name, i.image);
          return `<div class="day-item${i.kind === 'meal' ? ' fixed' : ''}${i.other ? ' other' : ''}">
            ${src ? `<img src="${esc(src)}" alt="">` : '<span class="noimg">✦</span>'}
            <span class="day-name">${esc(i.name)}${i.other ? ' <small>(outra)</small>' : ''}</span>
            ${i.kind === 'activity' ? durBar(i.duration) : ''}
          </div>`;
        }).join('')}
      </section>`).join('')}</div>`;
  };

  // ---------- imprevisto ----------
  const MON = { continue:['⏱️','Continuo'], next:['➡️','Passo à próxima'], later:['🕒','Faço mais tarde'], help:['🙋','Peço ajuda'] };
  const monitoringMarkup = r => {
    const list = (r.answers?.monitoring?.responses || []).filter(m => m.choice);
    if (!list.length) return '<p class="empty">Sem respostas.</p>';
    return `<div class="mon-list">${list.map(m => {
      const c = MON[m.choice] || ['•', m.label];
      const src = imgFor(m.activity, m.image);
      return `<div class="mon-row">${src ? `<img src="${esc(src)}" alt="">` : ''}
        <span>Sem tempo para <b>${esc(m.activity)}</b></span><span class="arrow">→</span>
        <span class="choice">${c[0]} ${esc(c[1])}</span>
        ${m.history?.length ? `<small>mudou de ideia ${m.history.length}×</small>` : ''}
        ${m.fromSchedule === false ? '<small>(situação de exemplo)</small>' : ''}</div>`;
    }).join('')}</div>`;
  };

  // ---------- conversa com o Alex ----------
  const ALEX = [
    ['Autonomia', [
      ['autonomy','usual','Pode escolher uma atividade (depois do almoço)','pos'],
      ['autonomy','notChoosingTime','Outras pessoas escolhem a hora das suas atividades','neg','notChoosingTimeWhich'],
      ['autonomy','preferred','Gostava de escolher mais coisas','pref']]],
    ['Competência', [
      ['competence','usual','Consegue preparar a roupa','pos'],
      ['competence','timeDifficulty','É difícil saber quanto tempo tem para fazer as coisas','neg','timeDifficultyWhich'],
      ['competence','preferred','Ajuda que gostava de ter para se vestir','pref']]],
    ['Relações', [
      ['relatedness','company','Fazer atividades com outras pessoas','pref'],
      ['relatedness','excludedPlanning','Combinam a hora sem lhe perguntar','neg'],
      ['relatedness','takingPart','Como gosta de participar na decisão','pref']]]
  ];
  const SHORT = { 'Também sinto isso':'Sim','Não sinto isso':'Não','Também gostava':'Sim','Não gostava':'Não','Depende / não sei':'Não sei','Não sei / depende':'Não sei' };
  const reading = (value, kind) => {
    const v = SHORT[value] || value;
    if (v === 'Não sei') return ['unknown','? não sabe'];
    if (kind === 'pos') return v === 'Sim' ? ['good','● satisfeita'] : ['low','● menos satisfeita'];
    if (kind === 'neg') return v === 'Sim' ? ['low','● menos satisfeita'] : ['good','● satisfeita'];
    return ['', ''];
  };
  // Perguntas de controlo (resposta óbvia "Não"): dois "Sim" = ler as respostas do Alex com cuidado.
  const CONTROL_ITEMS = [['autonomy','controlMoon','Almoça na lua?'],['competence','controlFly','Consegue voar?']];
  const controlMarkup = a => {
    const vals = CONTROL_ITEMS.map(([t, g]) => a[t]?.[g] || '');
    if (!vals.some(Boolean)) return '';
    const yes = vals.filter(v => v === 'Sim').length;
    return `<section class="control"><h4>Perguntas de controlo <small>(resposta esperada: Não)</small></h4>${CONTROL_ITEMS.map(([t, g, label], i) =>
      `<div class="alex-row"><span class="alex-q">${esc(label)}</span><span class="ans"><b>${esc(SHORT[vals[i]] || vals[i] || '—')}</b>${vals[i] === 'Sim' ? ' <span class="need low">● disse Sim</span>' : ''}</span></div>`).join('')}
      ${yes === 2 ? '<p class="banner warn">Disse "Sim" às duas perguntas de controlo: pode estar a concordar com tudo. Ler as outras respostas com cuidado.</p>' : ''}</section>`;
  };
  const alexMarkup = r => {
    const a = r.answers || {};
    return `<div class="alex">${ALEX.map(([need, items]) => `<section><h4>${need}</h4>${items.map(([t, g, label, kind, follow]) => {
      const value = a[t]?.[g];
      const q = `<span class="alex-q">${esc(label)}${kind === 'neg' ? ' <small class="neg">frase difícil</small>' : ''}</span>`;
      if (!value) return `<div class="alex-row">${q}<span class="ans none">—</span></div>`;
      const [cls, txt] = reading(value, kind);
      const v = SHORT[value] || value;
      const src = kind === 'pref' ? imgFor(value) : '';
      const which = follow && a[t]?.[follow] ? `<span class="which">Em que atividades: ${a[t][follow].split(' | ').map(x => { const im = imgFor(x); return `<span class="chip">${im ? `<img src="${esc(im)}" alt="">` : ''}${esc(x)}</span>`; }).join('')}</span>` : '';
      return `<div class="alex-row">${q}<span class="ans">${src ? `<img src="${esc(src)}" alt="">` : ''}<b>${esc(v)}</b>${txt ? ` <span class="need ${cls}">${txt}</span>` : ''}</span>${which}</div>`;
    }).join('')}</section>`).join('')}
    ${controlMarkup(a)}
    <p class="legend"><span class="need good">● satisfeita</span> <span class="need low">● menos satisfeita</span> <span class="need unknown">? não sabe</span> — leitura simples por pergunta, não é uma pontuação. Nas "frases difíceis", "Sim" quer dizer necessidade menos satisfeita.</p></div>`;
  };

  // ---------- ferramentas ----------
  const TOOLS = [['timeGivers','Quem ou o quê avisa que está na hora de mudar'],['usual','O que usa agora para organizar o dia'],['devices','Aparelhos que tem ou usa'],['deviceControl','Quem decide o que tem no telemóvel/tablet'],['helpPlaces','Onde precisa de mais ajuda com o tempo'],['futureDevice','Onde gostava de falar com o Alex (no futuro)']];
  const toolsMarkup = r => {
    const t = r.answers?.tools || {};
    if (!Object.keys(t).length) return '<p class="empty">Sem respostas.</p>';
    return `<div class="tools">${TOOLS.map(([g, label]) => `<div class="tool-row"><span class="tool-q">${esc(label)}</span><span class="chips">${
      (t[g] || '').split(' | ').filter(Boolean).map(v => { const src = imgFor(v); return `<span class="chip">${src ? `<img src="${esc(src)}" alt="">` : ''}${esc(v)}</span>`; }).join('') || '<span class="ans none">—</span>'
    }</span></div>`).join('')}</div>`;
  };

  // ---------- fim de semana ----------
  const WEEKEND = [['different','O fim de semana é diferente do dia que montou?'],['activities','O que faz ao fim de semana'],['whoChooses','Quem escolhe o que faz ao fim de semana']];
  const WEEKEND_SHORT = { 'Diferente':'Sim, é diferente', 'Igual':'Não, é igual', 'Depende / não sei':'Não sei' };
  const weekendMarkup = r => {
    const w = r.answers?.weekend || {};
    if (!Object.keys(w).length) return '<p class="empty">Sem respostas.</p>';
    return `<div class="tools">${WEEKEND.map(([g, label]) => `<div class="tool-row"><span class="tool-q">${esc(label)}</span><span class="chips">${
      (w[g] || '').split(' | ').filter(Boolean).map(v => { const src = imgFor(v); return `<span class="chip">${src ? `<img src="${esc(src)}" alt="">` : ''}${esc(WEEKEND_SHORT[v] || v)}</span>`; }).join('') || '<span class="ans none">—</span>'
    }</span></div>`).join('')}</div>`;
  };

  // ---------- fichas ----------
  const HOW = ['Sozinho/a','Depois de incentivo','Com ajuda','Não fez'];
  const FORMS = {
    obs: { key:'obsForm', title:'Observação do facilitador', who:'Quem conduziu a atividade', when:'No fim da sessão (2 minutos)', fields:[
      { id:'horario', label:'Montar o horário', type:'radio', options:HOW },
      { id:'duracoes', label:'Dizer quanto tempo demora', type:'radio', options:HOW },
      { id:'duracoes_como', label:'Para o tempo, guiou-se mais por…', type:'radio', options:['Os minutos','Os exemplos (ex.: lavar os dentes)','Os dois','Não deu para ver'] },
      { id:'imprevisto', label:'Ficaste sem tempo (imprevisto)', type:'radio', options:HOW },
      { id:'conversa_alex', label:'Conversa com o Alex', type:'radio', options:HOW },
      { id:'fim_de_semana', label:'Perguntas do fim de semana', type:'radio', options:HOW },
      { id:'ferramentas', label:'Ferramentas e aparelhos', type:'radio', options:HOW },
      { id:'leitura', label:'Como leu as perguntas', type:'radio', options:['Leu sozinho/a','Usou "Ouvir"','Alguém leu','Não sei'] },
      { id:'ajuda_de_outros', label:'Alguém respondeu ou sugeriu respostas por ele/a?', type:'radio', options:['Não','Sim, às vezes','Sim, muitas vezes'] },
      { id:'notas', label:'Notas (comentários, dificuldades, reações)', type:'text' } ] },
    staff: { key:'staffForm', title:'Ficha do profissional', who:'O profissional de apoio que conhece a pessoa', when:'Pode ser noutro dia (2 minutos)', fields:[
      { id:'quem', label:'Quem preenche?', type:'radio', options:['Técnico/a de apoio direto','Psicólogo/a','Terapeuta ocupacional','Outro profissional'] },
      { id:'telemovel_proprio', label:'A pessoa tem telemóvel próprio?', type:'radio', options:['Sim','Não','Não sei'] },
      { id:'pode_instalar_apps', label:'Pode ter/instalar aplicações no telemóvel?', type:'radio', options:['Sim, decide sozinha','Sim, com autorização','Não','Não se aplica','Não sei'] },
      { id:'acesso_tablet_computador', label:'Tem acesso a tablet ou computador?', type:'check', options:['Em casa','No centro / instituição','No trabalho','Não','Não sei'] },
      { id:'internet', label:'Tem internet (Wi-Fi)?', type:'check', options:['Em casa','No centro / instituição','Dados no telemóvel','Não','Não sei'] },
      { id:'autonomia_aparelhos', label:'Usa telemóvel/tablet sozinha?', type:'radio', options:['Sim','Com alguma ajuda','Só com ajuda','Não usa','Não sei'] },
      { id:'apoios_tempo', label:'Que apoios usa hoje para gerir o tempo?', type:'text' },
      { id:'quem_pode_ajudar', label:'Quem poderia ajudar a usar uma nova ferramenta?', type:'text' },
      { id:'observacoes', label:'Observações', type:'text' } ] }
  };
  const formDone = (r, kind) => {
    const f = r[FORMS[kind].key] || {};
    const req = FORMS[kind].fields.filter(q => q.type !== 'text');
    const n = req.filter(q => f[q.id]).length;
    return { n, total:req.length, done:n === req.length, started:n > 0 };
  };
  const formMarkup = (kind, r, readOnly) => {
    const F = FORMS[kind], f = r[F.key] || {};
    return `<div class="form" data-form-kind="${kind}" data-form-for="${esc(r.sessionId)}">${F.fields.map(q => {
      if (q.type === 'text') return `<label class="q wide"><span class="q-label">${esc(q.label)}</span><textarea data-q="${q.id}" rows="3"${readOnly ? ' disabled' : ''}>${esc(f[q.id] || '')}</textarea></label>`;
      const chosen = q.type === 'check' ? String(f[q.id] || '').split(' | ') : [f[q.id]];
      return `<fieldset class="q${f[q.id] ? ' answered' : ''}"><legend class="q-label">${esc(q.label)}${q.type === 'check' ? ' <small>(pode escolher várias)</small>' : ''}</legend>${q.options.map(o =>
        `<label class="opt"><input type="${q.type === 'check' ? 'checkbox' : 'radio'}" name="${kind}-${esc(r.sessionId)}-${q.id}" data-q="${q.id}" value="${esc(o)}"${chosen.includes(o) ? ' checked' : ''}${readOnly ? ' disabled' : ''}><span>${esc(o)}</span></label>`).join('')}</fieldset>`;
    }).join('')}</div>`;
  };
  const readForm = box => {
    const F = FORMS[box.dataset.formKind], f = {};
    F.fields.forEach(q => {
      if (q.type === 'text') { const v = box.querySelector(`[data-q="${q.id}"]`).value.trim(); if (v) f[q.id] = v; }
      else { const v = [...box.querySelectorAll(`[data-q="${q.id}"]:checked`)].map(i => i.value); if (v.length) f[q.id] = v.join(' | '); }
    });
    return f;
  };

  // ---------- ler ficheiros exportados (JSON da equipa ou CSV da folha "sessoes" do Google Sheets) ----------
  const parseCsv = text => {
    const rows = []; let row = [], cell = '', q = false;
    const sep = (text.split('\n')[0].match(/;/g) || []).length > (text.split('\n')[0].match(/,/g) || []).length ? ';' : ',';
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (q) { if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch; }
      else if (ch === '"') q = true;
      else if (ch === sep) { row.push(cell); cell = ''; }
      else if (ch === '\n') { row.push(cell.replace(/\r$/, '')); rows.push(row); row = []; cell = ''; }
      else cell += ch;
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    return rows;
  };
  const recordsFromFile = text => {
    const t = text.replace(/^﻿/, '').trim();
    if (t.startsWith('[') || t.startsWith('{')) { const d = JSON.parse(t); return Array.isArray(d) ? d : [d]; }
    const rows = parseCsv(t); const head = rows[0].map(h => h.trim().toLowerCase()); const j = head.indexOf('json');
    if (j < 0) throw new Error('Este CSV não tem a coluna "json". Usa o CSV da folha "sessoes" do Google Sheets ou o JSON da Área da equipa.');
    return rows.slice(1).filter(r => r[j]).map(r => JSON.parse(r[j].replace(/^'/, '')));
  };

  window.OMTVer = { esc, fmt, dayMarkup, monitoringMarkup, alexMarkup, weekendMarkup, toolsMarkup, FORMS, formDone, formMarkup, readForm, imgFor, recordsFromFile };
})();
