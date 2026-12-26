import { useRef } from 'react';
import { gsap, MOTION, useGSAP } from '../animations/gsap.js';
import { education } from '../data/education.js';
import { useInView } from '../hooks/useInView.js';
import { useMediaQuery } from '../hooks/useMediaQuery.js';

/*
 * The route so far, as a network cable. The two pictures come from design/3d/cable.py; `path` is the
 * centre line that script used, so the mask can draw the cable from the wall to the plug.
 */
const CABLES = {
  desk: { src: '/images/education/cable-desk.webp', width: 1440, height: 860, brush: 900, path: 'M-90 190C140 138 330 128 500 152S738 300 756 430 870 668 1000 668C1050 668 1080 664 1118 656L1400 610' },
  phone: { src: '/images/education/cable-phone.webp', width: 720, height: 620, brush: 480, path: 'M-90 110C40 84 190 82 222 210S200 440 330 452C380 457 405 450 440 442L720 394' },
};

function Cable({ kind, near }) {
  const { src, width, height, brush, path } = CABLES[kind]; // the brush is wide enough for the soft shadow
  return (
    <svg className={`cable cable--${kind}`} viewBox={`0 0 ${width} ${height}`} aria-hidden="true" focusable="false">
      <mask id={`cable-${kind}`} maskUnits="userSpaceOnUse" x="0" y="0" width={width} height={height}>
        <path className="cable__draw" d={path} pathLength="1" fill="none" stroke="#fff" strokeWidth={brush} />
      </mask>
      {near && <image href={src.replace('.webp', '.avif')} onError={(e) => e.currentTarget.setAttribute('href', src)} width={width} height={height} mask={`url(#cable-${kind})`} />}
    </svg>
  );
}

function Entry({ entry }) {
  return (
    <li className="entry" data-entry={entry.id}>
      <p className="entry__years display">
        <span>{entry.start}</span> <span className="entry__to">to</span> <span>{entry.end}</span>
      </p>
      <h3>{entry.degree}</h3>
      <p>
        {entry.school}
        <br />
        <span className="muted">{entry.location}</span>
      </p>
      <p className="entry__status">{entry.status}</p>
      {entry.note && <p className="muted">{entry.note}</p>}
      {entry.coursework.length > 0 && (
        <>
          <h4>Relevant coursework</h4>
          <ul className="entry__courses">
            {entry.coursework.map((course) => (
              <li key={course}>{course}</li>
            ))}
          </ul>
        </>
      )}
    </li>
  );
}

export default function Education() {
  const root = useRef(null);
  const near = useInView(root, { margin: '60% 0px', once: true });
  const phone = useMediaQuery('(max-width: 61.99rem)');

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        // the cable is pulled across the page as you scroll; each entry appears as it arrives
        gsap.fromTo('.cable__draw', { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.cable', start: 'top 82%', end: 'bottom 88%', scrub: 0.5 } });
        gsap.utils.toArray('.entry').forEach((entry) => {
          gsap.from(entry.querySelectorAll('.entry__years span'), { yPercent: 105, duration: 0.7, stagger: 0.07, scrollTrigger: { trigger: entry, start: 'top 78%' } });
        });
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [phone], revertOnUpdate: true },
  );

  return (
    <section ref={root} id="education" className="education" data-tone="ground" data-nav="education" aria-labelledby="education-title">
      <h2 id="education-title" className="display">
        Education
      </h2>
      <div className="education__route">
        <Cable kind={phone ? 'phone' : 'desk'} near={near} />
        <ol className="education__entries">
          {education.map((entry) => (
            <Entry key={entry.id} entry={entry} />
          ))}
        </ol>
        <p className="education__next">
          The next port is open.{' '}
          <a className="link" href="#contact">
            Let’s connect
          </a>
        </p>
      </div>
    </section>
  );
}
