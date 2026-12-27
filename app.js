/**
 * My Dentist — North Delhi
 * Production-ready interactive logic & centralized clinic configuration.
 *
 * Replace the placeholder contact values below before deploying live.
 */
const CLINIC_CONFIG = {
  name: 'My Dentist',
  location: 'North Delhi, Delhi',
  address: '', // e.g. '123 Main Road, Model Town, North Delhi 110009'
  phoneDisplay: '', // e.g. '+91 98XXX XXXXX'
  whatsappNumber: '', // Digits only with country code, e.g. '9198XXXXXXXX'
  timezone: 'Asia/Kolkata',
  sessions: {
    morning: { startMin: 9 * 60 + 30, endMin: 13 * 60 + 30, label: '09:30 AM – 01:30 PM' },
    evening: { startMin: 17 * 60 + 30, endMin: 21 * 60, label: '05:30 PM – 09:00 PM' }
  }
};

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Dynamic footer year
  const yearEl = document.getElementById('yearNow');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Render configured clinic address/phone if filled in
  const contactSlot = document.getElementById('contactInfoSlot');
  if (contactSlot && (CLINIC_CONFIG.address || CLINIC_CONFIG.phoneDisplay)) {
    const parts = [];
    if (CLINIC_CONFIG.address) parts.push(CLINIC_CONFIG.address);
    if (CLINIC_CONFIG.phoneDisplay) parts.push(CLINIC_CONFIG.phoneDisplay);
    contactSlot.textContent = parts.join(' · ');
  }

  /* ==========================================================================
     1. Toast Helper
     ========================================================================== */
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, 2800);
  }

  /* ==========================================================================
     2. Header Scroll State, Scroll Progress & Active Nav Highlight
     ========================================================================== */
  const siteHeader = document.getElementById('siteHeader');
  const scrollProgressBar = document.getElementById('scrollProgressBar');
  const navLinks = Array.from(document.querySelectorAll('.site-nav__link'));
  const observedSections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  function updateScrollUI() {
    const scrollY = window.scrollY || window.pageYOffset;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const pct = maxScroll > 0 ? Math.min(100, (scrollY / maxScroll) * 100) : 0;

    if (scrollProgressBar) {
      scrollProgressBar.style.width = `${pct.toFixed(2)}%`;
    }
    if (siteHeader) {
      siteHeader.classList.toggle('is-scrolled', scrollY > 24);
    }
  }

  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();

  if (observedSections.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = `#${entry.target.id}`;
          navLinks.forEach((link) => {
            link.classList.toggle('is-active', link.getAttribute('href') === id);
          });
        });
      },
      { rootMargin: '-40% 0px -48% 0px' }
    );
    observedSections.forEach((sec) => navObserver.observe(sec));
  }

  /* ==========================================================================
     3. Live Clinic Status (Asia/Kolkata IST)
     ========================================================================== */
  function getIstParts() {
    const now = new Date();
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: CLINIC_CONFIG.timezone,
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });
    const parts = formatter.formatToParts(now);
    const map = {};
    parts.forEach((p) => {
      map[p.type] = p.value;
    });
    const dayMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    const hour = Number(map.hour) % 24;
    const minute = Number(map.minute);
    const day = dayMap[map.weekday] ?? now.getDay();

    const clockText = new Intl.DateTimeFormat('en-IN', {
      timeZone: CLINIC_CONFIG.timezone,
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    }).format(now);

    return { day, totalMin: hour * 60 + minute, clockText: `${clockText.toUpperCase()} IST` };
  }

  function updateClinicStatus() {
    const { day, totalMin, clockText } = getIstParts();
    const { morning, evening } = CLINIC_CONFIG.sessions;

    let isOpen = false;
    let shortLabel = 'Closed Today';
    let detailLabel = 'Opens Monday at 09:30 AM · Morning & Evening sessions';

    if (day >= 1 && day <= 6) {
      if (totalMin >= morning.startMin && totalMin < morning.endMin) {
        isOpen = true;
        shortLabel = 'Open Now';
        detailLabel = `Morning session active · Closes at 01:30 PM (Evening resumes 05:30 PM)`;
      } else if (totalMin >= evening.startMin && totalMin < evening.endMin) {
        isOpen = true;
        shortLabel = 'Open Now';
        detailLabel = `Evening session active · Closes at 09:00 PM`;
      } else if (totalMin < morning.startMin) {
        shortLabel = 'Opens 09:30 AM';
        detailLabel = `Morning session starts at 09:30 AM · Evening 05:30 PM – 09:00 PM`;
      } else if (totalMin < evening.startMin) {
        shortLabel = 'Evening 05:30 PM';
        detailLabel = `Midday break · Evening session opens at 05:30 PM until 09:00 PM`;
      } else {
        shortLabel = 'Closed for Today';
        detailLabel =
          day === 6
            ? 'Next open Monday at 09:30 AM (Closed Sunday)'
            : 'Opens tomorrow morning at 09:30 AM';
      }
    }

    const headerStatus = document.getElementById('headerStatus');
    const heroStatusText = document.getElementById('heroStatusText');
    const liveStatusPill = document.getElementById('liveStatusPill');
    const liveStatusLabel = document.getElementById('liveStatusLabel');
    const liveStatusDetail = document.getElementById('liveStatusDetail');
    const liveClock = document.getElementById('liveClock');

    if (headerStatus) {
      headerStatus.classList.toggle('is-open', isOpen);
      headerStatus.classList.toggle('is-closed', !isOpen);
      const label = headerStatus.querySelector('.header-status__label');
      if (label) label.textContent = shortLabel;
    }

    if (heroStatusText) {
      heroStatusText.textContent = isOpen
        ? `Open Now in North Delhi · ${shortLabel}`
        : `North Delhi’s Leading Dental Care Centre · ${shortLabel}`;
    }

    if (liveStatusPill) {
      liveStatusPill.classList.toggle('is-open', isOpen);
      liveStatusPill.classList.toggle('is-closed', !isOpen);
    }

    if (liveStatusLabel) liveStatusLabel.textContent = shortLabel;
    if (liveStatusDetail) liveStatusDetail.textContent = detailLabel;
    if (liveClock) liveClock.textContent = clockText;

    // Highlight today's row in schedule table
    document.querySelectorAll('.schedule-row[data-day]').forEach((row) => {
      row.classList.toggle('is-today', Number(row.dataset.day) === day);
    });
  }

  updateClinicStatus();
  setInterval(updateClinicStatus, 60000);

  /* ==========================================================================
     4. Scroll Reveal Animations & Radiation Bar & Stat Counters
     ========================================================================== */
  const revealItems = document.querySelectorAll('[data-reveal]');
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealItems.forEach((el) => revealObserver.observe(el));
  }

  // Radiation comparison animation
  const radCompare = document.getElementById('radiationCompare');
  if (radCompare) {
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      radCompare.classList.add('is-animated');
    } else {
      const radObserver = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-animated');
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.35 }
      );
      radObserver.observe(radCompare);
    }
  }

  // Animated Counters
  function animateCounter(el) {
    const target = Number(el.dataset.countTo || 0);
    const suffix = el.dataset.countSuffix || '';
    if (prefersReducedMotion) {
      el.textContent = `${target}${suffix}`;
      return;
    }
    const duration = 1200;
    const startTime = performance.now();

    function frame(now) {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(eased * target);
      el.textContent = `${current}${suffix}`;
      if (progress < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  const counters = document.querySelectorAll('[data-count-to]');
  if (counters.length && 'IntersectionObserver' in window) {
    const counterObs = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );
    counters.forEach((c) => counterObs.observe(c));
  }

  /* ==========================================================================
     5. Subtle GPU Parallax on Scroll
     ========================================================================== */
  if (!prefersReducedMotion) {
    const parallaxFrames = Array.from(document.querySelectorAll('[data-parallax-frame]'));
    let ticking = false;

    function applyParallax() {
      const vh = window.innerHeight;
      parallaxFrames.forEach((frame) => {
        const img = frame.querySelector('img');
        if (!img) return;
        const rect = frame.getBoundingClientRect();
        if (rect.bottom < -60 || rect.top > vh + 60) return;
        const progress = (rect.top + rect.height / 2 - vh / 2) / (vh + rect.height);
        const shift = progress * 34; // px
        img.style.transform = `translate3d(0, calc(-6% + ${shift.toFixed(1)}px), 0)`;
      });
      ticking = false;
    }

    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          requestAnimationFrame(applyParallax);
          ticking = true;
        }
      },
      { passive: true }
    );
    applyParallax();
  }

  /* ==========================================================================
     6. Technology & Hygiene Interactive Tabs
     ========================================================================== */
  const tabButtons = Array.from(document.querySelectorAll('.showcase-tab'));
  const tabPanels = Array.from(document.querySelectorAll('.showcase-panel'));
  const tabFigures = Array.from(document.querySelectorAll('.showcase-figure'));
  const tabIndicator = document.getElementById('tabIndicator');

  function setShowcaseTab(key) {
    tabButtons.forEach((btn, idx) => {
      const active = btn.dataset.tab === key;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
      if (active && tabIndicator) {
        tabIndicator.style.transform = `translateX(${idx * 100}%)`;
      }
    });

    tabPanels.forEach((panel) => {
      panel.classList.toggle('is-active', panel.id === `panel-${key}`);
    });

    tabFigures.forEach((fig) => {
      fig.classList.toggle('is-active', fig.dataset.figure === key);
    });
  }

  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => setShowcaseTab(btn.dataset.tab));
  });

  /* ==========================================================================
     7. Mobile Drawer Menu
     ========================================================================== */
  const menuToggle = document.getElementById('menuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');

  function setMenuOpen(open) {
    if (!mobileDrawer || !menuToggle) return;
    mobileDrawer.classList.toggle('is-open', open);
    mobileDrawer.setAttribute('aria-hidden', String(!open));
    menuToggle.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('modal-open', open || isBookingOpen());
  }

  if (menuToggle) {
    menuToggle.addEventListener('click', () => setMenuOpen(true));
  }

  document.querySelectorAll('[data-close-menu]').forEach((el) => {
    el.addEventListener('click', () => setMenuOpen(false));
  });

  /* ==========================================================================
     8. Copy Clinic Timings Button
     ========================================================================== */
  const copyHoursBtn = document.getElementById('copyHoursBtn');
  const copyHoursLabel = document.getElementById('copyHoursLabel');

  if (copyHoursBtn) {
    copyHoursBtn.addEventListener('click', async () => {
      const text = [
        'My Dentist — North Delhi',
        'Clinic Timings (Mon – Sat):',
        'Morning: 09:30 AM – 01:30 PM',
        'Evening: 05:30 PM – 09:00 PM',
        'Sunday: Closed'
      ].join('\n');

      try {
        await navigator.clipboard.writeText(text);
        if (copyHoursLabel) copyHoursLabel.textContent = 'Copied ✓';
        showToast('Clinic timings copied to clipboard');
        setTimeout(() => {
          if (copyHoursLabel) copyHoursLabel.textContent = 'Copy Timings';
        }, 2200);
      } catch {
        showToast('Mon – Sat: 09:30 AM–01:30 PM & 05:30 PM–09:00 PM');
      }
    });
  }

  /* ==========================================================================
     9. Accessible Appointment Booking Modal
     ========================================================================== */
  const bookingModal = document.getElementById('bookingModal');
  const bookingDialog = bookingModal ? bookingModal.querySelector('.modal__dialog') : null;
  const bookingForm = document.getElementById('bookingForm');
  const bookingSuccess = document.getElementById('bookingSuccess');
  const bookingSummaryCard = document.getElementById('bookingSummaryCard');
  const bookingRef = document.getElementById('bookingRef');
  const serviceSelect = document.getElementById('serviceSelect');
  const patientTypeSelect = document.getElementById('patientType');
  const preferredDateInput = document.getElementById('preferredDate');
  const whatsappSendBtn = document.getElementById('whatsappSendBtn');
  const copySummaryBtn = document.getElementById('copySummaryBtn');
  const bookAnotherBtn = document.getElementById('bookAnotherBtn');

  let lastTrigger = null;
  let lastSummaryText = '';

  function isBookingOpen() {
    return bookingModal && bookingModal.classList.contains('is-open');
  }

  // Default min date = today (skip Sunday if today is Sunday)
  function getNextOpenDateISO() {
    const d = new Date();
    if (d.getDay() === 0) d.setDate(d.getDate() + 1);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  if (preferredDateInput) {
    const minIso = getNextOpenDateISO();
    const todayIso = new Date().toISOString().split('T')[0];
    preferredDateInput.min = todayIso;
    preferredDateInput.value = minIso;
  }

  function openBooking({ presetService, presetPatient, trigger } = {}) {
    if (!bookingModal) return;
    lastTrigger = trigger || document.activeElement;

    if (presetService && serviceSelect) {
      const match = Array.from(serviceSelect.options).find((opt) => opt.value === presetService);
      if (match) serviceSelect.value = presetService;
    }
    if (presetPatient && patientTypeSelect) {
      patientTypeSelect.value = presetPatient;
    }

    bookingModal.classList.add('is-open');
    bookingModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    setTimeout(() => bookingDialog && bookingDialog.focus(), 60);
  }

  function closeBooking() {
    if (!bookingModal) return;
    bookingModal.classList.remove('is-open');
    bookingModal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
    }
  }

  document.querySelectorAll('[data-open-booking]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openBooking({
        presetService: btn.dataset.presetService,
        presetPatient: btn.dataset.presetPatient,
        trigger: btn
      });
    });
  });

  document.querySelectorAll('[data-close-booking]').forEach((el) => {
    el.addEventListener('click', closeBooking);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (isBookingOpen()) closeBooking();
      else if (mobileDrawer && mobileDrawer.classList.contains('is-open')) setMenuOpen(false);
    }
  });

  function setFieldError(fieldName, message) {
    const input = bookingForm?.querySelector(`[name="${fieldName}"]`);
    const errEl = bookingForm?.querySelector(`[data-error-for="${fieldName}"]`);
    if (input) input.closest('.field')?.classList.toggle('has-error', Boolean(message));
    if (errEl) errEl.textContent = message || '';
  }

  function clearErrors() {
    ['patientName', 'patientPhone', 'preferredDate'].forEach((name) => setFieldError(name, ''));
  }

  if (bookingForm) {
    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      clearErrors();

      const name = bookingForm.patientName.value.trim();
      const phone = bookingForm.patientPhone.value.trim();
      const patientType = bookingForm.patientType.value;
      const service = bookingForm.serviceSelect.value;
      const dateVal = bookingForm.preferredDate.value;
      const session = bookingForm.preferredSession.value;
      const notes = bookingForm.notes.value.trim();

      let valid = true;
      if (name.length < 2) {
        setFieldError('patientName', 'Please enter the patient’s full name.');
        valid = false;
      }

      const digitsOnly = phone.replace(/\D/g, '');
      if (digitsOnly.length < 10) {
        setFieldError('patientPhone', 'Please enter a valid 10-digit mobile number.');
        valid = false;
      }

      if (!dateVal) {
        setFieldError('preferredDate', 'Please select a preferred date.');
        valid = false;
      } else {
        const picked = new Date(`${dateVal}T12:00:00`);
        if (picked.getDay() === 0) {
          setFieldError('preferredDate', 'We are closed on Sundays. Please pick Mon–Sat.');
          valid = false;
        }
      }

      if (!valid) return;

      const refId = `MD-${Math.floor(1000 + Math.random() * 9000)}`;
      const formattedDate = new Date(`${dateVal}T12:00:00`).toLocaleDateString('en-IN', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      });

      const rows = [
        ['Patient', `${name} (${patientType})`],
        ['Phone', phone],
        ['Service', service],
        ['Preferred Day', formattedDate],
        ['Session', session]
      ];
      if (notes) rows.push(['Notes', notes]);

      if (bookingRef) bookingRef.textContent = refId;
      if (bookingSummaryCard) {
        bookingSummaryCard.innerHTML = rows
          .map(
            ([label, value]) =>
              `<div class="summary-row"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong></div>`
          )
          .join('');
      }

      lastSummaryText = [
        `Appointment Request — My Dentist (North Delhi)`,
        `Ref: ${refId}`,
        ...rows.map(([k, v]) => `${k}: ${v}`)
      ].join('\n');

      bookingForm.hidden = true;
      if (bookingSuccess) bookingSuccess.hidden = false;
      showToast('Appointment summary created');
    });
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (ch) => {
      const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
      return map[ch];
    });
  }

  if (copySummaryBtn) {
    copySummaryBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(lastSummaryText);
        showToast('Appointment summary copied');
      } catch {
        showToast('Please select and copy the summary above');
      }
    });
  }

  if (whatsappSendBtn) {
    whatsappSendBtn.addEventListener('click', () => {
      const encoded = encodeURIComponent(lastSummaryText);
      const url = CLINIC_CONFIG.whatsappNumber
        ? `https://wa.me/${CLINIC_CONFIG.whatsappNumber}?text=${encoded}`
        : `https://wa.me/?text=${encoded}`;
      window.open(url, '_blank', 'noopener,noreferrer');
    });
  }

  if (bookAnotherBtn) {
    bookAnotherBtn.addEventListener('click', () => {
      if (bookingForm) {
        bookingForm.reset();
        if (preferredDateInput) preferredDateInput.value = getNextOpenDateISO();
        bookingForm.hidden = false;
      }
      if (bookingSuccess) bookingSuccess.hidden = true;
    });
  }
});
