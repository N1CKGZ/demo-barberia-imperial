import type { MotionController } from '../motion/choreography';
import { createAccessibleDrawer } from './focusTrap';

export function initNavigation(motion: MotionController): void {
  const triggerBtn = document.querySelector<HTMLButtonElement>('[data-mobile-menu-open]');
  const drawerEl = document.getElementById('mobile-nav-drawer');
  const backdropEl = document.getElementById('mobile-nav-backdrop');
  const closeBtns = Array.from(document.querySelectorAll<HTMLElement>('[data-mobile-menu-close]'));

  if (triggerBtn && drawerEl && backdropEl) {
    const drawer = createAccessibleDrawer({
      drawerEl,
      backdropEl,
      closeButtons: closeBtns,
      onOpen: () => {
        triggerBtn.setAttribute('aria-expanded', 'true');
        motion.pauseScroll();
      },
      onClose: () => {
        triggerBtn.setAttribute('aria-expanded', 'false');
        motion.resumeScroll();
      },
    });

    triggerBtn.addEventListener('click', () => {
      if (drawer.isOpen()) {
        drawer.close();
      } else {
        drawer.open(triggerBtn);
      }
    });

    drawerEl.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', (event) => {
        const targetId = link.getAttribute('href')?.slice(1);
        const target = targetId ? document.getElementById(targetId) : null;
        if (target) {
          event.preventDefault();
          drawer.close();
          window.setTimeout(() => motion.scrollToElement(target), 80);
        }
      });
    });
  }

  // Smooth anchor scrolling across header, hero, and footer
  document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((link) => {
    if (link.closest('#mobile-nav-drawer')) return;
    const href = link.getAttribute('href');
    if (!href || href === '#') return;

    link.addEventListener('click', (event) => {
      const target = document.getElementById(href.slice(1));
      if (!target) return;
      event.preventDefault();
      motion.scrollToElement(target);
      history.replaceState(null, '', href);
    });
  });
}
