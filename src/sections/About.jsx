import { useRef } from 'react';
import { gsap, MOTION, useGSAP } from '../animations/gsap.js';
import Still from '../components/Still.jsx';
import { about } from '../data/profile.js';

export default function About() {
  const root = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        // the blue sheet slides open once, then the keys drift at their own pace
        gsap.from('.about__plate', { clipPath: 'inset(0 0 0 100%)', duration: 0.8, ease: 'power4.out', scrollTrigger: { trigger: root.current, start: 'top 70%' } });
        gsap.fromTo('.about__keys', { yPercent: -7, rotate: -3 }, { yPercent: 7, rotate: 2, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="about" className="about" data-tone="ground" data-nav="about" aria-labelledby="about-title">
      <div className="about__plate" aria-hidden="true" />
      <Still className="about__keys" src="/images/about/brm-keys.webp" width="1500" height="1700" alt="Three keycaps with the letters B, R and M" />
      <div className="about__text">
        <h2 id="about-title" className="statement about__statement">
          <span className="sr-only">About me. </span>
          {about.statement}
        </h2>
        <div className="about__body">
          {about.paragraphs.map((p) => (
            <p key={p.slice(0, 20)}>{p}</p>
          ))}
        </div>
        <dl className="about__facts">
          {about.facts.map(({ term, detail }) => (
            <div key={term}>
              <dt>{term}</dt>
              <dd>{detail}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
