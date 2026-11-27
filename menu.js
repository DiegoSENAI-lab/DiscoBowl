/**
 * DiscoBowl — menu único para Início, Competição, Revista e Eventos.
 * Altere a aparência em navbar.css e a tipografia em Tipografia.css.
 */
(() => {
  'use strict';
  const header = document.getElementById('siteHeader');
  const trigger = document.getElementById('menuTrigger');
  const menu = document.getElementById('mobileMenu');
  const backdrop = document.getElementById('menuBackdrop');
  if (!header || !trigger || !menu || !backdrop) return;

  const mobile = window.matchMedia('(max-width: 1200px)');
  const isOpen = () => trigger.getAttribute('aria-expanded') === 'true';

  function setMenu(open) {
    const show = Boolean(open && mobile.matches);
    trigger.setAttribute('aria-expanded', String(show));
    trigger.setAttribute('aria-label', show ? 'Fechar menu' : 'Abrir menu');
    trigger.textContent = show ? '✕' : '☰';
    menu.classList.toggle('open', show);
    menu.inert = !show;
    backdrop.hidden = !show;
    document.documentElement.classList.toggle('db-menu-open', show);
  }

  function updateScrolled() {
    header.classList.toggle('scrolled', window.scrollY > 24);
  }

  trigger.addEventListener('click', () => setMenu(!isOpen()));
  backdrop.addEventListener('click', () => {
    setMenu(false);
    trigger.focus();
  });
  menu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && isOpen()) {
      event.preventDefault();
      setMenu(false);
      trigger.focus();
    }
  });
  document.addEventListener('pointerdown', event => {
    if (isOpen() && event.target !== backdrop && !header.contains(event.target)) setMenu(false);
  });
  window.addEventListener('resize', () => { if (!mobile.matches && isOpen()) setMenu(false); });
  window.addEventListener('scroll', updateScrolled, { passive: true });
  updateScrolled();
  setMenu(false);
})();
