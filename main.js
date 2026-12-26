/* Helechos decorativos: se dibuja uno en #fern y se copia a los demás */
(function () {
  var svg = document.getElementById('fern');
  if (!svg) return;
  var NS = 'http://www.w3.org/2000/svg';
  function el(n, a) {
    var e = document.createElementNS(NS, n);
    for (var k in a) e.setAttribute(k, a[k]);
    svg.appendChild(e);
    return e;
  }
  var P = [[150, 410], [128, 290], [150, 150], [200, 18]];
  function B(t) {
    var u = 1 - t;
    return [
      u * u * u * P[0][0] + 3 * u * u * t * P[1][0] + 3 * u * t * t * P[2][0] + t * t * t * P[3][0],
      u * u * u * P[0][1] + 3 * u * u * t * P[1][1] + 3 * u * t * t * P[2][1] + t * t * t * P[3][1]
    ];
  }
  el('path', { d: 'M' + P[0] + ' C' + P[1] + ' ' + P[2] + ' ' + P[3], 'stroke-width': '1.6' });
  for (var i = 2; i <= 26; i++) {
    var t = i / 27, p = B(t), q = B(t + .01);
    var a = Math.atan2(q[1] - p[1], q[0] - p[0]);
    var len = 8 + 78 * Math.pow(1 - t, .75) * Math.sin(Math.min(1, t * 4 + .35) * 1.4);
    [-1, 1].forEach(function (s) {
      var ang = a + s * 1.05;
      var tx = p[0] + Math.cos(ang) * len, ty = p[1] + Math.sin(ang) * len;
      var mx = (p[0] + tx) / 2, my = (p[1] + ty) / 2;
      var nx = -Math.sin(ang) * len * .2, ny = Math.cos(ang) * len * .2;
      el('path', {
        d: 'M' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) +
           ' Q' + (mx + nx).toFixed(1) + ' ' + (my + ny).toFixed(1) + ' ' + tx.toFixed(1) + ' ' + ty.toFixed(1) +
           ' Q' + (mx - nx).toFixed(1) + ' ' + (my - ny).toFixed(1) + ' ' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + 'Z',
        fill: 'rgba(200,166,97,.1)'
      });
    });
  }
  ['fern2', 'fern3', 'fern4', 'fern5', 'fern6', 'fern7', 'fern8', 'fern9', 'fern10', 'fern11'].forEach(function (id) {
    var c = document.getElementById(id);
    if (c) c.innerHTML = svg.innerHTML;
  });
})();

