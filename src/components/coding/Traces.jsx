import { useEffect, useRef, useState } from 'react';
import { gsap, MOTION, useGSAP } from '../../animations/gsap.js';

const PITCH = 9; // distance between the lines of one bus

/** A bus of parallel lines from a card to the core, with 45 degree bends like on a circuit board. */
function bus(from, to, lines) {
  const middle = (from.x + to.x) / 2;
  const way = Math.sign(to.x - from.x);
  return Array.from({ length: lines }, (_, i) => {
    const shift = (i - (lines - 1) / 2) * PITCH;
    const y1 = from.y + shift;
    const y2 = to.y + shift;
    const drop = Math.min(Math.abs(y2 - y1) / 2, Math.abs(to.x - from.x) * 0.2);
    const down = Math.sign(y2 - y1);
    // the bends move along with the line, so the lines never cross
    const bend = middle - way * down * shift;
    return `M${from.x} ${y1}H${bend - way * drop}L${bend} ${y1 + down * drop}V${y2 - down * drop}L${bend + way * drop} ${y2}H${to.x}`;
  });
}

/** Draws the connections between the cards and the core, where the layout has room for them. */
export default function Traces({ board }) {
  const root = useRef(null);
  const [drawn, setDrawn] = useState(null);

  useEffect(() => {
    const sheet = board.current;
    const measure = () => {
      if (!matchMedia('(min-width: 72rem)').matches) return setDrawn(null);
      // offset sizes ignore the 3D tilt, so the lines stay put while a card leans
      const place = (el) => ({ left: el.offsetLeft, right: el.offsetLeft + el.offsetWidth, top: el.offsetTop, middle: el.offsetTop + el.offsetHeight / 2 });
      const card = (id) => place(sheet.querySelector(`[data-platform='${id}'].chip`));
      const el = sheet.querySelector('.core__chip');
      const core = place(el);
      const [leet, forces, chef] = [card('leetcode'), card('codeforces'), card('codechef')];
      return setDrawn({
        w: sheet.offsetWidth,
        h: sheet.offsetHeight,
        lines: [
          ...bus({ x: leet.right, y: core.middle }, { x: core.left, y: core.middle }, 7),
          ...bus({ x: forces.left, y: Math.min(forces.middle, core.middle - 60) }, { x: core.right, y: core.middle - 40 }, 4),
          ...bus({ x: chef.left, y: chef.middle }, { x: core.right, y: core.middle + 40 }, 4),
        ],
      });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(sheet);
    return () => observer.disconnect();
  }, [board]);

  useGSAP(
    () => {
      if (!drawn) return undefined;
      const mm = gsap.matchMedia();
      // three signals run into the core, once
      mm.add(MOTION, () => {
        gsap.fromTo('.traces__signal', { strokeDashoffset: 26 }, { strokeDashoffset: (_, el) => -el.getTotalLength(), duration: 0.9, ease: 'power1.in', stagger: { each: 0.09, from: 'random' }, repeat: 2, repeatDelay: 0.25, scrollTrigger: { trigger: root.current, start: 'top 45%', once: true } });
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [drawn], revertOnUpdate: true },
  );

  if (!drawn) return null;
  return (
    <svg ref={root} className="traces" width={drawn.w} height={drawn.h} aria-hidden="true" focusable="false">
      {drawn.lines.map((d) => (
        <g key={d}>
          <path d={d} />
          <path className="traces__signal" d={d} />
        </g>
      ))}
    </svg>
  );
}
