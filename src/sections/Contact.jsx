import { useRef } from 'react';
import { Check, Copy, MapPin } from 'lucide-react';
import { gsap, MOTION, useGSAP } from '../animations/gsap.js';
import BrandIcon from '../components/BrandIcon.jsx';
import ContactForm from '../components/ContactForm.jsx';
import { profile, socials } from '../data/profile.js';
import { useCopy } from '../hooks/useCopy.js';

export default function Contact() {
  const [state, copy] = useCopy();
  const root = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        // the words start apart and click together, like the machine at the top of the page
        const words = gsap.utils.toArray('.contact__title span');
        const apart = [-7, 9, -13];
        gsap.from(words, { xPercent: (i) => apart[i], ease: 'none', scrollTrigger: { trigger: '.contact__title', start: 'top 95%', end: 'top 35%', scrub: 0.4 } });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="contact" className="contact" data-tone="blue" data-nav="contact" aria-labelledby="contact-title">
      <div className="contact__head">
        <h2 id="contact-title" className="contact__title display">
          <span>Let’s Build</span> <span>Something</span> <span>Together</span>
        </h2>
        <p className="contact__lead">I'm open to software engineering opportunities, internships, collaborations, and interesting development projects.</p>
      </div>
      <div className="contact__body">
        <div className="contact__direct">
          <p className="contact__mail">
            <a href={`mailto:${profile.email}`}>
              {profile.email.split('@')[0]}
              <wbr />@{profile.email.split('@')[1]}
            </a>
          </p>
          <button type="button" className="btn btn--line btn--small" data-state={state} onClick={() => copy(profile.email)}>
            {state === 'done' ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
            <span aria-live="polite">{{ idle: 'Copy Email', done: 'Email copied', failed: 'Copying is blocked' }[state]}</span>
          </button>
          <ul className="contact__links">
            {socials.map(({ id, label, href }) => (
              <li key={id}>
                <a href={href} target="_blank" rel="noreferrer">
                  <BrandIcon name={id} />
                  {label}
                  <span className="sr-only">, opens in a new tab</span>
                </a>
              </li>
            ))}
            <li>
              <span>
                <MapPin aria-hidden="true" />
                {profile.location}
              </span>
            </li>
          </ul>
        </div>
        <ContactForm />
      </div>
    </section>
  );
}