/* Galería del producto */
(function () {
  var view = document.getElementById('gview');
  if (!view) return;
  var slides = view.querySelectorAll('.slide');
  var n = slides.length;
  var th = document.getElementById('gthumbs');
  var cnt = document.getElementById('gcount');
  var cur = 0;
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  slides.forEach(function (s, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', 'Ver foto ' + (i + 1));
    var im = document.createElement('img');
    im.src = s.querySelector('img').src;
    im.alt = '';
    b.appendChild(im);
    b.addEventListener('click', function () { go(i); });
    th.appendChild(b);
  });

  function mark(i) {
    cur = i;
    cnt.textContent = (i + 1) + ' / ' + n;
    th.querySelectorAll('button').forEach(function (b, k) {
      if (k === i) b.setAttribute('aria-current', 'true');
      else b.removeAttribute('aria-current');
    });
    var t = th.children[i];
    if (t) th.scrollTo({ left: t.offsetLeft - th.clientWidth / 2 + t.clientWidth / 2, behavior: 'auto' });
  }
  /* Bucle infinito: una copia de la primera foto al final permite seguir hacia adelante sin volver atrás */
  var clone = slides[0].cloneNode(true);
  clone.setAttribute('aria-hidden', 'true');
  view.appendChild(clone);
  function jump(x) {
    view.style.scrollSnapType = 'none';
    view.scrollTo({ left: x, behavior: 'auto' });
    void view.offsetWidth;
    view.style.scrollSnapType = '';
  }
  var wrapping = false;
  function finishWrap() { if (wrapping) { jump(0); wrapping = false; } }
  function go(i) {
    if (wrapping) return;
    var w = view.clientWidth, smooth = calm ? 'auto' : 'smooth';
    if (i >= n) {
      wrapping = true;
      view.scrollTo({ left: n * w, behavior: smooth });
      mark(0);
      setTimeout(finishWrap, calm ? 50 : 900);
      return;
    }
    if (i < 0) {
      i = n - 1;
      wrapping = true;
      jump(n * w);
      requestAnimationFrame(function () {
        view.scrollTo({ left: i * w, behavior: smooth });
        mark(i);
        setTimeout(function () { wrapping = false; }, calm ? 50 : 700);
      });
      return;
    }
    view.scrollTo({ left: i * w, behavior: smooth });
    mark(i);
  }
  /* Red de seguridad: si por cualquier motivo la galería queda en la copia final, vuelve al inicio */
  setInterval(function () {
    if (!wrapping && view.scrollLeft > (n - 1) * view.clientWidth + view.clientWidth * 0.98) { jump(0); mark(0); }
  }, 1000);

  document.getElementById('gprev').addEventListener('click', function () { go(cur - 1); });
  document.getElementById('gnext').addEventListener('click', function () { go(cur + 1); });
  view.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1); }
  });
  var timer;
  view.addEventListener('scroll', function () {
    clearTimeout(timer);
    timer = setTimeout(function () {
      var i = Math.round(view.scrollLeft / view.clientWidth);
      if (i >= n && !wrapping) { jump(0); i = 0; }
      if (i >= n) return;
      if (i !== cur) mark(i);
    }, 60);
  });
  mark(0);

  /* Avance automático continuo en bucle infinito */
  if (calm) return;
  var auto, paused = false;
  function start() { stop(); auto = setInterval(function () { if (!paused && !document.hidden) go(cur + 1); }, 4000); }
  function stop() { clearInterval(auto); }
  var box = view.parentNode;
  /* No se detiene nunca: si el usuario toca o usa las flechas, el reloj arranca de nuevo para que no salte justo después */
  ['click', 'touchend', 'keydown'].forEach(function (e) { box.addEventListener(e, function () { start(); }, { passive: true }); });
  start();
})();


/* Contadores: arrancan en 0 y suben cada vez que la sección entra en pantalla */
(function () {
  var els = document.querySelectorAll('.stat[data-to]');
  if (!els.length || !('IntersectionObserver' in window)) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  function fmt(n, group) {
    n = Math.round(n);
    return group ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.') : String(n);
  }
  function parse(v, d) { return v ? v.split('|').map(Number) : d; }
  var items = [].map.call(els, function (el) {
    var to = parse(el.getAttribute('data-to'), []);
    return { el: el, to: to, from: parse(el.getAttribute('data-from'), to.map(function () { return 0; })),
      sep: el.getAttribute('data-sep') || '', group: el.hasAttribute('data-group'), raf: 0 };
  });
  function draw(it, t) {
    var e = 1 - Math.pow(1 - t, 3);
    it.el.textContent = it.to.map(function (to, i) {
      return fmt(it.from[i] + (to - it.from[i]) * e, it.group);
    }).join(it.sep);
  }
  function play(it) {
    cancelAnimationFrame(it.raf);
    var t0 = null, dur = 2400;
    (function step(ts) {
      if (t0 === null) t0 = ts;
      var t = Math.min(1, (ts - t0) / dur);
      draw(it, t);
      if (t < 1) it.raf = requestAnimationFrame(step);
    })(performance.now());
  }
  items.forEach(function (it) { draw(it, 0); });
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      var it = items.filter(function (x) { return x.el === en.target; })[0];
      if (!it) return;
      if (en.isIntersecting) play(it);
      else { cancelAnimationFrame(it.raf); draw(it, 0); }
    });
  }, { threshold: 0.6 });
  items.forEach(function (it) { io.observe(it.el); });
})();


/* "Quiénes somos": se escribe al entrar en pantalla */
(function () {
  var el = document.querySelector('.hand');
  if (!el || !('IntersectionObserver' in window)) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  el.classList.add('wait');
  new IntersectionObserver(function (en) {
    en.forEach(function (e) {
      if (e.isIntersecting) { el.classList.remove('wait'); void el.offsetWidth; el.classList.add('go'); }
      else { el.classList.remove('go'); el.classList.add('wait'); }
    });
  }, { threshold: 0, rootMargin: '-25% 0px -25% 0px' }).observe(el.parentNode);
})();
