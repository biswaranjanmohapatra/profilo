import { useMemo, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { moreProjects, projectFilters } from '../data/projects.js';

const matches = (project, filter) => filter === 'All' || project.tags.includes(filter);

function Module({ project, open, out, onOpen }) {
  const face = `${project.id}-face`;
  return (
    <article className="module" data-open={open || undefined} data-out={out || undefined}>
      <h3 className="module__spine">
        <button type="button" aria-expanded={open} aria-controls={face} onClick={onOpen} tabIndex={out ? -1 : undefined}>
          {project.name}
        </button>
      </h3>
      <div id={face} className="module__face" data-plain={!project.image || undefined}>
        <div className="module__inner">
          {project.image && <img src={project.image.src} width="1280" height="800" loading="lazy" decoding="async" alt={project.image.alt} />}
          <div className="module__text">
            <div>
              <p className="module__kind">
                {project.kind}, {project.year}
              </p>
              <p className="module__summary">{project.summary}</p>
              {project.links.length > 0 && (
                <p className="module__links">
                  {project.links.map(({ label, href }) => (
                    <a key={href} className="link" href={href} target="_blank" rel="noreferrer">
                      {label}
                      <ArrowUpRight aria-hidden="true" />
                      <span className="sr-only"> of {project.name}, opens in a new tab</span>
                    </a>
                  ))}
                </p>
              )}
              {project.note && <p className="module__note">{project.note}</p>}
            </div>
            <div>
              <ul className="module__points">
                {project.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
              <p className="module__stack">
                <span className="sr-only">Built with </span>
                {project.stack.join(', ')}
              </p>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

export default function MoreProjects() {
  const [filter, setFilter] = useState('All');
  const [openId, setOpenId] = useState('studystreak');
  const shown = useMemo(() => moreProjects.filter((p) => matches(p, filter)), [filter]);
  // when a filter takes the open card out, the first card that is left opens instead
  const open = shown.some((p) => p.id === openId) ? openId : shown[0].id;

  return (
    <section id="more-projects" className="more" data-tone="ground" data-nav="projects" aria-labelledby="more-title">
      <header className="more__head">
        <h2 id="more-title" className="display">
          More projects
        </h2>
        <div className="filters" role="group" aria-label="Filter projects by language">
          {projectFilters.map((name) => (
            <button key={name} type="button" className="filter" aria-pressed={filter === name} onClick={() => setFilter(name)}>
              {name}
              <span className="filter__count">
                {moreProjects.filter((p) => matches(p, name)).length}
                <span className="sr-only"> projects</span>
              </span>
            </button>
          ))}
        </div>
      </header>
      <div className="rack">
        {moreProjects.map((project) => (
          <Module key={project.id} project={project} open={open === project.id} out={!shown.includes(project)} onOpen={() => setOpenId(project.id)} />
        ))}
      </div>
    </section>
  );
}
