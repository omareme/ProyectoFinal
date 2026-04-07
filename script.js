/* ===============================================
   MATERIA OBJETO  OMAR MONTES— Portfolio JS
   Animaciones, interacciones y comportamientos
   ======================================================== */

'use strict';

// ======================================
// 1. CURSOR PERSONALIZADO
// ====================================================
const cursor = document.getElementById('cursor');
const cursorDot = cursor?.querySelector('.cursor__dot');
const cursorRing = cursor?.querySelector('.cursor__ring');

let mouseX = 0, mouseY = 0;
let ringX = 0, ringY = 0;

function initCursor() {
  if (!cursor || window.matchMedia('(pointer: coarse)').matches) {
    if (cursor) cursor.style.display = 'none';
    return;
  }

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    // Dot sigue inmediatamente
    cursorDot.style.transform = `translate(${mouseX}px, ${mouseY}px) translate(-50%, -50%)`;
  });

  // Ring con inercia suave
  function animateCursor() {
    ringX += (mouseX - ringX) * 0.12;
    ringY += (mouseY - ringY) * 0.12;
    cursorRing.style.transform = `translate(${ringX}px, ${ringY}px) translate(-50%, -50%)`;
    requestAnimationFrame(animateCursor);
  }
  animateCursor();

  // Hover states en elementos interactivos
  const hoverTargets = document.querySelectorAll('a, button, .project-card, .service-card, .material-card, input, textarea, select');
  hoverTargets.forEach(el => {
    el.addEventListener('mouseenter', () => cursor.classList.add('is-hovering'));
    el.addEventListener('mouseleave', () => cursor.classList.remove('is-hovering'));
  });
}

// ========================================================
// 2. SCROLL PROGRESS BAR
// ====================================
function initScrollProgress() {
  const bar = document.createElement('div');
  bar.className = 'scroll-progress';
  document.body.prepend(bar);

  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = (scrollTop / docHeight) * 100;
    bar.style.width = `${pct}%`;
  }, { passive: true });
}

// ======================================================
// 3. NAVEGACIÓN LATERAL (SIDENAV)
// ====================================================
function initSidenav() {
  const sidenav = document.getElementById('sidenav');
  const trigger = document.getElementById('sidenav-trigger');
  if (!sidenav || !trigger) return;

  let leaveTimeout;

  trigger.addEventListener('mouseenter', () => {
    clearTimeout(leaveTimeout);
    sidenav.classList.add('is-open');
  });

  sidenav.addEventListener('mouseleave', () => {
    leaveTimeout = setTimeout(() => sidenav.classList.remove('is-open'), 300);
  });

  sidenav.addEventListener('mouseenter', () => clearTimeout(leaveTimeout));

  // Links activos al hacer scroll
  const sections = document.querySelectorAll('section[id]');
  const navLinks = sidenav.querySelectorAll('.sidenav__link');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(link => {
          link.classList.remove('is-active');
          if (link.getAttribute('href') === `#${entry.target.id}`) {
            link.classList.add('is-active');
          }
        });
      }
    });
  }, { threshold: 0.3 });

  sections.forEach(s => observer.observe(s));
}

// ==================================================
// 4. MOBILE NAV
// ========================================================
function initMobileNav() {
  const menuBtn = document.getElementById('menu-btn');
  if (!menuBtn) return;

  const mobileNav = document.createElement('nav');
  mobileNav.className = 'mobile-nav';
  mobileNav.setAttribute('aria-label', 'Menú móvil');
  mobileNav.innerHTML = `
    <a href="#inicio">Inicio</a>
    <a href="#proyectos">Proyectos</a>
    <a href="#proceso">Proceso</a>
    <a href="#servicios">Servicios</a>
    <a href="#contacto">Contacto</a>
  `;
  document.body.appendChild(mobileNav);

  let isOpen = false;

  function toggleMenu() {
    isOpen = !isOpen;
    mobileNav.classList.toggle('is-open', isOpen);
    menuBtn.setAttribute('aria-expanded', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
    const spans = menuBtn.querySelectorAll('span');
    if (isOpen) {
      spans[0].style.transform = 'translateY(6.5px) rotate(45deg)';
      spans[1].style.transform = 'translateY(-6.5px) rotate(-45deg)';
    } else {
      spans[0].style.transform = '';
      spans[1].style.transform = '';
    }
  }

  menuBtn.addEventListener('click', toggleMenu);
  mobileNav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => { if (isOpen) toggleMenu(); });
  });
}

