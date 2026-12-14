// HMI Korkom UPI 2026–2027 — interaksi halaman
(function () {
  document.documentElement.classList.add('js');
  const nav = document.getElementById('nav');
  const toggle = document.getElementById('navToggle');
  const menu = document.getElementById('navMenu');
  const toTop = document.getElementById('toTop');

  // Navbar berubah warna saat digulir + tombol kembali ke atas
  const onScroll = () => {
    const y = window.scrollY;
    nav.classList.toggle('is-scrolled', y > 40);
    toTop.classList.toggle('is-visible', y > 600);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Menu mobile
  toggle.addEventListener('click', () => {
    const open = menu.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.add('is-scrolled');
  });
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    menu.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
  }));

  // Tandai menu aktif sesuai bagian yang sedang dilihat
  const links = [...menu.querySelectorAll('a')];
  const sections = links.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  const spy = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        links.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id));
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach(s => spy.observe(s));

  // Animasi muncul saat digulir
  const reveal = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('is-visible'); reveal.unobserve(e.target); }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(el => reveal.observe(el));

  // Penghitung angka statistik
  const counter = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const target = Number(el.dataset.count);
      const suffix = el.dataset.suffix || '';
      const start = target > 1900 ? target - 60 : 0; // tahun (1947) cukup bergulir sedikit
      const dur = 1400;
      const t0 = performance.now();
      const step = now => {
        const p = Math.min((now - t0) / dur, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(start + (target - start) * eased) + (p === 1 ? suffix : '');
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
      counter.unobserve(el);
    });
  }, { threshold: 0.6 });
  document.querySelectorAll('[data-count]').forEach(el => counter.observe(el));

  // Tab program kerja
  document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.tab').forEach(t => t.classList.toggle('is-active', t === tab));
      document.querySelectorAll('.tab-panel').forEach(p => {
        const active = p.id === 'tab-' + tab.dataset.tab;
        p.classList.toggle('is-active', active);
        if (active) p.querySelectorAll('.reveal').forEach(r => r.classList.add('is-visible'));
      });
    });
  });

  // Lightbox: klik foto dokumentasi untuk memperbesar
  const lb = document.createElement('div');
  lb.className = 'lightbox';
  lb.setAttribute('role', 'dialog');
  lb.setAttribute('aria-modal', 'true');
  lb.innerHTML = '<button class="lightbox__close" aria-label="Tutup">×</button>' +
    '<button class="lightbox__prev" aria-label="Sebelumnya">‹</button>' +
    '<img alt=""><p></p>' +
    '<button class="lightbox__next" aria-label="Berikutnya">›</button>';
  document.body.appendChild(lb);
  const lbImg = lb.querySelector('img');
  const lbCap = lb.querySelector('p');
  let group = [], idx = 0;
  const show = i => {
    idx = (i + group.length) % group.length;
    const img = group[idx];
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt;
    const cap = img.closest('figure')?.querySelector('figcaption');
    lbCap.textContent = cap ? cap.textContent : img.alt;
  };
  const close = () => lb.classList.remove('is-open');
  // Satu grup per program, supaya tombol ‹ › bergeser di antara foto program yang sama
  document.querySelectorAll('.proker-block, .proker-card__gallery').forEach(g => {
    const imgs = [...g.querySelectorAll('img')];
    imgs.forEach((img, i) => img.addEventListener('click', () => {
      group = imgs; show(i); lb.classList.add('is-open');
    }));
  });
  lb.querySelector('.lightbox__close').addEventListener('click', close);
  lb.querySelector('.lightbox__prev').addEventListener('click', () => show(idx - 1));
  lb.querySelector('.lightbox__next').addEventListener('click', () => show(idx + 1));
  lb.addEventListener('click', e => { if (e.target === lb) close(); });
  document.addEventListener('keydown', e => {
    if (!lb.classList.contains('is-open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') show(idx - 1);
    if (e.key === 'ArrowRight') show(idx + 1);
  });

  // Tombol yang belum aktif
  document.querySelectorAll('[aria-disabled="true"]').forEach(b => b.addEventListener('click', e => e.preventDefault()));

  document.getElementById('year').textContent = new Date().getFullYear();
})();
