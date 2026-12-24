/* Aurora Appartamento — JavaScript del sito
   Unico file esterno, caricato da index.html e privacy.html.
   Il blocco principale si attiva solo sulla pagina principale. */

/* Anno corrente nel footer (entrambe le pagine) */
var anno = document.getElementById('anno');
if (anno) anno.textContent = new Date().getFullYear();

/* ---------- Pagina principale (index.html) ---------- */
if (document.querySelector('.menu-toggle')) {
(function () {
  var d = document;
  var header = d.querySelector('header');
  var riduci = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  d.getElementById('anno').textContent = new Date().getFullYear();

  function alScroll() { header.classList.toggle('scrolled', window.scrollY > 24); }
  alScroll();
  window.addEventListener('scroll', alScroll, { passive: true });

  var toggle = d.querySelector('.menu-toggle');
  function chiudiMenu() {
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Apri il menu');
    header.classList.remove('menu-aperto');
  }
  toggle.addEventListener('click', function () {
    var aperto = toggle.getAttribute('aria-expanded') === 'true';
    if (aperto) { chiudiMenu(); return; }
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Chiudi il menu');
    header.classList.add('menu-aperto');
  });
  d.getElementById('menu').addEventListener('click', function (e) { if (e.target.closest('a')) chiudiMenu(); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape') chiudiMenu(); });

  d.querySelectorAll('[data-stagger]').forEach(function (g) {
    Array.prototype.forEach.call(g.children, function (c, i) { c.style.setProperty('--i', i); });
  });

  function conta(el) {
    var fine = parseFloat(el.dataset.target), dec = parseInt(el.dataset.decimali || '0', 10), t0 = null, durata = 1500;
    function passo(t) {
      if (t0 === null) t0 = t;
      var p = Math.min((t - t0) / durata, 1), e = 1 - Math.pow(1 - p, 3);
      el.textContent = (fine * e).toLocaleString('it-IT', { minimumFractionDigits: dec, maximumFractionDigits: dec });
      if (p < 1) requestAnimationFrame(passo);
    }
    requestAnimationFrame(passo);
  }

  var elementi = d.querySelectorAll('.rivela');
  if (!('IntersectionObserver' in window)) {
    elementi.forEach(function (el) { el.classList.add('visibile'); });
  } else {
    var io = new IntersectionObserver(function (voci) {
      voci.forEach(function (v) {
        if (!v.isIntersecting) return;
        v.target.classList.add('visibile');
        io.unobserve(v.target);
        if (!riduci) v.target.querySelectorAll('.conta').forEach(conta);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    elementi.forEach(function (el) { io.observe(el); });

    var link = {};
    d.querySelectorAll('nav ul a[href^="#"]').forEach(function (a) { link[a.getAttribute('href').slice(1)] = a; });
    var so = new IntersectionObserver(function (voci) {
      voci.forEach(function (v) {
        if (!v.isIntersecting) return;
        Object.keys(link).forEach(function (k) { link[k].removeAttribute('aria-current'); });
        if (link[v.target.id]) link[v.target.id].setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    d.querySelectorAll('main section[id]').forEach(function (s) { so.observe(s); });
  }

  var btnFoto = d.querySelector('.mostra-foto');
  var extraFoto = d.querySelectorAll('#griglia-foto .foto-extra');
  if (btnFoto && extraFoto.length > 0) {
    btnFoto.addEventListener('click', function () {
      var aperto = btnFoto.getAttribute('aria-expanded') === 'true';
      extraFoto.forEach(function (el, i) {
        el.classList.toggle('aperta', !aperto);
        if (!aperto) {
          el.classList.add('visibile');
          el.style.setProperty('--i', i % 4);
        }
      });
      btnFoto.setAttribute('aria-expanded', String(!aperto));
      btnFoto.textContent = aperto ? 'Mostra altre foto' : 'Mostra meno foto';
    });
  } else if (btnFoto) {
    btnFoto.parentElement.hidden = true;
  }

  var lb = d.getElementById('lightbox');
  var lbImg = d.getElementById('lb-img');
  var lbCap = d.getElementById('lb-didascalia');
  var imgs = Array.prototype.slice.call(d.querySelectorAll('#griglia-foto img'));
  var idxCorrente = 0;
  var startX = 0;

  function mostraFoto(i) {
    if (!imgs.length) return;
    idxCorrente = (i + imgs.length) % imgs.length;
    var target = imgs[idxCorrente];
    lbImg.src = target.currentSrc || target.getAttribute('src');
    lbImg.alt = target.alt || '';
    lbCap.textContent = (target.alt && target.alt !== 'Descrizione')
      ? target.alt + ' (' + (idxCorrente + 1) + '/' + imgs.length + ')'
      : 'Foto ' + (idxCorrente + 1) + ' di ' + imgs.length;
  }

  if (lb && lbImg && imgs.length) {
    imgs.forEach(function (img, i) {
      img.addEventListener('click', function () {
        mostraFoto(i);
        if (typeof lb.showModal === 'function') lb.showModal();
        else lb.setAttribute('open', '');
      });
    });

    d.querySelector('.lb-chiudi').addEventListener('click', function () { lb.close(); });
    d.querySelector('.lb-prev').addEventListener('click', function () { mostraFoto(idxCorrente - 1); });
    d.querySelector('.lb-next').addEventListener('click', function () { mostraFoto(idxCorrente + 1); });

    lb.addEventListener('click', function (e) {
      if (e.target === lb) lb.close();
    });

    lb.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') mostraFoto(idxCorrente - 1);
      if (e.key === 'ArrowRight') mostraFoto(idxCorrente + 1);
    });

    lb.addEventListener('touchstart', function (e) {
      startX = e.touches[0].clientX;
    }, { passive: true });

    lb.addEventListener('touchend', function (e) {
      var dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 45) mostraFoto(idxCorrente + (dx < 0 ? 1 : -1));
    }, { passive: true });
  }

  d.querySelectorAll('.scheda').forEach(function (s) {
    s.addEventListener('pointermove', function (e) {
      var r = s.getBoundingClientRect();
      s.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      s.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  /* Cookie banner & attivazione mappa */
  var CHIAVE_COOKIE = 'aurora_consenso_v1';
  var banner = d.getElementById('cookie-banner');
  var mappaCont = d.getElementById('mappa-contenitore');
  var btnMappa = d.getElementById('attiva-mappa');
  var btnApriCookie = d.getElementById('apri-cookie');
  var mappaOriginale = mappaCont ? mappaCont.innerHTML : '';

  function rimuoviMappa() {
    if (!mappaCont || !mappaCont.querySelector('iframe')) return;
    mappaCont.innerHTML = mappaOriginale;
    var nuovoBtn = d.getElementById('attiva-mappa');
    if (nuovoBtn) nuovoBtn.addEventListener('click', function () { salvaConsenso('all'); });
  }

  function caricaMappa() {
    if (!mappaCont || mappaCont.querySelector('iframe')) return;
    var src = mappaCont.getAttribute('data-src');
    if (!src) return;
    var iframe = d.createElement('iframe');
    iframe.title = 'Mappa: Aurora Appartamento, Via Giuseppe di Vittorio 87, Terni';
    iframe.loading = 'lazy';
    iframe.referrerPolicy = 'no-referrer-when-downgrade';
    iframe.src = src;
    mappaCont.innerHTML = '';
    mappaCont.appendChild(iframe);
  }

  function salvaConsenso(valore) {
    try { localStorage.setItem(CHIAVE_COOKIE, valore); } catch (err) {}
    if (banner) banner.hidden = true;
    if (valore === 'all') caricaMappa(); else rimuoviMappa();
  }

  var consensoSalvato = null;
  try { consensoSalvato = localStorage.getItem(CHIAVE_COOKIE); } catch (err) {}

  if (!consensoSalvato && banner) {
    banner.hidden = false;
  } else if (consensoSalvato === 'all') {
    caricaMappa();
  }

  if (d.getElementById('cookie-accetta')) {
    d.getElementById('cookie-accetta').addEventListener('click', function () { salvaConsenso('all'); });
  }
  if (d.getElementById('cookie-rifiuta')) {
    d.getElementById('cookie-rifiuta').addEventListener('click', function () { salvaConsenso('necessary'); });
  }
  if (btnMappa) {
    btnMappa.addEventListener('click', function () { salvaConsenso('all'); });
  }
  if (btnApriCookie && banner) {
    btnApriCookie.addEventListener('click', function () { banner.hidden = false; });
  }
})();
  (function () {
  var arrivo = document.querySelector('input[name="arrivo"]');
  var partenza = document.querySelector('input[name="partenza"]');
  var notti = document.getElementById('notti');
  if (!arrivo || !partenza || !notti) return;

  function aggiornaNotti() {
    if (!arrivo.value || !partenza.value) { notti.value = ''; return; }
    var a = new Date(arrivo.value + 'T00:00:00');
    var p = new Date(partenza.value + 'T00:00:00');
    var diff = Math.round((p - a) / 86400000);
    notti.value = diff > 0 ? diff : '';
    partenza.setCustomValidity(diff > 0 ? '' : 'La partenza deve essere dopo l\u2019arrivo.');
  }

  arrivo.addEventListener('change', aggiornaNotti);
  partenza.addEventListener('change', aggiornaNotti);
  arrivo.form.addEventListener('submit', aggiornaNotti);
})();
}
