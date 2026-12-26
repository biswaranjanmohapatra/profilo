import { useRef } from 'react';
import { gsap, MOTION, useGSAP } from '../../animations/gsap.js';
import { formatNumber } from '../../utils/format.js';

/** A number that counts up once, when it is first seen. The final number is in the page from the start. */
export default function Count({ value, className }) {
  const root = useRef(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        const el = root.current;
        const shown = { n: 0 };
        const write = () => (el.textContent = formatNumber(Math.round(shown.n)));
        gsap.to(shown, { n: value, duration: 0.9, ease: 'power2.out', onUpdate: write, scrollTrigger: { trigger: el, start: 'top 88%', once: true, onEnter: write } });
        return () => (el.textContent = formatNumber(value));
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [value], revertOnUpdate: true },
  );
  return (
    <span ref={root} className={className}>
      {formatNumber(value)}
    </span>
  );
}
