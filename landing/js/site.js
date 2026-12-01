/* CV Actor · Propuesta E — movimiento propio, sin librerías. */
(function () {
  'use strict';
  var d = document, h = d.documentElement, w = window;
  var STATIC = h.classList.contains('static');
  var MOTION = !STATIC && w.matchMedia('(prefers-reduced-motion: no-preference)').matches;
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  w.__cvE = 1;

  /* ---------- Palabras: títulos con cortina y párrafo que se enciende ---------- */
  function wrapWords(el, cls, inner) {
    var i = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var parts = n.textContent.split(/(\s+)/), frag = d.createDocumentFragment();
          parts.forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(d.createTextNode(p)); return; }
            var s = d.createElement('span'); s.className = cls;
            if (inner) { var t = d.createElement('span'); t.textContent = p; t.style.setProperty('--d', (i * 55) + 'ms'); s.appendChild(t); }
            else s.textContent = p;
            i++; frag.appendChild(s);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1) walk(n);
      });
    })(el);
  }
  if (MOTION) {
    // Parte baja de la página: más piezas que entran al hacer scroll.
    $$('.band__text h2').forEach(function (el) { el.classList.add('split'); });
    $$('.markets .sec-lead, .privacy__lead, .privacy__small, .band__text p, .band .cta, .final .cta, .plan li, .plans .note, .period, .faq details').forEach(function (el) { el.classList.add('rise'); });
    $$('.split').forEach(function (el) { wrapWords(el, 'w', true); });
    $$('.lit').forEach(function (el) { wrapWords(el, 'lw', false); el.classList.add('is-live'); });
    $$('.roll').forEach(function (el) {
      var t = el.textContent; el.textContent = '';
      t.split('').forEach(function (c, k) {
        var s = d.createElement('span'); s.className = 'ch'; s.setAttribute('aria-hidden', 'true');
        s.textContent = c === ' ' ? ' ' : c; s.style.setProperty('--d', (k * 55) + 'ms'); el.appendChild(s);
      });
    });
    // escalonado de hermanos .rise
    $$('.facts, .mosaic, .mk-grid, .plans__grid, .pills, .cta').forEach(function (g) {
      $$('.rise', g).forEach(function (el, k) { el.style.setProperty('--d', (k * 110) + 'ms'); });
    });
    $$('.plan ul, .faq__list').forEach(function (g) {
      $$('.rise', g).forEach(function (el, k) { el.style.setProperty('--d', (Math.min(k, 6) * 70) + 'ms'); });
    });
  }

  /* ---------- Objetos que se asoman: dirección según su borde ---------- */
  var peek = { tarjeta: 'up', anillo: 'left', copa: 'up', lentes: 'up', perfume: 'pop', micro: 'up', camara: 'pop', unas: 'left', palomitas: 'pop', faq: 'down', reloj2: 'left', labial2: 'up' };
  Object.keys(peek).forEach(function (k) { var o = d.querySelector('.obj--' + k); if (o) o.setAttribute('data-peek', peek[k]); });

  /* ---------- Revelado al entrar ---------- */
  // Los recortes viven casi fuera de su bloque (overflow: clip): se observa el bloque, no el recorte.
  var revealSel = '.rise, .split, .roll, [data-peek]';
  if (MOTION && 'IntersectionObserver' in w) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var t = e.target; [t].concat(t._peeks || []).forEach(function (x) { x.classList.add('in'); }); io.unobserve(t);
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.01 });
    $$('.rise, .split, .roll').forEach(function (el) { io.observe(el); });
    $$('[data-peek]').forEach(function (el) {
      var p = el.parentElement; (p._peeks || (p._peeks = [])).push(el); io.observe(p);
    });
  } else $$(revealSel).forEach(function (el) { el.classList.add('in'); });

  // Portada: arranca la intro
  requestAnimationFrame(function () { requestAnimationFrame(function () { h.classList.add('loaded'); }); });

  /* ---------- Videos: suenan solo cuando se ven ---------- */
  var vids = $$('video');
  function play(v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  if ('IntersectionObserver' in w) {
    var vio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var v = e.target; v._vis = e.isIntersecting;
        if (v._vis && (!v.hasAttribute('data-step') || v.classList.contains('is-on'))) play(v); else v.pause();
      });
    }, { threshold: 0.3 });
    vids.forEach(function (v) { vio.observe(v); });
  }

  /* ---------- Cómo funciona: el paso visible enciende su video ---------- */
  var steps = $$('.step'), stepVids = $$('.phone--how .phone__video'), dots = $$('.how__dots li'), cur = 0;
  function setStep(n) {
    if (n === cur) return; cur = n;
    steps.forEach(function (s, k) { s.classList.toggle('is-on', k === n); });
    dots.forEach(function (s, k) { s.classList.toggle('is-on', k === n); });
    stepVids.forEach(function (v, k) {
      var on = k === n; v.classList.toggle('is-on', on);
      if (on) { if (v.preload === 'none') v.preload = 'auto'; try { v.currentTime = 0; } catch (x) {} if (v._vis !== false) play(v); }
      else v.pause();
    });
  }

  /* ---------- Bucle de scroll: parallax, párrafo encendido, estilos en horizontal, pasos ---------- */
  var nav = d.getElementById('nav');
  var pars = MOTION ? $$('[data-par]') : [];
  var lits = MOTION ? $$('.lit') : [];
  var styles = d.querySelector('.styles'), track = d.querySelector('.styles__track'), rail = d.querySelector('.styles__rail');
  var pin = false, over = 0, vh = w.innerHeight;
  var fq = d.querySelector('.float-qr'), hero = d.querySelector('.hero'), fin = d.querySelector('.final');

  function layout() {
    vh = w.innerHeight;
    pin = MOTION && w.innerWidth >= 900 && vh >= 600;
    styles.classList.toggle('is-pinned', pin);
    track.style.transform = '';
    if (pin) {
      // Las tarjetas se dimensionan por alto para que todo el bloque fijado entre en pantalla
      var pinEl = styles.querySelector('.styles__pin'), card = track.firstElementChild, scw = Math.min(340, w.innerWidth * 0.23);
      for (var k = 0; k < 6; k++) {
        styles.style.setProperty('--scw', scw + 'px');
        var extra = pinEl.scrollHeight - vh;
        if (extra <= 0) break;
        scw -= extra / (card.offsetHeight / card.offsetWidth) + 2;
      }
      if (scw < 190) { pin = false; styles.classList.remove('is-pinned'); styles.style.removeProperty('--scw'); }
    }
    if (pin) {
      over = Math.max(0, track.scrollWidth - rail.clientWidth);
      styles.style.height = (vh + over * 1.1) + 'px';
    } else styles.style.height = '';
    tick();
  }

  var ticking = false;
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(tick); } }
  function tick() {
    ticking = false;
    var y = w.scrollY;
    nav.classList.toggle('is-scrolled', y > 12);
    if (fq) fq.classList.toggle('is-shown', y > hero.offsetHeight * 0.8 && fin.getBoundingClientRect().top > vh);

    pars.forEach(function (el) {
      var r = el.parentElement.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      var max = +(el.getAttribute('data-max') || 70);
      var v = ((r.top + r.height / 2) - vh / 2) * parseFloat(el.getAttribute('data-par'));
      v = Math.max(-max, Math.min(max, v));
      el.style.transform = 'translate3d(0,' + v.toFixed(1) + 'px,0)';
    });

    lits.forEach(function (el) {
      var r = el.getBoundingClientRect(), ws = el._w || (el._w = $$('.lw', el));
      var p = (vh * 0.86 - r.top) / (r.height + vh * 0.32);
      var n = Math.round(Math.max(0, Math.min(1, p)) * ws.length);
      if (n !== el._n) { el._n = n; ws.forEach(function (s, k) { s.classList.toggle('on', k < n); }); }
    });

    if (pin) {
      var sr = styles.getBoundingClientRect();
      var pr = Math.max(0, Math.min(1, -sr.top / (sr.height - vh)));
      track.style.transform = 'translate3d(' + (-pr * over).toFixed(1) + 'px,0,0)';
    }

    if (steps.length) {
      var best = 0, bd = 1e9;
      steps.forEach(function (s, k) {
        var r = s.getBoundingClientRect(), c = r.top + r.height / 2, dd = Math.abs(c - vh * (w.innerWidth < 900 ? 0.72 : 0.5));
        if (dd < bd) { bd = dd; best = k; }
      });
      setStep(best);
    }
  }
  if (!STATIC) {
    w.addEventListener('scroll', onScroll, { passive: true });
    w.addEventListener('resize', function () { clearTimeout(layout._t); layout._t = setTimeout(layout, 120); });
    w.addEventListener('load', layout);
  }
  layout();

  /* Solo revisión: ?y=1200 baja la página a esa altura al cargar (capturas sin interfaz) */
  var qy = /[?&]y=(\d+)/.exec(location.search);
  if (qy) w.addEventListener('load', function () { h.style.scrollBehavior = 'auto'; w.scrollTo(0, +qy[1]); tick(); });

  /* ---------- Tarjeta flotante con QR ---------- */
  if (fq) fq.querySelector('button').addEventListener('click', function () { fq.classList.add('is-closed'); });

  /* ---------- Planes: selector mensual / anual ---------- */
  var plans = d.querySelector('.plans'), period = d.querySelector('.period');
  if (plans && period) {
    period.hidden = false; plans.setAttribute('data-period', 'mes');
    period.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      plans.setAttribute('data-period', b.getAttribute('data-period'));
      [].forEach.call(period.querySelectorAll('button'), function (x) { var on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', on); });
    });
  }
})();

/* Selector de idioma: se cierra al tocar afuera o con Escape. */
(function () {
  var lang = document.querySelector('details.lang');
  if (!lang) return;
  document.addEventListener('click', function (e) { if (lang.open && !lang.contains(e.target)) lang.open = false; });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && lang.open) { lang.open = false; lang.querySelector('summary').focus(); }
  });
})();

/* Preguntas frecuentes: una sola abierta a la vez. */
(function () {
  var items = Array.prototype.slice.call(document.querySelectorAll('.faq details'));
  items.forEach(function (d) {
    d.addEventListener('toggle', function () {
      if (!d.open) return;
      items.forEach(function (o) { if (o !== d) o.open = false; });
    });
  });
})();
