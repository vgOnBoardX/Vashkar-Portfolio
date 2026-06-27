/* ═══════════════════════════════════════════════════════════
   VASHKAR GHOSH PORTFOLIO — script.js
   ═══════════════════════════════════════════════════════════ */

'use strict';

/* ─── DOM REFS ───────────────────────────────────────────── */
const navbar     = document.getElementById('navbar');
const hamburger  = document.getElementById('hamburger');
const navLinks   = document.getElementById('navLinks');
const navAnchors = document.querySelectorAll('.nav-link');
const typingEl   = document.getElementById('typingText');

/* ═══════════════════════ NAVBAR SCROLL ══════════════════════ */
let lastScroll = 0;

function handleNavbarScroll() {
  const scrollY = window.scrollY;

  if (scrollY > 60) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }

  lastScroll = scrollY;
}

window.addEventListener('scroll', handleNavbarScroll, { passive: true });
handleNavbarScroll(); // run once on load

/* ═══════════════════════ HAMBURGER ══════════════════════════ */
function toggleMenu(open) {
  const isOpen = open !== undefined ? open : !navLinks.classList.contains('open');
  hamburger.classList.toggle('open', isOpen);
  navLinks.classList.toggle('open', isOpen);
  hamburger.setAttribute('aria-expanded', String(isOpen));
}

hamburger.addEventListener('click', () => toggleMenu());

// Close on nav link click (mobile)
navAnchors.forEach(link => {
  link.addEventListener('click', () => {
    if (navLinks.classList.contains('open')) {
      toggleMenu(false);
    }
  });
});

// Close on click outside
document.addEventListener('click', e => {
  if (
    navLinks.classList.contains('open') &&
    !navLinks.contains(e.target) &&
    !hamburger.contains(e.target)
  ) {
    toggleMenu(false);
  }
});

// Close on Escape key
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && navLinks.classList.contains('open')) {
    toggleMenu(false);
    hamburger.focus();
  }
});

/* ═══════════════════════ SCROLL SPY ════════════════════════ */
const sections = document.querySelectorAll('section[id]');

function updateActiveNavLink() {
  const scrollY   = window.scrollY;
  const navHeight = navbar.offsetHeight;

  let currentSection = '';

  sections.forEach(section => {
    const sectionTop    = section.offsetTop - navHeight - 80;
    const sectionBottom = sectionTop + section.offsetHeight;

    if (scrollY >= sectionTop && scrollY < sectionBottom) {
      currentSection = section.getAttribute('id');
    }
  });

  navAnchors.forEach(link => {
    const section = link.getAttribute('data-section');
    link.classList.toggle('active', section === currentSection);
  });
}

window.addEventListener('scroll', updateActiveNavLink, { passive: true });
updateActiveNavLink();

/* ═══════════════════════ INTERSECTION OBSERVER (REVEAL) ═════ */
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target); // only trigger once
      }
    });
  },
  {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px',
  }
);

document.querySelectorAll('.reveal').forEach(el => {
  revealObserver.observe(el);
});

/* ═══════════════════════ TYPING EFFECT ══════════════════════ */
(function initTyping() {
  if (!typingEl) return;

  const phrases   = [
    'Full Stack Developer · Competitive Programmer',
    'Building Beautiful Interfaces',
    'Solving Algorithmic Problems',
    'Crafting Web Experiences',
  ];

  let phraseIdx   = 0;
  let charIdx     = 0;
  let isDeleting  = false;
  let isPaused    = false;

  const TYPE_SPEED   = 55;   // ms per character
  const DELETE_SPEED = 28;   // ms per character deletion
  const PAUSE_BEFORE_DELETE = 2000; // pause at end of phrase
  const PAUSE_BEFORE_TYPE   = 400;  // pause before typing next

  function tick() {
    const phrase = phrases[phraseIdx];

    if (isPaused) return; // wait; timeout handles resume

    if (!isDeleting) {
      // Typing
      charIdx++;
      typingEl.textContent = phrase.slice(0, charIdx);

      if (charIdx === phrase.length) {
        // Finished typing; pause before delete
        isPaused = true;
        setTimeout(() => {
          isPaused    = false;
          isDeleting  = true;
          requestAnimationFrame(loop);
        }, PAUSE_BEFORE_DELETE);
        return;
      }
    } else {
      // Deleting
      charIdx--;
      typingEl.textContent = phrase.slice(0, charIdx);

      if (charIdx === 0) {
        // Finished deleting; move to next phrase
        isDeleting  = false;
        phraseIdx   = (phraseIdx + 1) % phrases.length;
        isPaused    = true;
        setTimeout(() => {
          isPaused = false;
          requestAnimationFrame(loop);
        }, PAUSE_BEFORE_TYPE);
        return;
      }
    }

    requestAnimationFrame(loop);
  }

  let lastTime = 0;

  function loop(timestamp) {
    if (isPaused) return;
    const speed = isDeleting ? DELETE_SPEED : TYPE_SPEED;
    if (timestamp - lastTime >= speed) {
      lastTime = timestamp;
      tick();
    } else {
      requestAnimationFrame(loop);
    }
  }

  requestAnimationFrame(loop);
})();

/* ═══════════════════════ SMOOTH SCROLL OFFSET ═══════════════ */
// Offset anchor clicks to account for fixed navbar height
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const targetId = this.getAttribute('href');
    if (targetId === '#') return;

    const target = document.querySelector(targetId);
    if (!target) return;

    e.preventDefault();

    const navH   = navbar.offsetHeight;
    const top    = target.getBoundingClientRect().top + window.scrollY - navH - 8;

    window.scrollTo({ top, behavior: 'smooth' });
  });
});

/* ═══════════════════════ PERFORMANCE: THROTTLE ══════════════ */
// Already using passive listeners above; scroll handlers are lightweight.
// No additional throttle needed.

/* ═══════════════════════ ACCESSIBILITY: FOCUS TRAP (NAV) ════ */
navLinks.addEventListener('keydown', e => {
  if (!navLinks.classList.contains('open')) return;

  const focusable = [...navLinks.querySelectorAll('a, button')];
  const first     = focusable[0];
  const last      = focusable[focusable.length - 1];

  if (e.key === 'Tab') {
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }
});
