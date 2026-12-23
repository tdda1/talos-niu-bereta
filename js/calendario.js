/* Monta o Calendário 2027 a partir de dados.js.
   - Sem rascunho: usa a lista de dados.js.
   - Com rascunho salvo no painel (neste navegador): usa o rascunho e mostra uma faixa embaixo.
   - Em ?publicado: ignora o rascunho.
   - Em ?painel (dentro do painel): recebe a lista do painel a cada mudança. */
(function () {
  var D = window.NIU_DADOS || { eventos: [], chaves: {} };
  var CH = D.chaves || {};
  var NUM = D.whatsapp || '5527999860324';
  var busca = new URLSearchParams(location.search);
  var PAINEL = busca.has('painel');
  var MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  var MESES_T = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
  var DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];

  function el(tag, classe, texto) {
    var n = document.createElement(tag);
    if (classe) n.className = classe;
    if (texto != null) n.textContent = texto;
    return n;
  }
  function lerData(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
    if (!m) return null;
    var d = new Date(+m[1], +m[2] - 1, +m[3]);
    if (d.getMonth() !== +m[2] - 1) return null;
    return d;
  }
  function textoData(d) {
    if (!d) return 'A definir';
    var t = DIAS[d.getDay()] + ', ' + d.getDate() + ' de ' + MESES[d.getMonth()];
    if (d.getFullYear() !== 2027) t += ' de ' + d.getFullYear();
    return t;
  }
  function textoLocal(ev) {
    var l = String(ev.local || '').toLowerCase();
    var end = String(ev.endereco || '').trim();
    if (l === 'presencial') return end ? 'Presencial · ' + end : 'Presencial';
    if (l === 'on-line' || l === 'online') return 'On-line';
    return 'A definir';
  }
  function link(ev) {
    var msg = String(ev.mensagem || '').trim() || ('Olá, Niu! Quero saber de ' + (ev.nome || 'um evento') + '.');
    return 'https://wa.me/' + NUM + '?text=' + encodeURIComponent(msg);
  }

  function montar(eventos) {
    var lista = document.getElementById('eventos');
    var meses = document.getElementById('meses');
    var aviso = document.getElementById('aviso');
    if (!lista || !meses) return;
    eventos = Array.isArray(eventos) ? eventos.filter(function (e) { return e && String(e.nome || '').trim(); }) : [];

    lista.textContent = '';
    var semData = 0;
    var porMes = MESES_T.map(function () { return []; });

    eventos.forEach(function (ev, i) {
      var d = lerData(ev.data);
      if (!d) semData++;
      else if (d.getFullYear() === 2027) porMes[d.getMonth()].push({ d: d, nome: ev.nome });

      var li = el('li', 'evento' + (i === 0 ? ' destaque' : ''));
      var nome = String(ev.nome).trim();
      var tipo = String(ev.tipo || '').trim();
      if (tipo && tipo.toLowerCase() !== nome.toLowerCase()) li.appendChild(el('p', 'evento-tipo', tipo));
      li.appendChild(el('h3', 'evento-nome', nome));

      var info = el('dl', 'evento-info');
      [['Data', textoData(d)], ['Local', textoLocal(ev)]].forEach(function (par) {
        var linha = el('div', par[1] === 'A definir' ? 'a-definir' : '');
        linha.appendChild(el('dt', '', par[0]));
        linha.appendChild(el('dd', '', par[1]));
        info.appendChild(linha);
      });
      li.appendChild(info);

      var desc = String(ev.descricao || '').trim();
      if (desc) li.appendChild(el('p', 'evento-desc', desc));

      var a = el('a', 'botao ' + (i === 0 ? 'principal' : 'contorno'), String(ev.botao || '').trim() || 'Quero participar');
      a.href = link(ev);
      a.target = '_blank';
      a.rel = 'noopener';
      li.appendChild(a);
      lista.appendChild(li);
    });

    if (!eventos.length) {
      var vazio = el('li', 'evento vazio');
      vazio.appendChild(el('p', 'evento-desc', 'Os encontros de 2027 entram aqui em breve.'));
      lista.appendChild(vazio);
    }

    if (aviso) {
      aviso.hidden = semData === 0;
      aviso.textContent = semData === eventos.length ? 'Datas a definir' : 'Algumas datas a definir';
    }

    meses.textContent = '';
    var comEncontro = 0;
    MESES_T.forEach(function (m, i) {
      if (!porMes[i].length) return;
      comEncontro++;
      var li = el('li', 'tem');
      li.appendChild(el('span', 'mes', m));
      porMes[i].sort(function (a, b) { return a.d - b.d; }).forEach(function (x) {
        li.appendChild(el('span', 'mes-evento', x.d.getDate() + ' · ' + x.nome));
      });
      meses.appendChild(li);
    });
    var ano = meses.closest('.ano');
    if (ano) ano.hidden = comEncontro === 0;
  }

  var eventos = D.eventos;

  if (PAINEL) {
    window.addEventListener('message', function (e) {
      if (e.origin !== location.origin) return;
      var m = e.data;
      if (!m || m.tipo !== 'niu-dados') return;
      montar(m.eventos);
      if (m.tema === 'claro' || m.tema === 'escuro') document.documentElement.dataset.tema = m.tema;
      if (m.irPara) {
        var alvo = document.getElementById('calendario');
        if (alvo) alvo.scrollIntoView({ block: 'start' });
      }
    });
    if (window.parent !== window) window.parent.postMessage({ tipo: 'niu-pronta' }, location.origin);
  } else if (!busca.has('publicado')) {
    var rasc = null;
    try { rasc = JSON.parse(localStorage.getItem(CH.rascunho || 'niu-rascunho') || 'null'); } catch (e) { rasc = null; }
    if (rasc && Array.isArray(rasc.eventos)) {
      eventos = rasc.eventos;
      var faixa = el('div', 'faixa-rascunho');
      faixa.setAttribute('role', 'note');
      faixa.appendChild(el('span', '', 'Você está vendo o rascunho salvo no painel.'));
      var volta = el('a', '', 'Ver a versão publicada');
      volta.href = '?publicado';
      faixa.appendChild(volta);
      document.body.appendChild(faixa);
      document.documentElement.classList.add('com-rascunho');
    }
  }

  montar(eventos);
})();
