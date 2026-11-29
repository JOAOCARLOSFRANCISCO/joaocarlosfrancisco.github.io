'use strict';
for (const form of document.querySelectorAll('form[data-success]')) {
  let submitting = false;
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (submitting || !form.reportValidity()) return;
    submitting = true;
    if (window.location.hostname.endsWith('github.io')) {
      const values = Object.fromEntries(new FormData(form).entries());
      const english = document.documentElement.lang.startsWith('en');
      const message = [
        english ? 'Portfolio enquiry' : 'Pedido de orçamento pelo portfólio',
        `${english ? 'Name' : 'Nome'}: ${values.name || ''}`,
        `${english ? 'Email' : 'Email'}: ${values.email || ''}`,
        values.company ? `${english ? 'Company' : 'Empresa'}: ${values.company}` : '',
        `${english ? 'Service' : 'Serviço'}: ${form.querySelector('#service option:checked')?.textContent || ''}`,
        `${english ? 'Project' : 'Projeto'}: ${values.message || ''}`,
        values.timeframe ? `${english ? 'Timeframe' : 'Prazo'}: ${values.timeframe}` : ''
      ].filter(Boolean).join('\n');
      window.location.assign(`https://wa.me/244928142809?text=${encodeURIComponent(message)}`);
      return;
    }
    const button = form.querySelector('button[type="submit"]');
    const status = form.querySelector('.form-status');
    const initial = button.textContent;
    button.disabled = true;
    button.textContent = form.dataset.sending;
    status.textContent = '';
    status.classList.remove('error');
    form.setAttribute('aria-busy', 'true');
    try {
      const response = await fetch(window.location.pathname, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(new FormData(form)).toString()
      });
      if (!response.ok) throw new Error('Submission failed');
      status.textContent = form.dataset.success;
      form.reset();
    } catch {
      status.classList.add('error');
      status.textContent = form.dataset.error;
    } finally {
      submitting = false;
      button.disabled = false;
      button.textContent = initial;
      form.removeAttribute('aria-busy');
    }
  });
}


const galleryDialog = document.querySelector('#gallery-lightbox');
if (galleryDialog) {
  const galleryImage = document.querySelector('#lightbox-image');
  const galleryCaption = document.querySelector('#lightbox-caption');
  let galleryItems = [];
  let galleryIndex = 0;
  const renderGalleryImage = () => {
    const item = galleryItems[galleryIndex];
    galleryImage.src = item.href;
    galleryImage.alt = item.querySelector('img')?.alt || '';
    galleryCaption.textContent = item.dataset.caption || '';
  };
  document.querySelectorAll('[data-lightbox]').forEach(item => {
    item.addEventListener('click', event => {
      event.preventDefault();
      galleryItems = [...document.querySelectorAll(`[data-lightbox="${CSS.escape(item.dataset.lightbox)}"]`)];
      galleryIndex = galleryItems.indexOf(item);
      renderGalleryImage();
      galleryDialog.showModal();
      galleryDialog.querySelector('[data-lightbox-close]')?.focus();
    });
  });
  const moveGallery = delta => {
    if (!galleryItems.length) return;
    galleryIndex = (galleryIndex + delta + galleryItems.length) % galleryItems.length;
    renderGalleryImage();
  };
  galleryDialog.querySelector('[data-lightbox-prev]')?.addEventListener('click', () => moveGallery(-1));
  galleryDialog.querySelector('[data-lightbox-next]')?.addEventListener('click', () => moveGallery(1));
  galleryDialog.querySelector('[data-lightbox-close]')?.addEventListener('click', () => galleryDialog.close());
  galleryDialog.addEventListener('click', event => { if (event.target === galleryDialog) galleryDialog.close(); });
  galleryDialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') { event.preventDefault(); moveGallery(-1); }
    if (event.key === 'ArrowRight') { event.preventDefault(); moveGallery(1); }
  });
}


// Subtle on-scroll reveals for project pages and portfolio cards, with reduced-motion support.
const revealTargets = document.querySelectorAll('[data-reveal]');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (revealTargets.length && !reduceMotion && 'IntersectionObserver' in window) {
  document.documentElement.classList.add('has-reveal');
  const revealTarget = target => {
    target.classList.add('is-visible');
    revealObserver.unobserve(target);
  };
  const revealObserver = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      if (entry.isIntersecting || entry.boundingClientRect.bottom < 0) {
        revealTarget(entry.target);
      }
    }
  }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
  const revealTargetsPassedDuringFastScroll = () => {
    revealTargets.forEach(target => {
      if (target.getBoundingClientRect().bottom < 0) revealTarget(target);
    });
  };
  revealTargets.forEach((target, index) => {
    target.style.transitionDelay = `${Math.min(index % 4, 3) * 70}ms`;
    revealObserver.observe(target);
  });
  window.addEventListener('scroll', revealTargetsPassedDuringFastScroll, { passive: true });
  revealTargetsPassedDuringFastScroll();
} else {
  revealTargets.forEach(target => target.classList.add('is-visible'));
}
