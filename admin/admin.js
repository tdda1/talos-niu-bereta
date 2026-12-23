/* Painel da Niu: edita os textos e a agenda da página.
   Os textos publicados são lidos do próprio index.html (elementos com data-campo); a agenda publicada, de js/dados.js.
   Salva só neste navegador (rascunho). A página aberta neste navegador mostra o rascunho, com uma faixa. */
(function () {
  var D = window.NIU_DADOS || { eventos: [] };
  var CHAVE = D.chave || 'niu-rascunho-v13';
  var GRUPOS = [
    ['Abertura', [['abertura-titulo', 'Frase grande', 2, 'Cada linha nova vira uma quebra de linha na página.'], ['abertura-texto', 'Texto abaixo da frase', 3]]],
    ['Sua história', [['historia-titulo', 'Título', 2], ['historia-fala', 'Sua frase em destaque', 3], ['historia-1', 'Parágrafo 1', 4], ['historia-2', 'Parágrafo 2', 4], ['historia-3', 'Parágrafo 3', 3]]],
    ['De reativa a intencional', [['reativa-titulo', 'Título do primeiro lado', 1], ['reativa-texto', 'Texto do primeiro lado', 3], ['intencional-titulo', 'Título do segundo lado', 1], ['intencional-texto', 'Texto do segundo lado', 3]]],
    ['Mentoria Mulher de Propósito', [['mentoria-1', 'Texto da mentoria', 4], ['mentoria-2', 'Quando volta', 2], ['mentoria-botao', 'Texto do botão', 1], ['mentoria-mensagem', 'Mensagem que chega no seu WhatsApp', 3, 'É o que a pessoa manda quando toca no botão.']]],
    ['Vídeos', [['video-1', 'Título do 1º vídeo', 1], ['video-2', 'Título do 2º vídeo', 1], ['video-3', 'Título do 3º vídeo', 1]]],
    ['Para caminhar juntas', [['jejum-texto', 'Jejum com Propósito', 2], ['despertar-texto', 'Despertar com Propósito', 2], ['livro-texto', 'Juntas Somos Mais Fortes', 2]]]
  ];

  var raiz = document.documentElement;
  var caixaTextos = document.getElementById('textos');
  var lista = document.getElementById('cartoes');
  var estadoEl = document.getElementById('estado');
  var btSalvar = document.getElementById('salvar');
  var btDescartar = document.getElementById('descartar');
  var tela = document.getElementById('tela');
  var caixa = document.getElementById('caixa');

  function copia(x) { return JSON.parse(JSON.stringify(x)); }
  var publicados = {};
  var textos = {}, eventos = copia(D.eventos || []), salvoEm = null, sujo = false, contador = 0;
  try {
    var r = JSON.parse(localStorage.getItem(CHAVE) || 'null');
    if (r && typeof r === 'object') {
      textos = r.textos || {};
      if (Array.isArray(r.eventos)) eventos = r.eventos;
      salvoEm = r.salvoEm || Date.now();
    }
  } catch (e) { /* sem rascunho */ }

  /* ---------- estado ---------- */
  function hora(t) { var d = new Date(t); return d.getHours() + 'h' + String(d.getMinutes()).padStart(2, '0'); }
  function mostrarEstado() {
    if (sujo) estadoEl.textContent = 'Há mudanças ainda não salvas';
    else if (salvoEm) estadoEl.textContent = 'Rascunho salvo às ' + hora(salvoEm);
    else estadoEl.textContent = 'Mostrando a versão publicada';
    btDescartar.hidden = !sujo && !salvoEm;
  }
  var irPara = null, ultimo = null;
  function mudou(alvo) { sujo = true; if (alvo) irPara = ultimo = alvo; mostrarEstado(); enviar(); }

  /* ---------- pré-visualização ---------- */
  function enviar() {
    if (!tela || !tela.contentWindow) return;
    try {
      tela.contentWindow.postMessage({ tipo: 'niu-dados', textos: textos, eventos: eventos, tema: raiz.dataset.tema, irPara: irPara }, location.origin);
      irPara = null;
    } catch (e) { /* a página ainda não abriu */ }
  }
  window.addEventListener('message', function (e) {
    if (e.origin !== location.origin) return;
    if (e.data && e.data.tipo === 'niu-pronta') enviar();
  });

  /* ---------- peças ---------- */
  function el(tag, attrs, filhos) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      var v = attrs[k];
      if (v == null || v === false) return;
      if (k === 'texto') n.textContent = v;
      else if (k === 'classe') n.className = v;
      else if (k.indexOf('on') === 0) n.addEventListener(k.slice(2), v);
      else if (k === 'value') n.value = v;
      else n.setAttribute(k, v === true ? '' : v);
    });
    (filhos || []).forEach(function (f) { if (f) n.appendChild(f); });
    return n;
  }
  function campo(rotulo, controle, ajuda) {
    var id = 'c' + (++contador);
    controle.id = id;
    var idAj = ajuda ? id + '-a' : null;
    if (idAj) controle.setAttribute('aria-describedby', idAj);
    return el('div', { classe: 'campo' }, [
      el('label', { for: id, texto: rotulo }),
      ajuda ? el('p', { classe: 'ajuda', id: idAj, texto: ajuda }) : null,
      controle
    ]);
  }

  /* ---------- textos ---------- */
  function lerPublicados(html) {
    var doc = new DOMParser().parseFromString(html, 'text/html');
    doc.querySelectorAll('[data-campo]').forEach(function (n) {
      var c = n.cloneNode(true);
      c.querySelectorAll('br').forEach(function (b) { b.replaceWith('\n'); });
      publicados[n.getAttribute('data-campo')] = c.textContent.replace(/[ \t]+/g, ' ').replace(/ ?\n ?/g, '\n').trim();
    });
    doc.querySelectorAll('[data-zap]').forEach(function (a) {
      try { publicados[a.getAttribute('data-zap')] = new URL(a.getAttribute('href')).searchParams.get('text') || ''; } catch (e) { /* nada */ }
    });
  }
  function montarTextos() {
    caixaTextos.textContent = '';
    GRUPOS.forEach(function (g) {
      var fs = el('section', { classe: 'grupo' }, [el('h2', { texto: g[0] })]);
      g[1].forEach(function (f) {
        var chave = f[0], linhas = f[2];
        var valor = typeof textos[chave] === 'string' ? textos[chave] : (publicados[chave] || '');
        var c = linhas > 1
          ? el('textarea', { rows: String(linhas), maxlength: '400' })
          : el('input', { type: 'text', maxlength: '80', autocomplete: 'off' });
        c.value = valor;
        c.setAttribute('data-chave', chave);
        c.addEventListener('input', function () { textos[chave] = this.value; mudou(chave); });
        c.addEventListener('focus', function () { irPara = chave; enviar(); });
        fs.appendChild(campo(f[1], c, f[3]));
      });
      caixaTextos.appendChild(fs);
    });
  }

  /* ---------- agenda ---------- */
  function situacao(ev) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ev.data || '');
    if (!String(ev.nome || '').trim()) return ['Sem nome: não aparece na página', false];
    if (!m) return ['Sem dia marcado: não aparece na página', false];
    var h = new Date(); h = new Date(h.getFullYear(), h.getMonth(), h.getDate());
    if (new Date(+m[1], +m[2] - 1, +m[3]) < h) return ['Já passou: não aparece na página', false];
    return ['Aparece na página', true];
  }
  function montarAgenda() {
    lista.textContent = '';
    if (!eventos.length) { lista.appendChild(el('li', { classe: 'vazio', texto: 'Nenhum encontro com dia marcado. A agenda fica fora da página.' })); return; }
    eventos.forEach(function (ev, i) {
      var nomeVisto = el('span', { classe: 'cartao-nome', texto: ev.nome || 'Encontro sem nome' });
      var sit = el('span', { classe: 'situacao', 'aria-live': 'polite' });
      function atualiza() { var s = situacao(ev); sit.textContent = s[0]; sit.className = 'situacao' + (s[1] ? ' vale' : ''); }
      atualiza();
      function liga(chave, alvo) { return function () { ev[chave] = this.value; if (chave === 'nome') nomeVisto.textContent = this.value || 'Encontro sem nome'; atualiza(); mudou(alvo || 'agenda'); }; }

      var inNome = el('input', { type: 'text', value: ev.nome || '', maxlength: '60', autocomplete: 'off', placeholder: 'Ex.: Despertar com Propósito', oninput: liga('nome') });
      var inData = el('input', { type: 'date', value: ev.data || '', onchange: liga('data'), oninput: liga('data') });
      var inHora = el('input', { type: 'time', value: ev.hora || '', onchange: liga('hora'), oninput: liga('hora') });
      var inLocal = el('input', { type: 'text', value: ev.local || '', maxlength: '80', placeholder: 'Ex.: Praia da Costa, Vila Velha', oninput: liga('local') });
      var inFrase = el('textarea', { rows: '2', maxlength: '160', oninput: liga('frase') }); inFrase.value = ev.frase || '';
      var inMsg = el('textarea', { rows: '3', maxlength: '300', oninput: liga('mensagem') }); inMsg.value = ev.mensagem || '';

      lista.appendChild(el('li', { classe: 'cartao' }, [
        el('div', { classe: 'cartao-topo' }, [nomeVisto, sit]),
        campo('Nome do encontro', inNome),
        el('div', { classe: 'dois' }, [campo('Dia', inData), campo('Horário (se quiser)', inHora)]),
        campo('Local (se quiser)', inLocal),
        campo('Frase curta (se quiser)', inFrase),
        campo('Mensagem do WhatsApp (se quiser um botão)', inMsg, 'Com mensagem, o encontro ganha o botão “Quero participar”. No máximo 2 encontros têm botão.'),
        el('div', { classe: 'cartao-acoes' }, [
          el('button', { type: 'button', classe: 'bt-texto', texto: 'Remover', 'aria-label': 'Remover ' + (ev.nome || 'encontro sem nome'), onclick: function () { remover(i); } })
        ])
      ]));
    });
  }
  function remover(i) {
    perguntar('Remover este encontro?', '“' + (eventos[i].nome || 'Encontro sem nome') + '” sai da agenda. Se mudar de ideia antes de salvar, toque em Descartar.', 'Remover', function () {
      eventos.splice(i, 1); montarAgenda(); mudou('agenda');
    });
  }

  /* ---------- caixa de pergunta ---------- */
  function perguntar(titulo, texto, sim, aoSim) {
    document.getElementById('caixa-titulo').textContent = titulo;
    document.getElementById('caixa-texto').textContent = texto;
    document.getElementById('caixa-sim').textContent = sim;
    if (caixa && caixa.showModal) {
      caixa.returnValue = '';
      caixa.onclose = function () { if (caixa.returnValue === 'sim') aoSim(); };
      caixa.showModal();
    } else if (window.confirm(titulo + '\n' + texto)) aoSim();
  }

  /* ---------- botões ---------- */
  document.getElementById('adicionar').addEventListener('click', function () {
    eventos.push({ nome: '', data: '', hora: '', local: '', frase: '', mensagem: '' });
    montarAgenda(); mudou('agenda');
    var ultimo = lista.lastElementChild;
    if (ultimo) { ultimo.scrollIntoView({ block: 'start' }); var n = ultimo.querySelector('input'); if (n) n.focus({ preventScroll: true }); }
  });

  btSalvar.addEventListener('click', function () {
    eventos = eventos.filter(function (e) { return String(e.nome || '').trim(); });
    var limpos = {};
    Object.keys(textos).forEach(function (k) { var v = String(textos[k] || '').trim(); if (v && v !== publicados[k]) limpos[k] = v; });
    textos = limpos;
    try {
      salvoEm = Date.now();
      localStorage.setItem(CHAVE, JSON.stringify({ salvoEm: salvoEm, textos: textos, eventos: eventos }));
      sujo = false; montarTextos(); montarAgenda(); mostrarEstado(); enviar();
      estadoEl.textContent = 'Salvo às ' + hora(salvoEm) + '. Abra a página para ver.';
    } catch (e) {
      estadoEl.textContent = 'Não deu para salvar neste navegador.';
    }
  });

  btDescartar.addEventListener('click', function () {
    perguntar(salvoEm ? 'Voltar para a versão publicada?' : 'Desfazer as mudanças?',
      salvoEm ? 'O rascunho salvo neste navegador é apagado, e a página volta a ser a publicada.' : 'As mudanças que você ainda não salvou são desfeitas.',
      'Sim, voltar', function () {
        try { localStorage.removeItem(CHAVE); } catch (e) { /* nada */ }
        salvoEm = null; sujo = false; textos = {}; eventos = copia(D.eventos || []);
        montarTextos(); montarAgenda(); mostrarEstado(); enviar();
      });
  });

  document.getElementById('tema').addEventListener('click', function () {
    var n = raiz.dataset.tema === 'escuro' ? 'claro' : 'escuro';
    raiz.dataset.tema = n;
    try { localStorage.setItem('niu-tema', n); } catch (e) { /* vale só agora */ }
    enviar();
  });

  /* abas (celular) */
  var grade = document.querySelector('.grade');
  var abas = [document.getElementById('aba-editar'), document.getElementById('aba-ver')];
  abas.forEach(function (aba, i) {
    aba.addEventListener('click', function () {
      grade.dataset.aba = i === 0 ? 'editar' : 'ver';
      abas.forEach(function (a, k) { a.setAttribute('aria-selected', String(k === i)); a.tabIndex = k === i ? 0 : -1; });
      if (i === 1) requestAnimationFrame(function () { irPara = ultimo; enviar(); });
    });
  });

  window.addEventListener('beforeunload', function (e) { if (sujo) { e.preventDefault(); e.returnValue = ''; } });
  if (tela) tela.addEventListener('load', enviar);

  montarAgenda();
  mostrarEstado();
  fetch('../index.html', { cache: 'no-store' }).then(function (r) { return r.text(); }).then(function (h) {
    lerPublicados(h); montarTextos();
  }).catch(function () {
    caixaTextos.appendChild(el('p', { classe: 'explica', texto: 'Não deu para ler os textos da página. Abra o painel pelo endereço da página.' }));
  });
})();
