// ============================================================
//  TemanIslam — main.js v3
//  Utility bersama untuk semua halaman
//  Materi: JavaScript DOM, Events, Intersection Observer
// ============================================================

// ---- 1. Navbar ----
// Halaman dengan hero gelap memakai class "navbar-solid" (selalu terang),
// halaman Beranda transparan di atas lalu berubah saat di-scroll.
const navbar = document.querySelector('.navbar');
if (navbar) {
  const syncNavbar = () => navbar.classList.toggle('scrolled', window.scrollY > 24);
  window.addEventListener('scroll', syncNavbar, { passive: true });
  syncNavbar();
}

// ---- 2. Mobile Nav Toggle ----
const navToggle = document.getElementById('navToggle');
const navLinks  = document.getElementById('navLinks');
if (navToggle && navLinks) {
  const setNav = (open) => {
    navLinks.classList.toggle('open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Tutup menu navigasi' : 'Buka menu navigasi');
    if (navbar) navbar.classList.toggle('nav-open', open);
  };

  navToggle.addEventListener('click', () => setNav(!navLinks.classList.contains('open')));
  navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setNav(false)));

  // Tutup menu saat klik di luar atau menekan Escape
  document.addEventListener('click', e => {
    if (navLinks.classList.contains('open') &&
        !navLinks.contains(e.target) &&
        !navToggle.contains(e.target)) setNav(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && navLinks.classList.contains('open')) { setNav(false); navToggle.focus(); }
  });
  // Reset saat layar dilebarkan
  window.matchMedia('(min-width: 769px)').addEventListener('change', e => { if (e.matches) setNav(false); });
}

// ---- 4. Scroll Reveal ----
const revealEls = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const revealObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('revealed');
        revealObs.unobserve(e.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
  revealEls.forEach(el => revealObs.observe(el));
} else {
  revealEls.forEach(el => el.classList.add('revealed'));
}

// ---- 5. Animated Counters ----
const countObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    const el  = e.target;
    const end = parseInt(el.dataset.count, 10);
    countObs.unobserve(el);
    if (isNaN(end)) return;
    const dur = 1200;
    const start = performance.now();
    function tick(now) {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.floor(eased * end).toLocaleString('id-ID');
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = end.toLocaleString('id-ID');
    }
    requestAnimationFrame(tick);
  });
}, { threshold: 0.5 });
document.querySelectorAll('[data-count]').forEach(el => {
  // Nilai akhir tampil bila animasi tidak berjalan (mis. reduced motion)
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    el.textContent = el.dataset.count;
  } else {
    countObs.observe(el);
  }
});

// ---- 6. Progress Bar Auto-animate ----
const progressObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    const fill = e.target;
    fill.style.width = (fill.dataset.target || '0') + '%';
    progressObs.unobserve(fill);
  });
}, { threshold: 0.4 });
document.querySelectorAll('.progress-fill[data-target]').forEach(el => {
  el.style.width = '0%';
  progressObs.observe(el);
});

// ---- 7. Toast ----
// Parameter kedua adalah NAMA ikon (lihat icons.js), bukan emoji.
function showToast(message, iconName = 'check-circle', duration = 3200) {
  document.querySelectorAll('.toast').forEach(t => t.remove());
  const known = window.ICON_NAMES && window.ICON_NAMES.includes(iconName);
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.setAttribute('role', 'status');
  toast.innerHTML = (window.icon ? icon(known ? iconName : 'check-circle', 'ic-lg') : '') +
                    '<span class="toast-msg"></span>';
  toast.querySelector('.toast-msg').textContent = message;
  document.body.appendChild(toast);
  requestAnimationFrame(() => requestAnimationFrame(() => toast.classList.add('show')));
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 400);
  }, duration);
}
window.showToast = showToast;

// ---- 8. Modal ----
function openModal(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeModal(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.remove('open');
  document.body.style.overflow = '';
}
window.openModal  = openModal;
window.closeModal = closeModal;

document.querySelectorAll('.modal-overlay').forEach(ov => {
  ov.addEventListener('click', e => {
    if (e.target === ov) { ov.classList.remove('open'); document.body.style.overflow = ''; }
  });
});
document.querySelectorAll('.modal-close').forEach(btn => {
  btn.addEventListener('click', () => {
    const ov = btn.closest('.modal-overlay');
    if (ov) { ov.classList.remove('open'); document.body.style.overflow = ''; }
  });
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal-overlay.open').forEach(ov => {
      ov.classList.remove('open'); document.body.style.overflow = '';
    });
  }
});

// ---- 10. Accordion modul (kelas.html) ----
// Tinggi dianimasikan lewat max-height berdasarkan scrollHeight sehingga
// modul panjang tidak pernah terpotong, lalu dilepas (none) saat terbuka.
function setModuleOpen(el, open) {
  const body   = el.querySelector('.module-body');
  const header = el.querySelector('.module-header');
  if (!body) return;
  if (header) header.setAttribute('aria-expanded', String(open));

  if (open) {
    el.classList.add('open');
    body.style.maxHeight = body.scrollHeight + 'px';
    const done = () => {
      if (el.classList.contains('open')) body.style.maxHeight = 'none';
      body.removeEventListener('transitionend', done);
    };
    body.addEventListener('transitionend', done);
  } else {
    body.style.maxHeight = body.scrollHeight + 'px';   // titik awal animasi tutup
    void body.offsetHeight;                            // reflow
    el.classList.remove('open');
    body.style.maxHeight = '0px';
  }
}

function toggleModule(id) {
  const el = document.getElementById(id);
  if (!el) return;
  const willOpen = !el.classList.contains('open');
  setModuleOpen(el, willOpen);
  if (willOpen && window.Progress) {
    Progress.startModule(id);
    if (typeof window.onModuleStart === 'function') window.onModuleStart(id);
  }
}
window.toggleModule = toggleModule;

// Aksesibilitas: header modul bisa difokus & dioperasikan keyboard
document.querySelectorAll('.module-header').forEach(h => {
  const item = h.closest('.module-item');
  if (!item) return;
  h.setAttribute('role', 'button');
  h.setAttribute('tabindex', '0');
  h.setAttribute('aria-expanded', 'false');
  h.setAttribute('aria-controls', item.id + '-body');
  h.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleModule(item.id); }
  });
});

// ---- 11. Ekspor temanIslam global (backward compat) ----
window.temanIslam = {
  openModal, closeModal,
  showToast,
  saveData: (k, v) => { try { localStorage.setItem('temanIslam_' + k, JSON.stringify(v)); } catch(e){} },
  loadData: (k, d = null) => { try { const r = localStorage.getItem('temanIslam_' + k); return r ? JSON.parse(r) : d; } catch(e){ return d; } }
};
