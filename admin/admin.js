/* Painel do Calendário 2027.
   Edita a lista de eventos de js/dados.js, mostra a página ao lado (iframe em ?painel, por postMessage)
   e salva o rascunho só neste navegador. A página aberta neste navegador mostra o rascunho salvo. */
(function () {
  var D = window.NIU_DADOS || { eventos: [], chaves: {} };
  var CH_RASC = (D.chaves && D.chaves.rascunho) || 'niu-rascunho';
  var CH_TEMA = (D.chaves && D.chaves.tema) || 'niu-tema';
  var TIPOS = ['Mentoria', 'Conferência', 'Workshop', 'Encontro', 'Outro'];
  var LOCAIS = [['a definir', 'A definir'], ['presencial', 'Presencial'], ['on-line', 'On-line']];

  var raiz = document.documentElement;
  var lista = document.getElementById('cartoes');
  var estadoEl = document.getElementById('estado');
  var btSalvar = document.getElementById('salvar');
  var btDescartar = document.getElementById('descartar');
  var tela = document.getElementById('tela');
  var caixa = document.getElementById('caixa');

  function copia(x) { return JSON.parse(JSON.stringify(x)); }
  function novoEvento() {
    return { nome: '', tipo: 'Encontro', data: '', local: 'a definir', endereco: '', descricao: '', botao: 'Quero participar', mensagem: '' };
  }

  var salvoEm = null;
  var eventos;
  try {
    var r = JSON.parse(localStorage.getItem(CH_RASC) || 'null');
    if (r && Array.isArray(r.eventos)) { eventos = r.eventos; salvoEm = r.salvoEm || Date.now(); }
  } catch (e) { /* sem rascunho */ }
  if (!eventos) eventos = copia(D.eventos || []);
  var sujo = false;
  var contador = 0;

  /* ---------- estado ---------- */
  function hora(t) { var d = new Date(t); return d.getHours() + 'h' + String(d.getMinutes()).padStart(2, '0'); }
  function mostrarEstado() {
    if (sujo) estadoEl.textContent = 'Há mudanças ainda não salvas';
    else if (salvoEm) estadoEl.textContent = 'Rascunho salvo às ' + hora(salvoEm);
    else estadoEl.textContent = 'Mostrando a versão publicada';
    btDescartar.hidden = !sujo && !salvoEm;
  }
  function mudou() { sujo = true; mostrarEstado(); enviar(); }

  /* ---------- pré-visualização ---------- */
  var primeira = true;
  function enviar() {
    if (!tela || !tela.contentWindow) return;
    try {
      tela.contentWindow.postMessage({ tipo: 'niu-dados', eventos: eventos, tema: raiz.dataset.tema, irPara: primeira }, location.origin);
      primeira = false;
    } catch (e) { /* a página ainda não abriu */ }
  }
  window.addEventListener('message', function (e) {
    if (e.origin !== location.origin) return;
    if (e.data && e.data.tipo === 'niu-pronta') { primeira = true; enviar(); }
  });

  /* ---------- montagem dos cartões ---------- */
  function el(tag, attrs, filhos) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      var v = attrs[k];
      if (v == null || v === false) return;
      if (k === 'texto') n.textContent = v;
      else if (k === 'classe') n.className = v;
      else if (k.indexOf('on') === 0) n.addEventListener(k.slice(2), v);
      else if (k === 'value') n.value = v;
      else if (k === 'checked') n.checked = !!v;
      else if (k === 'hidden') n.hidden = !!v;
      else if (k === 'disabled') n.disabled = !!v;
      else n.setAttribute(k, v === true ? '' : v);
    });
    (filhos || []).forEach(function (f) { if (f) n.appendChild(f); });
    return n;
  }
  function campo(rotulo, controle, ajuda) {
    var id = 'c' + (++contador);
    controle.id = id;
    return el('div', { classe: 'campo' }, [
      el('label', { for: id, texto: rotulo }),
      ajuda ? el('p', { classe: 'ajuda', texto: ajuda }) : null,
      controle
    ]);
  }
  function escolha(legenda, opcoes, valor, aoMudar) {
    var grupo = 'g' + (++contador);
    return el('fieldset', { classe: 'escolha' }, [el('legend', { texto: legenda })].concat(opcoes.map(function (o, k) {
      var id = grupo + '-' + k;
      return el('span', { classe: 'opcao' }, [
        el('input', { type: 'radio', name: grupo, id: id, value: o[0], checked: o[0] === valor, onchange: function () { aoMudar(o[0]); } }),
        el('label', { for: id, texto: o[1] })
      ]);
    })));
  }

  function montar() {
    lista.textContent = '';
    eventos.forEach(function (ev, i) {
      var nomeVisto = el('span', { classe: 'cartao-nome', texto: ev.nome || 'Evento sem nome' });

      var inNome = el('input', { type: 'text', value: ev.nome || '', maxlength: '60', autocomplete: 'off', placeholder: 'Ex.: Encontro de março', oninput: function () { ev.nome = this.value; nomeVisto.textContent = this.value || 'Evento sem nome'; mudou(); } });

      var inTipo = el('select', { onchange: function () { ev.tipo = this.value; mudou(); } }, TIPOS.map(function (t) {
        return el('option', { value: t, texto: t });
      }));
      inTipo.value = TIPOS.indexOf(ev.tipo) >= 0 ? ev.tipo : 'Outro';

      var inData = el('input', { type: 'date', value: ev.data || '', min: '2027-01-01', max: '2028-12-31', onchange: function () { ev.data = this.value; mudou(); }, oninput: function () { ev.data = this.value; mudou(); } });
      var caixaData = el('div', { classe: 'sub-campo', hidden: !ev.data }, [campo('Dia do evento', inData)]);
      var esData = escolha('Data', [['a-definir', 'A definir'], ['com-data', 'Já tenho a data']], ev.data ? 'com-data' : 'a-definir', function (v) {
        caixaData.hidden = v !== 'com-data';
        if (v === 'a-definir') { ev.data = ''; inData.value = ''; }
        else { ev.data = inData.value; inData.focus(); }
        mudou();
      });

      var inEnd = el('input', { type: 'text', value: ev.endereco || '', maxlength: '80', placeholder: 'Ex.: Vitória (ES)', oninput: function () { ev.endereco = this.value; mudou(); } });
      var caixaEnd = el('div', { classe: 'sub-campo', hidden: ev.local !== 'presencial' }, [campo('Cidade ou endereço (se quiser)', inEnd)]);
      var esLocal = escolha('Local', LOCAIS, ev.local || 'a definir', function (v) {
        ev.local = v; caixaEnd.hidden = v !== 'presencial'; mudou();
      });

      var inDesc = el('textarea', { rows: '2', maxlength: '160', oninput: function () { ev.descricao = this.value; mudou(); } });
      inDesc.value = ev.descricao || '';
      var inBotao = el('input', { type: 'text', value: ev.botao || '', maxlength: '30', placeholder: 'Quero participar', oninput: function () { ev.botao = this.value; mudou(); } });
      var inMsg = el('textarea', { rows: '3', maxlength: '300', oninput: function () { ev.mensagem = this.value; mudou(); } });
      inMsg.value = ev.mensagem || '';

      var nomeAria = ev.nome || 'evento sem nome';
      var acoes = el('div', { classe: 'cartao-acoes' }, [
        el('button', { type: 'button', classe: 'bt-texto', texto: 'Subir', disabled: i === 0, 'aria-label': 'Subir ' + nomeAria, onclick: function () { mover(i, -1); } }),
        el('button', { type: 'button', classe: 'bt-texto', texto: 'Descer', disabled: i === eventos.length - 1, 'aria-label': 'Descer ' + nomeAria, onclick: function () { mover(i, 1); } }),
        el('button', { type: 'button', classe: 'bt-texto perigo', texto: 'Remover', 'aria-label': 'Remover ' + nomeAria, onclick: function () { remover(i); } })
      ]);

      lista.appendChild(el('li', { classe: 'cartao' + (i === 0 ? ' primeiro' : '') }, [
        el('div', { classe: 'cartao-topo' }, [nomeVisto, i === 0 ? el('span', { classe: 'cartao-marca', texto: 'Em destaque' }) : null]),
        campo('Nome do evento', inNome),
        campo('Tipo', inTipo),
        esData, caixaData,
        esLocal, caixaEnd,
        campo('Frase curta (se quiser)', inDesc),
        campo('Texto do botão', inBotao),
        campo('Mensagem que chega no seu WhatsApp', inMsg, 'É o que a pessoa manda quando toca no botão.'),
        acoes
      ]));
    });
  }

  function mover(i, passo) {
    var j = i + passo;
    if (j < 0 || j >= eventos.length) return;
    var x = eventos[i]; eventos[i] = eventos[j]; eventos[j] = x;
    montar(); mudou();
    var c = lista.children[j];
    if (c) { c.scrollIntoView({ block: 'nearest' }); var b = c.querySelector('.bt-texto:not([disabled])'); if (b) b.focus({ preventScroll: true }); }
  }
  function remover(i) {
    perguntar('Remover este evento?', '“' + (eventos[i].nome || 'Evento sem nome') + '” sai do calendário. Se mudar de ideia antes de salvar, toque em Descartar.', 'Remover', function () {
      eventos.splice(i, 1); montar(); mudou();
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
    eventos.push(novoEvento()); montar(); mudou();
    var ultimo = lista.lastElementChild;
    if (ultimo) { ultimo.scrollIntoView({ block: 'start' }); var n = ultimo.querySelector('input'); if (n) n.focus({ preventScroll: true }); }
  });

  btSalvar.addEventListener('click', function () {
    eventos = eventos.filter(function (e) { return String(e.nome || '').trim(); });
    try {
      salvoEm = Date.now();
      localStorage.setItem(CH_RASC, JSON.stringify({ salvoEm: salvoEm, eventos: eventos }));
      sujo = false; montar(); mostrarEstado(); enviar();
      estadoEl.textContent = 'Salvo às ' + hora(salvoEm) + '. Abra a página para ver.';
    } catch (e) {
      estadoEl.textContent = 'Não deu para salvar neste navegador.';
    }
  });

  btDescartar.addEventListener('click', function () {
    perguntar(salvoEm ? 'Voltar para a versão publicada?' : 'Desfazer as mudanças?',
      salvoEm ? 'O rascunho salvo neste navegador é apagado, e o calendário volta a ser o publicado.' : 'As mudanças que você ainda não salvou são desfeitas.',
      'Sim, voltar', function () {
        try { localStorage.removeItem(CH_RASC); } catch (e) { /* nada */ }
        salvoEm = null; sujo = false; eventos = copia(D.eventos || []);
        montar(); mostrarEstado(); enviar();
      });
  });

  document.getElementById('tema').addEventListener('click', function () {
    var n = raiz.dataset.tema === 'escuro' ? 'claro' : 'escuro';
    raiz.dataset.tema = n;
    try { localStorage.setItem(CH_TEMA, n); } catch (e) { /* vale só agora */ }
    enviar();
  });

  /* abas (celular) */
  var grade = document.querySelector('.grade');
  var abas = [document.getElementById('aba-editar'), document.getElementById('aba-ver')];
  abas.forEach(function (aba, i) {
    aba.addEventListener('click', function () {
      grade.dataset.aba = i === 0 ? 'editar' : 'ver';
      abas.forEach(function (a, k) { a.setAttribute('aria-selected', String(k === i)); a.tabIndex = k === i ? 0 : -1; });
      if (i === 1) enviar();
    });
  });

  window.addEventListener('beforeunload', function (e) { if (sujo) { e.preventDefault(); e.returnValue = ''; } });
  if (tela) tela.addEventListener('load', function () { primeira = true; enviar(); });

  montar();
  mostrarEstado();
})();
