/* Minimal vanilla JS for MatrixQuiz Rust SSR (< 8 KiB raw) */
(() => {
  'use strict';

  const STORAGE_KEY = 'matrixquiz-theme';
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  /* ---------- 1. THEME TOGGLER (Single: Dark/Light · Double: Legacy) ---------- */
  const applyTheme = (theme) => {
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem(STORAGE_KEY, theme); } catch {}
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', theme === 'light' ? '#ffffff' : theme === 'legacy' ? '#091410' : '#000000');
    }
    window.dispatchEvent(new CustomEvent('mq-theme-change', { detail: theme }));
  };

  const runRipple = (btn, nextTheme) => {
    if (typeof document.startViewTransition !== 'function' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      applyTheme(nextTheme);
      return;
    }
    const transition = document.startViewTransition(() => applyTheme(nextTheme));
    transition.ready.then(() => {
      const r = btn.getBoundingClientRect();
      const x = r.left + r.width / 2;
      const y = r.top + r.height / 2;
      const maxR = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${maxR}px at ${x}px ${y}px)`] },
        { duration: 480, easing: 'ease-in-out', pseudoElement: '::view-transition-new(root)' }
      );
    }).catch(() => {});
  };

  let themeClickTimer = null;
  document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (themeClickTimer !== null) {
        clearTimeout(themeClickTimer);
        themeClickTimer = null;
        runRipple(btn, 'legacy');
        return;
      }
      themeClickTimer = setTimeout(() => {
        themeClickTimer = null;
        const curr = document.documentElement.getAttribute('data-theme') || 'dark';
        runRipple(btn, curr === 'light' ? 'dark' : 'light');
      }, 240);
    });
  });

  /* ---------- 2. NAVBAR SCROLL & HALO SEGMENTED ---------- */
  const navShell = document.getElementById('navShell');
  const mobileBtn = document.getElementById('mobileMenuBtn');
  const mobileMenu = document.getElementById('mobileMenu');

  if (mobileBtn && mobileMenu) {
    mobileBtn.addEventListener('click', () => {
      const open = mobileMenu.hidden;
      mobileMenu.hidden = !open;
      mobileBtn.setAttribute('aria-expanded', String(open));
    });
    mobileMenu.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => {
        mobileMenu.hidden = true;
        mobileBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  const segGroup = document.getElementById('navSegmented');
  const haloThumb = document.getElementById('navHaloThumb');
  const segItems = segGroup ? Array.from(segGroup.querySelectorAll('.halo-item')) : [];
  let lockUntil = 0;

  const moveThumb = (activeEl) => {
    if (!segGroup || !haloThumb || !activeEl) return;
    const gr = segGroup.getBoundingClientRect();
    const ir = activeEl.getBoundingClientRect();
    haloThumb.style.width = `${ir.width}px`;
    haloThumb.style.transform = `translate3d(${ir.left - gr.left}px, 0, 0)`;
  };

  const setActiveNav = (id) => {
    let target = null;
    for (const el of segItems) {
      const active = el.dataset.section === id;
      el.classList.toggle('is-active', active);
      el.setAttribute('aria-checked', String(active));
      if (active) target = el;
    }
    if (target) moveThumb(target);
  };

  if (segItems.length > 0) {
    requestAnimationFrame(() => moveThumb(segGroup.querySelector('.halo-item.is-active') || segItems[0]));
    window.addEventListener('resize', () => {
      moveThumb(segGroup.querySelector('.halo-item.is-active') || segItems[0]);
    }, { passive: true });

    segItems.forEach((el) => {
      el.addEventListener('click', () => {
        const sec = el.dataset.section;
        if (sec) {
          setActiveNav(sec);
          lockUntil = Date.now() + 700;
        }
      });
    });
  }

  const sectionIds = ['home', 'import', 'features', 'practice', 'pricing', 'faq'];
  const sections = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);

  const onScroll = () => {
    if (navShell) navShell.classList.toggle('is-scrolled', window.scrollY > 24);
    if (sections.length === 0 || Date.now() < lockUntil) return;
    let current = sections[0].id;
    for (const sec of sections) {
      if (sec.getBoundingClientRect().top <= 180) current = sec.id;
    }
    setActiveNav(current);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- 3. COUNTDOWN (pauses when tab hidden) ---------- */
  const cdWrap = document.querySelector('[data-countdown]');
  const cdText = document.getElementById('countdownTime');
  if (cdWrap && cdText) {
    const targetMs = new Date(cdWrap.dataset.countdown).getTime();
    let cdTimer = null;
    const tick = () => {
      const diff = Math.max(0, targetMs - Date.now());
      const d = String(Math.floor(diff / 86400000)).padStart(2, '0');
      const h = String(Math.floor((diff / 3600000) % 24)).padStart(2, '0');
      const m = String(Math.floor((diff / 60000) % 60)).padStart(2, '0');
      const s = String(Math.floor((diff / 1000) % 60)).padStart(2, '0');
      cdText.textContent = `${d}d : ${h}h : ${m}m : ${s}s`;
    };
    const startCd = () => {
      if (cdTimer !== null) return;
      tick();
      cdTimer = setInterval(tick, 1000);
    };
    const stopCd = () => {
      if (cdTimer !== null) { clearInterval(cdTimer); cdTimer = null; }
    };
    startCd();
    document.addEventListener('visibilitychange', () => (document.hidden ? stopCd() : startCd()));
  }

  /* ---------- 4. WAITLIST API HELPER ---------- */
  const submitWaitlist = async (email, source) => {
    const res = await fetch('/api/waitlist', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, source }),
    });
    let data = {};
    try { data = await res.json(); } catch {}
    return { ok: res.ok && data.ok, data };
  };

  /* ---------- 5. CSS LIQUID WAITLIST ---------- */
  document.querySelectorAll('.liquid-waitlist').forEach((form) => {
    const trigger = form.querySelector('.liquid-trigger');
    const input = form.querySelector('.liquid-input');
    const statusText = form.querySelector('.liquid-status-text');
    const source = form.dataset.waitlistSource || 'hero_primary';
    let resetTimer = null;

    const flashError = () => {
      form.dataset.state = 'error';
      form.classList.remove('is-shaking');
      void form.offsetWidth;
      form.classList.add('is-shaking');
      setTimeout(() => {
        if (form.dataset.state === 'error') form.dataset.state = 'expanded';
      }, 900);
    };

    trigger.addEventListener('click', () => {
      form.dataset.state = 'expanded';
      setTimeout(() => input.focus(), 140);
    });

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') form.dataset.state = 'idle';
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = input.value.trim();
      if (!EMAIL_RE.test(email)) {
        flashError();
        return;
      }
      try {
        const result = await submitWaitlist(email, source);
        if (!result.ok) {
          flashError();
          return;
        }
        statusText.textContent = result.data.status === 'duplicate' ? 'Already on the list!' : "You're on the list";
        form.dataset.state = 'success';
        clearTimeout(resetTimer);
        resetTimer = setTimeout(() => {
          form.dataset.state = 'idle';
          input.value = '';
        }, 3600);
      } catch {
        flashError();
      }
    });
  });

  /* ---------- 6. MODALS (Waitlist + Paywall Preview) ---------- */
  let modalSource = 'navbar';
  const waitlistModal = document.getElementById('waitlistModal');
  const waitlistFormView = document.getElementById('waitlistFormView');
  const waitlistSuccessView = document.getElementById('waitlistSuccessView');
  const waitlistForm = document.getElementById('waitlistModalForm');
  const waitlistEmail = document.getElementById('waitlistModalEmail');
  const waitlistErr = document.getElementById('waitlistModalError');
  const waitlistSuccessTitle = document.getElementById('waitlistSuccessTitle');
  const waitlistSuccessEmail = document.getElementById('waitlistSuccessEmail');
  const paywallModal = document.getElementById('paywallModal');

  const openModal = (el) => { if (el) el.hidden = false; };
  const closeModal = (el) => { if (el) el.hidden = true; };

  document.querySelectorAll('[data-open-waitlist]').forEach((btn) => {
    btn.addEventListener('click', () => {
      modalSource = btn.dataset.openWaitlist || 'navbar';
      if (waitlistFormView) waitlistFormView.hidden = false;
      if (waitlistSuccessView) waitlistSuccessView.hidden = true;
      if (waitlistErr) waitlistErr.hidden = true;
      openModal(waitlistModal);
      setTimeout(() => waitlistEmail && waitlistEmail.focus(), 60);
    });
  });

  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => closeModal(document.getElementById(btn.dataset.closeModal)));
  });

  [waitlistModal, paywallModal].forEach((m) => {
    if (!m) return;
    m.addEventListener('click', (e) => {
      if (e.target === m) closeModal(m);
    });
  });

  if (waitlistForm) {
    waitlistForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = waitlistEmail.value.trim();
      if (!EMAIL_RE.test(email)) {
        waitlistErr.textContent = 'Please enter a valid email address.';
        waitlistErr.hidden = false;
        return;
      }
      waitlistErr.hidden = true;
      try {
        const result = await submitWaitlist(email, modalSource);
        if (!result.ok) {
          waitlistErr.textContent = result.data.message || 'Could not save your email. Try again.';
          waitlistErr.hidden = false;
          return;
        }
        waitlistSuccessTitle.textContent = result.data.message || "You're on the list!";
        waitlistSuccessEmail.textContent = email;
        waitlistFormView.hidden = true;
        waitlistSuccessView.hidden = false;
        waitlistEmail.value = '';
      } catch {
        waitlistErr.textContent = 'Network error. Please try again.';
        waitlistErr.hidden = false;
      }
    });
  }

  /* ---------- 7. IMPORT TABS ---------- */
  const importTabs = document.querySelectorAll('[data-import-tab]');
  const importPanels = document.querySelectorAll('[data-import-panel]');
  importTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const id = tab.dataset.importTab;
      importTabs.forEach((t) => {
        const active = t.dataset.importTab === id;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      importPanels.forEach((p) => {
        p.hidden = p.dataset.importPanel !== id;
      });
    });
  });

  /* ---------- 8. QUICK PRACTICE QUIZ (client-instant) ---------- */
  const quizMount = document.getElementById('quizWidget');
  const quizDataEl = document.getElementById('quizData');
  if (quizMount && quizDataEl) {
    const questions = JSON.parse(quizDataEl.textContent || '[]');
    let step = 0, selected = null, showHint = false, score = 0;

    const escapeHtml = (s) =>
      String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

    const renderQuiz = () => {
      if (step >= questions.length) {
        quizMount.innerHTML = `
          <div class="quiz-done">
            <h3>You scored ${score} / ${questions.length}!</h3>
            <p>Imagine turning your own class notes, PDFs, or textbook photos into instant quizzes just like this on your Android phone.</p>
            <div class="quiz-done-actions">
              <button type="button" class="btn-primary btn-sm" data-quiz-waitlist>Get MatrixQuiz at Launch</button>
              <button type="button" class="btn-secondary btn-sm" data-quiz-restart>Retry Quiz</button>
            </div>
          </div>`;
        quizMount.querySelector('[data-quiz-waitlist]').addEventListener('click', () => {
          modalSource = 'quick_practice_done';
          waitlistFormView.hidden = false;
          waitlistSuccessView.hidden = true;
          waitlistErr.hidden = true;
          openModal(waitlistModal);
        });
        quizMount.querySelector('[data-quiz-restart]').addEventListener('click', () => {
          step = 0; selected = null; showHint = false; score = 0; renderQuiz();
        });
        return;
      }

      const q = questions[step];
      const optsHtml = q.options.map((opt, idx) => {
        let cls = 'quiz-opt';
        if (selected !== null) {
          if (idx === q.correctIndex) cls += ' is-correct';
          else if (idx === selected) cls += ' is-wrong';
          else cls += ' is-dim';
        }
        return `<button type="button" class="${cls}" data-opt="${idx}" ${selected !== null ? 'disabled' : ''}>
          <span class="quiz-num">${idx + 1}</span><span>${escapeHtml(opt)}</span>
        </button>`;
      }).join('');

      const footerHtml = selected === null
        ? `<button type="button" class="quiz-hint-btn" data-toggle-hint>${showHint ? 'Hide hint' : 'Not sure?'}</button>`
        : `<div class="quiz-feedback">
            <span><strong class="${selected === q.correctIndex ? 'accent' : ''}">${selected === q.correctIndex ? 'Correct!' : 'Good try!'}</strong> ${escapeHtml(q.explanation)}</span>
            <button type="button" class="btn-primary btn-sm" data-next>${step + 1 === questions.length ? 'See Score' : 'Next'}</button>
          </div>`;

      quizMount.innerHTML = `
        <div class="quiz-head">
          <div class="quiz-step">
            <span class="quiz-ring">${step + 1}/${questions.length}</span>
            <span class="quiz-subject">${escapeHtml(q.subject)}</span>
          </div>
          <button type="button" class="quiz-reset" data-quiz-restart>Reset</button>
        </div>
        <h3 class="quiz-q">${escapeHtml(q.question)}</h3>
        <p class="quiz-label">Select an answer</p>
        <div class="quiz-opts">${optsHtml}</div>
        <div class="quiz-footer">${footerHtml}</div>
        ${showHint && selected === null ? `<div class="quiz-hint-box">Hint: ${escapeHtml(q.hint)}</div>` : ''}`;

      quizMount.querySelector('[data-quiz-restart]').addEventListener('click', () => {
        step = 0; selected = null; showHint = false; score = 0; renderQuiz();
      });
      quizMount.querySelectorAll('[data-opt]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (selected !== null) return;
          selected = Number(btn.dataset.opt);
          if (selected === q.correctIndex) score++;
          renderQuiz();
        });
      });
      const hintBtn = quizMount.querySelector('[data-toggle-hint]');
      if (hintBtn) hintBtn.addEventListener('click', () => { showHint = !showHint; renderQuiz(); });
      const nextBtn = quizMount.querySelector('[data-next]');
      if (nextBtn) nextBtn.addEventListener('click', () => { selected = null; showHint = false; step++; renderQuiz(); });
    };

    renderQuiz();
  }

  /* ---------- 8b. INTERACTIVE 3D FLASHCARD DECK ---------- */
  const fcMount = document.getElementById('flashcardWidget');
  const fcDataEl = document.getElementById('flashcardsData');
  if (fcMount && fcDataEl) {
    let cards = JSON.parse(fcDataEl.textContent || '[]');
    let idx = 0, flipped = false, learnCount = 0, knowCount = 0;
    const history = [];

    const esc = (s) =>
      String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

    const speak = (text) => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.rate = 0.95;
        window.speechSynthesis.speak(u);
      }
    };

    const renderFc = () => {
      const done = idx >= cards.length;
      const card = cards[idx];
      const pct = Math.min(100, Math.round((idx / Math.max(1, cards.length)) * 100));

      const bodyHtml = done
        ? `<div class="fc-complete">
            <h4>Great session!</h4>
            <p>${knowCount} known · ${learnCount} to review</p>
            <button type="button" class="btn-primary btn-sm" data-fc-restart>Study Again</button>
          </div>`
        : `<div class="fc-stage${flipped ? ' is-flipped' : ''}" data-fc-flip role="button" tabindex="0" aria-label="Flip flashcard">
            <div class="fc-inner">
              <div class="fc-face fc-front">
                <div class="fc-face-head">
                  <span>Question</span>
                  <button type="button" class="fc-speak" data-fc-speak="q" aria-label="Read question">
                    <svg class="icon-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
                  </button>
                </div>
                <p class="fc-prompt">${esc(card.question)}</p>
                <p class="fc-hint">Tap to flip • choose Learn or Know</p>
              </div>
              <div class="fc-face fc-back">
                <div class="fc-face-head">
                  <span>Answer</span>
                  <button type="button" class="fc-speak" data-fc-speak="a" aria-label="Read answer">
                    <svg class="icon-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
                  </button>
                </div>
                <p class="fc-prompt">${esc(card.answer)}</p>
                <p class="fc-hint">${esc(card.hint)}</p>
              </div>
            </div>
          </div>`;

      fcMount.innerHTML = `
        <div class="fc-top">
          <span class="fc-subject">${done ? 'Session Complete' : esc(card.subject)}</span>
          <span class="fc-live">Try it live</span>
        </div>
        <div class="fc-progress-row">
          <span class="fc-pill-num is-done">${idx}</span>
          <div class="fc-track"><div class="fc-fill" style="width:${pct}%"></div></div>
          <span class="fc-pill-num is-total">${cards.length}</span>
        </div>
        <div class="fc-counts">
          <span class="fc-count is-learn"><span class="fc-dot"></span>Learn ${learnCount}</span>
          <span class="fc-count is-know">${knowCount} Know<span class="fc-dot"></span></span>
        </div>
        ${bodyHtml}
        <div class="fc-actions">
          <button type="button" class="fc-btn fc-btn-learn" data-fc-ans="learn" ${done ? 'disabled' : ''}>← Learn</button>
          <button type="button" class="fc-btn fc-btn-know" data-fc-ans="know" ${done ? 'disabled' : ''}>Know →</button>
        </div>
        <div class="fc-foot">
          <button type="button" class="fc-icon-btn" data-fc-undo aria-label="Undo last card" ${history.length === 0 ? 'disabled' : ''}>
            <svg class="icon-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
          </button>
          <span>Tap card to flip • Web Audio enabled</span>
          <button type="button" class="fc-icon-btn" data-fc-shuffle aria-label="Shuffle deck">
            <svg class="icon-xs" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 18h1.4c1.3 0 2.5-.6 3.3-1.7l6.1-8.6c.7-1.1 2-1.7 3.3-1.7H22"/><path d="m18 2 4 4-4 4"/><path d="M2 6h1.9c1.5 0 2.9.9 3.6 2.2"/><path d="M22 18h-5.9c-1.3 0-2.6-.7-3.3-1.8l-.5-.8"/><path d="m18 14 4 4-4 4"/></svg>
          </button>
        </div>`;

      const stage = fcMount.querySelector('[data-fc-flip]');
      if (stage) {
        const toggleFlip = (e) => {
          if (e.target.closest('[data-fc-speak]')) return;
          flipped = !flipped;
          stage.classList.toggle('is-flipped', flipped);
        };
        stage.addEventListener('click', toggleFlip);
        stage.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleFlip(e); }
        });
      }
      fcMount.querySelectorAll('[data-fc-speak]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          speak(btn.dataset.fcSpeak === 'q' ? card.question : card.answer);
        });
      });
      fcMount.querySelectorAll('[data-fc-ans]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (idx >= cards.length) return;
          const kind = btn.dataset.fcAns;
          history.push(kind);
          if (kind === 'learn') learnCount++; else knowCount++;
          idx++; flipped = false; renderFc();
        });
      });
      const undo = fcMount.querySelector('[data-fc-undo]');
      if (undo) undo.addEventListener('click', () => {
        if (!history.length) return;
        const last = history.pop();
        if (last === 'learn') learnCount = Math.max(0, learnCount - 1);
        else knowCount = Math.max(0, knowCount - 1);
        idx = Math.max(0, idx - 1); flipped = false; renderFc();
      });
      const shuffle = fcMount.querySelector('[data-fc-shuffle]');
      if (shuffle) shuffle.addEventListener('click', () => {
        cards = [...cards].sort(() => Math.random() - 0.5);
        idx = 0; flipped = false; learnCount = 0; knowCount = 0; history.length = 0; renderFc();
      });
      const restart = fcMount.querySelector('[data-fc-restart]');
      if (restart) restart.addEventListener('click', () => {
        idx = 0; flipped = false; learnCount = 0; knowCount = 0; history.length = 0; renderFc();
      });
    };

    renderFc();
  }

  /* ---------- 9. PRICING CYCLE + GLASS RADIO TIERS ---------- */
  const cycleBtns = document.querySelectorAll('[data-cycle]');
  const tierCards = document.querySelectorAll('[data-tier-card]');
  const glassGroup = document.getElementById('tierGlassGroup');
  let activeCycle = 'yearly';

  cycleBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCycle = btn.dataset.cycle;
      cycleBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.cycle === activeCycle));
      document.querySelectorAll('[data-price-monthly]').forEach((el) => {
        el.textContent = activeCycle === 'yearly' ? el.dataset.priceYearly : el.dataset.priceMonthly;
      });
      document.querySelectorAll('[data-note-monthly]').forEach((el) => {
        el.textContent = activeCycle === 'yearly' ? el.dataset.noteYearly : el.dataset.noteMonthly;
      });
      tierCards.forEach((card) => {
        const cta = card.querySelector('.tier-cta');
        if (cta) cta.dataset.openWaitlist = `pricing_${card.dataset.tierCard}_${activeCycle}`;
      });
    });
  });

  const selectTier = (tierId) => {
    const cards = Array.from(tierCards);
    const idx = Math.max(0, cards.findIndex((c) => c.dataset.tierCard === tierId));
    if (glassGroup) glassGroup.dataset.selected = String(idx);
    cards.forEach((c) => c.classList.toggle('is-selected', c.dataset.tierCard === tierId));
    const radio = document.getElementById(`mq-tier-${tierId}`);
    if (radio) radio.checked = true;
  };

  if (glassGroup) {
    glassGroup.querySelectorAll('input[type="radio"]').forEach((r) => {
      r.addEventListener('change', () => selectTier(r.value));
    });
  }
  tierCards.forEach((card) => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      selectTier(card.dataset.tierCard);
    });
  });

  const openPaywallBtn = document.getElementById('openPaywallPreviewBtn');
  const paywallNotifyBtn = document.getElementById('paywallNotifyBtn');
  let paywallPlan = 'yearly';
  if (openPaywallBtn && paywallModal) {
    openPaywallBtn.addEventListener('click', () => openModal(paywallModal));
    paywallModal.querySelectorAll('[data-paywall-plan]').forEach((b) => {
      b.addEventListener('click', () => {
        paywallPlan = b.dataset.paywallPlan;
        paywallModal.querySelectorAll('[data-paywall-plan]').forEach((x) => {
          x.classList.toggle('is-active', x.dataset.paywallPlan === paywallPlan);
        });
      });
    });
    if (paywallNotifyBtn) {
      paywallNotifyBtn.addEventListener('click', () => {
        closeModal(paywallModal);
        modalSource = `paywall_modal_${paywallPlan}`;
        waitlistFormView.hidden = false;
        waitlistSuccessView.hidden = true;
        waitlistErr.hidden = true;
        openModal(waitlistModal);
      });
    }
  }

  /* ---------- 10. LAZY-LOADED WEBGL GLOBE ---------- */
  const globeCard = document.getElementById('globeCard');
  const globeCanvas = document.getElementById('globeCanvas');
  if (globeCard && globeCanvas) {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reducedMotion) {
      let loaded = false;
      const loadGlobe = () => {
        if (loaded) return;
        loaded = true;
        import('/static/js/globe.js')
          .then((mod) => mod.initGlobe(globeCard, globeCanvas))
          .catch(() => {});
      };
      if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver((entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            io.disconnect();
            loadGlobe();
          }
        }, { rootMargin: '220px' });
        io.observe(globeCard);
      } else {
        loadGlobe();
      }
    }
  }
})();