// ==================================================
// 5. REVEAL ON SCROLL (INTERSECTION OBSERVER)
// ===============================================
function initRevealOnScroll() {
  const revealEls = document.querySelectorAll('.reveal-up, .reveal-right');

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        // Stagger dentro del mismo padre
        const siblings = [...entry.target.parentElement.querySelectorAll('.reveal-up, .reveal-right')];
        const idx = siblings.indexOf(entry.target);
        setTimeout(() => {
          entry.target.classList.add('is-visible');
        }, idx * 80);
        io.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -60px 0px'
  });

  revealEls.forEach(el => io.observe(el));
}

// ============================================
// 6. SKILL BARS (ANIMACIÓN AL ENTRAR EN VIEWPORT)
// ==============================================
function initSkillBars() {
  const fills = document.querySelectorAll('.skill-bar__fill');

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const fill = entry.target;
        fill.style.width = `${fill.dataset.width || 0}%`;
        io.unobserve(fill);
      }
    });
  }, { threshold: 0.5 });

  fills.forEach(f => io.observe(f));
}

// ===============================================
// 7. CANVAS HERO — PARTÍCULAS FLOTANTES
// =========================================================
function initHeroCanvas() {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let W, H, particles = [];
  const PARTICLE_COUNT = 80;

  function resize() {
    W = canvas.width = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }

  class Particle {
    constructor() { this.reset(true); }
    reset(init = false) {
      this.x = Math.random() * W;
      this.y = init ? Math.random() * H : H + 10;
      this.vx = (Math.random() - 0.5) * 0.3;
      this.vy = -Math.random() * 0.5 - 0.1;
      this.size = Math.random() * 1.5 + 0.3;
      this.alpha = Math.random() * 0.5 + 0.1;
      this.life = 0;
      this.maxLife = Math.random() * 400 + 200;
    }
    update() {
      this.x += this.vx;
      this.y += this.vy;
      this.life++;
      if (this.y < -10 || this.life > this.maxLife) this.reset();
    }
    draw() {
      const progress = this.life / this.maxLife;
      const a = this.alpha * Math.sin(Math.PI * progress);
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(228, 13, 145, ${a})`;
      ctx.fill();
    }
  }

  function init() {
    resize();
    particles = Array.from({ length: PARTICLE_COUNT }, () => new Particle());
  }

  function animate() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => { p.update(); p.draw(); });

    // Líneas de conexión sutiles
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 80) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(228, 13, 145, ${0.04 * (1 - dist / 80)})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(animate);
  }

  init();
  animate();
  window.addEventListener('resize', () => {
    resize();
    particles = Array.from({ length: PARTICLE_COUNT }, () => new Particle());
  });
}

// ================================================
// 8. HERO TITLE — REVEAL ANIMADO AL CARGAR
// ===================================================
function initHeroTextReveal() {
  const titleLines = document.querySelectorAll('.hero__title-line');

  titleLines.forEach((line, i) => {
    line.style.opacity = '0';
    line.style.transform = 'translateY(60px)';
    line.style.transition = `opacity 0.8s cubic-bezier(0.16,1,0.3,1) ${i * 0.12 + 0.3}s,
                              transform 0.8s cubic-bezier(0.16,1,0.3,1) ${i * 0.12 + 0.3}s`;
    // Forzar reflow para que la transición arranque
    setTimeout(() => {
      line.style.opacity = '1';
      line.style.transform = 'translateY(0)';
    }, 50);
  });

  // Eyebrow, sub y CTA
  const otherHero = document.querySelectorAll('.hero__eyebrow, .hero__sub, .hero__cta');
  otherHero.forEach((el, i) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = `opacity 0.6s var(--ease-out) ${0.6 + i * 0.1}s,
                            transform 0.6s var(--ease-out) ${0.6 + i * 0.1}s`;
    setTimeout(() => {
      el.style.opacity = '1';
      el.style.transform = 'translateY(0)';
    }, 50);
  });
}

// ===============================================
// 9. SMOOTH SCROLL
// ======================================================
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      const offsetTop = target.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top: offsetTop, behavior: 'smooth' });
    });
  });
}

// =====================================================
// 10. FORMULARIO DE CONTACTO (simulado)
// =================================================
function initContactForm() {
  const form = document.getElementById('contact-form');
  const success = document.getElementById('form-success');
  if (!form || !success) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    const originalText = btn.textContent;
    btn.textContent = 'Enviando…';
    btn.disabled = true;

    setTimeout(() => {
      form.querySelectorAll('input, textarea, select').forEach(input => { input.value = ''; });
      btn.textContent = originalText;
      btn.disabled = false;
      success.classList.add('is-visible');
      setTimeout(() => success.classList.remove('is-visible'), 5000);
    }, 1400);
  });

  // Validación visual en tiempo real
  form.querySelectorAll('input[required], textarea[required]').forEach(input => {
    input.addEventListener('blur', () => {
      input.style.borderColor = !input.value.trim() ? 'rgba(255, 80, 80, 0.4)' : '';
    });
    input.addEventListener('input', () => {
      if (input.value.trim()) input.style.borderColor = '';
    });
  });
}

// ===================================================
// 11. PROJECT CARDS — HOVER PARALLAX
// ========================================================
function initCardParallax() {
  document.querySelectorAll('.project-card').forEach(card => {
    const media = card.querySelector('.project-card__media');
    if (!media) return;

    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      // Aplicamos el parallax sobre la img, no el container (para no romper overflow:hidden)
      const img = media.querySelector('.project-card__bg-img');
      if (img) img.style.transform = `scale(1.06) translate(${x * 10}px, ${y * 6}px)`;
    });

    card.addEventListener('mouseleave', () => {
      const img = media.querySelector('.project-card__bg-img');
      if (img) img.style.transform = '';
    });
  });
}

// ===================================================
// 12. HEADER — HIDE ON SCROLL DOWN, SHOW ON SCROLL UP
// ========================================
function initHeaderBehavior() {
  const header = document.getElementById('header');
  if (!header) return;

  let lastScroll = 0;
  let ticking = false;

  header.style.transition = 'transform 0.4s cubic-bezier(0.16,1,0.3,1), background 0.4s';

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const current = window.scrollY;
        header.style.transform = (current > lastScroll && current > 200)
          ? 'translateY(-100%)'
          : 'translateY(0)';
        lastScroll = current;
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
}

// ====================================================
// 13. GALLERY LIGHTBOX — muestra la imagen real en fullscreen
// ==========================================================
function initGalleryLightbox() {
  // Inyectar estilos de animación
  const style = document.createElement('style');
  style.textContent = `
    @keyframes lbFadeIn  { from { opacity: 0; } to { opacity: 1; } }
    @keyframes lbFadeOut { from { opacity: 1; } to { opacity: 0; } }
    @keyframes lbScaleIn { from { transform: scale(0.92); opacity: 0; } to { transform: scale(1); opacity: 1; } }
  `;
  document.head.appendChild(style);

  document.querySelectorAll('.gallery__item').forEach(item => {
    item.style.cursor = 'zoom-in';
    item.setAttribute('tabindex', '0');
    item.setAttribute('role', 'button');

    const activate = () => {
      const img = item.querySelector('img');
      if (!img) return;

      const lightbox = document.createElement('div');
      lightbox.style.cssText = `
        position: fixed; inset: 0; z-index: 9000;
        background: rgba(8,8,8,0.96);
        backdrop-filter: blur(20px);
        display: flex; align-items: center; justify-content: center;
        padding: 2rem;
        animation: lbFadeIn 0.3s ease;
      `;

      const imgWrap = document.createElement('div');
      imgWrap.style.cssText = `
        max-width: min(90vw, 1000px);
        max-height: 85vh;
        border-radius: 12px;
        overflow: hidden;
        border: 1px solid rgba(140,138,132,0.2);
        animation: lbScaleIn 0.35s cubic-bezier(0.16,1,0.3,1);
      `;

      const fullImg = document.createElement('img');
      fullImg.src = img.src;
      fullImg.alt = img.alt;
      fullImg.style.cssText = `
        width: 100%;
        height: 100%;
        max-height: 85vh;
        object-fit: ${img.classList.contains('gallery__img--contain') ? 'contain' : 'cover'};
        display: block;
      `;

      const closeBtn = document.createElement('button');
      closeBtn.innerHTML = '✕';
      closeBtn.setAttribute('aria-label', 'Cerrar');
      closeBtn.style.cssText = `
        position: absolute; top: 1.5rem; right: 1.5rem;
        color: rgba(240,238,232,0.6); font-size: 1.5rem;
        background: rgba(20,20,20,0.8); border: 1px solid rgba(140,138,132,0.2);
        border-radius: 50%; width: 44px; height: 44px;
        display: flex; align-items: center; justify-content: center;
        font-family: 'JetBrains Mono', monospace;
        transition: color 0.2s, background 0.2s;
        cursor: pointer;
      `;
      closeBtn.addEventListener('mouseenter', () => {
        closeBtn.style.color = 'rgba(228,13,145,0.9)';
        closeBtn.style.background = 'rgba(228,13,145,0.1)';
      });
      closeBtn.addEventListener('mouseleave', () => {
        closeBtn.style.color = 'rgba(240,238,232,0.6)';
        closeBtn.style.background = 'rgba(20,20,20,0.8)';
      });

      imgWrap.appendChild(fullImg);
      lightbox.appendChild(imgWrap);
      lightbox.appendChild(closeBtn);
      document.body.appendChild(lightbox);
      document.body.style.overflow = 'hidden';

      const close = () => {
        lightbox.style.animation = 'lbFadeOut 0.2s ease forwards';
        setTimeout(() => { lightbox.remove(); document.body.style.overflow = ''; }, 200);
      };

      lightbox.addEventListener('click', (e) => { if (e.target === lightbox) close(); });
      closeBtn.addEventListener('click', close);
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); }, { once: true });
    };

    item.addEventListener('click', activate);
    item.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') activate(); });
  });
}

// =====================================================
// 14. MARQUEE en footer
// ===================================================
function initFooterMarquee() {
  const footer = document.querySelector('.footer');
  if (!footer) return;

  const marquee = document.createElement('div');
  marquee.style.cssText = `overflow: hidden; border-top: 1px solid rgba(140,138,132,0.1); margin-bottom: 2rem; padding: 0.5rem 0;`;

  const track = document.createElement('div');
  track.style.cssText = `
    display: flex; gap: 4rem; white-space: nowrap;
    animation: marqueeSlide 20s linear infinite;
    font-family: 'JetBrains Mono', monospace; font-size: 0.7rem;
    letter-spacing: 0.15em; text-transform: uppercase;
    color: rgba(140,138,132,0.3);
  `;

  const items = ['Diseño Industrial', '×', 'Artes Gráficas', '×', 'PVC Moldeado', '×', 'Serigrafía', '×', 'Ciudad de México', '×', 'Omar Montes', '×'];
  track.textContent = items.join('  ') + '  ' + items.join('  ');

  marquee.appendChild(track);
  footer.querySelector('.container').prepend(marquee);

  const s = document.createElement('style');
  s.textContent = `@keyframes marqueeSlide { from { transform: translateX(0); } to { transform: translateX(-50%); } }`;
  document.head.appendChild(s);
}

// ==================================================
// 15. ACTIVE NAV HIGHLIGHT
// ==================================================
function initActiveSectionHighlight() {
  const s = document.createElement('style');
  s.textContent = `.sidenav__link.is-active { color: var(--white-off) !important; }`;
  document.head.appendChild(s);
}

// ===============================================
// 16. PROJECT CARD NUMBER BADGE
// =========================================================
function initProjectCounters() {
  document.querySelectorAll('.project-card[data-index]').forEach(card => {
    const badge = document.createElement('span');
    badge.style.cssText = `
      position: absolute; top: 1rem; right: 1rem;
      font-family: 'JetBrains Mono', monospace; font-size: 0.65rem;
      letter-spacing: 0.15em; color: rgba(228,13,145,0.6);
      text-transform: uppercase; z-index: 3;
      background: rgba(8,8,8,0.5); padding: 3px 8px;
      border-radius: 999px;
    `;
    badge.textContent = `Nº ${card.dataset.index}`;
    card.appendChild(badge);
  });
}

// ===========================================================
// INIT — Ejecutar todo cuando el DOM esté listo
// =========================================================
document.addEventListener('DOMContentLoaded', () => {
  initCursor();
  initScrollProgress();
  initSidenav();
  initMobileNav();
  initRevealOnScroll();
  initSkillBars();
  initHeroCanvas();
  initHeroTextReveal();
  initSmoothScroll();
  initContactForm();
  initCardParallax();
  initHeaderBehavior();
  initFooterMarquee();
  initActiveSectionHighlight();
  initGalleryLightbox();
  initProjectCounters();

});
