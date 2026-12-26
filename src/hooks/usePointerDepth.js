import { useEffect } from 'react';

const REST = 1;

/**
 * Turns the pointer's place in the window into `--ex` and `--ey` on the element, from -1.6 to 1.6:
 * the direction in which the letters of the name show their depth. It follows softly and stops
 * asking for frames once it has arrived. Fingers do not hover, so touch screens keep the resting pose.
 */
export function usePointerDepth(ref, on) {
  useEffect(() => {
    if (!on || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined;
    const el = ref.current;
    const now = { x: REST, y: REST };
    const goal = { x: REST, y: REST };
    let frame = 0;
    const step = () => {
      now.x += (goal.x - now.x) * 0.09;
      now.y += (goal.y - now.y) * 0.09;
      el.style.setProperty('--ex', now.x.toFixed(3));
      el.style.setProperty('--ey', now.y.toFixed(3));
      frame = Math.abs(goal.x - now.x) + Math.abs(goal.y - now.y) > 0.004 ? requestAnimationFrame(step) : 0;
    };
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(step);
    };
    const move = (e) => {
      goal.x = 1.6 - (e.clientX / window.innerWidth) * 3.2;
      goal.y = 1.6 - (e.clientY / window.innerHeight) * 3.2;
      wake();
    };
    const leave = () => {
      goal.x = REST;
      goal.y = REST;
      wake();
    };
    window.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', leave);
      el.style.removeProperty('--ex');
      el.style.removeProperty('--ey');
    };
  }, [ref, on]);
}
