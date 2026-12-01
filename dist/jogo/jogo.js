(() => {
  const KEY = 'oMeuTempo.pages.v1';
  const PERIODS_KEY = 'oMeuTempo.periods.v1';
  const emptyState = () => ({
    placements: [], answers: {}, nextId: 1, activePeriodIndex: 0,
    order: { morning:['meal:wake','meal:lunch'], afternoon:[], evening:['meal:dinner','meal:sleep'] }
  });
  // Versão do jogo: muda esta data sempre que mudares perguntas, para separar as sessões nos dados.
  const OMT_VERSION = '2026-12-01';
  let state = emptyState();
  let periods = [];
  try { state = { ...state, ...(JSON.parse(sessionStorage.getItem(KEY)) || {}) }; } catch {}
  delete state.avatar;
  const RECORDS_KEY = 'oMeuTempo.records.v1';
  if (!state.sessionId) { state.sessionId = `S${Date.now().toString(36)}${Math.random().toString(36).slice(2,6)}`.toUpperCase(); state.startedAt = new Date().toISOString(); }
  const readRecords = () => { try { return JSON.parse(localStorage.getItem(RECORDS_KEY)) || []; } catch { return []; } };
  const writeRecord = extra => {
    const hasData = (state.placements||[]).length || Object.keys(state.answers||{}).length;
    if (!hasData && !extra) return;
    try {
      const records = readRecords();
      const old = records.find(record => record.sessionId === state.sessionId) || {};
      const record = { ...old, sessionId:state.sessionId, version: old.version || OMT_VERSION, startedAt:state.startedAt, updatedAt:new Date().toISOString(),
        schedule: periods.length ? periods.flatMap(period => itemsFor(period.id).map((item,index) => ({ period:period.name, position:index+1, kind:item.kind, name:item.name, duration:item.duration||'', other:item.activityId==='outra', image:item.kind==='meal'?(item.icon?.image||''):(item.image||'') }))) : (old.schedule||[]),
        ...(state.setup ? { participantCode: state.setup.participantCode, setup: state.setup } : {}),
        ...(state.assent ? { assent: state.assent } : {}),
        ...(state.stoppedAt ? { stoppedAt: state.stoppedAt } : {}),
        answers: JSON.parse(JSON.stringify(state.answers||{})), pauses: JSON.parse(JSON.stringify(state.pauses||[])), answerOrders: JSON.parse(JSON.stringify(state.answerOrders||{})), answerMeta: JSON.parse(JSON.stringify(state.answerMeta||{})), ...(extra||{}) };
      const others = records.filter(item => item.sessionId !== state.sessionId);
      localStorage.setItem(RECORDS_KEY, JSON.stringify([...others, record]));
    } catch {}
  };
  // A placement is temporary. Do not reopen insertion slots from an old page session.
  state.pendingActivity = '';
  const save = () => {
    try {
      sessionStorage.setItem(KEY, JSON.stringify(state));
      if (periods.length) sessionStorage.setItem(PERIODS_KEY, JSON.stringify(periods));
    } catch {}
    writeRecord();
  };
  const $ = id => document.getElementById(id);
  const esc = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const iconMarkup = (icon, className) => icon.image
    ? `<img class="${className}-image" src="${esc(icon.image)}" alt="">`
    : `<span class="${className}">${esc(icon.text)}</span>`;
  const readIcon = element => ({
    image: element.querySelector('img')?.getAttribute('src') || (element.matches('img') ? element.getAttribute('src') : ''),
    text: element.matches('img') ? '' : element.textContent.trim()
  });
  periods = [...document.querySelectorAll('#plannerContent .editable-period')].map(period => {
    return {
      id: period.dataset.period,
      name: period.querySelector('[data-period-name]').textContent.trim(),
      question: period.dataset.question || `O que fazes de ${period.querySelector('[data-period-name]').textContent.trim().toLowerCase()}?`,
      scheduleTitle: period.dataset.scheduleTitle || `A minha ${period.querySelector('[data-period-name]').textContent.trim().toLowerCase()}`,
      icon: readIcon(period.querySelector('[data-period-icon]')),
      color: period.dataset.color,
      meals: [...period.querySelectorAll('[data-meal-id]')].map(meal => ({
        id: meal.dataset.mealId,
        name: meal.querySelector('[data-meal-name]').textContent.trim(),
        icon: readIcon(meal.querySelector('[data-meal-icon]'))
      }))
    };
  });
  if (!periods.length) {
    try { periods = JSON.parse(sessionStorage.getItem(PERIODS_KEY) || '[]'); } catch {}
  }
  if (!periods.length) {
    periods = [
      { id:'morning', name:'Manhã', question:'O que fazes de manhã?', scheduleTitle:'A minha manhã', icon:{ image:'../img/manha.png', text:'' }, color:'#d9ebf8', meals:[
        { id:'wake', name:'Acordar', icon:{ image:'../img/acordar.png', text:'' } },
        { id:'lunch', name:'Almoçar', icon:{ image:'../img/almocar.png', text:'' } }
      ] },
      { id:'afternoon', name:'Tarde', question:'O que fazes de tarde?', scheduleTitle:'A minha tarde', icon:{ image:'../img/tarde.png', text:'' }, color:'#d7eee0', meals:[] },
      { id:'evening', name:'Noite', question:'O que fazes à noite?', scheduleTitle:'A minha noite', icon:{ image:'../img/noite.png', text:'' }, color:'#e5def7', meals:[
        { id:'dinner', name:'Jantar', icon:{ image:'../img/jantar.png', text:'' } },
        { id:'sleep', name:'Dormir', icon:{ image:'../img/dormir.png', text:'' } }
      ] }
    ];
  }
  // Mantém as escolhas antigas se o almoço estava no período separado.
  if (state.order?.midday || state.placements.some(item => item.period === 'midday')) {
    state.order = state.order || {};
    state.order.morning = [...new Set([...(state.order.morning || ['meal:breakfast']), ...(state.order.midday || [])])];
    delete state.order.midday;
    state.placements.forEach(item => { if (item.period === 'midday') item.period = 'morning'; });
    if (state.activePeriodIndex === 1) state.activePeriodIndex = 0;
    else if (state.activePeriodIndex > 1) state.activePeriodIndex -= 1;
  }
  // Atualiza o horário guardado: acordar e dormir passam a ser âncoras fixas.
  state.order = state.order || {};
  state.order.morning = (state.order.morning || []).map(key => key === 'meal:breakfast' ? 'meal:wake' : key);
  state.order.afternoon = (state.order.afternoon || []).filter(key => key !== 'meal:snack');
  state.order.morning = ['meal:wake', ...state.order.morning.filter(key => key !== 'meal:wake' && key !== 'meal:lunch'), 'meal:lunch'];
  const eveningOrder = (state.order.evening || []).filter(key => key !== 'meal:sleep');
  if (!eveningOrder.includes('meal:dinner')) eveningOrder.push('meal:dinner');
  state.order.evening = [...eveningOrder, 'meal:sleep'];
  // Evita duplicados se estas atividades antigas já tivessem sido colocadas no horário.
  state.placements = state.placements.filter(item => !['acordar','dormir'].includes(item.activityId));
  if (state.answers.monitoring?.activityKey === 'meal:breakfast') state.answers.monitoring.activityKey = 'meal:wake';
  const durations = [...document.querySelectorAll('[data-duration-option]')].map(option => ({
    label: option.textContent.trim(),
    anchor: option.dataset.anchor || '',
    height: option.dataset.height || '64px'
  }));
  let editingDurationId = '';
  const durationQuestion = () => $('#durationQuestion')?.textContent.trim() || 'Quanto tempo demora?';
  const removeActivityLabel = () => $('#removeActivityLabel')?.textContent.trim() || 'Retirar';
  const go = page => { save(); location.href = page; };
  const activityButtons = () => [...document.querySelectorAll('[data-activity]')];
  const activities = () => activityButtons().map(button => ({
    id: button.dataset.activity,
    name: button.querySelector('.piece-text')?.textContent.trim() || '',
    image: button.querySelector('img')?.getAttribute('src') || '',
    icon: button.dataset.icon || '🧩'
  }));
  const placement = id => state.placements.find(item => item.id === id);

  function itemsFor(periodId) {
    const available = new Map();
    const period = periods.find(item => item.id === periodId);
    period.meals.forEach(meal => available.set(`meal:${meal.id}`,{kind:'meal',...meal}));
    state.placements.filter(item => item.period === periodId).forEach(item => available.set(`activity:${item.id}`,{kind:'activity',...item}));
    const order = state.order[periodId] || (state.order[periodId]=[]);
    available.forEach((value,key) => { if (!order.includes(key)) order.push(key); });
    state.order[periodId] = order.filter(key => available.has(key));
    return state.order[periodId].map(key => ({key,...available.get(key)}));
  }

  function scheduleMarkup() {
    const period = periods[state.activePeriodIndex] || periods[0];
    if (!period) return '';
    const items = itemsFor(period.id);
    const pieces = items.map((item,index) => {
        const isFirstMorningAnchor = period.id === 'morning' && item.key === 'meal:wake';
        const slot = isFirstMorningAnchor ? '' : `<button type="button" class="insert-slot" data-period="${period.id}" data-index="${index}"><span aria-hidden="true">＋</span> Pôr aqui</button>`;
        const image = item.kind === 'meal' ? iconMarkup(item.icon,'meal-icon') : item.image ? `<img src="${esc(item.image)}" alt="">` : `<span class="scheduled-fallback-icon" aria-hidden="true">${esc(item.icon || '✦')}</span>`;
        const showDurationPicker = !item.duration || editingDurationId === item.id;
        const durationSetting = durations.find(duration => duration.label === item.duration);
        const isEndAnchor = item.key === 'meal:lunch' || item.key === 'meal:sleep';
        const content = item.kind === 'meal'
          ? `<div class="scheduled-activity fixed${isEndAnchor?' fixed-end':''}">${image}<span class="piece-text">${esc(item.name)}</span></div>`
          : `<div class="scheduled-activity" style="--activity-height:${esc(durationSetting?.height || '64px')}" draggable="true" data-scheduled="${item.id}"><button type="button" class="scheduled-content" data-edit-duration="${item.id}" aria-expanded="${showDurationPicker}" title="Clica para alterar o tempo"><span class="scheduled-image">${image}</span><span class="piece-text">${esc(item.name)}${item.duration?` · ${esc(item.duration)}`:''}</span></button><button type="button" class="remove-piece" data-remove="${item.id}">${esc(removeActivityLabel())}</button>${showDurationPicker?`<div class="duration-picker"><strong>${esc(durationQuestion())}</strong>${durations.map(duration=>`<button type="button"${duration.anchor?' class="has-anchor"':''} data-duration="${item.id}" data-value="${esc(duration.label)}" aria-pressed="${String(item.duration===duration.label)}"><span>${esc(duration.label)}</span>${duration.anchor?`<span class="duration-anchor">${esc(duration.anchor)}</span>`:''}</button>`).join('')}</div>`:''}</div>`;
        return slot + content;
    }).join('') + (period.id === 'morning' || period.id === 'evening' ? '' : `<button type="button" class="insert-slot" data-period="${period.id}" data-index="${items.length}"><span aria-hidden="true">＋</span> Pôr aqui</button>`);
    return `<section class="period schedule-period" data-zone="${period.id}" style="--period:${period.color}"><div class="period-items">${pieces}</div></section>`;
  }

  function daySummaryMarkup() {
    return periods.map((period,index) => {
      const summary = itemsFor(period.id).map(item => {
        const duration = item.duration ? ` · ${esc(item.duration)}` : '';
        const image = item.kind === 'meal'
          ? iconMarkup(item.icon,'day-summary-activity-icon')
          : item.image
            ? `<img class="day-summary-activity-image" src="${esc(item.image)}" alt="">`
            : `<span class="day-summary-activity-fallback" aria-hidden="true">${esc(item.icon || '✦')}</span>`;
        return `<span class="day-summary-item">${image}<span>${esc(item.name)}${duration}</span></span>`;
      }).join('');
      return `<section class="day-summary-period" style="--period:${period.color}"><h2>${iconMarkup(period.icon,'period-icon')} ${esc(period.name)}</h2><div class="day-summary-items">${summary || '<span class="day-summary-empty">Ainda não escolheste atividades.</span>'}</div><button type="button" class="planner-action" data-edit-period="${index}">Alterar</button></section>`;
    }).join('');
  }

  function renderPlanner() {
    if (!$('timelineRows')) return;
    state.activePeriodIndex = Math.max(0,Math.min(state.activePeriodIndex || 0,periods.length-1));
    const currentPeriod = periods[state.activePeriodIndex];
    const nextPeriod = periods[state.activePeriodIndex+1];
    const canChangePeriod = !state.pendingActivity && !state.placements.some(item => !item.duration);
    $('periodStepper').innerHTML = periods.map((period,index) => `<li><button type="button" class="period-step${index===state.activePeriodIndex?' is-current':''}${index<state.activePeriodIndex?' is-complete':''}" data-period-index="${index}" aria-label="Ir para ${esc(period.name)}"${index===state.activePeriodIndex?' aria-current="step"':''}${canChangePeriod?'':' disabled'}><span class="period-step-marker">${iconMarkup(period.icon,'step-icon')}</span><span>${esc(period.name)}</span></button></li>`).join('');
    $('periodQuestion').textContent = currentPeriod.question;
    $('scheduleTitle').textContent = currentPeriod.scheduleTitle;
    document.querySelector('.schedule-column').style.setProperty('--period-panel',currentPeriod.color);
    $('timelineRows').innerHTML = scheduleMarkup();
    activityButtons().forEach(button => {
      const allowedPeriods = (button.dataset.periods || periods.map(period => period.id).join(' ')).split(/\s+/);
      button.hidden = !allowedPeriods.includes(currentPeriod.id);
      const count = state.placements.filter(item=>item.activityId===button.dataset.activity).length;
      const badge = button.querySelector('.use-count');
      if (badge) badge.textContent = count ? `${count} no horário` : '';
      button.setAttribute('aria-pressed',String(state.pendingActivity===button.dataset.activity));
    });
    document.body.classList.toggle('placing',Boolean(state.pendingActivity));
    const hasIncompleteActivity = state.placements.some(item=>!item.duration);
    $('periodStepper').onclick = event => {
      const step = event.target.closest('[data-period-index]');
      if (!step || !canChangePeriod) return;
      state.activePeriodIndex = Number(step.dataset.periodIndex);
      editingDurationId = '';
      save();
      renderPlanner();
    };
    $('previousPeriod').disabled = state.activePeriodIndex === 0 || Boolean(state.pendingActivity) || hasIncompleteActivity;
    $('nextPeriod').textContent = nextPeriod ? 'Continuar' : 'Rever o dia';
    $('nextPeriod').setAttribute('aria-label', nextPeriod ? `Continuar para ${nextPeriod.name}` : 'Rever o dia');
    $('nextPeriod').disabled = Boolean(state.pendingActivity) || hasIncompleteActivity || (!nextPeriod && state.placements.length === 0);
    $('activityOptions').onclick = event => {
      const button=event.target.closest('[data-activity]');
      if (!button || state.placements.some(item=>!item.duration)) return;
      state.pendingActivity=button.dataset.activity; save(); renderPlanner();
    };
    $('activityOptions').ondragstart = event => {
      const button=event.target.closest('[data-activity]');
      if (!button || state.placements.some(item=>!item.duration)) { event.preventDefault(); return; }
      event.dataTransfer.setData('text/plain',`new:${button.dataset.activity}`);
      document.body.classList.add('dragging-day');
    };
    $('activityOptions').ondragend = () => document.body.classList.remove('dragging-day');
    $('timelineRows').onclick = event => {
      const durationButton=event.target.closest('[data-duration]');
      if (durationButton) {
        const item=placement(durationButton.dataset.duration);
        if (item) { item.duration=durationButton.dataset.value; editingDurationId=''; save(); renderPlanner(); }
        return;
      }
      const removeButton=event.target.closest('[data-remove]');
      if (removeButton) {
        state.placements=state.placements.filter(item=>item.id!==removeButton.dataset.remove);
        if (editingDurationId===removeButton.dataset.remove) editingDurationId='';
        Object.keys(state.order).forEach(period=>state.order[period]=state.order[period].filter(key=>key!==`activity:${removeButton.dataset.remove}`));
        save(); renderPlanner(); return;
      }
      const editDurationButton=event.target.closest('[data-edit-duration]');
      if (editDurationButton) {
        const item=placement(editDurationButton.dataset.editDuration);
        if (item) { editingDurationId=editingDurationId===item.id && item.duration ? '' : item.id; renderPlanner(); }
        return;
      }
      const slot=event.target.closest('[data-period][data-index]');
      if (slot && state.pendingActivity) addActivity(state.pendingActivity,slot.dataset.period,Number(slot.dataset.index));
    };
    $('timelineRows').ondragstart = event => {
      const piece=event.target.closest('[data-scheduled]');
      if (!piece) return;
      event.dataTransfer.setData('text/plain',`move:${piece.dataset.scheduled}`);
      document.body.classList.add('dragging-day');
    };
    $('timelineRows').ondragend = () => document.body.classList.remove('dragging-day');
    $('timelineRows').ondragover = event => {
      if (event.target.closest('.insert-slot') && document.body.classList.contains('dragging-day')) event.preventDefault();
    };
    $('timelineRows').ondrop = event => {
      const slot=event.target.closest('[data-period][data-index]');
      if (!slot) return;
      event.preventDefault(); document.body.classList.remove('dragging-day');
      const data=event.dataTransfer.getData('text/plain');
      const period=slot.dataset.period;
      const index=Number(slot.dataset.index);
      if(data.startsWith('new:')) addActivity(data.slice(4),period,index);
      else if(data.startsWith('move:')) moveActivity(data.slice(5),period,index);
    };
    $('cancelPlacement').onclick=()=>{state.pendingActivity='';save();renderPlanner();};
    $('previousPeriod').onclick=()=>{
      if(state.activePeriodIndex>0){state.activePeriodIndex--;editingDurationId='';save();renderPlanner();}
    };
    $('nextPeriod').onclick=()=>{
      if(state.activePeriodIndex<periods.length-1) state.activePeriodIndex++;
      else { editingDurationId=''; go('rever-dia.html'); return; }
      editingDurationId='';save();renderPlanner();
    };
    save();
  }

  function addActivity(activityId,period,index) {
    const activity=activities().find(item=>item.id===activityId);
    if(!activity)return;
    const entry={id:`piece-${state.nextId++}`,activityId,name:activity.name,image:activity.image,icon:activity.icon,period,duration:''};
    state.placements.push(entry);
    const order=state.order[period]||(state.order[period]=[]);
    order.splice(Math.max(0,Math.min(index,order.length)),0,`activity:${entry.id}`);
    state.pendingActivity=''; save(); renderPlanner();
    if (activityId === 'outra') { entry.other = true; openOtherNameDialog(entry.id); }
  }
  // Caixa para dar nome a "Outra atividade". Escrever é opcional: "Sem nome" guarda "Outra atividade".
  function openOtherNameDialog(id) {
    const entry = placement(id); if (!entry) return;
    document.querySelector('.other-dialog')?.remove();
    const overlay = document.createElement('div');
    overlay.className = 'other-dialog';
    overlay.innerHTML = `<div class="other-dialog-box" role="dialog" aria-modal="true" aria-labelledby="otherDialogTitle">
      <img src="../img/outra.svg" alt="" class="other-dialog-icon">
      <h2 id="otherDialogTitle">Como se chama esta atividade?</h2>
      <p class="other-dialog-hint">Podes escrever ou carregar no microfone do teclado para dizer. Também podes pedir ajuda.</p>
      <input id="otherName" type="text" maxlength="40" autocomplete="off" value="${esc(entry.customName||'')}" aria-label="Nome da atividade">
      <div class="other-dialog-actions"><button type="button" class="v2-back" data-other="skip">Sem nome</button><button type="button" class="v2-next" data-other="save">Guardar</button></div>
    </div>`;
    document.body.appendChild(overlay);
    const input = overlay.querySelector('#otherName');
    const close = value => {
      const name = (value || '').trim().replace(/\s+/g,' ').slice(0,40);
      entry.customName = name;
      entry.name = name || 'Outra atividade';
      overlay.remove(); save(); renderPlanner();
    };
    overlay.querySelector('[data-other="save"]').onclick = () => close(input.value);
    overlay.querySelector('[data-other="skip"]').onclick = () => close('');
    input.onkeydown = event => { if (event.key === 'Enter') close(input.value); if (event.key === 'Escape') close(''); };
    setTimeout(() => input.focus(), 50);
  }
  function moveActivity(id,period,index) {
    const entry=placement(id); if(!entry)return;
    const oldPeriod=entry.period;
    state.order[oldPeriod]=state.order[oldPeriod].filter(key=>key!==`activity:${id}`);
    entry.period=period;
    const order=state.order[period]||(state.order[period]=[]);
    order.splice(Math.max(0,Math.min(index,order.length)),0,`activity:${id}`);
    save(); renderPlanner();
  }

  function summaryMarkup() {
    const monitoring = state.answers.monitoring || {};
    const changed = monitoring.confirmed ? monitoring : null;
    const deferredKey = changed?.choice === 'later' ? changed.activityKey : '';
    const status = { continue:'Continua', next:'Por acabar', help:'Com ajuda' }[changed?.choice] || '';
    const activity = changed && periods.flatMap(period => itemsFor(period.id)).find(item => item.key === changed.activityKey);
    const changedPeriod = changed && periods.find(period => itemsFor(period.id).some(item => item.key === changed.activityKey));
    const periodsMarkup = periods.map(period=>{
      const items=itemsFor(period.id).filter(item=>item.key!==deferredKey);
      const selectedIndex=items.findIndex(item=>item.key===changed?.activityKey);
      return `<section class="mini-period" style="--period:${period.color}"><strong>${iconMarkup(period.icon,'period-icon')} ${esc(period.name)}</strong>${items.map((item,index)=>{
        const itemStatus=changed?.activityKey===item.key?status
          :changed?.choice==='continue'&&period.id===changedPeriod?.id&&index>selectedIndex?'Depois'
          :changed?.choice==='next'&&period.id===changedPeriod?.id&&index===selectedIndex+1?'Segue agora':'';
        return `<div class="summary-piece">${item.kind==='meal'?iconMarkup(item.icon,'meal-icon')+' ':item.image?`<img src="${esc(item.image)}" alt=""> `:''}${esc(item.name)}${item.duration?` · ${esc(item.duration)}`:''}${itemStatus?` · ${itemStatus}`:''}</div>`;
      }).join('')}</section>`;
    }).join('');
    const deferredMarkup = activity && deferredKey
      ? `<section class="mini-period" style="--period:#f4f0fc"><strong>✦ Mais tarde</strong><div class="summary-piece">${activity.image?`<img src="${esc(activity.image)}" alt="">`:activity.kind==='meal'?iconMarkup(activity.icon,'meal-icon')+' ':''}${esc(activity.name)}${activity.duration?` · ${esc(activity.duration)}`:''}</div></section>`
      : '';
    return periodsMarkup + deferredMarkup;
  }
  function monitoringPage() {
    const MAX_SCENARIOS = 3;
    const exampleScenarios = [...document.querySelectorAll('[data-monitoring-scenario]')].map(element => ({
      id:element.dataset.monitoringScenario,
      scheduleActivityId:element.dataset.scheduleActivity || '',
      name:element.querySelector('span')?.textContent.trim() || '',
      image:element.querySelector('img')?.getAttribute('src') || '',
      fromSchedule:false
    }));
    // Usa as atividades que a pessoa pôs no horário. Só usa os exemplos do HTML se faltarem atividades.
    const seenNames = new Set();
    const placedItems = periods.flatMap(period => itemsFor(period.id)).filter(item => item.kind === 'activity')
      .filter(item => { const key = item.name.toLowerCase(); if (seenNames.has(key)) return false; seenNames.add(key); return true; });
    const pickSpread = (list,count) => list.length <= count ? list : Array.from({length:count},(_,i) => list[Math.round(i*(list.length-1)/(count-1))]);
    const ownScenarios = pickSpread(placedItems,MAX_SCENARIOS).map(item => ({
      id:`placed-${item.id}`, itemKey:item.key, scheduleActivityId:item.activityId, name:item.name, image:item.image || '', fromSchedule:true
    }));
    const usedActivities = new Set(ownScenarios.map(item => item.scheduleActivityId));
    const usedNames = new Set(ownScenarios.map(item => item.name.toLowerCase()));
    const scenarios = [...ownScenarios, ...exampleScenarios.filter(item => !usedActivities.has(item.scheduleActivityId) && !usedNames.has(item.name.toLowerCase()))].slice(0,MAX_SCENARIOS);
    const answer = state.answers.monitoring || (state.answers.monitoring = {});
    answer.responses = (Array.isArray(answer.responses) ? answer.responses : []).filter(response => scenarios.some(scenario => scenario.id === response.id));
    delete answer.editIndex;
    let index = Math.max(0,Math.min(answer.currentScenarioIndex || 0,scenarios.length-1));
    const choicePanel = $('monitoringChoices');
    const choices = [...document.querySelectorAll('[data-monitoring-choice]')];
    const sleepActivity = schedule => schedule.find(item => item.key === 'meal:sleep') || { key:'meal:sleep', kind:'meal', name:'Dormir', icon:{ image:'../img/dormir.png', text:'' } };
    const outcomeFor = (choice,nextActivity) => {
      const nextIsSleep = nextActivity?.key === 'meal:sleep' || nextActivity?.name?.toLowerCase() === 'dormir';
      if (choice === 'continue') return `Assim ficas com menos tempo para ${nextActivity.name.toLocaleLowerCase('pt-PT')}.`;
      if (choice === 'next') return nextIsSleep ? 'Se parares agora, a seguir vais dormir.' : 'Passas para a próxima atividade.';
      if (choice === 'later') return 'Deixas esta atividade para mais tarde.';
      return 'Pedes ajuda para acabar esta atividade.';
    };
    const responseFor = scenario => answer.responses.find(response => response.id === scenario.id);
    const nextActivityFor = (scenario,scenarioIndex) => {
      const schedule = periods.flatMap(period => itemsFor(period.id));
      const currentIndex = scenario.itemKey ? schedule.findIndex(item => item.key === scenario.itemKey) : schedule.findIndex(item => item.kind === 'activity' && item.activityId === scenario.scheduleActivityId);
      if (currentIndex >= 0) {
        // a próxima atividade tem de ser diferente da atual (salta repetições da mesma atividade)
        const current = schedule[currentIndex];
        const next = schedule.slice(currentIndex+1).find(item => item.name !== current.name);
        return next || sleepActivity(schedule);
      }
      const followingScenario = scenarios[scenarioIndex+1];
      return followingScenario ? { name:followingScenario.name, image:followingScenario.image } : sleepActivity(schedule);
    };
    const renderSelection = () => {
      const scenario = scenarios[index];
      let response = responseFor(scenario);
      if (!response) {
        response = { id:scenario.id, activity:scenario.name, image:scenario.image, fromSchedule:scenario.fromSchedule, presentedAt:Date.now(), history:[] };
        answer.responses.push(response);
        save();
      }
      const nextActivity = nextActivityFor(scenario,index);
      const nextActivityName = nextActivity.name;
      const nextImage = nextActivity.image || (nextActivity.kind === 'meal' ? nextActivity.icon?.image : '');
      const showAlert = Boolean(response?.choice);
      const outcome = response.choice ? outcomeFor(response.choice,nextActivity) : '';
      if (response.nextActivity !== nextActivityName || response.outcome !== outcome) {
        response.nextActivity = nextActivityName;
        response.outcome = outcome;
        save();
      }
      $('monitoringScenarioCount').innerHTML = `${scenarios.map((_,i)=>`<span class="v2-dot${i<index?' done':i===index?' now':''}"></span>`).join('')}<span class="v2-sr">Situação ${index+1} de ${scenarios.length}</span>`;
      $('monitoringActivity').innerHTML = `${scenario.image ? `<img src="${esc(scenario.image)}" alt="">` : '<span aria-hidden="true">✦</span>'}<span>${esc(scenario.name)}</span>`;
      $('monitoringScenarioPrompt').innerHTML = `<span class="monitoring-next-activity">${nextImage ? `<img src="${esc(nextImage)}" alt="">` : ''}<strong>${esc(nextActivityName)}</strong></span>`;
      choices.forEach(button => button.setAttribute('aria-pressed',String(button.dataset.monitoringChoice === response?.choice)));
      $('monitoringConsequence').innerHTML = showAlert ? `<span>${esc(outcome)}</span>` : '';
      if ($('monitoringStory')) $('monitoringStory').dataset.choice = response?.choice || '';
      $('monitoringConsequence').hidden = !showAlert;
      choicePanel.setAttribute('aria-label',`O que queres fazer na situação ${index+1}?`);
      $('backToDay').disabled = index === 0;
      $('continueMonitoring').textContent = 'Continuar →';
      $('continueMonitoring').disabled = !response?.choice;
    };
    choices.forEach(button => {
      button.onclick = () => {
        const scenario = scenarios[index];
        let response = responseFor(scenario);
        const now = Date.now();
        if (!response) {
          response = { id:scenario.id, activity:scenario.name, image:scenario.image, fromSchedule:scenario.fromSchedule, presentedAt:now, history:[] };
          answer.responses.push(response);
        }
        if (!response.firstChoice) {
          response.firstChoice = button.dataset.monitoringChoice;
          response.firstChoiceLabel = (button.querySelector('span:last-child')?.textContent || button.textContent).trim();
        } else if (response.choice && response.choice !== button.dataset.monitoringChoice) {
          response.history = response.history || [];
          response.history.push({ choice:response.choice, label:response.label, changedAt:now });
        }
        response.choice = button.dataset.monitoringChoice;
        response.label = (button.querySelector('span:last-child')?.textContent || button.textContent).trim();
        response.outcome = outcomeFor(response.choice,nextActivityFor(scenario,index));
        response.responseTimeMs = response.responseTimeMs || Math.max(0,now-response.presentedAt);
        answer.confirmed = false;
        save();
        renderSelection();
      };
    });
    renderSelection();
    if ($('monitoringSpeak')) {
      const canSpeak = typeof window.SpeechSynthesisUtterance === 'function' && 'speechSynthesis' in window;
      if (!canSpeak) $('monitoringSpeak').hidden = true;
      $('monitoringSpeak').onclick = () => {
        if (!canSpeak) return;
        window.speechSynthesis.cancel();
        const scenario = scenarios[index];
        const nextName = nextActivityFor(scenario,index).name;
        const options = choices.map(button => (button.querySelector('span:last-child')?.textContent || '').trim());
        const text = `Ficaste sem tempo para ${scenario.name}. A próxima atividade é ${nextName}. O que queres fazer? ${options.slice(0,-1).join(', ')} ou ${options[options.length-1]}.`;
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'pt-PT'; utterance.rate = 0.9;
        const voices = window.speechSynthesis.getVoices();
        utterance.voice = voices.find(voice => voice.lang.toLowerCase() === 'pt-pt') || voices.find(voice => voice.lang.toLowerCase().startsWith('pt')) || null;
        window.speechSynthesis.speak(utterance);
      };
    }
    $('continueMonitoring').onclick = () => {
      if (!responseFor(scenarios[index])?.choice) return;
      if (index < scenarios.length-1) {
        index += 1;
        answer.currentScenarioIndex = index;
        save();
        renderSelection();
      } else {
        answer.confirmed = true;
        delete answer.editIndex;
        answer.currentScenarioIndex = 0;
        save();
        go('autonomy.html');
      }
    };
    $('backToDay').onclick = () => {
      if (index <= 0) return;
      index -= 1;
      answer.currentScenarioIndex = index;
      save();
      renderSelection();
    };
  }
  function themePage() {
    if ($('miniSchedule')) $('miniSchedule').innerHTML=summaryMarkup();
    const theme=document.body.dataset.theme;
    let saved=state.answers[theme]||{};
    const requiredGroups=theme==='autonomy'?['usual','timing','preferred']
      :theme==='competence'?['usual','support','preferred']:['usual','preferred'];
    const isComplete=answers=>requiredGroups.every(kind=>Boolean(answers?.[kind]));
    // Perguntas "Em que atividades?": as opções são as atividades do horário da própria pessoa (sem repetir) + "Não sei".
    document.querySelectorAll('[data-dynamic="schedule"]').forEach(group=>{
      const seen=new Set();
      const items=periods.flatMap(period=>itemsFor(period.id)).filter(item=>{const key=item.name.toLowerCase();if(seen.has(key))return false;seen.add(key);return true;});
      group.innerHTML=items.map(item=>`<button type="button" class="answer-choice" data-answer="${esc(item.name)}" data-img="${esc(item.kind==='meal'?(item.icon?.image||''):(item.image||''))}" aria-pressed="false">${esc(item.name)}</button>`).join('')
        +'<button type="button" class="answer-choice" data-answer="Não sei" aria-pressed="false">Não sei</button>';
    });
    const conversationPanels=[...document.querySelectorAll('[data-conversation-step]')];
    const answerThemeForGroup=group=>group?.dataset.answerTheme||theme;
    const answerForGroup=group=>state.answers[answerThemeForGroup(group)]?.[group?.dataset.group]||'';
    const panelGroup=panel=>panel?.querySelector('[data-group]');
    const isActive=panel=>{
      const parentGroup=panel?.dataset.followupOf; if(!parentGroup)return true;
      const parent=conversationPanels.find(item=>panelGroup(item)?.dataset.group===parentGroup);
      return Boolean(parent)&&answerForGroup(panelGroup(parent))===(panel.dataset.followupWhen||'Sim');
    };
    const nextActiveIndex=start=>conversationPanels.findIndex((panel,index)=>index>=start&&isActive(panel));
    const previousActiveIndex=start=>{for(let i=start;i>=0;i--)if(isActive(conversationPanels[i]))return i;return -1;};
    const isConversationComplete=()=>conversationPanels.filter(isActive).every(panel=>{
      const group=panel.querySelector('[data-group]');
      return Boolean(group&&answerForGroup(group));
    });
    const firstUnansweredIndex=(start=0)=>conversationPanels.findIndex((panel,index)=>index>=start&&isActive(panel)&&!answerForGroup(panel.querySelector('[data-group]')));
    const isCoreConversation=theme==='autonomy'||theme==='competence';
    // autonomia: 3 perguntas + 1 de controlo; competência e relações: 6 perguntas + 1 de controlo
    const stepOffset=theme==='competence'?4:0;
    const totalConversationSteps=isCoreConversation?11:conversationPanels.length;
    const resumeLastAutonomyItem=theme==='autonomy'&&new URLSearchParams(location.search).get('resume')==='last';
    let conversationIndex=theme==='autonomy'?(resumeLastAutonomyItem?previousActiveIndex(conversationPanels.length-1):-1):theme==='competence'?(firstUnansweredIndex()<0?conversationPanels.length-1:firstUnansweredIndex()):0;
    let speakingButton=null;
    const speechSupported=typeof window.SpeechSynthesisUtterance==='function'&&'speechSynthesis' in window;
    const stopSpeaking=()=>{
      if(speechSupported)window.speechSynthesis.cancel();
      if(speakingButton){
        speakingButton.innerHTML='<span aria-hidden="true">🔊</span> Ouvir';
        speakingButton.setAttribute('aria-pressed','false');
        speakingButton.setAttribute('aria-label',speakingButton.dataset.idleLabel||'Ouvir');
        speakingButton=null;
      }
    };
    const speakOptions=options=>options.length<2?options[0]||'':options.length===2?`${options[0]} ou ${options[1]}`:`${options.slice(0,-1).join(', ')} ou ${options[options.length-1]}`;
    document.querySelectorAll('[data-speak]').forEach(button=>{
      button.dataset.idleLabel=button.getAttribute('aria-label')||'Ouvir';
      button.setAttribute('aria-pressed','false');
      if(!speechSupported){button.hidden=true;return;}
      button.onclick=()=>{
        if(speakingButton===button){stopSpeaking();return;}
        stopSpeaking();
        const panel=button.closest('.conversation-panel');
        const intro=button.closest('.friend-intro');
        const parts=[];
        const message=(panel||intro)?.querySelector('.friend-line:not(.friend-reply) .friend-bubble');
        const spoken=element=>{const copy=element.cloneNode(true);copy.querySelectorAll('[aria-hidden]').forEach(node=>node.remove());return copy.textContent.replace(/\s+/g,' ').trim();};
        if(message)parts.push(...[...message.querySelectorAll('p')].map(spoken).filter(Boolean));
        if(panel){
          const selected=panel.querySelector('.answer-choice[aria-pressed="true"]');
          if(selected){
            parts.push(`Tu disseste: ${spoken(selected)}.`);
            const friendReply=panel.querySelector('[data-friend-reply] .chat-bubble p');
            if(friendReply)parts.push(spoken(friendReply));
          } else {
            const group=panel.querySelector('[data-group]');
            const options=(group?orderedOptions(group):[...panel.querySelectorAll('.answer-choice')]).map(option=>option.textContent.trim());
            if(options.length)parts.push(`Podes escolher: ${speakOptions(options)}.`);
          }
        }
        const utterance=new SpeechSynthesisUtterance(parts.join(' '));
        utterance.lang='pt-PT';
        utterance.rate=0.9;
        const voices=window.speechSynthesis.getVoices();
        utterance.voice=voices.find(voice=>voice.lang.toLowerCase()==='pt-pt')||voices.find(voice=>voice.lang.toLowerCase().startsWith('pt'))||null;
        speakingButton=button;
        button.innerHTML='<span aria-hidden="true">⏹</span> Parar';
        button.setAttribute('aria-label','Parar a leitura');
        button.setAttribute('aria-pressed','true');
        utterance.onend=()=>{if(speakingButton===button)stopSpeaking();};
        utterance.onerror=()=>{if(speakingButton===button)stopSpeaking();};
        window.speechSynthesis.speak(utterance);
      };
    });
    const legacyAnswers=theme==='autonomy'
      ? {usual:{'Só eu':'Também sinto isso','Eu e mais alguém':'Também sinto isso','Alguém escolhe':'Não sinto isso','Não sei':'Depende / não sei'},preferred:{'Só eu':'Também gostava','Eu e mais alguém':'Também gostava','Alguém escolhe':'Não gostava','Não sei':'Depende / não sei'}}
      : theme==='competence'
        ? {usual:{'Muito fácil':'Também sinto isso','Fácil':'Também sinto isso','Difícil':'Não sinto isso','Muito difícil':'Não sinto isso','Não sei / depende':'Depende / não sei'}}
        : {};
    let migrated=false;
    Object.entries(legacyAnswers).forEach(([kind,values])=>{
      if (values[saved[kind]]) { saved[kind]=values[saved[kind]]; migrated=true; }
    });
    document.querySelectorAll('[data-group]').forEach(group=>{
      const kind=group.dataset.group;
      const groupAnswers=state.answers[answerThemeForGroup(group)]||{};
      if (groupAnswers[kind]&&!String(groupAnswers[kind]).split(' | ').every(value=>Array.from(group.querySelectorAll('[data-answer]')).some(button=>button.dataset.answer===value))) {
        delete groupAnswers[kind];
        migrated=true;
      }
    });
    if (migrated) { state.answers[theme]=saved; save(); }
    // Imagens simples para as respostas sim / não / não sei. As outras respostas ficam só com texto.
    // Desenhos para as respostas curtas. As respostas sem desenho ficam só com texto.
    const ANSWER_ICONS={"yes": "<circle cx=\"24\" cy=\"24\" r=\"22\" fill=\"#d9f1e3\"/><path d=\"M14 25l7 7 14-15\" fill=\"none\" stroke=\"#2f8a57\" stroke-width=\"5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>", "no": "<circle cx=\"24\" cy=\"24\" r=\"22\" fill=\"#fde3dd\"/><path d=\"M16 16l16 16M32 16 16 32\" stroke=\"#c4503d\" stroke-width=\"5\" stroke-linecap=\"round\"/>", "maybe": "<circle cx=\"24\" cy=\"24\" r=\"22\" fill=\"#ece6f7\"/><path d=\"M18 18c0-4 3-7 7-7s7 3 7 7c0 5-7 6-7 11\" fill=\"none\" stroke=\"#5a4a8a\" stroke-width=\"4.5\" stroke-linecap=\"round\"/><circle cx=\"25\" cy=\"36\" r=\"2.8\" fill=\"#5a4a8a\"/>", "me": "<circle cx=\"24\" cy=\"15\" r=\"6.5\" fill=\"#eab68c\" stroke=\"#1d3566\" stroke-width=\"2.5\"/><path d=\"M13 42v-9c0-6 4-10 10-10h2c6 0 10 4 10 10v9\" fill=\"#3aa99d\" stroke=\"#1d3566\" stroke-width=\"2.5\" stroke-linejoin=\"round\"/>", "other": "<circle cx=\"24\" cy=\"15\" r=\"6.5\" fill=\"#eab68c\" stroke=\"#1d3566\" stroke-width=\"2.5\"/><path d=\"M13 42v-9c0-6 4-10 10-10h2c6 0 10 4 10 10v9\" fill=\"#9b86c9\" stroke=\"#1d3566\" stroke-width=\"2.5\" stroke-linejoin=\"round\"/>", "together": "<circle cx=\"15\" cy=\"15\" r=\"6.5\" fill=\"#eab68c\" stroke=\"#1d3566\" stroke-width=\"2.5\"/><path d=\"M4 42v-9c0-6 4-10 10-10h2c6 0 10 4 10 10v9\" fill=\"#3aa99d\" stroke=\"#1d3566\" stroke-width=\"2.5\" stroke-linejoin=\"round\"/><circle cx=\"33\" cy=\"15\" r=\"6.5\" fill=\"#eab68c\" stroke=\"#1d3566\" stroke-width=\"2.5\"/><path d=\"M22 42v-9c0-6 4-10 10-10h2c6 0 10 4 10 10v9\" fill=\"#9b86c9\" stroke=\"#1d3566\" stroke-width=\"2.5\" stroke-linejoin=\"round\"/>"};
    const ANSWER_IMAGES={'telemóvel':'telemovel.svg','tablet':'tablet.svg','computador':'computador.svg','relógio inteligente':'relogio-inteligente.svg','coluna que fala':'coluna.svg','nenhum':'nenhum.svg','eu':'eu.png','a minha família':'familia.svg','os técnicos':'tecnico.svg','em casa':'casa.svg','no centro':'centro.svg','no trabalho':'trabalho.svg','na rua / transportes':'rua.svg','a falar':'falar.svg','a escrever':'escrever.svg','carregando em imagens':'actividades.png','relógio / telemóvel':'relogio.svg','horário / calendário':'Tasktime.png','alarme / temporizador':'temporizador.svg','lista com imagens':'actividades.png','ajuda de alguém':'nos.png','nada / não sei':'naosei.png','só eu':'eu.png','sozinho/a':'eu.png','com outras pessoas':'nos.png','das duas formas':'eu.png+nos.png','eu escolho':'eu.png','sem ajuda':'eu.png','juntos':'nos.png','com alguém':'nos.png','tenho ajuda':'nos.png','as duas':'nos.png','a outra pessoa':'outro.png','não sei':'naosei.png','escolher a roupa':'roupa.png','preparar a roupa':'roupa.png','vestir-me':'vestir.png'};
    const answerIcon=label=>{
      const text=label.trim().toLowerCase();
      if(text==='sim')return `<span class="answer-icon icon-yes" aria-hidden="true"><svg viewBox="0 0 48 48">${ANSWER_ICONS.yes}</svg></span>`;
      if(text==='não')return `<span class="answer-icon icon-no" aria-hidden="true"><svg viewBox="0 0 48 48">${ANSWER_ICONS.no}</svg></span>`;
      const image=ANSWER_IMAGES[text]||(/não sei|depende/.test(text)?'naosei.png':'');
      return image?`<span class="answer-icon answer-image${image.includes('+')?' answer-image-pair':''}" aria-hidden="true">${image.split('+').map(file=>`<img src="../img/${file}" alt="">`).join('')}</span>`:'';
    };
    // Baralha as respostas uma vez por pessoa (o "Não sei" fica sempre no fim) e guarda a ordem mostrada.
    const isUnsure=value=>/não sei|depende/i.test(value);
    const isMulti=group=>group?.dataset.multi==='true';
    const selectedValues=group=>{const value=answerForGroup(group);return value?value.split(' | '):[];};
    const orderedOptions=group=>{
      const options=[...group.querySelectorAll('[data-answer]')];
      if(group.dataset.fixedOrder==='true')return options;
      const key=`${answerThemeForGroup(group)}.${group.dataset.group}`;
      state.answerOrders=state.answerOrders||{};
      let order=state.answerOrders[key];
      const values=options.map(option=>option.dataset.answer);
      if(!Array.isArray(order)||order.length!==values.length||!order.every(value=>values.includes(value))){
        const main=values.filter(value=>!isUnsure(value)), last=values.filter(isUnsure);
        for(let i=main.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[main[i],main[j]]=[main[j],main[i]];}
        order=[...main,...last];
        state.answerOrders[key]=order; save();
      }
      return order.map(value=>options.find(option=>option.dataset.answer===value));
    };
    let advanceTimer=0;
    // Tempo de resposta e mudanças de ideia por pergunta: shownAt (apareceu), firstAt/firstAnswer (1.º toque), changes (mudou a resposta / tirou uma opção).
    const metaFor=group=>{state.answerMeta=state.answerMeta||{};const key=`${answerThemeForGroup(group)}.${group.dataset.group}`;return state.answerMeta[key]=state.answerMeta[key]||{changes:0};};
    const noteAnswer=(group,value,isChange)=>{const meta=metaFor(group),now=Date.now();if(!meta.firstAt){meta.firstAt=now;meta.firstAnswer=value;meta.responseTimeMs=meta.shownAt?Math.max(0,now-meta.shownAt):null;}else if(isChange)meta.changes=(meta.changes||0)+1;meta.lastAt=now;};
    const renderConversation=()=>{
      if(!conversationPanels.length)return;
      stopSpeaking();
      conversationPanels.forEach(panel=>{
        if(isActive(panel))return;
        const group=panelGroup(panel), answerTheme=answerThemeForGroup(group);
        if(group&&state.answers[answerTheme]?.[group.dataset.group]){delete state.answers[answerTheme][group.dataset.group];save();}
      });
      const intro=$('friendIntro');
      if(intro)intro.hidden=conversationIndex>=0;
      conversationPanels.forEach((panel,index)=>{
        panel.hidden=index!==conversationIndex;
        const kind=panel.querySelector('[data-group]')?.dataset.group;
        const reply=panel.querySelector('[data-participant-reply]');
        const friendReply=panel.querySelector('[data-friend-reply]');
        const selected=kind?answerForGroup(panel.querySelector('[data-group]')):'';
        if(reply){reply.hidden=!selected;if(selected)reply.querySelector('p').textContent=selected;}
        if(friendReply)friendReply.hidden=!(isCoreConversation&&index===conversationPanels.length-1&&isConversationComplete()&&conversationIndex===conversationPanels.length-1);
      });
      const finished=isConversationComplete()&&conversationIndex===conversationPanels.length-1;
      const activePanel=conversationPanels[conversationIndex];
      const activeGroup=activePanel?.querySelector('[data-group]');
      if(activeGroup){const meta=metaFor(activeGroup);if(!meta.shownAt){meta.shownAt=Date.now();save();}}
      const answerDock=$('conversationAnswerDock');
      const answers=$('conversationAnswers');
      if(answerDock&&answers){
        answerDock.hidden=conversationIndex<0||!activeGroup;
        answers.innerHTML=answerDock.hidden?'':orderedOptions(activeGroup).map(option=>{const label=option.textContent.trim();const icon=option.dataset.img?`<span class="answer-icon answer-image" aria-hidden="true"><img src="${esc(option.dataset.img)}" alt=""></span>`:answerIcon(label);return `<button type="button" class="answer-choice${icon?' has-icon':''}" data-conversation-answer="${esc(option.dataset.answer)}" aria-pressed="${String(selectedValues(activeGroup).includes(option.dataset.answer))}">${icon}<span>${esc(label)}</span></button>`;}).join('');
        answers.dataset.count=activeGroup?String(activeGroup.querySelectorAll('[data-answer]').length):'0';
      }
      $('themeProgress').hidden=conversationIndex<0;
      // as perguntas de seguimento não contam como um passo novo
      const stepNumber=stepOffset+Math.max(1,conversationPanels.slice(0,conversationIndex+1).filter(panel=>!panel.dataset.followupOf).length);
      $('themeProgress').innerHTML=`${Array.from({length:totalConversationSteps},(_,i)=>`<span class="v2-dot${i<stepNumber-1?' done':i===stepNumber-1?' now':''}"></span>`).join('')}<span class="v2-sr">${stepNumber} de ${totalConversationSteps}</span>`;
      $('back').textContent=conversationIndex>0?'← Resposta anterior':conversationIndex===0?(theme==='autonomy'?'← Apresentação':'← Voltar'):'← Voltar';
      $('continue').textContent=conversationIndex<0?'Vamos!':'Continuar →';
      // "Continuar" está sempre visível nas perguntas; só fica ativo depois de a pessoa responder.
      const answeredHere=Boolean(activeGroup)&&Boolean(answerForGroup(activeGroup));
      $('continue').hidden=false;
      $('continue').disabled=conversationIndex>=0&&!finished&&!answeredHere;
      if(conversationIndex>=0){
        const thread=document.querySelector('.conversation-items');
        requestAnimationFrame(()=>{if(thread)thread.scrollTop=thread.scrollHeight;});
      }
    };
    document.querySelectorAll('[data-group]').forEach(group=>{
      const kind=group.dataset.group;
      if(conversationPanels.length)group.hidden=true;
      group.querySelectorAll('[data-answer]').forEach(button=>{
        button.setAttribute('aria-pressed',String(answerForGroup(group)===button.dataset.answer));
        button.onclick=()=>{
          if(conversationPanels.length)return;
          state.answers[theme]=state.answers[theme]||{};
          saved=state.answers[theme];
          state.answers[theme][kind]=button.dataset.answer;
          group.querySelectorAll('[data-answer]').forEach(option=>option.setAttribute('aria-pressed',String(option===button)));
          const friend=group.closest('.question-panel,.conversation-panel');
          if (friend?.querySelector('.friend-avatar')) {
            friend.classList.remove('friend-reacts');
            requestAnimationFrame(()=>friend.classList.add('friend-reacts'));
            window.setTimeout(()=>friend.classList.remove('friend-reacts'),480);
          }
          const reply=friend?.querySelector('[data-participant-reply]');
          if(reply){reply.querySelector('p').textContent=button.dataset.answer;reply.hidden=false;}
          const count=requiredGroups.filter(required=>Boolean(state.answers[theme][required])).length;
          if(conversationPanels.length)renderConversation();
          else {
            if($('themeProgress'))$('themeProgress').textContent=`Respondeste a ${count} de ${requiredGroups.length} itens.`;
            $('continue').disabled=!isComplete(state.answers[theme]);
          }
          save();
        };
      });
    });
    if(conversationPanels.length&&$('conversationAnswers')){
      $('conversationAnswers').onclick=event=>{
        const button=event.target.closest('[data-conversation-answer]');
        const panel=conversationPanels[conversationIndex];
        const group=panel?.querySelector('[data-group]');
        if(!button||!group)return;
        const answerTheme=answerThemeForGroup(group);
        state.answers[answerTheme]=state.answers[answerTheme]||{};
        if(isMulti(group)){
          // várias respostas: carregar liga/desliga; "Nada / não sei" fica sozinho
          const value=button.dataset.conversationAnswer;
          const exclusive=/não sei|^nada|^nenhum/i.test(value);
          let values=selectedValues(group);
          noteAnswer(group,value,values.includes(value));
          values=values.includes(value)?values.filter(item=>item!==value):exclusive?[value]:[...values.filter(item=>!/não sei|^nada|^nenhum/i.test(item)),value];
          const order=[...group.querySelectorAll('[data-answer]')].map(option=>option.dataset.answer);
          values.sort((a,b)=>order.indexOf(a)-order.indexOf(b));
          state.answers[answerTheme][group.dataset.group]=values.join(' | ');
          if(!values.length)delete state.answers[answerTheme][group.dataset.group];
          save(); renderConversation(); return;
        }
        const previous=state.answers[answerTheme][group.dataset.group]||'';
        noteAnswer(group,button.dataset.conversationAnswer,Boolean(previous)&&previous!==button.dataset.conversationAnswer);
        state.answers[answerTheme][group.dataset.group]=button.dataset.conversationAnswer;
        group.querySelectorAll('[data-answer]').forEach(option=>option.setAttribute('aria-pressed',String(option.dataset.answer===button.dataset.conversationAnswer)));
        panel.classList.remove('friend-reacts');
        requestAnimationFrame(()=>panel.classList.add('friend-reacts'));
        window.setTimeout(()=>panel.classList.remove('friend-reacts'),480);
        $('conversationAnswers').querySelectorAll('[data-conversation-answer]').forEach(option=>option.setAttribute('aria-pressed',String(option===button)));
        save();
        // Já não avança sozinho: a pessoa vê a resposta, pode mudar de ideia, e carrega em "Continuar".
        renderConversation();
      };
    }
    const next={autonomy:'competence.html',competence:'fimdesemana.html',weekend:'ferramentas.html',relatedness:'ferramentas.html',tools:'concluido.html'}[theme];
    if(conversationPanels.length)renderConversation();
    else {
      const initialCount=requiredGroups.filter(required=>Boolean(saved[required])).length;
      if($('themeProgress'))$('themeProgress').textContent=`Respondeste a ${initialCount} de ${requiredGroups.length} itens.`;
      $('continue').disabled=!isComplete(saved);
    }
    $('continue').onclick=()=>{
      stopSpeaking();
      if(conversationPanels.length){
        if(conversationIndex<0){const nextItem=firstUnansweredIndex();conversationIndex=nextItem<0?conversationPanels.length-1:nextItem;renderConversation();return;}
        const currentGroup=conversationPanels[conversationIndex]?.querySelector('[data-group]');
        window.clearTimeout(advanceTimer);
        if(!answerForGroup(currentGroup))return;
        const following=nextActiveIndex(conversationIndex+1);
        if(following>=0){conversationIndex=following;renderConversation();return;}
        if(isConversationComplete())go(next);
        else{const missing=firstUnansweredIndex();if(missing>=0){conversationIndex=missing;renderConversation();}}
      } else go(next);
    };
    if($('skip'))$('skip').onclick=()=>{stopSpeaking();state.answers[theme]={skipped:true};go(next);};
    $('back').onclick=()=>{
      stopSpeaking();
      window.clearTimeout(advanceTimer);
      if(conversationPanels.length&&conversationIndex>0){conversationIndex=Math.max(0,previousActiveIndex(conversationIndex-1));renderConversation();return;}
      if(conversationPanels.length&&theme==='autonomy'&&conversationIndex===0){conversationIndex=-1;renderConversation();return;}
      if(conversationPanels.length&&theme==='competence'&&conversationIndex===0){go('autonomy.html?resume=last');return;}
      go(theme==='autonomy'?'monitorizacao.html':({competence:'autonomy.html',relatedness:'competence.html',weekend:'competence.html',tools:'fimdesemana.html'}[theme]));
    };
  }
  function reviewPage() {
    $('reviewSchedule').innerHTML=summaryMarkup();
    const names={monitoring:'Ajuste perante um imprevisto',autonomy:'Autonomia',competence:'Competência',relatedness:'Relações e planos com outras pessoas',weekend:'Fim de semana',tools:'Ferramentas'};
    const itemNames={autonomy:{usual:'Atividades que escolho',timing:'Quando faço',preferred:'Mais escolhas'},competence:{usual:'Consigo fazer',support:'Ajuda que tenho',preferred:'Ajuda que me seria útil'},relatedness:{company:'Atividades com outras pessoas',sharedPlanning:'Combinar a hora',takingPart:'Participar na decisão',usual:'Ajuda que recebo',preferred:'Apoio que prefiro'},weekend:{different:'O fim de semana é diferente',activities:'O que faço ao fim de semana',whoChooses:'Quem escolhe ao fim de semana'},tools:{timeGivers:'Quem me avisa que está na hora',usual:'O que uso',preferred:'O que gostava de usar'}};
    $('reviewAnswers').innerHTML=Object.entries(state.answers).map(([theme,answers])=>{
      const response=answers.skipped?'Tema passado':theme==='monitoring'&&Array.isArray(answers.responses)
        ? answers.responses.map(item=>`${esc(item.activity)}: ${esc(item.label || '—')}`).join(' · ')
        : answers.choice?esc(answers.label||answers.choice):Object.entries(answers).filter(([key,value])=>key!=='skipped'&&typeof value==='string').map(([key,value])=>`${esc(itemNames[theme]?.[key]||key)}: ${esc(value)}`).join(' · ');
      return `<section class="review-answer"><h3>${names[theme]||esc(theme)}</h3><p>${response}</p></section>`;
    }).join('');
    $('back').onclick=()=>go('ferramentas.html');
    $('confirm').onclick=()=>go('concluido.html');
  }
  function daySummaryPage() {
    $('daySummary').innerHTML = daySummaryMarkup();
    $('daySummary').onclick = event => {
      const editButton = event.target.closest('[data-edit-period]');
      if (!editButton) return;
      state.activePeriodIndex = Number(editButton.dataset.editPeriod);
      save();
      go('horario.html');
    };
    $('backToPlanner').onclick = () => go('horario.html');
    $('continueFromReview').onclick = () => go('monitorizacao.html');
    save();
  }
  function pausePage() {
    $('backToSchedule').onclick=()=>go('rever-dia.html');
    $('continueAfterPause').onclick=()=>go('monitorizacao.html');
  }
  const page=document.body.dataset.page;
  if(page==='setup'){
    const s0=state.setup||{};
    $('setupCode').value=s0.participantCode||''; $('setupGroup').value=s0.group||''; $('setupFacilitator').value=s0.facilitator||''; $('setupPlace').value=s0.place||''; $('setupDevice').value=s0.device||'';
    let forceCode='';
    const showCheck=(html,kind)=>{const box=$('setupCheck');box.innerHTML=html;box.className='setup-check '+(kind||'');box.hidden=!html;};
    $('setupCode').oninput=()=>{forceCode='';showCheck('');};
    $('setupForm').onsubmit=async event=>{
      event.preventDefault();
      const norm=window.OMT?.normCode||(v=>String(v||'').trim().toUpperCase().replace(/\s+/g,''));
      const code=norm($('setupCode').value);
      $('setupCode').value=code;
      if(!code){$('setupError').hidden=false;$('setupCode').focus();return;}
      $('setupError').hidden=true;
      // o código tem de ser único: primeiro neste computador, depois no Google Sheets (outros computadores)
      if(window.OMT?.codeUsedHere(code,state.sessionId)){showCheck(`O código <b>${esc(code)}</b> já foi usado neste computador. Cada participante tem de ter um código diferente. (Se é a mesma pessoa a repetir, apaga primeiro a sessão antiga na Área da equipa.)`,'bad');$('setupCode').focus();return;}
      if(forceCode!==code&&window.OMT?.sendingOn()){
        const submit=$('setupForm').querySelector('[type=submit]');submit.disabled=true;showCheck('A confirmar no Google Sheets…','');
        const used=await window.OMT.codeUsedInSheets(code);submit.disabled=false;
        if(used===true){showCheck(`O código <b>${esc(code)}</b> já existe no Google Sheets (foi usado noutro computador). Escolhe outro código.`,'bad');$('setupCode').focus();return;}
        if(used===null){forceCode=code;showCheck(`Não foi possível confirmar no Google Sheets (sem internet?). Confirma que <b>${esc(code)}</b> não foi usado noutro computador e carrega outra vez em "Começar" para usar mesmo assim.`,'warn');return;}
        showCheck('');
      }
      state.setup={participantCode:code,group:$('setupGroup').value.trim(),facilitator:$('setupFacilitator').value.trim(),place:$('setupPlace').value,device:$('setupDevice').value};
      save(); writeRecord({}); go('../fase1.html');
    };
  }
  if(page==='assent'){
    if(!state.setup?.participantCode){location.replace('preparar.html');return;}
    const speakAssent=()=>{try{const t=[...document.querySelectorAll('#assentAsk p')].map(p=>{const c=p.cloneNode(true);c.querySelectorAll('[aria-hidden]').forEach(n=>n.remove());return c.textContent.trim();}).join(' ')+' Sim, quero. Ou: agora não.';window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='pt-PT';u.rate=.9;const v=speechSynthesis.getVoices();u.voice=v.find(x=>x.lang.toLowerCase()==='pt-pt')||v.find(x=>x.lang.toLowerCase().startsWith('pt'))||null;speechSynthesis.speak(u);}catch{}};
    if(!('speechSynthesis' in window))$('assentSpeak').hidden=true; else $('assentSpeak').onclick=speakAssent;
    $('assentChoices').onclick=event=>{
      const b=event.target.closest('[data-assent]'); if(!b)return;
      state.assent={answer:b.dataset.assent,at:new Date().toISOString()}; save(); writeRecord({});
      if(b.dataset.assent==='sim'){go('horario.html');return;}
      $('assentAsk').hidden=true; $('assentChoices').hidden=true; $('assentNo').hidden=false; $('assentTeam').hidden=false;
      writeRecord({completed:false, finishedAt:new Date().toISOString()});
      window.OMT?.send(state.sessionId);
    };
  }
  // Botão "Pausa" sempre visível. O profissional decide quando fazer pausa; volta-se ao mesmo sítio.
  const PAUSE_PAGES={horario:'horario','day-summary':'rever o dia',monitoring:'imprevisto',theme:document.body.dataset.theme==='tools'?'ferramentas':document.body.dataset.theme==='weekend'?'fim de semana':'conversa com o Alex'};
  if(PAUSE_PAGES[page]){
    const pauseButton=document.createElement('button');
    pauseButton.type='button'; pauseButton.className='pause-fab';
    pauseButton.innerHTML='<span class="pause-fab-icon" aria-hidden="true"></span>Pausa';
    document.body.appendChild(pauseButton);
    document.body.classList.add('has-pause');
    pauseButton.onclick=()=>{
      try{window.speechSynthesis?.cancel();}catch{}
      const started=Date.now();
      const overlay=document.createElement('div');
      overlay.className='pause-overlay';
      overlay.innerHTML=`<div class="pause-overlay-box" role="dialog" aria-modal="true" aria-labelledby="pauseTitle"><img src="../img/amigo.svg" alt="" class="pause-overlay-avatar"><h1 id="pauseTitle">Vamos fazer uma pausa.</h1><p>Descansa um pouco.</p><p>Quando estiveres pronto/a, continuamos.</p><button type="button" class="v2-next" id="pauseResume">Estou pronto/a →</button><button type="button" class="v2-back" id="pauseStop">Quero parar o jogo</button></div>`;
      document.body.appendChild(overlay);
      const resume=overlay.querySelector('#pauseResume');
      setTimeout(()=>resume.focus(),50);
      resume.onclick=()=>{
        state.pauses=state.pauses||[];
        state.pauses.push({screen:PAUSE_PAGES[page],startedAt:new Date(started).toISOString(),seconds:Math.round((Date.now()-started)/1000)});
        save(); overlay.remove(); pauseButton.focus();
      };
      overlay.querySelector('#pauseStop').onclick=()=>{
        state.pauses=state.pauses||[];
        state.pauses.push({screen:PAUSE_PAGES[page],startedAt:new Date(started).toISOString(),seconds:Math.round((Date.now()-started)/1000)});
        state.stoppedAt={screen:PAUSE_PAGES[page],at:new Date().toISOString()};
        save(); go('concluido.html');
      };
    };
  }
  if(page==='horario')renderPlanner();
  if(page==='monitoring')monitoringPage();
  if(page==='theme')themePage();
  if(page==='review')reviewPage();
  if(page==='day-summary')daySummaryPage();
  if(page==='pause')pausePage();
  if(page==='finish'){
    writeRecord({completed:!state.stoppedAt, finishedAt:new Date().toISOString()});
    // envia para o Google Sheets (se estiver configurado); se falhar, fica pendente na Área da equipa
    window.OMT?.send(state.sessionId);
    if($('reviewSchedule'))$('reviewSchedule').innerHTML=summaryMarkup();
    $('restart').onclick=()=>{try{sessionStorage.removeItem(KEY);sessionStorage.removeItem(PERIODS_KEY);}catch{}location.href='../fase1.html';};
  }
})();
