import { lazy, Suspense, useRef, useState } from 'react';
import { ArrowDown, Download, FileText, Pause, Play } from 'lucide-react';
import BrandIcon from '../components/BrandIcon.jsx';
import ErrorBoundary from '../components/ErrorBoundary.jsx';
import { BackLetters, FrontLetters } from '../components/Lettering.jsx';
import Roles from '../components/Roles.jsx';
import { profile, resume, socials } from '../data/profile.js';
import { useInView } from '../hooks/useInView.js';
import { useLive3D } from '../hooks/useLive3D.js';
import { useReducedMotion } from '../hooks/useMediaQuery.js';

const Workstation = lazy(() => import('../scenes/Workstation.jsx'));

const [city, state, country] = profile.location.split(', ');

export default function Hero() {
  const root = useRef(null);
  const live = useLive3D();
  const calm = useReducedMotion();
  const visible = useInView(root, { margin: '80px' });
  const [paused, setPaused] = useState(false);
  const [ready, setReady] = useState(false);
  const running = visible && !paused && !calm;

  return (
    <section ref={root} id="home" className="hero" data-tone="hero" data-nav="home" data-live={ready || undefined} aria-label="Introduction">
      <div className="hero__sheet">
        <p className="hero__hello">{profile.greeting}</p>
        <h1 className="sr-only">{profile.name}</h1>

        {/* Back to front: first name, machine, what its display shows of the letters behind it, surname, nearest keys. */}
        <div className="hero__art" aria-hidden="true">
          <BackLetters />
          <div className="hero__still" />
          <div className="hero__display">
            <div>
              <BackLetters />
            </div>
          </div>
          <div className="hero__surname">
            <FrontLetters />
          </div>
          <div className="hero__still hero__still--front" />
          {live && (
            <ErrorBoundary onError={() => setReady(false)}>
              <Suspense fallback={null}>
                <Workstation host={root} running={running} visible={visible} onReady={() => setReady(true)} />
              </Suspense>
            </ErrorBoundary>
          )}
        </div>

        <div className="hero__copy">
          <p className="hero__intro">{profile.intro}</p>
          <div className="hero__actions">
            <a className="btn" href="#projects">
              View My Work
            </a>
            {resume.published ? (
              <a className="btn btn--line" href={resume.url} download={resume.downloadFilename}>
                <Download aria-hidden="true" />
                Download Resume
              </a>
            ) : (
              <a className="btn btn--line" href="#resume">
                <FileText aria-hidden="true" />
                View Resume
              </a>
            )}
            <a className="btn btn--line" href="#contact">
              Contact Me
            </a>
          </div>
        </div>

        <div className="tblock">
          <Roles running={running} />
          <p className="tblock__place">
            <span>
              {city}, <span className="tblock__state">{state}, </span>
              {country}
            </span>
          </p>
          <p className="tblock__status">
            <span className="tblock__dot" aria-hidden="true" />
            {profile.status}
          </p>
          <div className="tblock__social">
            {socials.map(({ id, label, href }) => (
              <a key={id} className="icon-btn" href={href} target="_blank" rel="noreferrer" aria-label={`${label} (opens in a new tab)`}>
                <BrandIcon name={id} />
              </a>
            ))}
            {!calm && (
              <button type="button" className="icon-btn" onClick={() => setPaused((p) => !p)} aria-label={paused ? 'Play animation' : 'Pause animation'}>
                {paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
              </button>
            )}
          </div>
          <a className="tblock__scroll" href="#about">
            Scroll
            <ArrowDown aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
