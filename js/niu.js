(function () {
  var raiz = document.documentElement;
  var botaoTema = document.querySelector('.tema');
  if (botaoTema) {
    botaoTema.addEventListener('click', function () {
      var novo = raiz.dataset.tema === 'escuro' ? 'claro' : 'escuro';
      raiz.dataset.tema = novo;
      try { localStorage.setItem('niu-tema', novo); } catch (e) {}
    });
  }
})();
