/**
 * GOR Bulu Tangkis P. B. Manik Mas - Modular Vanilla JavaScript
 * Handles Mobile Menu, Gallery Filter & Lightbox, Flat-Rate (Rp30.000/jam) Calculator,
 * WhatsApp Draft Generator, Community Share, FAQ Accordion, and GA4 event tracking.
 */
(() => {
  'use strict';

  const CONFIG = {
    waNumber: '62895701609699',
    gorName: 'GOR Bulu Tangkis P. B. Manik Mas',
    address: 'Jl. Tulip Gg. III No. 2, Sumerta Kaja, Kec. Denpasar Timur, Kota Denpasar, Bali 80236',
    mapsUrl: 'https://maps.app.goo.gl/f3XtGzDtJFnp3AXQ9',
    siteUrl: 'https://kinkareem.github.io/SEO-PBManikMas/',
    ratePerHour: 30000
  };

  const formatRupiah = (amount) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount);

  /* ------------------------------------------------------------------------
     Toast Notification Helper
     ------------------------------------------------------------------------ */
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 3000);
  }

  /* ------------------------------------------------------------------------
     GA4 Event Tracking
     ------------------------------------------------------------------------ */
  const Analytics = (() => {
    function pushEvent(eventName, params = {}) {
      if (typeof window.gtag !== 'function') return;
      try {
        window.gtag('event', eventName, params);
      } catch {
        /* Safe no-op if GA blocked */
      }
    }

    function init() {
      document.querySelectorAll('[data-wa-source]').forEach((el) => {
        el.addEventListener('click', () => {
          const source = el.getAttribute('data-wa-source') || 'unknown';
          pushEvent('click_whatsapp_cp', { cta_source: source });
        });
      });
    }

    return { init, pushEvent };
  })();

  /* ------------------------------------------------------------------------
     Mobile Navigation
     ------------------------------------------------------------------------ */
  function initMobileMenu() {
    const btn = document.getElementById('hamburger-btn');
    const menu = document.getElementById('mobile-menu');
    if (!btn || !menu) return;

    const toggle = (force) => {
      const isOpen = typeof force === 'boolean' ? force : menu.hidden;
      menu.hidden = !isOpen;
      btn.setAttribute('aria-expanded', String(isOpen));
    };

    btn.addEventListener('click', () => toggle());
    menu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => toggle(false));
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !menu.hidden) {
        toggle(false);
        btn.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     Gallery Filter & Lightbox Modal
     ------------------------------------------------------------------------ */
  function initGallery() {
    const filterButtons = Array.from(document.querySelectorAll('.filter-btn'));
    const cards = Array.from(document.querySelectorAll('.gallery-card'));
    const lightbox = document.getElementById('lightbox');
    const lbImg = document.getElementById('lightbox-img');
    const lbCaption = document.getElementById('lightbox-caption');
    const lbClose = document.getElementById('lightbox-close');
    const lbPrev = document.getElementById('lightbox-prev');
    const lbNext = document.getElementById('lightbox-next');

    let currentIndex = 0;

    const visibleCards = () => cards.filter((card) => !card.hidden);

    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.dataset.filter || 'all';
        filterButtons.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', String(active));
        });

        cards.forEach((card) => {
          const cat = card.dataset.category;
          card.hidden = filter !== 'all' && cat !== filter;
        });

        Analytics.pushEvent('filter_gallery', { category: filter });
      });
    });

    function showLightboxAt(index) {
      const list = visibleCards();
      if (!lightbox || !lbImg || !lbCaption || list.length === 0) return;
      currentIndex = (index + list.length) % list.length;
      const card = list[currentIndex];
      lbImg.src = card.dataset.fullSrc || card.querySelector('img')?.src || '';
      lbImg.alt = card.querySelector('img')?.alt || '';
      lbCaption.textContent = card.dataset.caption || '';
      lightbox.hidden = false;
      document.body.style.overflow = 'hidden';
      Analytics.pushEvent('open_lightbox', { photo: (card.dataset.caption || '').slice(0, 32) });
    }

    function closeLightbox() {
      if (!lightbox) return;
      lightbox.hidden = true;
      document.body.style.overflow = '';
    }

    cards.forEach((card) => {
      card.addEventListener('click', () => {
        const list = visibleCards();
        const idx = list.indexOf(card);
        showLightboxAt(idx >= 0 ? idx : 0);
      });
    });

    lbClose?.addEventListener('click', closeLightbox);
    lbPrev?.addEventListener('click', () => showLightboxAt(currentIndex - 1));
    lbNext?.addEventListener('click', () => showLightboxAt(currentIndex + 1));
    lightbox?.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', (e) => {
      if (!lightbox || lightbox.hidden) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') showLightboxAt(currentIndex - 1);
      if (e.key === 'ArrowRight') showLightboxAt(currentIndex + 1);
    });
  }

  /* ------------------------------------------------------------------------
     Kalkulator Sewa Flat Rp30.000/Jam & Generator Pesan WhatsApp Otomatis
     ------------------------------------------------------------------------ */
  function initCalculator() {
    const courtsEl = document.getElementById('calc-courts');
    const hoursEl = document.getElementById('calc-hours');
    const dateEl = document.getElementById('calc-date');
    const timeEl = document.getElementById('calc-time');
    const nameEl = document.getElementById('calc-name');

    const totalEl = document.getElementById('calc-total');
    const metaEl = document.getElementById('calc-meta');
    const previewEl = document.getElementById('calc-wa-preview');
    const waBtn = document.getElementById('calc-wa-btn');
    const copyBtn = document.getElementById('calc-copy-btn');
    const slotHintEl = document.getElementById('calc-slot-hint');

    if (!courtsEl || !hoursEl || !dateEl || !timeEl || !nameEl) return;

    // Batasi tanggal minimal ke hari ini
    const today = new Date();
    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    dateEl.min = todayStr;

    const tomorrow = new Date(Date.now() + 86400000);
    const tomorrowStr = `${tomorrow.getFullYear()}-${String(tomorrow.getMonth() + 1).padStart(2, '0')}-${String(tomorrow.getDate()).padStart(2, '0')}`;
    dateEl.value = tomorrowStr;

    let calcTrackTimeout = null;

    // Sinkronkan opsi jam mulai agar tidak melebihi jam tutup GOR (23.00 WITA)
    function refreshStartTimeOptions() {
      const hours = Math.max(1, Math.min(8, Number(hoursEl.value) || 2));
      const maxStartHour = 23 - hours;
      let currentVal = Number(timeEl.value) || 19;

      timeEl.innerHTML = '';
      for (let h = 7; h <= 22; h++) {
        const opt = document.createElement('option');
        opt.value = String(h);
        const hourPad = String(h).padStart(2, '0');

        if (h > maxStartHour) {
          opt.disabled = true;
          opt.textContent = `${hourPad}.00 WITA — Tutup (Max main s/d 23.00 WITA)`;
        } else {
          opt.textContent = `${hourPad}.00 WITA`;
        }
        timeEl.appendChild(opt);
      }

      if (currentVal > maxStartHour) {
        currentVal = maxStartHour;
      }
      if (currentVal < 7) {
        currentVal = 7;
      }
      timeEl.value = String(currentVal);
    }

    function updateCalculator(logEvent = false) {
      const courts = Math.max(1, Math.min(2, Number(courtsEl.value) || 1));
      const hours = Math.max(1, Math.min(8, Number(hoursEl.value) || 2));
      const maxStartHour = 23 - hours;

      let startHour = Number(timeEl.value) || 19;
      if (startHour > maxStartHour) {
        startHour = maxStartHour;
        timeEl.value = String(startHour);
      }
      const endHour = startHour + hours;

      const estimatedTotal = courts * hours * CONFIG.ratePerHour;

      let dateFormatted = 'Menyusul';
      if (dateEl.value) {
        const parts = dateEl.value.split('-').map(Number);
        if (parts.length === 3) {
          const d = new Date(parts[0], parts[1] - 1, parts[2]);
          dateFormatted = d.toLocaleDateString('id-ID', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric'
          });
        }
      }

      const startFormatted = `${String(startHour).padStart(2, '0')}.00`;
      const endFormatted = `${String(endHour).padStart(2, '0')}.00 WITA`;
      const timeSlotFull = `${startFormatted} – ${endFormatted}`;

      if (slotHintEl) {
        slotHintEl.innerHTML = `
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          <span>Selesai: <strong>${endFormatted}</strong> (Slot: ${timeSlotFull})</span>
        `;
      }

      const bookerName = nameEl.value.trim() || 'Pemain / Tim';

      if (totalEl) totalEl.textContent = formatRupiah(estimatedTotal);
      if (metaEl) {
        metaEl.textContent = `${courts} Lapangan × ${hours} Jam × Rp30.000/jam`;
      }

      const waMessage = [
        `Halo Admin ${CONFIG.gorName}, saya mau cek slot lapangan:`,
        `• Nama: ${bookerName}`,
        `• Tanggal: ${dateFormatted}`,
        `• Jam Main: ${timeSlotFull} (Durasi: ${hours} Jam)`,
        `• Jumlah: ${courts} Lapangan`,
        `• Total Biaya: ${formatRupiah(estimatedTotal)} (Rp30.000/jam)`,
        '',
        'Apakah jadwal tersebut masih kosong, Admin? Terima kasih.'
      ].join('\n');

      if (previewEl) previewEl.textContent = waMessage;
      if (waBtn) {
        waBtn.href = `https://wa.me/${CONFIG.waNumber}?text=${encodeURIComponent(waMessage)}`;
      }

      if (logEvent) {
        clearTimeout(calcTrackTimeout);
        calcTrackTimeout = setTimeout(() => {
          Analytics.pushEvent('calculate_booking', {
            courts,
            hours,
            slot: timeSlotFull,
            estimate_idr: estimatedTotal
          });
        }, 450);
      }
    }

    refreshStartTimeOptions();
    updateCalculator(false);

    hoursEl.addEventListener('change', () => {
      refreshStartTimeOptions();
      updateCalculator(true);
    });

    [courtsEl, dateEl, timeEl, nameEl].forEach((input) => {
      input.addEventListener('input', () => updateCalculator(true));
      input.addEventListener('change', () => updateCalculator(true));
    });

    copyBtn?.addEventListener('click', async () => {
      const text = previewEl?.textContent || '';
      try {
        await navigator.clipboard.writeText(text);
        showToast('Pesan WhatsApp berhasil disalin!');
        Analytics.pushEvent('copy_wa_draft', { rate: CONFIG.ratePerHour });
      } catch {
        showToast('Silakan salin teks pesan secara manual.');
      }
    });
  }

  /* ------------------------------------------------------------------------
     Share Lokasi ke Grup WA
     ------------------------------------------------------------------------ */
  function initShareMabar() {
    const shareBtn = document.getElementById('share-mabar-btn');
    const copyLocBtn = document.getElementById('copy-mabar-btn');

    const inviteMessage = [
      `Yuk mabar bulu tangkis di *${CONFIG.gorName}*!`,
      `Sewa cuma Rp30.000/jam, lapangan karpet vinyl & lampu anti-silau.`,
      `Lokasi: ${CONFIG.address}`,
      `Google Maps: ${CONFIG.mapsUrl}`,
      `Info & Booking: ${CONFIG.siteUrl}`
    ].join('\n');

    if (shareBtn) {
      shareBtn.href = `https://wa.me/?text=${encodeURIComponent(inviteMessage)}`;
    }

    copyLocBtn?.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(inviteMessage);
        showToast('Undangan mabar & link Maps berhasil disalin!');
        Analytics.pushEvent('copy_location_invite', { channel: 'clipboard' });
      } catch {
        showToast('Gunakan tombol Bagikan ke Grup WA.');
      }
    });
  }

  /* ------------------------------------------------------------------------
     FAQ Accordion
     ------------------------------------------------------------------------ */
  function initFaq() {
    const triggers = Array.from(document.querySelectorAll('.faq-trigger'));
    triggers.forEach((btn) => {
      btn.addEventListener('click', () => {
        const expanded = btn.getAttribute('aria-expanded') === 'true';
        const panelId = btn.getAttribute('aria-controls');
        const panel = panelId ? document.getElementById(panelId) : null;
        if (!panel) return;

        btn.setAttribute('aria-expanded', String(!expanded));
        panel.hidden = expanded;

        if (!expanded) {
          Analytics.pushEvent('toggle_faq', { question: btn.textContent.trim().slice(0, 38) });
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     Section View Tracking (Pricing Impression)
     ------------------------------------------------------------------------ */
  function initSectionObserver() {
    const pricingSection = document.getElementById('harga');
    if (!pricingSection || !('IntersectionObserver' in window)) return;

    let tracked = false;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !tracked) {
            tracked = true;
            Analytics.pushEvent('view_pricing', { rate_idr: CONFIG.ratePerHour });
            observer.disconnect();
          }
        });
      },
      { threshold: 0.25 }
    );
    observer.observe(pricingSection);
  }

  /* ------------------------------------------------------------------------
     Bootstrap
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', () => {
    Analytics.init();
    initMobileMenu();
    initGallery();
    initCalculator();
    initShareMabar();
    initFaq();
    initSectionObserver();
  });
})();