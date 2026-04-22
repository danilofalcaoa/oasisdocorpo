/* ============================================================
   OÁSIS DO CORPO — script.js
   Vanilla JS · Sem dependências externas
   ============================================================ */

'use strict';

/* ========== NAVBAR: sombra ao scroll ========== */
(function () {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;

  const onScroll = () => {
    if (window.scrollY > 20) {
      navbar.classList.add('is-scrolled');
    } else {
      navbar.classList.remove('is-scrolled');
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

/* ========== ANIMAÇÕES FADE-UP (IntersectionObserver) ========== */
(function () {
  const els = document.querySelectorAll('.fade-up');
  if (!els.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          const delay = entry.target.dataset.delay || 0;
          setTimeout(
            () => entry.target.classList.add('is-visible'),
            parseInt(delay)
          );
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  /* Adiciona stagger delay para elementos em grid */
  document.querySelectorAll('.benefits__grid, .services__grid, .testimonials__grid, .differentials__list, .about__credentials').forEach((grid) => {
    grid.querySelectorAll('.fade-up').forEach((el, i) => {
      el.dataset.delay = i * 80;
    });
  });

  els.forEach((el) => observer.observe(el));
})();

/* ========== MENU MOBILE (hamburger) ========== */
(function () {
  const toggle = document.getElementById('navbarToggle');
  const nav = document.getElementById('navbarNav');
  if (!toggle || !nav) return;

  toggle.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    toggle.setAttribute('aria-label', isOpen ? 'Fechar menu' : 'Abrir menu');
  });

  nav.querySelectorAll('.navbar__link').forEach((link) => {
    link.addEventListener('click', () => {
      nav.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Abrir menu');
    });
  });
})();

/* ========== FAQ ACCORDION ========== */
(function () {
  const questions = document.querySelectorAll('.faq-item__question');
  if (!questions.length) return;

  questions.forEach((btn) => {
    btn.addEventListener('click', () => {
      const isOpen = btn.getAttribute('aria-expanded') === 'true';

      /* Fechar todos */
      questions.forEach((b) => {
        b.setAttribute('aria-expanded', 'false');
        const answer = b.nextElementSibling;
        if (answer) answer.hidden = true;
      });

      /* Abrir o clicado (se estava fechado) */
      if (!isOpen) {
        btn.setAttribute('aria-expanded', 'true');
        const answer = btn.nextElementSibling;
        if (answer) answer.hidden = false;
      }
    });
  });
})();

/* ========== SCROLL SUAVE PARA ÂNCORAS ========== */
(function () {
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('href').slice(1);
      const target = document.getElementById(targetId);
      if (!target) return;

      e.preventDefault();
      const navbarHeight = document.getElementById('navbar')?.offsetHeight || 0;
      const top = target.getBoundingClientRect().top + window.scrollY - navbarHeight;

      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
})();

/* ========== WHATSAPP: adiciona parâmetro UTM opcional ========== */
/* Facilita rastrear de qual seção o clique veio */
(function () {
  const wLinks = document.querySelectorAll('a[href*="wa.me"]');
  wLinks.forEach((link) => {
    link.addEventListener('click', () => {
      /* Registrar evento para análise futura (Google Analytics / Meta Pixel) */
      if (typeof gtag === 'function') {
        gtag('event', 'whatsapp_click', { event_category: 'CTA', event_label: link.closest('section')?.id || 'unknown' });
      }
    });
  });
})();

/* ========== BEFORE/AFTER SLIDER (pronto para ativar quando as fotos chegarem) ==========
   Para ativar: adicionar .before-after no HTML com as duas imagens e remover o comentário.

document.querySelectorAll('.before-after').forEach((el) => {
  const range = el.querySelector('.before-after__range');
  if (!range) return;
  range.addEventListener('input', () => {
    el.style.setProperty('--position', range.value + '%');
  });
});
========== */

/* ========== CARROSSEL DE VÍDEOS — TRANSFORMAÇÕES ========== */
(function () {
  const track = document.getElementById('resultadosTrack');
  if (!track) return;

  const wrapper = track.parentElement;
  const cards = Array.from(track.querySelectorAll('.resultado-card'));
  const prevBtn = document.getElementById('resultadosPrev');
  const nextBtn = document.getElementById('resultadosNext');
  const dotsContainer = document.getElementById('resultadosDots');
  const GAP = parseInt(getComputedStyle(track).gap) || 16;

  let currentIndex = 0;
  let isDragging = false;
  let dragStartX = 0;
  let dragDist = 0;

  function visibleCount() {
    const w = window.innerWidth;
    if (w >= 1024) return 4;
    if (w >= 768)  return 3;
    if (w >= 480)  return 2;
    return 1;
  }

  function stepPx() {
    return cards[0].offsetWidth + GAP;
  }

  function maxIndex() {
    return Math.max(0, cards.length - visibleCount());
  }

  function pauseAll() {
    cards.forEach((card) => {
      const video = card.querySelector('video');
      if (video && !video.paused) video.pause();
      card.classList.remove('playing');
    });
  }

  function syncUI() {
    if (prevBtn) prevBtn.disabled = currentIndex === 0;
    if (nextBtn) nextBtn.disabled = currentIndex >= maxIndex();

    const dots = dotsContainer ? dotsContainer.querySelectorAll('.carousel-dot') : [];
    dots.forEach((dot, i) => dot.classList.toggle('active', i === currentIndex));
  }

  function goTo(i) {
    currentIndex = Math.min(Math.max(i, 0), maxIndex());
    track.style.transform = `translateX(-${currentIndex * stepPx()}px)`;
    pauseAll();
    syncUI();
  }

  function buildDots() {
    if (!dotsContainer) return;
    dotsContainer.innerHTML = '';
    const total = maxIndex() + 1;
    for (let i = 0; i < total; i++) {
      const dot = document.createElement('button');
      dot.className = 'carousel-dot' + (i === 0 ? ' active' : '');
      dot.setAttribute('role', 'tab');
      dot.setAttribute('aria-label', `Slide ${i + 1}`);
      dot.addEventListener('click', () => goTo(i));
      dotsContainer.appendChild(dot);
    }
  }

  /* Botões de navegação */
  if (prevBtn) prevBtn.addEventListener('click', () => goTo(currentIndex - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => goTo(currentIndex + 1));

  /* Click-to-play */
  cards.forEach((card) => {
    card.addEventListener('click', () => {
      const video = card.querySelector('video');
      if (!video) return;

      if (card.classList.contains('playing')) {
        video.pause();
        return;
      }

      pauseAll();
      video.play().catch(() => {
        video.muted = true;
        video.play();
      });
    });
  });

  /* Sincronizar estado playing com eventos do vídeo */
  cards.forEach((card) => {
    const video = card.querySelector('video');
    if (!video) return;
    video.addEventListener('play',  () => card.classList.add('playing'));
    video.addEventListener('pause', () => card.classList.remove('playing'));
    video.addEventListener('ended', () => card.classList.remove('playing'));
  });

  /* Swipe touch */
  wrapper.addEventListener('touchstart', (e) => {
    dragStartX = e.touches[0].clientX;
    dragDist = 0;
  }, { passive: true });

  wrapper.addEventListener('touchmove', (e) => {
    dragDist = e.touches[0].clientX - dragStartX;
  }, { passive: true });

  wrapper.addEventListener('touchend', () => {
    if (Math.abs(dragDist) > 48) {
      goTo(dragDist < 0 ? currentIndex + 1 : currentIndex - 1);
    }
  });

  /* Drag mouse */
  wrapper.addEventListener('mousedown', (e) => {
    isDragging = true;
    dragStartX = e.clientX;
    dragDist = 0;
  });

  window.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    dragDist = e.clientX - dragStartX;
  });

  window.addEventListener('mouseup', () => {
    if (!isDragging) return;
    isDragging = false;
    if (Math.abs(dragDist) > 48) {
      goTo(dragDist < 0 ? currentIndex + 1 : currentIndex - 1);
    }
  });

  /* Pausa quando a seção sai da tela */
  const section = document.getElementById('videos');
  if (section && 'IntersectionObserver' in window) {
    new IntersectionObserver(
      (entries) => { if (!entries[0].isIntersecting) pauseAll(); },
      { threshold: 0 }
    ).observe(section);
  }

  /* Rebuild dots no resize */
  window.addEventListener('resize', () => {
    buildDots();
    goTo(Math.min(currentIndex, maxIndex()));
  }, { passive: true });

  /* Inicialização */
  buildDots();
  syncUI();
})();
