import { useEffect, useState } from 'react';

/**
 * Follows the page: which navigation entry is current, and which colour tone lies under the bar.
 * Sections opt in with data-nav (entry id) and data-tone.
 */
export function useActiveSection() {
  const [state, setState] = useState({ active: 'home', tone: 'hero', top: true });

  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      const bar = 32;
      const eye = window.innerHeight * 0.4;
      let tone = 'hero';
      let active = 'home';
      for (const el of document.querySelectorAll('main > [data-tone], footer[data-tone]')) {
        const box = el.getBoundingClientRect();
        if (box.top <= bar && box.bottom > bar) tone = el.dataset.tone;
        if (box.top <= eye && el.dataset.nav) active = el.dataset.nav;
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) active = 'contact';
      const top = window.scrollY < 24;
      setState((s) => (s.tone === tone && s.active === active && s.top === top ? s : { tone, active, top }));
      const max = document.documentElement.scrollHeight - window.innerHeight;
      document.documentElement.style.setProperty('--progress', max > 0 ? String(Math.min(1, window.scrollY / max)) : '0');
    };
    const ask = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    read();
    window.addEventListener('scroll', ask, { passive: true });
    window.addEventListener('resize', ask);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', ask);
      window.removeEventListener('resize', ask);
    };
  }, []);

  return state;
}
