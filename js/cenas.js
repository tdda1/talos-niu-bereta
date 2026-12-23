/* Cenas da página. Sem movimento (preferência do aparelho, painel ou sem GSAP) a página inteira continua legível, parada. */
(function () {
  var d = document, raiz = d.documentElement, $ = function (s) { return d.querySelector(s); }, $$ = function (s) { return [].slice.call(d.querySelectorAll(s)); };

  /* tema */
  try { var t = localStorage.getItem('niu-tema'); if (t) raiz.dataset.tema = t; } catch (e) {}
  $('.tema').addEventListener('click', function () {
    raiz.dataset.tema = raiz.dataset.tema === 'claro' ? 'escuro' : 'claro';
    try { localStorage.setItem('niu-tema', raiz.dataset.tema); } catch (e) {}
  });

  /* atalhos */
  var painel = $('.atalhos'), ir = $('.ir'), lenis = null;
  ir.addEventListener('click', function () { painel.showModal(); if (lenis) lenis.stop(); });
  painel.addEventListener('close', function () { if (lenis) lenis.start(); });
  painel.addEventListener('click', function (e) { if (e.target === painel || e.target.tagName === 'BUTTON') painel.close(); });
  $$('[data-ir]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault(); if (painel.open) painel.close();
      var alvo = $(a.getAttribute('href')), y = alvo.getBoundingClientRect().top + scrollY - (alvo.id === 'jejum' ? 64 : 0);
      if (lenis) lenis.scrollTo(y, { immediate: true, force: true }); else scrollTo(0, y);
    });
  });
  if ('IntersectionObserver' in window) {
    var some = {};
    var io = new IntersectionObserver(function (l) { l.forEach(function (x) { some[x.target.id] = x.isIntersecting; }); ir.classList.toggle('fora', !!some.redes); }, { threshold: .25 });
    io.observe($('#redes'));
  }

  var parado = matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]painel/.test(location.search) || !window.gsap || !window.ScrollTrigger;
  if (parado) { $('.virada .mariposa').classList.add('viva'); return; }

  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  raiz.classList.add('anima');
  if (window.Lenis && matchMedia('(pointer: fine)').matches) {
    lenis = new Lenis({ lerp: .12 }); lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (s) { lenis.raf(s * 1000); }); gsap.ticker.lagSmoothing(0);
  }

  /* 1 · abertura: a foto chega perto e assenta; ao rolar, ela fica e o texto sobe */
  gsap.from('.abertura figure', { scale: 1.24, duration: 2.4, ease: 'power3.out', delay: .9 });
  gsap.from('.abertura .dito > *', { y: 40, opacity: 0, duration: 1.1, ease: 'power3.out', stagger: .12, delay: 1.5 });
  gsap.to('.abertura figure img', { yPercent: 14, ease: 'none', scrollTrigger: { trigger: '.abertura', start: 'top top', end: 'bottom top', scrub: true } });

  /* 2 · história: palavra por palavra */
  $$('.passo').forEach(function (p) {
    var txt = p.textContent.trim(); p.setAttribute('aria-label', txt); p.textContent = '';
    txt.split(/\s+/).forEach(function (w, i) { if (i) p.appendChild(d.createTextNode(' ')); var s = d.createElement('span'); s.className = 'w'; s.setAttribute('aria-hidden', 'true'); s.textContent = w; p.appendChild(s); });
    gsap.to(p.children, { opacity: 1, ease: 'none', stagger: .5, scrollTrigger: { trigger: p, start: 'top 84%', end: 'bottom 52%', scrub: .4 } });
  });
  gsap.fromTo('.janela img', { scale: 1 }, { scale: 1.16, ease: 'none', scrollTrigger: { trigger: '.historia', start: 'top top', end: 'bottom bottom', scrub: true } });

  /* o fio da arte dela desce pela história */
  var fio = $('.fio path');
  function desenha() {
    var s = $('.historia').getBoundingClientRect(), w = s.width, h = s.height;
    /* corre pela margem, sem cruzar o texto, e termina no eixo da borboleta */
    var g = w - 9, o = w > 859 ? 30 : 7;
    fio.setAttribute('d', 'M' + (w + 2) + ' 40C' + (g - o) + ' ' + h * .06 + ' ' + (g - o) + ' ' + h * .12 + ' ' + g + ' ' + h * .2 + 'S' + (g - o) + ' ' + h * .36 + ' ' + g + ' ' + h * .46 + 'S' + (g - o) + ' ' + h * .66 + ' ' + g + ' ' + h * .82 + 'S' + w * .5 + ' ' + h * .93 + ' ' + w * .5 + ' ' + h);
    var c = fio.getTotalLength(); fio.style.strokeDasharray = c; return c;
  }
  gsap.fromTo(fio, { strokeDashoffset: function () { return desenha(); } }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.historia', start: 'top 40%', end: 'bottom 60%', scrub: true, invalidateOnRefresh: true } });

  /* 3 · a virada: os dois rostos se encontram, viram borboleta, ela pousa e a cor nasce dali */
  var m = $('.virada .mariposa'), me = $('.virada .me'), md = $('.virada .md'), co = $('.virada .co'), palco = $('.palco'), b = $('.cam-b'), mol = $('.cam-a .moldura');
  function pouso() {
    var p = palco.getBoundingClientRect(), q = mol.getBoundingClientRect(), dy = gsap.getProperty(mol, 'y') || 0;
    var W = q.width, H = q.height, esc = Math.max(W / 720, H / 960), iw = 720 * esc, ih = 960 * esc;
    /* ponto do peito na foto (57,9% · 51,6%), com o corte do object-fit */
    return { x: q.left - p.left + (W - iw) * .58 + iw * .575, y: q.top - dy - p.top + (H - ih) * .30 + ih * .512, w: Math.max(74, W * .24) };
  }
  gsap.set(m, { xPercent: -50, yPercent: -50, x: 0, y: 0 });
  var tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: {
    trigger: '.virada', start: 'top top', end: 'bottom bottom', scrub: .5, invalidateOnRefresh: true,
    onRefresh: function () { var o = pouso(); b.style.setProperty('--cx', o.x + 'px'); b.style.setProperty('--cy', o.y + 'px'); },
    onUpdate: function (s) { m.classList.toggle('viva', s.progress > .62); }
  } });
  tl.fromTo(me, { x: -150 }, { x: 0, duration: 30, ease: 'power2.inOut' }, 0)
    .fromTo(md, { x: 150 }, { x: 0, duration: 30, ease: 'power2.inOut' }, 0)
    .fromTo(co, { opacity: 0, y: -16 }, { opacity: 1, y: 0, duration: 8 }, 24)
    .fromTo('.cam-a .moldura', { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 13 }, 36)
    .to('.virada .titulo', { opacity: 0, duration: 6 }, 31)
    .to(m, { x: function () { return pouso().x - palco.offsetWidth / 2; }, duration: 16, ease: 'power1.inOut' }, 34)
    .to(m, { y: function () { return pouso().y - palco.offsetHeight * .47; }, duration: 16, ease: 'power2.in' }, 34)
    .to(m, { scale: function () { return pouso().w / m.clientWidth; }, rotation: -8, duration: 16, ease: 'power2.out' }, 34)
    .fromTo('.cam-a .dizer', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 8 }, 46)
    .fromTo(b, { clipPath: function () { var o = pouso(); return 'circle(0px at ' + o.x + 'px ' + o.y + 'px)'; } },
      { clipPath: function () { var o = pouso(); return 'circle(' + Math.ceil(Math.hypot(palco.offsetWidth, palco.offsetHeight)) + 'px at ' + o.x + 'px ' + o.y + 'px)'; }, duration: 22, ease: 'power1.in' }, 63)
    .to(m, { rotation: 6, duration: 14 }, 86);

  /* bater de asas: um número de 0 a 1 vira a largura das duas asas, no voo e quando a cor nasce */
  var asa = { b: 1 }, asas = $$('.virada .asa'), bate = function () { asas.forEach(function (g) { g.setAttribute('transform', 'translate(176 0) scale(' + asa.b.toFixed(3) + ' 1) translate(-176 0)'); }); };
  [35, 40, 45, 61].forEach(function (q) {
    tl.fromTo(asa, { b: 1 }, { b: .42, duration: 2.4, ease: 'sine.inOut', onUpdate: bate, immediateRender: false }, q)
      .fromTo(asa, { b: .42 }, { b: 1, duration: 2.6, ease: 'sine.inOut', onUpdate: bate, immediateRender: false }, q + 2.4);
  });

  /* 4 · mentoria: as quatro palavras entram pelos lados */
  $$('.temas li').forEach(function (li, i) {
    gsap.fromTo(li, { x: (i % 2 ? 1 : -1) * innerWidth * .42, opacity: .08 }, { x: 0, opacity: 1, ease: 'power2.out', scrollTrigger: { trigger: li, start: 'top 98%', end: 'top 58%', scrub: .4 } });
  });

  /* 5 · vídeos: o cartão de baixo recua quando o próximo pousa */
  var cs = $$('.cartao');
  cs.slice(0, -1).forEach(function (c, i) { gsap.to(c, { scale: .92, ease: 'none', scrollTrigger: { trigger: cs[i + 1], start: 'top 90%', end: 'top 14%', scrub: true } }); });
  $$('.cartao img').forEach(function (g) { gsap.fromTo(g, { scale: 1.14 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: g, start: 'top bottom', end: 'top 20%', scrub: true } }); });

  /* 6 · amanhece */
  gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.manha', start: 'top 40%', end: 'bottom bottom', scrub: .4 } })
    .fromTo('.noite', { opacity: 1 }, { opacity: 0, duration: 7 }, 1)
    .fromTo('.sol-nasce', { y: function () { return innerHeight * .2; } }, { y: function () { return -innerHeight * .11; }, duration: 10 }, 0)
    .fromTo('.mar i', { scaleX: .1, opacity: 0 }, { scaleX: 1, opacity: .85, duration: 5, stagger: .5 }, 4)
    .fromTo('.conta .dentro > *', { y: 34, opacity: 0 }, { y: 0, opacity: 1, duration: 3, stagger: .8 }, .4);

  gsap.from('.fecho blockquote', { y: 50, opacity: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: '.fecho', start: 'top 74%' } });

  addEventListener('load', function () { ScrollTrigger.refresh(); });
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(function () { ScrollTrigger.refresh(); });
})();
