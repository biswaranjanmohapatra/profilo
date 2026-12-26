import { useEffect } from 'react';
import { MOTION } from '../animations/gsap.js';

const HEADINGS = 'main :is(h2.display:not(.contact__title), h2.statement)';
const CARDS = '.chip, .sheet';
const LEAN = 5;

/**
 * Two movements every section shares. Headings below the first screen swing up into place when they
 * are reached, and cards lean towards the pointer. Both only add attributes and one property: a page
 * without scripts, or a visitor who prefers less motion, simply has the finished layout.
 */
export function usePageMotion() {
  useEffect(() => {
    const allowed = window.matchMedia(MOTION);
    if (!allowed.matches) return undefined;

    const seen = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting) continue;
          target.dataset.rise = 'in';
          seen.unobserve(target);
        }
      },
      { rootMargin: '0px 0px -12% 0px' },
    );
    for (const heading of document.querySelectorAll(HEADINGS)) {
      if (heading.getBoundingClientRect().top < window.innerHeight) continue;
      heading.dataset.rise = 'wait';
      seen.observe(heading);
    }

    let card = null;
    const settle = () => {
      card?.style.removeProperty('--lean');
      card = null;
    };
    const lean = (e) => {
      const next = e.pointerType === 'mouse' ? e.target.closest?.(CARDS) : null;
      if (next !== card) settle();
      if (!next) return;
      card = next;
      card.dataset.leans = '';
      const box = card.getBoundingClientRect();
      const x = ((e.clientX - box.left) / box.width) * 2 - 1;
      const y = ((e.clientY - box.top) / box.height) * 2 - 1;
      const angle = Math.min(1, Math.hypot(x, y)) * LEAN;
      card.style.setProperty('--lean', `${(-y).toFixed(3)} ${x.toFixed(3)} 0 ${angle.toFixed(2)}deg`);
    };
    document.addEventListener('pointermove', lean, { passive: true });
    document.documentElement.addEventListener('pointerleave', settle);
    return () => {
      seen.disconnect();
      settle();
      document.removeEventListener('pointermove', lean);
      document.documentElement.removeEventListener('pointerleave', settle);
      for (const heading of document.querySelectorAll('[data-rise]')) delete heading.dataset.rise;
    };
  }, []);
}
