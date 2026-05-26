/* ================================================================
   CLEARHAUL — MAIN SCRIPT
   Handles: nav scroll state, mobile menu, scroll animations,
            date input minimum, form validation & AJAX submission
   No external dependencies.
   ================================================================ */

(function () {
  'use strict';

  /* ----------------------------------------------------------------
     SCROLL RESET — always start at top on load so animations
     play fresh every time the page is refreshed
  ---------------------------------------------------------------- */
  if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
  }
  window.scrollTo(0, 0);

  /* ----------------------------------------------------------------
     COPYRIGHT YEAR — auto-update each year
  ---------------------------------------------------------------- */
  var yearEl = document.getElementById('footer-year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ----------------------------------------------------------------
     NAV — scroll state
     Adds .is-scrolled class once page scrolls past 20px.
     Controls background opacity + link/logo color.
  ---------------------------------------------------------------- */
  const nav = document.getElementById('nav');

  function updateNav() {
    if (window.scrollY > 20) {
      nav.classList.add('is-scrolled');
    } else {
      nav.classList.remove('is-scrolled');
    }
  }

  window.addEventListener('scroll', updateNav, { passive: true });
  updateNav(); // run once on load

  /* ----------------------------------------------------------------
     MOBILE MENU — hamburger toggle
  ---------------------------------------------------------------- */
  const hamburger   = document.getElementById('hamburger');
  const mobileMenu  = document.getElementById('mobile-menu');
  const mobileLinks = mobileMenu.querySelectorAll('.mobile-menu__link, .btn');

  function openMenu() {
    mobileMenu.classList.add('is-open');
    mobileMenu.setAttribute('aria-hidden', 'false');
    hamburger.classList.add('is-open');
    hamburger.setAttribute('aria-expanded', 'true');
    hamburger.setAttribute('aria-label', 'Close navigation menu');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    mobileMenu.classList.remove('is-open');
    mobileMenu.setAttribute('aria-hidden', 'true');
    hamburger.classList.remove('is-open');
    hamburger.setAttribute('aria-expanded', 'false');
    hamburger.setAttribute('aria-label', 'Open navigation menu');
    document.body.style.overflow = '';
  }

  hamburger.addEventListener('click', function () {
    if (mobileMenu.classList.contains('is-open')) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  // Close menu when any link inside it is clicked
  mobileLinks.forEach(function (link) {
    link.addEventListener('click', closeMenu);
  });

  // Close menu on Escape key
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && mobileMenu.classList.contains('is-open')) {
      closeMenu();
      hamburger.focus();
    }
  });

  /* ----------------------------------------------------------------
     SMOOTH SCROLL — anchor links
     Native scroll-behavior: smooth handles most cases;
     this adds the nav-height offset so sections aren't hidden
     behind the fixed header.
  ---------------------------------------------------------------- */
  const NAV_HEIGHT = 76; // px — nav height + buffer

  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - NAV_HEIGHT;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    });
  });

  /* ----------------------------------------------------------------
     SCROLL REVEAL — Intersection Observer
     Elements with class .reveal fade+slide in when scrolled into view.
     Delay is driven by the --delay CSS custom property set inline.
  ---------------------------------------------------------------- */
  const revealObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target); // fire once only
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  document.querySelectorAll('.reveal').forEach(function (el) {
    revealObserver.observe(el);
  });

  /* ----------------------------------------------------------------
     DATE INPUT — set minimum to today so past dates can't be chosen
  ---------------------------------------------------------------- */
  const dateInput = document.getElementById('date');
  if (dateInput) {
    const today = new Date();
    const yyyy  = today.getFullYear();
    const mm    = String(today.getMonth() + 1).padStart(2, '0');
    const dd    = String(today.getDate()).padStart(2, '0');
    dateInput.setAttribute('min', `${yyyy}-${mm}-${dd}`);
  }

  /* ----------------------------------------------------------------
     BOOKING FORM — validation + AJAX submit via Formspree
  ---------------------------------------------------------------- */
  const form       = document.getElementById('booking-form');
  const submitBtn  = document.getElementById('form-submit');
  const successEl  = document.getElementById('form-success');
  const errorEl    = document.getElementById('form-error');

  if (!form) return;

  // --- Validation helpers ---

  function showFieldError(inputId, errorId, message) {
    const input = document.getElementById(inputId);
    const span  = document.getElementById(errorId);
    if (input) input.classList.add('has-error');
    if (span)  span.textContent = message;
  }

  function clearFieldError(inputId, errorId) {
    const input = document.getElementById(inputId);
    const span  = document.getElementById(errorId);
    if (input) input.classList.remove('has-error');
    if (span)  span.textContent = '';
  }

  // Real-time: clear error as soon as the user starts correcting
  ['name', 'phone'].forEach(function (id) {
    const input = document.getElementById(id);
    if (!input) return;
    input.addEventListener('input', function () {
      clearFieldError(id, id + '-error');
    });
  });

  function validateForm() {
    let valid = true;

    // Name
    const name = document.getElementById('name');
    if (!name.value.trim()) {
      showFieldError('name', 'name-error', 'Please enter your full name.');
      valid = false;
    } else {
      clearFieldError('name', 'name-error');
    }

    // Phone — require exactly 10 digits (US numbers)
    const phone = document.getElementById('phone');
    const digits = phone.value.replace(/\D/g, '');
    if (digits.length < 10 || digits.length > 11) {
      showFieldError('phone', 'phone-error', 'Please enter a valid 10-digit phone number.');
      valid = false;
    } else {
      clearFieldError('phone', 'phone-error');
    }

    // Email — optional, but validate format if provided
    const email = document.getElementById('email');
    if (email && email.value.trim()) {
      const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRe.test(email.value.trim())) {
        showFieldError('email', 'email-error', 'Please enter a valid email address.');
        valid = false;
      } else {
        clearFieldError('email', 'email-error');
      }
    }

    return valid;
  }

  // --- Submit handler ---
  form.addEventListener('submit', async function (e) {
    e.preventDefault();

    // Hide stale messages
    successEl.hidden = true;
    errorEl.hidden   = true;

    if (!validateForm()) {
      // Scroll to first error
      const firstError = form.querySelector('.has-error');
      if (firstError) {
        firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
        firstError.focus();
      }
      return;
    }

    // Enter loading state
    submitBtn.classList.add('is-loading');
    submitBtn.disabled = true;

    const formData = new FormData(form);

    try {
      const response = await fetch(form.action, {
        method:  'POST',
        body:    formData,
        headers: { 'Accept': 'application/json' },
      });

      if (response.ok) {
        // Success
        form.reset();
        successEl.hidden = false;
        successEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      } else {
        errorEl.hidden = false;
        errorEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    } catch (err) {
      // Network error
      errorEl.hidden = false;
      errorEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } finally {
      submitBtn.classList.remove('is-loading');
      submitBtn.disabled = false;
    }
  });

  /* ----------------------------------------------------------------
     FAQ ACCORDION — toggle answer panels
  ---------------------------------------------------------------- */
  document.querySelectorAll('.faq__question').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const isOpen   = this.getAttribute('aria-expanded') === 'true';
      const answer   = this.nextElementSibling;

      // Close all other open items first
      document.querySelectorAll('.faq__question[aria-expanded="true"]').forEach(function (other) {
        if (other !== btn) {
          other.setAttribute('aria-expanded', 'false');
          other.nextElementSibling.hidden = true;
        }
      });

      // Toggle this one
      this.setAttribute('aria-expanded', String(!isOpen));
      answer.hidden = isOpen;
    });
  });

  /* ----------------------------------------------------------------
     MOBILE CTA BAR — hide when the booking form is in view
     (avoids obscuring the form on small screens)
  ---------------------------------------------------------------- */
  const mobileCta  = document.getElementById('mobile-cta-bar');
  const bookingSection = document.getElementById('booking');

  if (mobileCta && bookingSection) {
    const ctaObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          // Hide the bar while booking section is visible
          mobileCta.style.transform = entry.isIntersecting
            ? 'translateY(100%)'
            : 'translateY(0)';
        });
      },
      { threshold: 0.1 }
    );

    mobileCta.style.transition = 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)';
    ctaObserver.observe(bookingSection);
  }

  /* ----------------------------------------------------------------
     INTRO LOADER — dismiss after truck animation completes
  ---------------------------------------------------------------- */
  var introLoader = document.getElementById('intro-loader');
  if (introLoader) {
    // Dismiss after truck drives in + brand text fades in
    var loaderTimer = setTimeout(function () {
      introLoader.classList.add('is-done');
      // Remove from DOM entirely after transition finishes
      introLoader.addEventListener('transitionend', function () {
        introLoader.remove();
      }, { once: true });
      // Start hero background animation shortly after loader fades
      setTimeout(startHeroHouseAnim, 500);
    }, 2000);

    // Allow skipping by clicking/tapping the loader
    introLoader.addEventListener('click', function () {
      clearTimeout(loaderTimer);
      introLoader.classList.add('is-done');
      setTimeout(startHeroHouseAnim, 300);
    });
  } else {
    // No intro loader — start immediately
    setTimeout(startHeroHouseAnim, 400);
  }

  /* ----------------------------------------------------------------
     HERO HOUSE BACKGROUND ANIMATION — plays once after intro loader
  ---------------------------------------------------------------- */
  function startHeroHouseAnim() {
    var ext       = document.getElementById('hha-ext');
    var interior  = document.getElementById('hha-int');
    var intGlow   = document.getElementById('hha-int-glow');
    var doorPanel = document.getElementById('hha-door-panel');
    var doorGlow  = document.getElementById('hha-door-glow');
    var knob      = document.getElementById('hha-knob');
    var winL      = document.getElementById('hha-win-l');
    var winR      = document.getElementById('hha-win-r');
    var porchLight= document.getElementById('hha-porch-light');
    var junk      = ['hha-boxes','hha-tv','hha-pile','hha-bag'].map(function(id){ return document.getElementById(id); });

    var phrase1   = document.getElementById('hero-phrase-1');
    var phrase2   = document.getElementById('hero-phrase-2');
    var phrase3   = document.getElementById('hero-phrase-3');
    var deferred  = document.getElementById('hero-deferred');

    if (!ext || !interior) return; // guard if elements missing

    /* ── SCROLL FALLBACK ───────────────────────────────────────────
       If the user scrolls before the animation finishes, immediately
       skip to the final state so CTAs are never permanently hidden. */
    var animDone = false;
    function skipToEnd() {
      if (animDone) return;
      animDone = true;
      [phrase1, phrase2, phrase3].forEach(function(p){ if(p) p.classList.add('is-visible'); });
      if (deferred) {
        deferred.classList.add('is-visible');
        deferred.setAttribute('aria-hidden', 'false');
      }
      window.removeEventListener('scroll', onEarlyScroll);
    }
    function onEarlyScroll() { if (window.scrollY > 80) skipToEnd(); }
    window.addEventListener('scroll', onEarlyScroll, { passive: true });

    /* Calculate zoom scale + origin from SVG geometry (full-screen 1920×1080 xMidYMid slice).
       Door centre is always at exactly 50% × 68.5% of the viewport — this is baked into
       the SVG layout (translate(260,95) scale(3.684), door at x=190 y=175 in house coords). */
    var heroEl    = ext.closest('.hero') || document.querySelector('.hero');
    var heroRect  = heroEl.getBoundingClientRect();
    var originX   = '50%';
    var originY   = '68.5%';
    /* Under xMidYMid slice, the SVG is scaled by max(W/1920, H/1080).
       Door opening is 70 × 3.684 SVG units wide in the 1920-unit frame. */
    var svgScale  = Math.max(heroRect.width / 1920, heroRect.height / 1080);
    var doorW     = 70 * 3.684 * svgScale;           // door width in screen-pixels
    var zoomScale = Math.round(heroRect.width * 0.62 / doorW);
    zoomScale     = Math.max(4, Math.min(9, zoomScale)); // clamp 4–9

    function setExtTransition(on) {
      /* expo-out: cubic-bezier(0.19,1,0.22,1) — cinematic camera deceleration tail */
      ext.style.transition = on
        ? 'transform 1.5s cubic-bezier(0.19,1,0.22,1), opacity 0.55s ease'
        : 'none';
    }
    function setIntTransition(on) {
      interior.style.transition = on ? 'opacity 0.75s ease' : 'none';
    }

    function zoomOut() {
      /* Fade interior, then snap exterior to zoomed scale and animate back */
      interior.style.opacity = '0';
      setTimeout(function(){
        setExtTransition(false);
        ext.style.transform = 'scale(' + zoomScale + ')';
        ext.style.opacity   = '0';
        ext.style.transformOrigin = originX + ' ' + originY;
        requestAnimationFrame(function(){ requestAnimationFrame(function(){
          setExtTransition(true);
          ext.style.transform = 'scale(1)';
          ext.style.opacity   = '1';
          /* Windows glow — house is clean and lived-in */
          winL.style.fill = 'rgba(232,146,59,0.2)';
          winR.style.fill = 'rgba(232,146,59,0.2)';
        }); });
      }, 380);
    }

    /* Initial state */
    setExtTransition(true);
    setIntTransition(true);
    ext.style.transform       = 'scale(1)';
    ext.style.opacity         = '1';
    ext.style.transformOrigin = originX + ' ' + originY;
    interior.style.opacity    = '0';

    /* ── SEQUENCE — target 6.8 s total ─────────────────────────
       Timing principles (from NNGroup / GSAP research):
       • Each major visual beat: 0.9–1.4 s of screen time
       • Text enters at ~70% through the visual beat — "landing together"
       • Camera uses expo-out so motion resolves fast, deceleration tail lingers
       • "All of it." → "Gone." → "Same day." — outcome-first, 3 words each  */
    var seq = [
      /* 1. Door swings open — warm light spills out */
      [380,  function(){
        doorPanel.style.transform = 'scaleX(0.04)';
        knob.style.opacity = '0';
        doorGlow.style.fill = 'rgba(232,146,59,0.58)';
        if(porchLight) porchLight.style.fill = 'rgba(232,146,59,0.5)';
      }],
      /* 2. "All of it." — lands while door is still settling (70% through open) */
      [580,  function(){ if(phrase1) phrase1.classList.add('is-visible'); }],
      /* 3. Camera rockets through the door — expo-out makes it feel cinematic */
      [1100, function(){ ext.style.transform = 'scale(' + zoomScale + ')'; ext.style.opacity = '0'; }],
      /* 4. Interior materialises — the mess is revealed */
      [1650, function(){ interior.style.opacity = '1'; }],
      /* 5. Junk yanked away one by one — starts almost immediately after room appears */
      [2000, function(){ if(junk[0]) junk[0].classList.add('gone'); }],
      [2550, function(){ if(junk[1]) junk[1].classList.add('gone'); }],
      /* 6. "We Haul." drops in as the second item clears — text earns its moment */
      [2800, function(){ if(phrase2) phrase2.classList.add('is-visible'); }],
      [3150, function(){ if(junk[2]) junk[2].classList.add('gone'); }],
      [3650, function(){ if(junk[3]) junk[3].classList.add('gone'); }],
      /* 7. Zoom back out — camera pulls back through door, room dissolves */
      [4050, function(){ if(intGlow) intGlow.style.opacity = '1'; zoomOut(); }],
      /* 8. "You Relax." arrives at ~70% through the zoom-out deceleration tail
            zoomOut snaps at 4050+380=4430ms, 1.5s expo-out → 70% = +1050ms → 5480ms */
      [5500, function(){ if(phrase3) phrase3.classList.add('is-visible'); }],
      /* 9. Door eases closed on the now-clean house */
      [5650, function(){
        doorPanel.style.transform = 'scaleX(1)';
        doorGlow.style.fill = 'rgba(232,146,59,0)';
        setTimeout(function(){ knob.style.opacity = '1'; if(porchLight) porchLight.style.fill = 'rgba(232,146,59,0.12)'; }, 800);
      }],
      /* 10. Sub-copy, CTAs, trust badges — final beat, everything resolved */
      [6500, function(){
        animDone = true;
        window.removeEventListener('scroll', onEarlyScroll);
        if(deferred) {
          deferred.classList.add('is-visible');
          deferred.setAttribute('aria-hidden', 'false');
        }
      }],
    ];

    seq.forEach(function(s){ setTimeout(s[1], s[0]); });
    /* No loop — plays once only */
  }

  /* DEBRIS PARTICLES — disabled */

  /* ----------------------------------------------------------------
     NAV SCROLL PROGRESS BAR
  ---------------------------------------------------------------- */
  var navProgressFill = document.getElementById('nav-progress-fill');
  if (navProgressFill) {
    function updateProgress() {
      var docHeight   = document.documentElement.scrollHeight - window.innerHeight;
      var scrolled    = window.scrollY;
      var pct         = docHeight > 0 ? (scrolled / docHeight) * 100 : 0;
      navProgressFill.style.width = Math.min(100, pct) + '%';
    }
    window.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();
  }

  /* ----------------------------------------------------------------
     SCROLL STORY — clear-story section
     Items disappear progressively; text lines fade in/out
  ---------------------------------------------------------------- */
  var csSection = document.getElementById('clear-story');
  if (csSection) {
    var csItems = [
      document.getElementById('cs-pile'),
      document.getElementById('cs-tv'),
      document.getElementById('cs-lamp'),
      document.getElementById('cs-boxes'),
      document.getElementById('cs-sofa'),
      document.getElementById('cs-chair'),
    ];
    var csCargoItems = [
      document.getElementById('cs-cargo-pile'),
      document.getElementById('cs-cargo-tv'),
      document.getElementById('cs-cargo-lamp'),
      document.getElementById('cs-cargo-boxes'),
      document.getElementById('cs-cargo-sofa'),
      document.getElementById('cs-cargo-chair'),
    ];
    var csFloor  = document.getElementById('cs-floor');
    var csClean  = document.getElementById('cs-clean');
    var csTaillightGlow = document.getElementById('cs-taillight-glow');
    var csLines1 = ['csl-1', 'csl-2', 'csl-3'].map(function(id){ return document.getElementById(id); });
    var csLines2 = ['csl-4', 'csl-5'].map(function(id){ return document.getElementById(id); });
    var csDots   = [0,1,2,3].map(function(i){ return document.getElementById('csd-' + i); });
    var csHint   = csSection.querySelector('.clear-story__hint');

    // Item removal thresholds (0–1 progress values)
    // Slightly later start so phase-1 text is fully visible; faster mid-section pace
    var itemThresholds = [0.12, 0.26, 0.38, 0.50, 0.60, 0.69];

    // Dot thresholds
    var dotThresholds = [0, 0.25, 0.50, 0.75];

    var lastCsProgress = -1;

    function updateClearStory() {
      var rect       = csSection.getBoundingClientRect();
      var sectionH   = csSection.offsetHeight;
      var vh         = window.innerHeight;
      var scrolled   = -rect.top;
      var maxScroll  = sectionH - vh;
      var progress   = maxScroll > 0 ? Math.max(0, Math.min(1, scrolled / maxScroll)) : 0;

      // Throttle updates
      if (Math.abs(progress - lastCsProgress) < 0.002) return;
      lastCsProgress = progress;

      // Remove items from floor; load them into truck
      csItems.forEach(function(item, i) {
        if (!item) return;
        var gone = progress >= itemThresholds[i];
        item.classList.toggle('is-gone', gone);
        var cargo = csCargoItems[i];
        if (cargo) cargo.classList.toggle('is-loaded', gone);
      });

      // Tail light glow — grows from 0 → full as truck fills (progress 0.10 → 0.70)
      if (csTaillightGlow) {
        var glowIntensity = Math.max(0, Math.min(1, (progress - 0.10) / 0.60));
        csTaillightGlow.style.opacity = glowIntensity;
      }

      // Floor line
      if (csFloor) {
        csFloor.classList.toggle('is-clear', progress >= 0.72);
      }

      // Clean garage scene — fades in after all junk is gone
      if (csClean) {
        csClean.classList.toggle('is-visible', progress >= 0.74);
      }

      // Ambient green glow once room is fully cleared
      if (csSection) csSection.classList.toggle('is-complete', progress >= 0.74);

      // Phase 1 text: one line at a time, each synced to item disappearances
      // Line 1 lives while items 1–2 are clearing, line 2 while 3–4 clear, line 3 while 5–6 clear
      var phase1Bounds = [[0.12, 0.38], [0.38, 0.60], [0.60, 0.71]];
      csLines1.forEach(function(line, i) {
        if (!line) return;
        var lo = phase1Bounds[i][0], hi = phase1Bounds[i][1];
        var visible = progress >= lo && progress < hi;
        line.classList.toggle('is-active', visible);
        line.classList.toggle('is-out', !visible && progress >= hi);
      });

      // Phase 2 text: "Gone." then "In just a few hours."
      // Delay so "Gone." lands only after the floor clears (not while last item is still fading)
      csLines2.forEach(function(line, i) {
        if (!line) return;
        var showAt = 0.71 + i * 0.07;
        line.classList.toggle('is-active', progress >= showAt);
        line.classList.remove('is-out');
      });

      // Progress dots
      csDots.forEach(function(dot, i) {
        if (!dot) return;
        dot.classList.toggle('is-active', progress >= dotThresholds[i] && (i === csDots.length - 1 || progress < dotThresholds[i + 1]));
      });

      // Hide scroll hint after scrolling starts
      if (csHint) {
        csHint.style.opacity = progress > 0.05 ? '0' : '';
      }
    }

    window.addEventListener('scroll', updateClearStory, { passive: true });
    updateClearStory();
  }

  /* ----------------------------------------------------------------
     JUNK-CLEARED SECTION — truck animation triggers on scroll into view
     Delayed setup: waits for scroll-to-top to complete so the animation
     always resets on page refresh, even with browser scroll restoration.
  ---------------------------------------------------------------- */
  var junkClearedSection = document.getElementById('junk-cleared');
  if (junkClearedSection) {
    // Ensure clean state on every load before attaching observer
    junkClearedSection.classList.remove('is-triggered');

    setTimeout(function () {
      var jcObserver = new IntersectionObserver(function(entries) {
        entries.forEach(function(entry) {
          if (entry.isIntersecting) {
            junkClearedSection.classList.add('is-triggered');
            jcObserver.unobserve(junkClearedSection);
          }
        });
      }, { threshold: 0.4 });
      jcObserver.observe(junkClearedSection);
    }, 350); // 350ms: enough for scroll-to-top to settle before watching
  }

  /* ----------------------------------------------------------------
     FINAL CTA — silhouettes slide out on scroll into view
  ---------------------------------------------------------------- */
  var finalCtaSection = document.querySelector('.final-cta');
  if (finalCtaSection) {
    finalCtaSection.classList.remove('is-revealed'); // reset on load

    var ctaSilObserver = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting) {
          finalCtaSection.classList.add('is-revealed');
          ctaSilObserver.unobserve(finalCtaSection);
        }
      });
    }, { threshold: 0.2 });
    ctaSilObserver.observe(finalCtaSection);
  }

  /* ----------------------------------------------------------------
     STATS — pop animation when stats bar enters view
  ---------------------------------------------------------------- */
  var statsBar = document.querySelector('.hero__stats');
  if (statsBar) {
    var statEls = statsBar.querySelectorAll('.stat');
    var statsObserver = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting) {
          statEls.forEach(function(stat, i) {
            setTimeout(function() {
              stat.classList.add('is-counted');
            }, i * 120);
          });
          statsObserver.unobserve(statsBar);
        }
      });
    }, { threshold: 0.5 });
    statsObserver.observe(statsBar);
  }

  /* ----------------------------------------------------------------
     HOW IT WORKS — connectors handled by the main revealObserver
     since we added .reveal class in HTML (step 2h)
  ---------------------------------------------------------------- */

})();
