'use strict';
const $ = id => document.getElementById(id), KEY = 'tm-codesign-records-v2', CTX = 'tm-codesign-context-v2';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
}[c]));
const shapes = {
  bag: '<path d="M37 36V26q23-28 46 0v10" fill="none"/><rect x="24" y="30" width="72" height="78" rx="23" fill="#31aee1"/><path d="M30 55h60v13H30" fill="#14365e"/><rect x="37" y="72" width="46" height="25" rx="9" fill="#ffd268"/><path d="M29 46v47M91 46v47" fill="none"/>',
  bottle: '<rect x="47" y="10" width="26" height="13" rx="4" fill="#9a70e8"/><path d="M46 23h28v16q14 10 14 24v35q0 12-12 12H44q-12 0-12-12V63q0-14 14-24Z" fill="#82dcf0"/><path d="M33 68q27-15 54 0v29q0 11-12 11H45q-12 0-12-11Z" fill="#259cd3"/><path d="M44 44v14" stroke="white"/>',
  book: '<rect x="24" y="16" width="74" height="91" rx="8" fill="#b893f5"/><path d="M39 16v91"/><rect x="49" y="35" width="36" height="24" rx="5" fill="#ffe08c"/><path d="M50 77h32M50 88h23" stroke="white"/>',
  box: '<rect x="14" y="43" width="92" height="59" rx="12" fill="#ffcf69"/><rect x="12" y="34" width="96" height="19" rx="7" fill="#f49a53"/><rect x="47" y="48" width="26" height="14" rx="3" fill="#a590ec"/><path d="M43 33V23q17-13 34 0v10" fill="none"/>',
  shirt: '<path d="m40 21-25 14 12 27 14-7v50h39V55l14 7 13-27-27-14q-20 19-40 0Z" fill="#a88ae9"/><path d="M48 25q12 13 24 0" fill="none"/>',
  trousers: '<path d="M34 14h51l5 94H64l-5-57-5 57H28Z" fill="#35b2df"/><path d="M35 28h48M59 28v22" fill="none"/>',
  shoes: '<path d="M17 49h28l10 26 42 8q13 2 13 18H15V58Z" fill="#ffd369"/><path d="M15 101h95M47 65l15-4M51 76l15-4" fill="none"/>',
  plate: '<circle cx="60" cy="60" r="43" fill="#b4e7eb"/><circle cx="60" cy="60" r="29" fill="white"/><path d="M7 25v69M113 25v69"/>',
  toast: '<path d="M31 43Q9 13 40 12h41q30 1 9 31v61H31Z" fill="#e8a05c"/><path d="M40 44Q25 24 45 24h31q20 0 7 20v48H40Z" fill="#ffe1a1"/>',
  cup: '<path d="M82 40h10q29 25-8 40" fill="none"/><path d="M20 30h64v54q-3 22-32 22T20 84Z" fill="#a68ae6"/><path d="M34 11v11M53 8v14M71 11v11" stroke="#5998b6"/>',
  clock: '<rect x="48" y="6" width="24" height="13" rx="3" fill="#a8def0"/><circle cx="60" cy="65" r="44" fill="#a680ed"/><circle cx="60" cy="65" r="33" fill="white"/><path d="M60 40v25l19 10" fill="none"/><path d="m27 19-9 10M94 20l10 10"/>',
  steps: '<rect x="12" y="13" width="27" height="27" rx="8" fill="#ffcf65"/><rect x="12" y="49" width="27" height="27" rx="8" fill="#35b1e4"/><rect x="12" y="85" width="27" height="27" rx="8" fill="#a27ced"/><path d="M49 27h57M49 63h57M49 99h57" stroke="#168cb6" stroke-width="12"/>',
  change: '<path d="M20 47q6-37 62-23l13 7-13 15" fill="none" stroke="#24b6c5" stroke-width="12"/><path d="M100 77q-6 37-62 23L25 93l13-15" fill="none" stroke="#45ba6c" stroke-width="12"/>',
  help: '<path d="M22 30q38-35 76 0v45q-10 14-50 10L29 105V82q-10-5-10-15Z" fill="#f3b5d8"/><path d="M49 39q25-12 25 6 0 10-14 13v7M60 75v2" fill="none"/>'
};
function art(name) {
  return `<svg viewBox="0 0 120 120" aria-hidden="true" fill="none" stroke="#25265e" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">${shapes[name] || shapes.bag}</svg>`;
}
const activities = {
  bag: {
    name: 'Preparar a mochila',
    steps: [
      [
        'book',
        'Colocar o caderno'
      ],
      [
        'bottle',
        'Colocar a garrafa'
      ],
      [
        'box',
        'Colocar o lanche'
      ]
    ]
  },
  dress: {
    name: 'Vestir-me',
    steps: [
      [
        'shirt',
        'Vestir a camisola'
      ],
      [
        'trousers',
        'Vestir as calças'
      ],
      [
        'shoes',
        'Calçar os sapatos'
      ]
    ]
  },
  breakfast: {
    name: 'Preparar o pequeno-almoço',
    steps: [
      [
        'plate',
        'Colocar o prato'
      ],
      [
        'toast',
        'Preparar a torrada'
      ],
      [
        'cup',
        'Preparar a bebida'
      ]
    ]
  }
};
const cards = {
  order: {
    title: 'Ordenar passos no início',
    icon: 'steps',
    desc: 'Vamos escolher por onde começar.'
  },
  time: {
    title: 'Mostrar quanto tempo falta',
    icon: 'clock',
    desc: 'Vamos experimentar formas de ver o tempo disponível.'
  },
  reminder: {
    title: 'Lembrar-me de começar',
    icon: 'clock',
    desc: 'Como gostaria de receber um lembrete?'
  },
  next: {
    title: 'Ir mostrando o próximo passo',
    icon: 'bag',
    desc: 'Vamos experimentar um passo de cada vez.'
  },
  progress: {
    title: 'Mostrar o que fiz e o que falta',
    icon: 'steps',
    desc: 'Pode marcar o que já fez e voltar atrás.'
  },
  change: {
    title: 'Ajudar a mudar o plano',
    icon: 'change',
    desc: 'Vamos imaginar que alguma coisa mudou.'
  },
  duration: {
    title: 'Mostrar quanto tempo demora',
    icon: 'clock',
    desc: 'Como gostaria de ver uma estimativa de tempo?'
  },
  other: {
    title: 'Outra ajuda',
    icon: 'help',
    desc: 'Pode contar ou mostrar outra ideia à equipa.'
  }
};
let context = null, route = '', choice = null, state = {}, tested = new Set(), timer = null, remaining = 20, running = false, last = 0, raf = 0;
try {
  context = JSON.parse(localStorage.getItem(CTX));
  if (!context?.session || !activities[context.activity])
    context = null;
} catch { }
function readRows() {
  const rows = JSON.parse(localStorage.getItem(KEY) || '[]');
  if (!Array.isArray(rows))
    throw Error();
  return rows;
}
function halt() {
  running = false;
  cancelAnimationFrame(raf);
  if (timer)
    clearTimeout(timer);
  timer = null;
  if ('speechSynthesis' in window)
    speechSynthesis.cancel();
}
function urlFor(key) {
  const u = new URL(location.href);
  u.search = '';
  u.hash = '';
  u.searchParams.set('card', key);
  return u.href;
}
function navigate(key) {
  history.pushState({}, '', urlFor(key));
  render();
}
function activity() {
  return activities[context.activity];
}
function setup() {
  halt();
  $('main').innerHTML = `<section class="panel setup"><div class="largeart">${art('bag')}</div><p class="eyebrow">Preparação · equipa</p><h1>Vamos experimentar a nossa IA.</h1><p>Prepare o participante e a atividade. Depois, abra a ligação do cartão escolhido.</p><form id="setupForm"><label>Código do participante<input id="participant" required pattern="[A-Za-z0-9_-]{2,40}" maxlength="40" placeholder="Ex.: C01-P03" autocomplete="off" value="${esc(context?.participant || '')}"></label><p class="small">Use um código, sem nomes.</p><label>Atividade de exemplo<select id="activity">${Object.entries(activities).map(([k, v]) => `<option value="${k}" ${context?.activity === k ? 'selected' : ''}>${v.name}</option>`).join('')}</select></label><p class="notice">Exemplos preparados para experimentar. Os passos e os tempos não são recomendações pessoais.</p><button class="primary" type="submit">Começar →</button><p id="message" role="status"></p></form></section>`;
  $('setupForm').onsubmit = e => {
    e.preventDefault();
    const p = $('participant').value.trim();
    const same = context?.participant === p;
    const next = {
      participant: p,
      activity: $('activity').value,
      session: same ? context.session : crypto.randomUUID(),
      started: same ? context.started : new Date().toISOString()
    };
    try {
      localStorage.setItem(CTX, JSON.stringify(next));
      context = next;
      render();
    } catch {
      $('message').textContent = 'Não foi possível guardar a preparação neste navegador. Peça ajuda à equipa.';
    }
  };
}
function hero() {
  return `<div class="hero"><div class="heroart">${art(cards[route].icon)}</div><div><p class="eyebrow">Experimentar a ajuda</p><h1>${cards[route].title}</h1><span class="activity">${activity().name}</span></div></div><p>${cards[route].desc}</p>`;
}
function options(items, selected, attr = 'pick') {
  return `<div class="options">${items.map(([v, t]) => `<button data-${attr}="${v}" aria-pressed="${v === selected}">${t}</button>`).join('')}</div>`;
}
function decision(items) {
  return `<section class="decision"><h2>O que prefere?</h2>${options([
    ...items,
    [
      'none',
      'Não quero esta ajuda'
    ],
    [
      'unsure',
      'Ainda não sei'
    ]
  ], null, 'choice')}<button id="save" class="primary" disabled>Guardar escolha</button><p id="saved" role="status"></p></section>`;
}
function stepsList(order = state.order, editable = false, check = false) {
  return `<ol class="steps">${order.map((idx, pos) => {
    const [icon, label] = activity().steps[idx];
    return `<li class="step ${state.done?.includes(idx) ? 'done' : ''}"><span class="num">${pos + 1}</span>${art(icon)}<b>${label}</b>${editable ? `<div class="arrows"><button data-up="${pos}" aria-label="Mover ${label.toLowerCase()} para cima" ${pos === 0 ? 'disabled' : ''}>↑</button><button data-down="${pos}" aria-label="Mover ${label.toLowerCase()} para baixo" ${pos === order.length - 1 ? 'disabled' : ''}>↓</button></div>` : ''}${check ? `<button data-done="${idx}" aria-pressed="${state.done.includes(idx)}">${state.done.includes(idx) ? '✓ Feito · desfazer' : 'Marcar feito'}</button>` : ''}</li>`;
  }).join('')}</ol>`;
}
function render() {
  halt();
  route = new URL(location.href).searchParams.get('card') || '';
  choice = null;
  tested = new Set();
  state = {
    order: [
      0,
      1,
      2
    ],
    done: [],
    step: 0,
    visual: 'circle',
    reminder: 'image',
    estimate: 'blocks',
    plan: 'keep'
  };
  remaining = 20;
  $('notes').value = '';
  $('support').selectedIndex = 0;
  if (!context) {
    setup();
    return;
  }
  if (!cards[route]) {
    $('main').innerHTML = `<section class="panel wait">${art('help')}<p class="eyebrow">Tudo pronto</p><h1>Vamos escolher um cartão.</h1><p>A equipa pode abrir a demonstração do cartão escolhido.</p><p class="activity">${activity().name}</p><p class="small">Ainda não abriu nenhuma demonstração.</p></section>`;
    return;
  }
  let html = '';
  switch (route) {
    case 'order': html = `<section class="stage green"><h2>A ordem dos passos</h2><p>Use as setas para mudar a ordem.</p><div id="stepList">${stepsList(state.order, true)}</div><button id="suggest">Experimentar uma proposta</button><p id="feedback" role="status"></p></section>` + decision([
      [
        'own',
        'Quero ordenar'
      ],
      [
        'suggest',
        'Quero uma proposta que posso mudar'
      ]
    ]);
      break;
    case 'time': html = `<section class="stage"><p class="notice">Exemplo de 20 segundos. É o tempo disponível, não uma previsão de quando acaba a atividade.</p>${options([
      [
        'circle',
        '◕ Círculo'
      ],
      [
        'bar',
        '▰ Barra'
      ],
      [
        'blocks',
        '▥ Blocos'
      ]
    ], state.visual)}<div class="timer" id="timerVisual" aria-hidden="true"></div><p class="status" id="timerStatus" role="status">Pronto para experimentar.</p><div class="actions"><button id="play" class="primary">Experimentar</button><button id="pause" disabled>Pausar</button><button id="reset">Recomeçar</button></div><p class="small">A parte preenchida mostra o tempo que ainda tem. O fim do tempo não marca a tarefa como feita.</p></section>` + decision([
      [
        'circle',
        'Círculo'
      ],
      [
        'bar',
        'Barra'
      ],
      [
        'blocks',
        'Blocos'
      ]
    ]);
      break;
    case 'reminder': html = `<section class="stage blue">${options([
      [
        'image',
        '▣ Imagem e texto'
      ],
      [
        'voice',
        '♫ Voz'
      ],
      [
        'sound',
        '♪ Som e imagem'
      ]
    ], state.reminder)}<button id="remind" class="primary">Experimentar lembrete</button><p class="small">O exemplo aparece em 3 segundos. Pode cancelar.</p><button id="cancelReminder">Cancelar / parar som</button><div id="reminderOutput" role="status"></div><div id="reminderActions" class="actions" hidden><button data-response="Começar">Começar</button><button data-response="Mais tarde">Mais tarde</button><button data-response="Agora não">Agora não</button></div><p id="feedback" role="status"></p></section>` + decision([
      [
        'image',
        'Imagem e texto'
      ],
      [
        'voice',
        'Voz'
      ],
      [
        'sound',
        'Som e imagem'
      ]
    ]);
      break;
    case 'next': html = `<section class="stage blue"><div id="currentStep"></div><div class="actions"><button id="prev">← Voltar</button><button id="advance" class="primary">Já fiz · próximo →</button><button id="repeat">Ouvir novamente</button><button id="help">Preciso de ajuda</button></div><p id="feedback" role="status"></p></section>` + decision([
      [
        'one',
        'Um passo de cada vez'
      ],
      [
        'all',
        'Prefiro ver todos os passos'
      ]
    ]);
      break;
    case 'progress': html = `<section class="stage green"><h2>O que já fiz?</h2><div id="stepList">${stepsList(state.order, false, true)}</div><p id="feedback" role="status">Ainda não marcou nenhum passo.</p></section>` + decision([
      [
        'mark',
        'Quero marcar os passos feitos'
      ],
      [
        'ask',
        'Prefiro que a aplicação me pergunte'
      ]
    ]);
      break;
    case 'change': html = `<section class="stage green"><p class="notice"><b>E se… faltar uma coisa?</b><br>Imagine que não pode fazer o primeiro passo agora.</p><h2>O que quer fazer?</h2>${options([
      [
        'keep',
        'Manter o plano'
      ],
      [
        'reorder',
        'Mudar a ordem'
      ],
      [
        'later',
        'Deixar o primeiro passo para depois'
      ],
      [
        'person',
        'Falar com uma pessoa'
      ]
    ], null)}<div id="planPreview" class="preview" hidden></div><button id="confirmPlan" hidden class="primary">Quero esta mudança</button><p id="feedback" role="status"></p></section>` + decision([
      [
        'proposal',
        'Quero sugestões e decidir'
      ],
      [
        'together',
        'Quero mudar com uma pessoa'
      ],
      [
        'myself',
        'Quero mudar sem ajuda da IA'
      ]
    ]);
      break;
    case 'duration': html = `<section class="stage"><p class="notice">Vamos imaginar que a atividade demora cerca de <b>5 minutos</b>. É um valor inventado para este exemplo.</p>${options([
      [
        'blocks',
        'Blocos de tempo'
      ],
      [
        'number',
        'Número e palavras'
      ],
      [
        'voice',
        'Ouvir a duração'
      ]
    ], state.estimate)}<div id="estimate"></div><button id="listenEstimate">Ouvir este exemplo</button><h3>Para si, como seria?</h3>${options([
      [
        'more',
        'Preciso de mais tempo'
      ],
      [
        'same',
        'Este tempo parece suficiente'
      ],
      [
        'less',
        'Preciso de menos tempo'
      ],
      [
        'unknown',
        'Não sei'
      ]
    ], null, 'estimateanswer')}<p id="feedback" role="status"></p></section>` + decision([
      [
        'blocks',
        'Blocos de tempo'
      ],
      [
        'number',
        'Número e palavras'
      ],
      [
        'voice',
        'Ouvir a duração'
      ]
    ]);
      break;
    case 'other': html = `<section class="stage"><h2>Que outra ajuda gostaria de ter?</h2><p>Pode falar, apontar ou mostrar. A equipa pode escrever a sua ideia.</p><label>A minha ideia<textarea id="idea" maxlength="1000" placeholder="Escrever é opcional"></textarea></label></section>` + decision([
      [
        'idea',
        'Quero guardar esta ideia'
      ]
    ]);
  }
  $('main').innerHTML = hero() + html;
  bind();
  if (route === 'time')
    drawTimer();
  if (route === 'next')
    drawStep();
  if (route === 'duration')
    drawEstimate();
  window.scrollTo(0, 0);
}
function bind() {
  document.querySelectorAll('[data-choice]').forEach(b => b.onclick = () => {
    choice = b.dataset.choice;
    document.querySelectorAll('[data-choice]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    $('save').disabled = false;
    $('saved').textContent = 'Carregue em Guardar escolha para confirmar.';
  });
  document.querySelectorAll('[data-pick]').forEach(b => b.onclick = () => {
    document.querySelectorAll('[data-pick]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    const val = b.dataset.pick;
    if (route === 'time') {
      halt();
      remaining = 20;
      state.visual = val;
      drawTimer();
      $('timerStatus').textContent = 'Pronto para experimentar.';
      $('play').disabled = false;
      $('pause').disabled = true;
    }
    if (route === 'reminder') {
      halt();
      state.reminder = val;
      $('reminderOutput').textContent = '';
      $('reminderActions').hidden = true;
    }
    if (route === 'duration') {
      state.estimate = val;
      tested.add(val);
      drawEstimate();
    }
    if (route === 'change') {
      state.plan = val;
      state.confirmed = false;
      tested.add(val);
      $('feedback').textContent = '';
      $('planPreview').hidden = false;
      $('confirmPlan').hidden = [
        'keep',
        'person'
      ].includes(val);
      $('planPreview').innerHTML = val === 'keep' ? 'O plano mantém-se.' : val === 'person' ? 'Pode pedir ajuda a uma pessoa de confiança. Esta demonstração não contacta ninguém.' : `<b>Proposta — ainda não aplicada</b>${stepsList(val === 'reorder' ? [
        1,
        0,
        2
      ] : [
        1,
        2,
        0
      ])}`;
    }
  });
  $('save').onclick = save;
  if (route === 'order') {
    bindOrder();
    $('suggest').onclick = () => {
      state.order = [
        1,
        0,
        2
      ];
      tested.add('proposal');
      $('stepList').innerHTML = stepsList(state.order, true);
      $('feedback').textContent = 'Esta é uma proposta. Pode mudá-la com as setas.';
      bindOrder();
    };
  }
  if (route === 'time') {
    $('play').onclick = () => {
      if (remaining === 0)
        remaining = 20;
      tested.add(state.visual);
      running = true;
      last = performance.now();
      $('play').disabled = true;
      $('pause').disabled = false;
      $('timerStatus').textContent = 'O tempo está a passar.';
      raf = requestAnimationFrame(tick);
    };
    $('pause').onclick = () => {
      halt();
      $('play').disabled = false;
      $('pause').disabled = true;
      $('timerStatus').textContent = 'Em pausa.';
    };
    $('reset').onclick = () => {
      halt();
      remaining = 20;
      drawTimer();
      $('play').disabled = false;
      $('pause').disabled = true;
      $('timerStatus').textContent = 'Pronto para experimentar.';
    };
  }
  if (route === 'reminder') {
    $('remind').onclick = () => {
      halt();
      tested.add(state.reminder);
      if (state.reminder === 'sound')
        prepareAudio();
      $('reminderOutput').textContent = 'O lembrete vai aparecer…';
      $('reminderActions').hidden = true;
      timer = setTimeout(() => {
        $('reminderOutput').innerHTML = `<div class="task">${art('clock')}<div class="bubble">Está na hora de ${activity().name.toLowerCase()}.</div></div>`;
        $('reminderActions').hidden = false;
        if (state.reminder === 'voice')
          speak('Está na hora de ' + activity().name.toLowerCase(), $('feedback'));
        if (state.reminder === 'sound')
          beep();
      }, 3000);
    };
    $('cancelReminder').onclick = () => {
      halt();
      $('reminderOutput').textContent = 'Lembrete parado.';
      $('reminderActions').hidden = true;
    };
    document.querySelectorAll('[data-response]').forEach(b => b.onclick = () => {
      state.response = b.dataset.response;
      $('feedback').textContent = b.dataset.response === 'Mais tarde' ? 'Escolheu receber mais tarde. Não foi criado um aviso real.' : 'Escolheu: ' + b.dataset.response + '.';
    });
  }
  if (route === 'next') {
    $('advance').onclick = () => {
      tested.add('next');
      state.step = Math.min(activity().steps.length, state.step + 1);
      drawStep();
    };
    $('prev').onclick = () => {
      state.step = Math.max(0, state.step - 1);
      drawStep();
    };
    $('repeat').onclick = () => speak(activity().steps[Math.min(state.step, 2)][1], $('feedback'));
    $('help').onclick = () => {
      $('feedback').textContent = 'Pode pedir à pessoa que acompanha a sessão para explicar este passo.';
      tested.add('help');
    };
  }
  if (route === 'progress')
    bindProgress();
  if (route === 'change')
    $('confirmPlan').onclick = () => {
      state.confirmed = true;
      $('planPreview').querySelector('b').textContent = 'Plano escolhido para este exemplo';
      $('confirmPlan').hidden = true;
      $('feedback').textContent = 'Mudança confirmada neste exemplo. Pode escolher outra opção.';
    };
  if (route === 'duration') {
    $('listenEstimate').onclick = () => {
      tested.add(state.estimate);
      speak('Neste exemplo, a atividade demora cerca de cinco minutos. Para si, pode ser diferente.', $('feedback'));
    };
    document.querySelectorAll('[data-estimateanswer]').forEach(b => b.onclick = () => {
      state.durationAnswer = b.dataset.estimateanswer;
      document.querySelectorAll('[data-estimateanswer]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      $('feedback').textContent = 'Resposta selecionada. A sua duração real não foi medida.';
    });
  }
}
function bindOrder() {
  [
    'up',
    'down'
  ].forEach(dir => document.querySelectorAll('[data-' + dir + ']').forEach(b => b.onclick = () => {
    const p = Number(b.dataset[dir]), q = p + (dir === 'up' ? -1 : 1);
    [
      state.order[p],
      state.order[q]
    ] = [
        state.order[q],
        state.order[p]
      ];
    tested.add('reorder');
    $('stepList').innerHTML = stepsList(state.order, true);
    bindOrder();
    $('feedback').textContent = 'Ordem alterada.';
  }));
}
function bindProgress() {
  document.querySelectorAll('[data-done]').forEach(b => b.onclick = () => {
    const idx = Number(b.dataset.done);
    state.done = state.done.includes(idx) ? state.done.filter(v => v !== idx) : [
      ...state.done,
      idx
    ];
    tested.add('mark');
    $('stepList').innerHTML = stepsList(state.order, false, true);
    $('feedback').textContent = `Marcou ${state.done.length} de 3 passos. Pode desfazer qualquer marcação.`;
    bindProgress();
  });
}
function drawStep() {
  const end = state.step === 3;
  const [icon, label] = activity().steps[Math.min(state.step, 2)];
  $('currentStep').innerHTML = end ? '<div class="bubble">Marcou todos os passos como feitos.</div>' : `<p class="eyebrow">Passo ${state.step + 1} de 3</p><div class="task">${art(icon)}<h3>${label}</h3></div>`;
  $('advance').disabled = end;
  $('prev').disabled = state.step === 0;
  $('repeat').disabled = end;
  $('feedback').textContent = '';
}
function drawTimer() {
  const r = Math.max(0, remaining / 20);
  $('timerVisual').innerHTML = state.visual === 'circle' ? `<div class="dial" style="--angle:${r * 360}deg"></div>` : state.visual === 'bar' ? `<div class="timebar"><div class="timefill" style="--pct:${r * 100}%"></div></div>` : `<div class="timeblocks">${Array.from({
    length: 10
  }, (_, i) => `<span class="timeblock ${i < Math.ceil(r * 10) ? 'on' : ''}"></span>`).join('')}</div>`;
}
function tick(now) {
  if (!running)
    return;
  remaining = Math.max(0, remaining - (now - last) / 1000);
  last = now;
  drawTimer();
  if (!remaining) {
    halt();
    $('play').disabled = false;
    $('pause').disabled = true;
    $('timerStatus').textContent = 'O tempo do exemplo terminou.';
  } else
    raf = requestAnimationFrame(tick);
}
function drawEstimate() {
  $('estimate').innerHTML = state.estimate === 'blocks' ? '<div class="duration">' + Array.from({
    length: 5
  }, () => '<span>1</span>').join('') + '</div><p>Cada bloco representa 1 minuto. Aqui são 5 minutos.</p>' : state.estimate === 'number' ? '<div class="bubble">Cerca de 5 minutos</div>' : '<div class="bubble">Carregue em “Ouvir este exemplo”.</div>';
}
function speak(text, target) {
  if (!('speechSynthesis' in window)) {
    target.textContent = 'Voz indisponível neste navegador. A equipa pode ler o exemplo.';
    return;
  }
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'pt-PT';
  u.rate = .85;
  const v = speechSynthesis.getVoices().find(v => v.lang === 'pt-PT');
  if (v)
    u.voice = v;
  u.onerror = () => {
    target.textContent = 'Não foi possível reproduzir a voz. A equipa pode ler o exemplo.';
  };
  speechSynthesis.speak(u);
}
let audio;
function prepareAudio() {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    audio.resume().catch(() => { });
  } catch { }
}
function beep() {
  if (!audio)
    return;
  const o = audio.createOscillator(), g = audio.createGain();
  o.connect(g);
  g.connect(audio.destination);
  o.frequency.value = 520;
  g.gain.setValueAtTime(.08, audio.currentTime);
  g.gain.exponentialRampToValueAtTime(.001, audio.currentTime + .4);
  o.start();
  o.stop(audio.currentTime + .4);
}
function save() {
  if (!choice || !context)
    return;
  halt();
  if (route === 'time') {
    $('timerStatus').textContent = 'Demonstração parada.';
    $('play').disabled = false;
    $('pause').disabled = true;
  }
  try {
    const rows = readRows(), key = context.session + ':' + context.activity + ':' + route, entry = {
      key,
      participant: context.participant,
      session: context.session,
      activity: activity().name,
      card: route,
      card_title: cards[route].title,
      choice,
      choice_label: document.querySelector('[data-choice="' + choice + '"]').textContent,
      explored: [
        ...tested
      ],
      configuration: JSON.stringify({
        ...state,
        idea: $('idea')?.value.trim() || ''
      }),
      support: $('support').value,
      notes: $('notes').value.trim(),
      saved_at: new Date().toISOString(),
      version: 2
    };
    const i = rows.findIndex(r => r.key === key);
    if (i >= 0)
      rows[i] = entry; else
      rows.push(entry);
    localStorage.setItem(KEY, JSON.stringify(rows));
    $('saved').className = 'saved';
    $('saved').textContent = '✓ Escolha guardada neste navegador. Pode mudar de ideia e guardar novamente.';
  } catch {
    $('saved').textContent = 'Não foi possível guardar. Mantenha a página aberta e peça ajuda à equipa.';
  }
}
function openTeam() {
  halt();
  if (route === 'time' && $('timerStatus')) {
    $('timerStatus').textContent = 'Em pausa.';
    $('play').disabled = false;
    $('pause').disabled = true;
  }
  $('team').hidden = false;
  $('teamContext').textContent = context ? context.participant + ' · ' + activity().name : 'Sem participante preparado.';
  $('menu').innerHTML = Object.entries(cards).map(([k, v]) => `<a class="cardlink" href="${esc(urlFor(k))}" data-card="${k}">${art(v.icon)}${v.title}</a>`).join('');
  document.querySelectorAll('[data-card]').forEach(a => a.onclick = e => {
    e.preventDefault();
    $('team').hidden = true;
    navigate(a.dataset.card);
  });
  try {
    $('recordCount').textContent = readRows().length + ' registo(s) de cartões guardado(s).';
  } catch {
    $('recordCount').textContent = 'Não foi possível ler os registos.';
  }
}
$('teamOpen').onclick = openTeam;
$('teamClose').onclick = () => {
  $('team').hidden = true;
};
$('editContext').onclick = () => {
  $('team').hidden = true;
  setup();
};
$('newPerson').onclick = () => {
  $('team').hidden = true;
  context = null;
  try {
    localStorage.removeItem(CTX);
  } catch { }
  setup();
};
function csvCell(v) {
  let s = Array.isArray(v) ? v.join(' | ') : String(v ?? '');
  if (/^[=+@\-\t\r]/.test(s))
    s = "'" + s;
  return '"' + s.replace(/"/g, '""') + '"';
}
$('export').onclick = () => {
  try {
    const rows = readRows();
    if (!rows.length) {
      $('teamStatus').textContent = 'Não há registos para exportar.';
      return;
    }
    const cols = Object.keys(rows[0]);
    const data = '\ufeff' + [
      cols,
      ...rows.map(r => cols.map(c => r[c]))
    ].map(r => r.map(csvCell).join(';')).join('\r\n');
    const u = URL.createObjectURL(new Blob([
      data
    ], {
      type: 'text/csv;charset=utf-8'
    }));
    const a = document.createElement('a');
    a.href = u;
    a.download = 'codesign-' + new Date().toISOString().slice(0, 10) + '.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(u), 10000);
  } catch {
    $('teamStatus').textContent = 'Não foi possível exportar.';
  }
};
window.addEventListener('popstate', render);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    halt();
    if (route === 'time' && $('timerStatus')) {
      $('timerStatus').textContent = 'Em pausa.';
      $('play').disabled = false;
      $('pause').disabled = true;
    }
  }
});
render();
