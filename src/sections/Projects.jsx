import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { gsap, MOTION, useGSAP } from '../animations/gsap.js';
import BrandIcon from '../components/BrandIcon.jsx';
import ErrorBoundary from '../components/ErrorBoundary.jsx';
import Still from '../components/Still.jsx';
import { majorProjects } from '../data/projects.js';
import { useInView } from '../hooks/useInView.js';
import { useLive3D } from '../hooks/useLive3D.js';
import { useMediaQuery } from '../hooks/useMediaQuery.js';

const DeviceStage = lazy(() => import('../scenes/DeviceStage.jsx'));

function Links({ project }) {
  return (
    <p className="case__links">
      <a className="btn" href={project.live} target="_blank" rel="noreferrer">
        Live demo
        <ArrowUpRight aria-hidden="true" />
        <span className="sr-only"> of {project.name}, opens in a new tab</span>
      </a>
      <a className="btn btn--line" href={project.source} target="_blank" rel="noreferrer">
        <BrandIcon name="github" />
        Source code
        <span className="sr-only"> of {project.name} on GitHub, opens in a new tab</span>
      </a>
    </p>
  );
}

function Screen({ shot, wide }) {
  return (
    <figure className={wide ? 'shot' : 'shot shot--phone'}>
      <img src={shot.src} width={wide ? 1600 : 780} height={wide ? 1000 : 1688} loading="lazy" decoding="async" alt={shot.alt} />
      <figcaption>{shot.caption}</figcaption>
    </figure>
  );
}

/** Captures side by side. On small screens they are a strip to swipe, which then also takes the arrow keys. */
function Screens({ className, project, children }) {
  const strip = useRef(null);
  const [scrolls, setScrolls] = useState(false);
  useEffect(() => {
    const el = strip.current;
    const watch = new ResizeObserver(() => setScrolls(getComputedStyle(el).overflowX === 'auto' && el.scrollWidth > el.clientWidth));
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  return (
    <div ref={strip} className={`screens ${className}`} {...(scrolls && { tabIndex: 0, role: 'group', 'aria-label': `Screens of ${project.name}` })}>
      {children}
      <p className="screens__note">{project.captureNote}</p>
    </div>
  );
}

/** Two real captures of the sign-in page and the switch between them. */
function Lamp({ off, on }) {
  const [lit, setLit] = useState(true);
  return (
    <figure className="shot shot--phone lamp" data-lit={lit || undefined}>
      <span className="lamp__screen">
        <img src={off.src} width="780" height="1688" loading="lazy" decoding="async" alt={lit ? '' : off.alt} />
        <img src={on.src} width="780" height="1688" loading="lazy" decoding="async" alt={lit ? on.alt : ''} />
      </span>
      <figcaption>
        <button type="button" className="lamp__switch" role="switch" aria-checked={lit} onClick={() => setLit((v) => !v)}>
          <span aria-hidden="true" />
          The lamp is {lit ? 'on' : 'off'}
        </button>
      </figcaption>
    </figure>
  );
}

function CaseStudy({ project, side, first, children }) {
  const root = useRef(null);
  const flow = useRef(null);
  const stage = useRef(null);
  const live = useLive3D();
  const wide = useMediaQuery('(min-width: 62rem)');
  const near = useInView(flow, { margin: '80% 0px' });
  const visible = useInView(stage, { margin: '5% 0px' });
  const [ready, setReady] = useState(false);
  const show3D = live && wide && near;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        const name = root.current.querySelector('.case__name');
        if (project.tone === 'film') {
          // the planner's name fills up like a finished day
          gsap.fromTo(name, { '--fill': '0%' }, { '--fill': '100%', ease: 'none', scrollTrigger: { trigger: name, start: 'top 88%', end: 'top 34%', scrub: 0.4 } });
        } else {
          // the college site has a lamp on its sign-in page, so its name is switched on
          gsap.fromTo(name, { '--lit': 0 }, { '--lit': 1, duration: 0.7, ease: 'steps(1)', keyframes: { '--lit': [0, 0.8, 0.15, 0.9, 0.3, 1], easeEach: 'steps(1)' }, scrollTrigger: { trigger: name, start: 'top 62%' } });
        }
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const { architecture } = project;
  return (
    <section ref={root} id={first ? 'projects' : project.id} className={`case case--${project.tone}`} data-tone={project.tone} data-nav="projects" data-side={side < 0 ? 'left' : 'right'} aria-labelledby={`${project.id}-name`}>
      <div ref={flow} className="case__flow">
        <div ref={stage} className="case__stage" data-live={(ready && show3D) || undefined}>
          <Still className="case__still" src={project.devices.src} width="1500" height="1200" alt={project.devices.alt} />
          {show3D && (
            <ErrorBoundary onError={() => setReady(false)}>
              <Suspense fallback={null}>
                <DeviceStage project={project} flow={flow} host={stage} side={side} visible={visible} onReady={() => setReady(true)} />
              </Suspense>
            </ErrorBoundary>
          )}
        </div>

        <div className="case__text">
          <header className="case__head" data-stop>
            {first && <h2 className="case__label">Featured projects</h2>}
            <h3 id={`${project.id}-name`} className="case__name display">
              {project.name.split(' ').map((word, i) => (
                <span key={word}>
                  {i > 0 && ' '}
                  {word}
                </span>
              ))}
            </h3>
            <div className="case__intro">
              <p className="case__subtitle">{project.subtitle}</p>
              <Links project={project} />
            </div>
          </header>

          <div className="case__step" data-stop>
            <h4>What it is</h4>
            <p>{project.overview}</p>
            <h4>Who it is for</h4>
            <p>{project.users}</p>
          </div>

          <div className="case__step" data-stop>
            <h4>The problem</h4>
            <p>{project.problem}</p>
            <h4>The solution</h4>
            <p>{project.solution}</p>
          </div>

          <div className="case__step" data-stop>
            <h4>What works today</h4>
            <ul className="case__features">
              {project.features.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
            {project.notYet && (
              <p className="case__planned">
                <strong>Planned.</strong> {project.notYet}
              </p>
            )}
          </div>

          <div className="case__step" data-stop>
            <h4>Under the hood</h4>
            <dl className="case__layers">
              {architecture.map(({ part, detail }) => (
                <div key={part}>
                  <dt>{part}</dt>
                  <dd>{detail}</dd>
                </div>
              ))}
            </dl>
            <h4>How it was built</h4>
            <p>{project.approach}</p>
            <ul className="case__stack" aria-label="Technology stack">
              {project.stack.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {children}
    </section>
  );
}

export default function Projects() {
  const [planner, college] = majorProjects;
  return (
    <>
      <CaseStudy project={planner} side={-1} first>
        <Screens className="screens--planner" project={planner}>
          <Screen shot={planner.screens[1]} wide />
          <Screen shot={planner.phone[0]} />
          <Screen shot={planner.phone[1]} />
          <Screen shot={planner.screens[2]} wide />
          <Screen shot={planner.screens[3]} wide />
        </Screens>
      </CaseStudy>
      <CaseStudy project={college} side={1}>
        <Screens className="screens--college" project={college}>
          <Lamp off={college.phone[0]} on={college.phone[1]} />
          <Screen shot={college.screens[1]} wide />
          <Screen shot={college.screens[0]} wide />
          <Screen shot={college.phone[2]} />
        </Screens>
      </CaseStudy>
    </>
  );
}
