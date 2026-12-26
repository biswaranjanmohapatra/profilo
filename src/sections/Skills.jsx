import { lazy, Suspense, useRef, useState } from 'react';
import { Plus } from 'lucide-react';
import BrandIcon from '../components/BrandIcon.jsx';
import ErrorBoundary from '../components/ErrorBoundary.jsx';
import Still from '../components/Still.jsx';
import { skillGroups, skillLevels } from '../data/skills.js';
import { useInView } from '../hooks/useInView.js';
import { useLive3D } from '../hooks/useLive3D.js';
import { useMediaQuery } from '../hooks/useMediaQuery.js';

const Exploded = lazy(() => import('../scenes/Exploded.jsx'));

/*
 * Drafting callouts: y is the height of each label's rule, line runs along it and on to the part.
 * Units are those of the rendered picture (1000 x 960, with 250 of margin on either side).
 */
const LABELS = {
  frontend: { side: 'left', y: 150, line: 'M-236 150H96L196 186' },
  languages: { side: 'right', y: 284, line: 'M1236 284H912L806 338' },
  fundamentals: { side: 'left', y: 420, line: 'M-236 420H140L268 452' },
  data: { side: 'right', y: 536, line: 'M1236 536H780L622 622' },
  tools: { side: 'left', y: 736, line: 'M-236 736H110L222 724' },
  learning: { side: 'right', y: 776, line: 'M1236 776H850L690 678' },
};

const battery = { id: 'learning', layer: 'battery', part: 'Battery', title: 'Still charging', line: 'What I am learning now.' };

const LEVELS = ['built', 'studied', 'learning'];

function Skill({ skill }) {
  return (
    <li className="part" data-level={skill.level}>
      <span className="part__icon">{skill.icon ? <BrandIcon name={skill.icon} /> : <span className="part__mark" />}</span>
      <span>
        <strong>{skill.name}</strong>
        <span className="part__where">{skill.where}</span>
      </span>
    </li>
  );
}

/** One column of the parts list; on phones the same markup folds up behind its title. */
function Group({ group, on, open, onToggle }) {
  return (
    <section className="parts__group" data-on={on || undefined} data-open={open || undefined} aria-labelledby={`parts-${group.id}`}>
      <h4 id={`parts-${group.id}`}>
        <span className="mono">{group.part}</span>
        <span className="parts__title">{group.title}</span>
        <button type="button" className="parts__toggle" aria-expanded={open} aria-controls={`list-${group.id}`} onClick={onToggle}>
          {group.title}
          <Plus aria-hidden="true" />
        </button>
      </h4>
      <div id={`list-${group.id}`} className="parts__list">
        {LEVELS.map((level) => {
          const skills = group.skills.filter((s) => s.level === level);
          if (!skills.length) return null;
          return (
            <div key={level}>
              <h5>{skillLevels[level]}</h5>
              <ul>
                {skills.map((skill) => (
                  <Skill key={skill.name} skill={skill} />
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default function Skills() {
  const stage = useRef(null);
  const live = useLive3D();
  const wide = useMediaQuery('(min-width: 62rem)');
  const near = useInView(stage, { margin: '60% 0px', once: true });
  const visible = useInView(stage, { margin: '10% 0px' });
  const [ready, setReady] = useState(false);
  const [picked, setPicked] = useState(null);
  const [hovered, setHovered] = useState(null);
  const [unfolded, setUnfolded] = useState(skillGroups[0].id);
  const current = hovered ?? picked;
  const labels = [...skillGroups, battery];

  return (
    <section id="skills" className="skills" data-tone="blue" data-nav="skills" aria-labelledby="skills-title">
      <header className="skills__head">
        <h2 id="skills-title" className="display">
          Technical skills
        </h2>
        <p>My machine, taken apart. Each part stands for a group of skills, and the parts list says where I have used each one.</p>
      </header>

      <div ref={stage} className="skills__stage" data-live={ready || undefined} data-picked={current ? '' : undefined}>
        <Still className="skills__still" src="/images/skills/exploded.webp" width="1400" height="1344" alt="A laptop pulled apart into display, keyboard, logic board, storage, battery and chassis" />
        {live && wide && near && (
          <ErrorBoundary onError={() => setReady(false)}>
            <Suspense fallback={null}>
              <Exploded host={stage} visible={visible} picked={current} onReady={() => setReady(true)} />
            </Suspense>
          </ErrorBoundary>
        )}
        <svg className="skills__lines" viewBox="-250 0 1500 960" aria-hidden="true" focusable="false">
          {labels.map(({ id }) => (
            <g key={id} data-on={current === id || undefined}>
              <path d={LABELS[id].line} />
              <circle cx={LABELS[id].line.split(/[HL ]/).at(-2)} cy={LABELS[id].line.split(' ').at(-1)} r="5" />
            </g>
          ))}
        </svg>
        <ul className="skills__labels">
          {labels.map(({ id, part, title, line }) => (
            <li key={id} data-side={LABELS[id].side} style={{ '--y': LABELS[id].y / 960 }}>
              <button
                type="button"
                aria-pressed={picked === id}
                onClick={() => setPicked((p) => (p === id ? null : id))}
                onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(id)}
                onPointerLeave={() => setHovered(null)}
              >
                <span className="mono">{part}</span>
                <strong>{title}</strong>
                <span className="skills__line">{line}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="parts" data-picked={current ?? undefined}>
        <h3 className="sr-only">Parts list</h3>
        {skillGroups.map((group) => (
          <Group key={group.id} group={group} on={current === group.id} open={unfolded === group.id} onToggle={() => setUnfolded((id) => (id === group.id ? null : group.id))} />
        ))}
      </div>
    </section>
  );
}
