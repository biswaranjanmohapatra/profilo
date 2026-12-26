import { lazy, Suspense, useRef, useState } from 'react';
import { ArrowDown, Pause, Play } from 'lucide-react';
import BrandIcon from '../components/BrandIcon.jsx';
import ErrorBoundary from '../components/ErrorBoundary.jsx';
import KeyBelt from '../components/KeyBelt.jsx';
import { NameTitle } from '../components/Lettering.jsx';
import Roles from '../components/Roles.jsx';
import { profile, socials } from '../data/profile.js';
import { useInView } from '../hooks/useInView.js';
import { useLive3D } from '../hooks/useLive3D.js';
import { useReducedMotion } from '../hooks/useMediaQuery.js';
import { usePointerDepth } from '../hooks/usePointerDepth.js';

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
  usePointerDepth(root, running);

  return (
    <section ref={root} id="home" className="hero" data-tone="hero" data-nav="home" data-live={ready || undefined} data-paused={paused || undefined} data-away={!visible || undefined} aria-label="Introduction">
      <div className="hero__sheet">
        <p className="hero__hello">{profile.greeting}</p>
        <NameTitle>
          {/* the surname is selected, as in a design tool, and its maker is still at work */}
          <span className="frame">
            <span className="frame__cursor">
              <svg viewBox="0 0 20 22" width="20" height="22" focusable="false">
                <path d="M1 1l17.5 9-7.6 2.1L7 20z" />
              </svg>
              <span className="frame__tag">{profile.name.split(' ')[0]}</span>
            </span>
          </span>
        </NameTitle>

        <div className="hero__copy">
          <p className="hero__intro">{profile.intro}</p>
          <div className="hero__actions">
            <a className="btn" href="#projects">
              View My Work
            </a>
            <a className="btn btn--line" href="#contact">
              Contact Me
            </a>
          </div>
        </div>

        {/* The machine has a space of its own that never touches the name. */}
        <div className="hero__space" aria-hidden="true">
          <div className="hero__machine">
            <div className="hero__still" />
            {live && (
              <ErrorBoundary onError={() => setReady(false)}>
                <Suspense fallback={null}>
                  <Workstation host={root} running={running} visible={visible} onReady={() => setReady(true)} />
                </Suspense>
              </ErrorBoundary>
            )}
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
      <KeyBelt moving={!calm} />
    </section>
  );
}
