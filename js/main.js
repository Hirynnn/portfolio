(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Relógio (horário de Brasília)
  var clock = document.getElementById('clock');
  function tick() {
    try {
      clock.textContent = new Date().toLocaleTimeString('pt-BR', { timeZone: 'America/Sao_Paulo', hour12: false });
    } catch (e) {
      clock.textContent = new Date().toTimeString().slice(0, 8);
    }
  }
  tick();
  setInterval(tick, 1000);

  // Sequência de boot (único momento animado ao carregar)
  var boot = document.getElementById('boot');
  if (boot && !reduce) {
    requestAnimationFrame(function () { boot.classList.add('run'); });
  } else if (boot) {
    boot.querySelectorAll('p').forEach(function (p) { p.style.opacity = 1; p.style.transform = 'none'; });
  }

  // Linhas de coordenadas seguindo o ponteiro
  var xh = document.getElementById('xhair');
  var tag = document.getElementById('xhTag');
  if (xh && !reduce && window.matchMedia('(pointer: fine)').matches) {
    var raf = null, mx = 0, my = 0;
    window.addEventListener('pointermove', function (e) {
      mx = e.clientX; my = e.clientY;
      if (raf) return;
      raf = requestAnimationFrame(function () {
        raf = null;
        xh.classList.add('on');
        xh.style.setProperty('--x', mx + 'px');
        xh.style.setProperty('--y', my + 'px');
        tag.textContent = 'X ' + String(mx).padStart(4, '0') + ' / Y ' + String(my).padStart(4, '0');
      });
    }, { passive: true });
    document.addEventListener('pointerleave', function () { xh.classList.remove('on'); });
  }

  // Destaque da seção ativa na barra
  var links = Array.prototype.slice.call(document.querySelectorAll('.sb-nav a'));
  var map = {};
  links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          links.forEach(function (l) { l.classList.remove('act'); });
          var a = map[en.target.id];
          if (a) a.classList.add('act');
        }
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    document.querySelectorAll('main section[id]').forEach(function (s) { io.observe(s); });
  }
})();
