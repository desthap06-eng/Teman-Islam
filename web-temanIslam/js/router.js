// ============================================================
//  TemanIslam — router.js
//  Router hash (#/kelas, #/kelas/ibadah, #/home/fitur) untuk satu halaman.
//  Perpindahan halaman = geser ke samping tanpa reload.
//  Urutan halaman menentukan arah geser (maju -> kiri, mundur -> kanan).
// ============================================================
(function () {
  const ROUTES = ['home', 'kelas', 'lab', 'kuis'];
  const DURATION = 520;                       // ms, samakan dengan CSS --view-ms
  const app    = document.getElementById('app');
  const navbar = document.querySelector('.navbar');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const views  = {};
  ROUTES.forEach(r => { views[r] = document.getElementById('view-' + r); });

  let current = null;
  let busy    = false;
  let queued  = null;

  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  function parse() {
    const parts = location.hash.replace(/^#\/?/, '').split('/');
    const route = ROUTES.includes(parts[0]) ? parts[0] : 'home';
    return { route, sub: parts[1] || '' };
  }

  function setChrome(route) {
    // Penanda menu aktif + navbar solid di halaman dengan hero gelap
    document.querySelectorAll('.nav-links a[data-route]').forEach(a => {
      const on = a.dataset.route === route;
      a.classList.toggle('active', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    if (navbar) navbar.classList.toggle('navbar-solid', route !== 'home');
    document.title = views[route].dataset.title || 'TemanIslam';
    if (window.Progress) Progress.updateLastPage(route);
  }

  function enterHook(route, sub) {
    const mod = window['TI_' + route];
    if (mod && typeof mod.enter === 'function') mod.enter(sub);
    if (route === 'kelas' && sub && window.TI_kelas) TI_kelas.showTab(sub);
  }

  function scrollToSub(route, sub, smooth) {
    if (!sub || route === 'kelas') return;
    const el = document.getElementById(sub);
    if (!el || !views[route].contains(el)) return;
    const top = el.getBoundingClientRect().top + window.scrollY - 80;
    window.scrollTo({ top, behavior: smooth ? 'smooth' : 'instant' });
  }

  function finish(route, sub) {
    busy = false;
    app.focus({ preventScroll: true });
    scrollToSub(route, sub, true);
    if (queued) {
      const q = queued; queued = null;
      if (q.route !== current) go(q.route, q.sub);
    }
  }

  function go(route, sub, first) {
    const inEl = views[route];

    // Muat pertama: tampil langsung tanpa animasi
    if (first || !current || reduce.matches) {
      if (current && current !== route) views[current].classList.remove('is-active');
      current = route;
      enterHook(route, sub);
      inEl.classList.add('is-active');
      setChrome(route);
      window.scrollTo({ top: 0, behavior: 'instant' });
      requestAnimationFrame(() => scrollToSub(route, sub, false));
      return;
    }

    const from  = current;
    const outEl = views[from];
    const dir   = ROUTES.indexOf(route) >= ROUTES.indexOf(from) ? 'next' : 'prev';

    busy = true;
    current = route;
    app.dataset.dir = dir;

    enterHook(route, sub);                    // siapkan konten sebelum tampil
    setChrome(route);

    // Halaman lama dilepas dari alur dokumen & dipertahankan pada posisi scroll-nya
    outEl.style.setProperty('--leave-top', (-window.scrollY) + 'px');
    outEl.classList.remove('is-active');
    outEl.classList.add('is-leaving');
    inEl.classList.add('is-active', 'is-entering');
    window.scrollTo({ top: 0, behavior: 'instant' });

    setTimeout(() => {
      outEl.classList.remove('is-leaving');
      outEl.style.removeProperty('--leave-top');
      inEl.classList.remove('is-entering');
      finish(route, sub);
    }, DURATION);
  }

  function onHash() {
    const { route, sub } = parse();
    if (busy) { queued = { route, sub }; return; }
    if (route === current) {                  // halaman sama: hanya sub-bagian / tab
      if (route === 'kelas' && window.TI_kelas) TI_kelas.showTab(sub);
      if (sub) scrollToSub(route, sub, true);
      return;
    }
    go(route, sub);
  }

  window.addEventListener('hashchange', onHash);

  // Klik tautan ke halaman yang sedang aktif: gulir ke atas / ke bagian tujuan
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href^="#/"]');
    if (!a) return;
    const target = new URL(a.href, location.href).hash;
    if (target === location.hash || (!location.hash && target === '#/home')) {
      e.preventDefault();
      const { route, sub } = parse();
      if (sub && route !== 'kelas') scrollToSub(route, sub, true);
      else window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });

  // Pastikan hash valid lalu tampilkan halaman awal
  const init = parse();
  if (!location.hash) history.replaceState(null, '', '#/home');
  go(init.route, init.sub, true);
})();
