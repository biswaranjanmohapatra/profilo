import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, useGSAP);
gsap.defaults({ ease: 'power3.out', duration: 0.7 });

/** Media conditions shared by every timeline. Nothing below runs for people who prefer less motion. */
export const MOTION = '(prefers-reduced-motion: no-preference)';
export const MOTION_WIDE = `${MOTION} and (min-width: 900px)`;

export { gsap, ScrollTrigger, useGSAP };
