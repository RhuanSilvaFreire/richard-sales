/* ============================================================
   animations.js — Richard Sales LP
   Transição por seção individual · Lock · FAQ · Count-up
============================================================ */

(function () {
  'use strict';

  const isMobile = () => window.innerWidth <= 768;

  const sections = Array.from(document.querySelectorAll('.snap-section'));
  const navDots  = Array.from(document.querySelectorAll('.section-nav__dot'));

  let current = 0;
  let locked  = false;

  const DUR  = 650; // ms
  const EASE = 'cubic-bezier(0.76, 0, 0.24, 1)';

  // ── Prepara todas as seções na inicialização ──────────────
  function initSections() {
    sections.forEach((s, i) => {
      s.style.position   = 'fixed';
      s.style.inset      = '0';
      s.style.transition = 'none';
      s.style.zIndex     = i === 0 ? '1' : '0';

      if (i === 0) {
        s.style.opacity   = '1';
        s.style.transform = 'translateY(0)';
        s.style.pointerEvents = 'auto';
      } else {
        s.style.opacity   = '0';
        s.style.transform = 'translateY(60px)';
        s.style.pointerEvents = 'none';
      }
    });
  }

  // ── Navega para seção ─────────────────────────────────────
  function goTo(idx) {
    if (locked) return;
    if (idx < 0 || idx >= sections.length) return;
    if (idx === current) return;

    locked = true;

    const prev    = sections[current];
    const next    = sections[idx];
    const goingDown = idx > current;
    current = idx;

    // Posiciona a próxima seção fora do viewport (acima ou abaixo)
    next.style.transition  = 'none';
    next.style.opacity     = '0';
    next.style.transform   = `translateY(${goingDown ? '60px' : '-60px'})`;
    next.style.zIndex      = '2';
    next.style.pointerEvents = 'none';

    // Força reflow para garantir que o estado inicial seja aplicado
    next.offsetHeight; // eslint-disable-line no-unused-expressions

    // Anima a saída da seção atual
    prev.style.transition    = `opacity ${DUR}ms ${EASE}, transform ${DUR}ms ${EASE}`;
    prev.style.opacity       = '0';
    prev.style.transform     = `translateY(${goingDown ? '-40px' : '40px'})`;
    prev.style.zIndex        = '1';
    prev.style.pointerEvents = 'none';

    // Anima a entrada da próxima seção
    next.style.transition  = `opacity ${DUR}ms ${EASE}, transform ${DUR}ms ${EASE}`;
    next.style.opacity     = '1';
    next.style.transform   = 'translateY(0)';

    updateDots(idx);

    // Ativa animações de conteúdo na metade da transição
    setTimeout(() => {
      activateSection(next);
    }, DUR * 0.4);

    // Finaliza: reseta a seção anterior e libera o lock
    setTimeout(() => {
      prev.style.zIndex = '0';
      next.style.zIndex = '1';
      next.style.pointerEvents = 'auto';
      locked = false;
    }, DUR + 80);
  }

  // ── Ativa animações internas da seção ─────────────────────
  function activateSection(section) {
    if (section.classList.contains('is-active')) return;
    section.classList.add('is-active');
    section.querySelectorAll('.count-up[data-count]').forEach(startCountUp);
  }

  // ── Count-up ──────────────────────────────────────────────
  function startCountUp(el) {
    if (el.dataset.started) return;
    el.dataset.started = 'true';
    const target = parseInt(el.dataset.count, 10);
    const dur    = 1400;
    const t0     = performance.now();
    function tick(now) {
      const p = Math.min((now - t0) / dur, 1);
      el.textContent = Math.floor((1 - Math.pow(1 - p, 3)) * target).toLocaleString('pt-BR');
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  // ── Dots ──────────────────────────────────────────────────
  function updateDots(idx) {
    navDots.forEach((d, i) => d.classList.toggle('active', i === idx));
  }

  // ── Wheel ─────────────────────────────────────────────────
  window.addEventListener('wheel', (e) => {
    if (isMobile()) return;
    e.preventDefault();
    if (locked) return;
    goTo(e.deltaY > 0 ? current + 1 : current - 1);
  }, { passive: false });

  // ── Touch ─────────────────────────────────────────────────
  let ty0 = 0;
  window.addEventListener('touchstart', (e) => { ty0 = e.touches[0].clientY; }, { passive: true });
  window.addEventListener('touchend', (e) => {
    if (isMobile()) return;
    const d = ty0 - e.changedTouches[0].clientY;
    if (Math.abs(d) < 40 || locked) return;
    goTo(d > 0 ? current + 1 : current - 1);
  }, { passive: true });

  // ── Keyboard ──────────────────────────────────────────────
  window.addEventListener('keydown', (e) => {
    if (isMobile()) return;
    if (['ArrowDown', 'PageDown'].includes(e.key)) { e.preventDefault(); goTo(current + 1); }
    if (['ArrowUp',   'PageUp'  ].includes(e.key)) { e.preventDefault(); goTo(current - 1); }
  });

  // ── Dots clicáveis ────────────────────────────────────────
  navDots.forEach((dot, i) => {
    dot.addEventListener('click', () => goTo(i));
  });

  // ── FAQ Accordion ─────────────────────────────────────────
  document.querySelectorAll('.faq__trigger').forEach((trigger) => {
    const content = document.getElementById(trigger.getAttribute('aria-controls'));
    if (!content) return;
    content.style.maxHeight = '0';
    content.hidden = false;
    trigger.addEventListener('click', () => {
      const open = trigger.getAttribute('aria-expanded') === 'true';
      document.querySelectorAll('.faq__trigger').forEach((t) => {
        if (t === trigger) return;
        t.setAttribute('aria-expanded', 'false');
        const c = document.getElementById(t.getAttribute('aria-controls'));
        if (c) c.style.maxHeight = '0';
      });
      trigger.setAttribute('aria-expanded', String(!open));
      content.style.maxHeight = open ? '0' : content.scrollHeight + 'px';
    });
  });

  // ── Init ──────────────────────────────────────────────────
  initSections();
  activateSection(sections[0]);
  updateDots(0);

})();
