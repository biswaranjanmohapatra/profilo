import { useId, useRef } from 'react';
import { gsap, MOTION, useGSAP } from '../../animations/gsap.js';
import Count from './Count.jsx';

const GAP = 1.1; // per cent of the ring, so neighbouring parts stay apart

/** A total and what it is made of, as a ring. Every part is also written out beside it. */
export default function ProgressRing({ total, label, parts }) {
  const root = useRef(null);
  const mask = useId();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        gsap.from('.dial__sweep', { strokeDashoffset: 100, duration: 1.1, ease: 'power2.inOut', scrollTrigger: { trigger: root.current, start: 'top 80%', once: true } });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const sum = parts.reduce((n, p) => n + p.value, 0);
  const starts = parts.map((_, i) => (parts.slice(0, i).reduce((n, p) => n + p.value, 0) / sum) * 100);

  return (
    <div ref={root} className="dial">
      <svg viewBox="0 0 120 120" aria-hidden="true" focusable="false">
        <mask id={mask} maskUnits="userSpaceOnUse" x="0" y="0" width="120" height="120">
          <circle className="dial__sweep" cx="60" cy="60" r="52" pathLength="100" />
        </mask>
        <g mask={`url(#${mask})`}>
          {parts.map(({ name, value }, i) => (
            <circle key={name} className="dial__part" data-part={name.toLowerCase()} cx="60" cy="60" r="52" pathLength="100" strokeDasharray={`${(value / sum) * 100 - GAP} 100`} strokeDashoffset={-starts[i]} />
          ))}
        </g>
      </svg>
      <p className="dial__total">
        <Count value={total} className="display" />
        <span>{label}</span>
      </p>
    </div>
  );
}
