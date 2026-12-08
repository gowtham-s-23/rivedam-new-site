/* RIVEDAM site v2 */
(function () {
  'use strict';
  var d = document, root = d.documentElement;
  root.classList.remove('no-js');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Header shadow on scroll */
  var header = d.querySelector('.site-header');
  function onScroll() { if (header) header.classList.toggle('scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* Mobile menu */
  var btn = d.querySelector('.menu-btn'), menu = d.getElementById('mobile-menu');
  function setMenu(open) {
    d.body.classList.toggle('menu-open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.setAttribute('aria-hidden', String(!open));
    if (open) { menu.removeAttribute('inert'); var f = menu.querySelector('a'); if (f) f.focus(); }
    else { menu.setAttribute('inert', ''); }
  }
  if (btn && menu) {
    btn.addEventListener('click', function () { setMenu(btn.getAttribute('aria-expanded') !== 'true'); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && d.body.classList.contains('menu-open')) { setMenu(false); btn.focus(); } });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    window.addEventListener('resize', function () { if (window.innerWidth > 900 && d.body.classList.contains('menu-open')) setMenu(false); });
  }

  /* Auto-stagger: assign --d on children of [data-stagger] */
  d.querySelectorAll('[data-stagger]').forEach(function (group) {
    Array.prototype.forEach.call(group.children, function (el, i) {
      if (!el.classList.contains('reveal')) el.classList.add('reveal');
      if (!/\bd[0-5]\b/.test(el.className) && !el.style.getPropertyValue('--d')) {
        el.style.setProperty('--d', String(Math.min(i, 5)));
      }
    });
  });

  /* Reveal on scroll */
  var rev = d.querySelectorAll('.reveal');
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });
    rev.forEach(function (el) { io.observe(el); });
  } else {
    rev.forEach(function (el) { el.classList.add('in'); });
  }

  /* Hero / page-load choreography */
  function ready() { d.body.classList.add('is-ready'); }
  if (reduce) ready();
  else if (typeof requestAnimationFrame === 'function') {
    requestAnimationFrame(function () { requestAnimationFrame(ready); });
  } else {
    setTimeout(ready, 40);
  }

  /* ---------- Hero demo ---------- */
  d.querySelectorAll('[data-demo]').forEach(initDemo);

  function initDemo(demo) {
    var frame = demo.querySelector('.demo-frame'), stage = demo.querySelector('.demo-stage');
    function fit() { stage.style.setProperty('--ds', frame.clientWidth / 600); }
    fit();
    if ('ResizeObserver' in window) new ResizeObserver(fit).observe(frame); else window.addEventListener('resize', fit);

    var only = demo.getAttribute('data-only');
    var order = only ? [only] : ['rhowi', 'vordan'];
    var scenes = {}; demo.querySelectorAll('[data-scene]').forEach(function (s) { scenes[s.getAttribute('data-scene')] = s; });
    var tabs = {}; demo.querySelectorAll('[data-tab]').forEach(function (t) { tabs[t.getAttribute('data-tab')] = t; });
    var meta = demo.querySelector('[data-el="meta"]');
    var pauseBtn = demo.querySelector('[data-el="pause"]');
    var userPaused = false, offscreen = false, run = 0, idx = 0;
    var DUR = { rhowi: 10500, vordan: 11500 };

    /* clock that stops while paused */
    var listeners = [];
    var last = performance.now();
    function tick(now) {
      var dt = Math.min(now - last, 100); last = now;
      if (!userPaused && !offscreen) listeners.slice().forEach(function (l) { l(dt); });
      requestAnimationFrame(tick);
    }
    function wait(ms, token) {
      return new Promise(function (res, rej) {
        var t = 0;
        function l(dt) { if (token !== run) { off(); rej('x'); return; } t += dt; if (t >= ms) { off(); res(); } }
        function off() { var i = listeners.indexOf(l); if (i > -1) listeners.splice(i, 1); }
        listeners.push(l);
      });
    }
    function every(fn) { listeners.push(fn); return function () { var i = listeners.indexOf(fn); if (i > -1) listeners.splice(i, 1); }; }

    function $(s, sel) { return s.querySelector(sel); }
    function $$(s, sel) { return Array.prototype.slice.call(s.querySelectorAll(sel)); }

    /* ----- Rhowi ----- */
    function rhowiReset(s) {
      var typed = $(s, '[data-el="typed"]');
      typed.textContent = ''; $(s, '[data-el="ph"]').style.display = '';
      $(s, '[data-el="caret"]').style.display = '';
      $$(s, '[data-chip]').forEach(function (c) { c.className = 'chip'; });
      $$(s, '[data-res],[data-el="answer"],[data-el="foot"]').forEach(function (e) { e.classList.remove('in'); });
      $(s, '[data-el="idle"]').classList.add('in');
    }
    function rhowiFinal(s) {
      var typed = $(s, '[data-el="typed"]');
      typed.textContent = typed.getAttribute('data-text'); $(s, '[data-el="ph"]').style.display = 'none';
      $(s, '[data-el="caret"]').style.display = 'none';
      $$(s, '[data-chip]').forEach(function (c) { c.className = 'chip hit'; });
      $$(s, '[data-res],[data-el="answer"],[data-el="foot"]').forEach(function (e) { e.classList.add('in'); });
      $(s, '[data-el="idle"]').classList.remove('in');
    }
    async function rhowiPlay(s, tk) {
      rhowiReset(s);
      var typed = $(s, '[data-el="typed"]'), text = typed.getAttribute('data-text');
      await wait(700, tk);
      $(s, '[data-el="ph"]').style.display = 'none';
      for (var i = 1; i <= text.length; i++) {
        typed.textContent = text.slice(0, i);
        await wait(text[i - 1] === ' ' ? 55 : 32 + Math.random() * 22, tk);
      }
      await wait(350, tk);
      var go = $(s, '[data-el="go"]'); go.classList.add('press'); await wait(160, tk); go.classList.remove('press');
      $(s, '[data-el="caret"]').style.display = 'none';
      $(s, '[data-el="idle"]').classList.remove('in');
      var chips = $$(s, '[data-chip]');
      for (var c = 0; c < chips.length; c++) { chips[c].className = 'chip scan'; await wait(220, tk); chips[c].className = 'chip hit'; }
      await wait(200, tk);
      $(s, '[data-el="answer"]').classList.add('in');
      await wait(450, tk);
      var res = $$(s, '[data-res]');
      for (var r = 0; r < res.length; r++) { res[r].classList.add('in'); await wait(170, tk); }
      await wait(250, tk);
      $(s, '[data-el="foot"]').classList.add('in');
    }

    /* ----- Vordan ----- */
    var stopPk = null;
    var fmt = function (n) { return Math.round(n).toLocaleString('en-GB'); };
    function vSet(s, p) { // p: 0..1 load progress
      $(s, '[data-el="bar"]').style.width = (p * 100).toFixed(2) + '%';
      $(s, '[data-el="done"]').textContent = fmt(p * 240000);
      $(s, '[data-el="cnt"]').textContent = fmt(p * 239963);
    }
    function vSteps(s, n, finished) {
      $$(s, '[data-step]').forEach(function (e, i) { e.className = i < n || finished ? 'done' : (i === n ? 'on' : ''); });
    }
    function vReset(s) {
      $$(s, '[data-src]').forEach(function (n) { n.className = 'srcnode'; });
      $$(s, '[data-row]').forEach(function (r) { r.classList.remove('in'); var b = $(r, '.badge'); b.className = 'badge'; b.textContent = '…'; });
      $(s, '[data-el="stage"]').textContent = 'Profiling sources';
      $(s, '[data-el="exc"]').textContent = 'Exceptions held for review: 0';
      $(s, '[data-el="bar"]').style.transition = 'none';
      vSet(s, 0); vSteps(s, 0);
      $$(s, '.wires path').forEach(function (p) { p.classList.remove('live'); });
    }
    function badgeFinal(r) { var b = $(r, '.badge'); b.textContent = r.getAttribute('data-final'); b.className = 'badge ' + r.getAttribute('data-kind'); }
    function vFinal(s) {
      $$(s, '[data-src]').forEach(function (n) { n.className = 'srcnode done'; });
      $$(s, '[data-row]').forEach(function (r) { r.classList.add('in'); badgeFinal(r); });
      $(s, '[data-el="stage"]').textContent = 'Reconciled · ready for sign-off';
      $(s, '[data-el="exc"]').textContent = 'Exceptions held for review: 37';
      vSet(s, 1); vSteps(s, 5, true);
      $$(s, '.wires path').forEach(function (p) { p.classList.add('live'); });
    }
    function particles(s) {
      var g = $(s, '[data-el="pk"]'), ns = 'http://www.w3.org/2000/svg';
      var paths = [0, 1, 2, 3, 4].map(function (i) { return s.querySelector('#vw' + i); });
      var lens = paths.map(function (p) { return p.getTotalLength(); });
      var dots = [], acc = 0;
      g.innerHTML = '';
      var rate = { v: 0 };
      var stop = every(function (dt) {
        acc += dt * rate.v;
        while (acc > 1) {
          acc -= 1;
          var src = Math.floor(Math.random() * 4);
          var c = d.createElementNS(ns, 'circle'); c.setAttribute('r', '2.2');
          c.setAttribute('class', Math.random() < 0.08 ? 'pk o' : 'pk'); g.appendChild(c);
          dots.push({ el: c, seg: src, t: 0, sp: 0.0011 + Math.random() * 0.0005 });
        }
        for (var i = dots.length - 1; i >= 0; i--) {
          var o = dots[i]; o.t += dt * o.sp * (o.seg === 4 ? 1.6 : 1);
          if (o.t >= 1) { if (o.seg !== 4) { o.seg = 4; o.t = 0; } else { o.el.remove(); dots.splice(i, 1); continue; } }
          var pt = paths[o.seg].getPointAtLength(o.t * lens[o.seg]);
          o.el.setAttribute('cx', pt.x); o.el.setAttribute('cy', pt.y);
          o.el.setAttribute('opacity', o.t < 0.1 ? o.t * 10 : (o.t > 0.9 && o.seg === 4 ? (1 - o.t) * 10 : 1));
        }
      });
      return { rate: rate, stop: function () { stop(); g.innerHTML = ''; } };
    }
    async function vordanPlay(s, tk) {
      vReset(s);
      if (stopPk) stopPk.stop();
      var pk = particles(s); stopPk = pk;
      var srcs = $$(s, '[data-src]'), wires = $$(s, '.wires path');
      await wait(500, tk);
      for (var i = 0; i < srcs.length; i++) {
        srcs[i].className = 'srcnode busy'; await wait(260, tk);
        srcs[i].className = 'srcnode done'; wires[i].classList.add('live'); pk.rate.v = 0.0025 * (i + 1);
      }
      wires[4].classList.add('live');
      vSteps(s, 1); $(s, '[data-el="stage"]').textContent = 'Mapping fields';
      var rows = $$(s, '[data-row]');
      for (var r = 0; r < rows.length; r++) {
        rows[r].classList.add('in'); await wait(260, tk);
        var b = $(rows[r], '.badge'); b.textContent = 'Suggested'; b.className = 'badge';
      }
      await wait(300, tk);
      vSteps(s, 2); $(s, '[data-el="stage"]').textContent = 'Transforming values';
      badgeFinal(rows[0]); await wait(260, tk); badgeFinal(rows[1]); await wait(260, tk); badgeFinal(rows[3]); await wait(300, tk);
      vSteps(s, 3); $(s, '[data-el="stage"]').textContent = 'Validating records';
      badgeFinal(rows[2]); $(s, '[data-el="exc"]').textContent = 'Exceptions held for review: 37';
      await wait(650, tk);
      vSteps(s, 4); $(s, '[data-el="stage"]').textContent = 'Loading into target';
      pk.rate.v = 0.014;
      var t = 0, D = 3200;
      await new Promise(function (res, rej) {
        var stop = every(function (dt) {
          if (tk !== run) { stop(); rej('x'); return; }
          t += dt; var p = Math.min(t / D, 1); var e = 1 - Math.pow(1 - p, 2.2);
          vSet(s, e);
          if (p >= 1) { stop(); res(); }
        });
      });
      pk.rate.v = 0.006;
      vSteps(s, 5, true); $(s, '[data-el="stage"]').textContent = 'Reconciled · ready for sign-off';
    }

    function show(name) {
      Object.keys(scenes).forEach(function (k) { scenes[k].classList.toggle('on', k === name); });
      Object.keys(tabs).forEach(function (k) {
        var on = k === name; tabs[k].classList.toggle('on', on);
        if (tabs[k].tagName === 'BUTTON') tabs[k].setAttribute('aria-selected', String(on));
        tabs[k].style.setProperty('--p', 0);
      });
      if (meta) meta.innerHTML = name === 'rhowi'
        ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>Private'
        : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M20 11a8 8 0 0 0-14.6-4.5L4 8"/><path d="M4 4v4h4M4 13a8 8 0 0 0 14.6 4.5L20 16"/><path d="M20 20v-4h-4"/></svg>Run 01';
    }

    async function play(i) {
      var tk = ++run; idx = i; var name = order[i];
      show(name);
      if (reduce) { if (name === 'rhowi') rhowiFinal(scenes.rhowi); else vFinal(scenes.vordan); return; }
      var total = DUR[name], el = 0, tab = tabs[name];
      var stopBar = every(function (dt) { if (tk !== run) { stopBar(); return; } el += dt; if (tab) tab.style.setProperty('--p', Math.min(el / total, 1)); });
      try {
        var p = name === 'rhowi' ? rhowiPlay(scenes.rhowi, tk) : vordanPlay(scenes.vordan, tk);
        await p;
        var rest = total - el; if (rest > 0) await wait(rest, tk);
        if (tk === run) play((i + 1) % order.length);
      } catch (e) { /* superseded */ }
    }

    Object.keys(tabs).forEach(function (k) {
      if (tabs[k].tagName !== 'BUTTON') return;
      tabs[k].addEventListener('click', function () { play(order.indexOf(k)); });
    });
    if (pauseBtn) {
      if (reduce) { pauseBtn.hidden = true; }
      pauseBtn.addEventListener('click', function () {
        userPaused = !userPaused;
        pauseBtn.setAttribute('aria-pressed', String(userPaused));
        pauseBtn.textContent = userPaused ? 'Play animation' : 'Pause animation';
      });
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { offscreen = !es[0].isIntersecting; }).observe(demo);
    }
    requestAnimationFrame(function (n) { last = n; tick(n); });
    play(0);
  }

  /* ---------- Demo request form ---------- */
  var form = d.querySelector('form[data-demo-form]');
  if (form) {
    var params = new URLSearchParams(location.search);
    var pre = (params.get('product') || '').toLowerCase();
    var map = { rhowi: 'Rhowi', vordan: 'Vordan', both: 'Both', expertise: 'Expertise' };
    if (map[pre]) { var r = form.querySelector('input[name="interest"][value="' + map[pre] + '"]'); if (r) r.checked = true; }
    var status = form.querySelector('[data-status]');
    var mail = form.getAttribute('data-mailto') || 'ask@rivedam.com';
    function fieldOf(el) { return el.closest('.field'); }
    function check(el) {
      var ok = el.checkValidity(); var f = fieldOf(el);
      if (el.type === 'radio') { f = el.closest('fieldset'); ok = !!form.querySelector('input[name="' + el.name + '"]:checked'); }
      f.classList.toggle('invalid', !ok);
      if (el.type !== 'radio') el.setAttribute('aria-invalid', String(!ok));
      return ok;
    }
    form.querySelectorAll('input,textarea').forEach(function (el) {
      el.addEventListener('blur', function () { if (el.type !== 'radio' && el.value) check(el); });
      el.addEventListener('input', function () { if (fieldOf(el) && fieldOf(el).classList.contains('invalid')) check(el); });
      el.addEventListener('change', function () { if (el.type === 'radio') check(el); });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var els = Array.prototype.slice.call(form.querySelectorAll('input:not([type=radio]),textarea'));
      els.push(form.querySelector('input[name="interest"]'));
      var bad = els.filter(function (el) { return !check(el); });
      if (bad.length) { (bad[0].type === 'radio' ? bad[0] : bad[0]).focus(); return; }
      var data = new FormData(form);
      var endpoint = form.getAttribute('data-endpoint');
      var sub = 'Demo request: ' + data.get('interest') + ' · ' + data.get('company');
      var body = 'Name: ' + data.get('name') + '\nWork email: ' + data.get('email') + '\nCompany: ' + data.get('company') + '\nInterested in: ' + data.get('interest') + '\n\n' + (data.get('message') || '');
      function say(cls, msg) { status.className = 'status show ' + cls; status.textContent = msg; status.focus(); }
      if (endpoint) {
        fetch(endpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
          .then(function (r) { if (!r.ok) throw 0; form.reset(); say('ok', status.getAttribute('data-ok')); })
          .catch(function () { say('bad', status.getAttribute('data-bad')); });
      } else {
        window.location.href = 'mailto:' + mail + '?subject=' + encodeURIComponent(sub) + '&body=' + encodeURIComponent(body);
        say('ok', status.getAttribute('data-mailto-msg'));
      }
    });
  }
})();
