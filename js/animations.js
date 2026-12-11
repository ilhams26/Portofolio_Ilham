(function () {
  "use strict";

  /* ===== DETECT TOUCH DEVICE ===== */
  const isMobile = window.matchMedia('(max-width: 768px)').matches;

  /* ===== SCROLL REVEAL ===== */
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        const el = entry.target;
        el.classList.add("visible");

        // Once revealed, drop the reveal styles so card hover/tilt
        // transitions are not slowed down by the reveal transition.
        const delay = parseFloat(getComputedStyle(el).transitionDelay) || 0;
        setTimeout(() => {
          el.classList.remove("reveal", "visible");
          el.style.transitionDelay = "";
        }, 800 + delay * 1000);

        revealObserver.unobserve(el);
      });
    },
    { threshold: isMobile ? 0.05 : 0.1, rootMargin: "0px 0px -20px 0px" }
  );

  document.querySelectorAll(".reveal").forEach((el) => {
    revealObserver.observe(el);
  });

  /* ===== SPLIT TEXT ANIMATION FOR HERO H1 ===== */
  function splitTextReveal() {
    const heroH1 = document.querySelector('.hero-text h1');
    if (!heroH1) return;
    
    // Avoid double splitting
    if (heroH1.dataset.splitDone) return;
    heroH1.dataset.splitDone = 'true';
    
    const textElements = heroH1.querySelectorAll('.name, .line2');
    let globalCharIndex = 0;

    textElements.forEach((element) => {
      const isName = element.classList.contains('name');
      const rawText = element.textContent.trim();
      element.textContent = '';
      
      // Split by words first so words never break in half
      const words = rawText.split(/\s+/);
      
      words.forEach((word, wordIndex) => {
        const wordSpan = document.createElement('span');
        wordSpan.className = 'word-wrap';
        wordSpan.style.display = 'inline-block';
        wordSpan.style.whiteSpace = 'nowrap';
        if (wordIndex < words.length - 1) {
          wordSpan.style.marginRight = '0.28em';
        }

        word.split('').forEach((char) => {
          const charSpan = document.createElement('span');
          charSpan.textContent = char;
          charSpan.style.display = 'inline-block';
          charSpan.style.opacity = '0';
          charSpan.style.transform = 'translateY(16px) scale(0.85)';
          charSpan.style.transition = `opacity 0.45s cubic-bezier(0.2, 0.8, 0.2, 1) ${globalCharIndex * 0.035}s, transform 0.45s cubic-bezier(0.2, 0.8, 0.2, 1) ${globalCharIndex * 0.035}s`;
          
          if (isName) {
            charSpan.style.background = 'var(--gradient-accent)';
            charSpan.style.webkitBackgroundClip = 'text';
            charSpan.style.backgroundClip = 'text';
            charSpan.style.webkitTextFillColor = 'transparent';
          }
          
          wordSpan.appendChild(charSpan);
          globalCharIndex++;

          requestAnimationFrame(() => {
            setTimeout(() => {
              charSpan.style.opacity = '1';
              charSpan.style.transform = 'translateY(0) scale(1)';
            }, 60);
          });
        });

        element.appendChild(wordSpan);
      });
    });
  }
  
  // Execute on load
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', splitTextReveal);
  } else {
    splitTextReveal();
  }

  /* ===== SCROLL PROGRESS INDICATOR ===== */
  function updateScrollProgress() {
    const scrollLine = document.getElementById('scroll-line');
    if (!scrollLine) return;
    
    const windowHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrolled = (window.scrollY / windowHeight) * 100;
    scrollLine.style.width = `${scrolled}%`;
  }
  
  window.addEventListener('scroll', updateScrollProgress, { passive: true });
  updateScrollProgress();

  /* ===== SMOOTH PAGE TRANSITIONS ===== */
  function createPageTransition() {
    const transition = document.createElement('div');
    transition.id = 'page-transition';
    transition.style.cssText = `
      position: fixed;
      inset: 0;
      background: var(--bg);
      z-index: 9999;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.4s ease;
    `;
    document.body.appendChild(transition);
    return transition;
  }
  
  const pageTransition = createPageTransition();
  
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (href === '#' || href === '#!') return;
      
      e.preventDefault();
      
      // Fade in overlay
      pageTransition.style.pointerEvents = 'all';
      pageTransition.style.opacity = '1';
      
      setTimeout(() => {
        // Scroll to target
        const target = document.querySelector(href);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth' });
        }
        
        // Fade out overlay
        setTimeout(() => {
          pageTransition.style.opacity = '0';
          setTimeout(() => {
            pageTransition.style.pointerEvents = 'none';
          }, 400);
        }, 300);
      }, 200);
    });
  });

  /* ===== POINTER TILT + SPOTLIGHT (cards & hero portrait) ===== */
  const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (canHover && !reduceMotion) {
    const bindTilt = (el, maxTilt, lift) => {
      let raf = 0;

      el.addEventListener("pointermove", (e) => {
        const rect = el.getBoundingClientRect();
        const px = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
        const py = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));

        el.style.setProperty("--mx", (px * 100).toFixed(2) + "%");
        el.style.setProperty("--my", (py * 100).toFixed(2) + "%");

        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          const rx = ((0.5 - py) * maxTilt).toFixed(2);
          const ry = ((px - 0.5) * maxTilt).toFixed(2);
          el.style.transform =
            `perspective(1200px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-${lift}px)`;
        });
      });

      el.addEventListener("pointerleave", () => {
        cancelAnimationFrame(raf);
        el.style.transform = "";
      });
    };

    document.querySelectorAll(".xcard").forEach((card) => bindTilt(card, 3, 3));

    const heroWrap = document.querySelector(".hero-avatar-wrap");
    if (heroWrap) bindTilt(heroWrap, 4, 0);
  }

  /* ===== TYPEWRITER ===== */
  const texts = [
    "IT Support",
    "Junior Software Developer",
    "UI/UX Enthusiast",
    "Web Development Enthusiast"
  ];

  const tEl = document.querySelector(".typewriter-text");
  if (tEl) {
    let tIdx = 0, cIdx = 0, isDeleting = false;

    function typeWriter() {
      const current = texts[tIdx];
      tEl.textContent = isDeleting
        ? current.substring(0, cIdx - 1)
        : current.substring(0, cIdx + 1);

      isDeleting ? cIdx-- : cIdx++;

      if (!isDeleting && cIdx === current.length) {
        isDeleting = true;
        setTimeout(typeWriter, 1800);
        return;
      }
      if (isDeleting && cIdx === 0) {
        isDeleting = false;
        tIdx = (tIdx + 1) % texts.length;
      }

      setTimeout(typeWriter, isDeleting ? 55 : 95);
    }
    typeWriter();
  }

  /* ===== COUNTER ANIMATION ===== */
  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseInt(el.getAttribute("data-count"), 10);
        let count = 0;
        const duration = 1200;
        const step = target / (duration / 16);

        const tick = () => {
          count += step;
          if (count >= target) {
            el.textContent = target + "+";
            return;
          }
          el.textContent = Math.floor(count) + "+";
          requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        counterObserver.unobserve(el);
      });
    },
    { threshold: 0.5 }
  );

  document.querySelectorAll("[data-count]").forEach((el) => {
    counterObserver.observe(el);
  });

  /* ===== BUTTON RIPPLE EFFECT ===== */
  function createRipple(event) {
    const button = event.currentTarget;
    const rect = button.getBoundingClientRect();
    const ripple = document.createElement('span');
    ripple.classList.add('ripple-effect');
    const size = Math.max(rect.width, rect.height);
    const x = event.clientX - rect.left - size / 2;
    const y = event.clientY - rect.top - size / 2;
    ripple.style.width = ripple.style.height = `${size}px`;
    ripple.style.left = `${x}px`;
    ripple.style.top = `${y}px`;
    button.appendChild(ripple);
    ripple.addEventListener('animationend', () => ripple.remove());
  }

  document.querySelectorAll(
    '.btn-primary, .btn-secondary, .btn-contact, .xp-link, .xc-link, button[type="submit"]'
  ).forEach(button => {
    button.addEventListener('click', createRipple);
  });

  /* ===== SMART NAVBAR HIDE/SHOW ON SCROLL ===== */
  let lastScrollY = window.scrollY;
  let navTicking = false;
  const navbar = document.querySelector('.navbar');

  function updateNavbar() {
    const scrollY = window.scrollY;
    if (navbar) {
      if (scrollY > lastScrollY && scrollY > 100) {
        navbar.style.transform = 'translateY(-100%)';
      } else {
        navbar.style.transform = 'translateY(0)';
      }
    }
    lastScrollY = scrollY;
    navTicking = false;
  }

  if (navbar) {
    navbar.style.transition = 'transform 0.3s ease, background 0.3s ease, border-color 0.3s ease';
    window.addEventListener('scroll', () => {
      if (!navTicking) {
        requestAnimationFrame(updateNavbar);
        navTicking = true;
      }
    }, { passive: true });
  }

  /* ===== ACTIVE NAV LINK ON SCROLL ===== */
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-links a, .mobile-nav a');

  if (sections.length && navLinks.length) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            navLinks.forEach((link) => {
              link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
            });
          }
        });
      },
      { threshold: 0.3 }
    );
    sections.forEach((section) => sectionObserver.observe(section));
  }

  /* ===== FORM INPUT SHAKE ANIMATION ON INVALID ===== */
  document.querySelectorAll('.form-group input, .form-group textarea').forEach((input) => {
    input.addEventListener('invalid', function () {
      this.classList.add('shake');
      setTimeout(() => this.classList.remove('shake'), 500);
    });
  });

})();
