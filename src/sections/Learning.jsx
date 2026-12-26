import { useRef } from 'react';
import { gsap, MOTION, useGSAP } from '../animations/gsap.js';
import { currentLearning } from '../data/skills.js';

/** The battery of the machine. It fills while you scroll and never gets to the end. */
export default function Learning() {
  const root = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        gsap.fromTo('.battery', { '--level': 0.06 }, { '--level': 0.86, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top 75%', end: 'bottom 75%', scrub: 0.6 } });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="learning" className="learning" data-tone="ground" aria-labelledby="learning-title">
      <div className="battery">
        <span className="battery__charge" aria-hidden="true" />
        <header className="learning__head">
          <h2 id="learning-title" className="display">
            Still charging
          </h2>
          <p>What I am learning now. I am working on these subjects. I do not claim to have mastered them.</p>
        </header>
        <ul className="learning__topics statement">
          {currentLearning.map(({ topic, detail }) => (
            <li key={topic}>
              <b>{topic}</b>
              <span>, {detail}. </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
