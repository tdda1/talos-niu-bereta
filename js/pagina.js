/* Textos e agenda que a Niu edita no painel (admin/).
   - Os textos publicados são os do próprio index.html (elementos com data-campo).
   - A agenda publicada vem de js/dados.js; sem data marcada, a seção não aparece.
   - Rascunho salvo no painel: vale só neste navegador e aparece com uma faixa embaixo.
   - ?publicado ignora o rascunho. ?painel recebe as mudanças do painel ao vivo. */
(function () {
  var D = window.NIU_DADOS || { eventos: [] };
  var NUM = D.whatsapp || '5527999860324';
  var CHAVE = D.chave || 'niu-rascunho-v13';
  var busca = new URLSearchParams(location.search);
  var d = document, raiz = d.documentElement;
  var MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  var DIAS = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];

  function el(tag, texto) { var n = d.createElement(tag); if (texto != null) n.textContent = texto; return n; }
  function poeTexto(n, valor) {
    n.textContent = '';
    String(valor).split('\n').forEach(function (linha, i) { if (i) n.appendChild(el('br')); n.appendChild(d.createTextNode(linha)); });
  }
  function zap(msg) { return 'https://wa.me/' + NUM + '?text=' + encodeURIComponent(msg); }
  function msgDe(a) { try { return new URL(a.href).searchParams.get('text') || ''; } catch (e) { return ''; } }

  function lerData(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
    if (!m) return null;
    var x = new Date(+m[1], +m[2] - 1, +m[3]);
    return x.getMonth() === +m[2] - 1 ? x : null;
  }
  function hoje() { var h = new Date(); return new Date(h.getFullYear(), h.getMonth(), h.getDate()); }

  function aplicarTextos(textos) {
    textos = textos || {};
    d.querySelectorAll('[data-campo]').forEach(function (n) {
      var v = textos[n.getAttribute('data-campo')];
      if (typeof v === 'string' && v.trim()) poeTexto(n, v.trim());
    });
    d.querySelectorAll('[data-zap]').forEach(function (a) {
      var v = textos[a.getAttribute('data-zap')];
      if (typeof v === 'string' && v.trim()) a.href = zap(v.trim());
    });
  }

  /* só encontro com nome e data, de hoje em diante; "a definir" não entra */
  function montarAgenda(eventos) {
    var sec = d.getElementById('agenda');
    if (!sec) return;
    var h0 = hoje();
    var lista = (Array.isArray(eventos) ? eventos : []).map(function (ev) {
      return { ev: ev, d: lerData(ev && ev.data) };
    }).filter(function (x) {
      return x.d && x.d >= h0 && String(x.ev.nome || '').trim();
    }).sort(function (a, b) { return a.d - b.d; });

    sec.textContent = '';
    sec.hidden = !lista.length;
    if (!lista.length) return;

    var usadas = [];
    d.querySelectorAll('a[href*="wa.me/"]').forEach(function (a) { usadas.push(msgDe(a)); });
    var botoes = 0;

    var dentro = el('div'); dentro.className = 'dentro';
    var h2 = el('h2', 'Próximos encontros'); h2.id = 'agenda-titulo';
    var ol = el('ol');
    lista.forEach(function (x) {
      var ev = x.ev, li = el('li');
      var t = DIAS[x.d.getDay()] + ', ' + x.d.getDate() + ' de ' + MESES[x.d.getMonth()] + ' de ' + x.d.getFullYear();
      var hora = String(ev.hora || '').trim();
      if (/^\d{2}:\d{2}$/.test(hora)) t += ', às ' + (+hora.slice(0, 2)) + 'h' + (hora.slice(3) === '00' ? '' : hora.slice(3));
      var tempo = el('time', t); tempo.dateTime = ev.data + (/^\d{2}:\d{2}$/.test(hora) ? 'T' + hora : '');
      li.appendChild(tempo);
      li.appendChild(el('h3', String(ev.nome).trim()));
      var local = String(ev.local || '').trim();
      if (local) li.appendChild(el('p', local));
      var frase = String(ev.frase || '').trim();
      if (frase) li.appendChild(el('p', frase));
      var msg = String(ev.mensagem || '').trim();
      /* no máximo 2 botões de WhatsApp na agenda, e nunca com mensagem repetida */
      if (msg && botoes < 2 && usadas.indexOf(msg) < 0) {
        var a = el('a', 'Quero participar'); a.href = zap(msg); a.target = '_blank'; a.rel = 'noopener';
        li.appendChild(a); usadas.push(msg); botoes++;
      }
      ol.appendChild(li);
    });
    dentro.appendChild(h2); dentro.appendChild(ol); sec.appendChild(dentro);
  }

  function aplicar(dados) { aplicarTextos(dados.textos); montarAgenda(dados.eventos); }

  if (busca.has('painel')) {
    aplicar({ eventos: D.eventos });
    window.addEventListener('message', function (e) {
      if (e.origin !== location.origin) return;
      var m = e.data;
      if (!m || m.tipo !== 'niu-dados') return;
      d.querySelectorAll('.sobe').forEach(function (s) { s.classList.add('ja'); });
      aplicar(m);
      if (m.tema === 'claro' || m.tema === 'escuro') raiz.dataset.tema = m.tema;
      if (m.irPara) { var alvo = d.querySelector('[data-campo="' + m.irPara + '"]') || d.getElementById(m.irPara); if (alvo) alvo.scrollIntoView({ block: 'center' }); }
    });
    if (window.parent !== window) window.parent.postMessage({ tipo: 'niu-pronta' }, location.origin);
    return;
  }

  var rasc = null;
  if (!busca.has('publicado')) {
    try { rasc = JSON.parse(localStorage.getItem(CHAVE) || 'null'); } catch (e) { rasc = null; }
  }
  if (rasc && typeof rasc === 'object') {
    aplicar({ textos: rasc.textos, eventos: Array.isArray(rasc.eventos) ? rasc.eventos : D.eventos });
    var faixa = el('div'); faixa.className = 'rascunho'; faixa.setAttribute('role', 'note');
    faixa.appendChild(el('span', 'Você está vendo o rascunho salvo no painel, só neste navegador.'));
    var volta = el('a', 'Ver a versão publicada'); volta.href = '?publicado';
    faixa.appendChild(volta);
    d.body.appendChild(faixa);
    raiz.classList.add('com-rascunho');
  } else {
    montarAgenda(D.eventos);
  }
})();
