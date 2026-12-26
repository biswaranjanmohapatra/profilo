import { useRef } from 'react';
import { Download, Printer } from 'lucide-react';
import { gsap, MOTION, useGSAP } from '../animations/gsap.js';
import { careerPathBadge, certificates, PROGRAM } from '../data/certificates.js';
import { education } from '../data/education.js';
import { codingProfiles } from '../data/codingProfiles.js';
import { profile, resume, socials } from '../data/profile.js';
import { majorProjects, moreProjects } from '../data/projects.js';
import { skillGroups } from '../data/skills.js';
import { formatDate } from '../utils/format.js';

const { leetcode } = codingProfiles;

/** The file name a browser suggests when someone saves the page as a PDF. */
function printPage() {
  const before = document.title;
  document.title = 'Biswa Ranjan Mohapatra, Resume';
  window.print();
  document.title = before;
}

function Block({ title, children }) {
  return (
    <section className="sheet__block">
      <h4>{title}</h4>
      <div>{children}</div>
    </section>
  );
}

/**
 * This site on one sheet of paper, put together from the same data as the sections above.
 * It is also what the page looks like when it is printed. The PDF in public/resume is printed from it.
 */
function Sheet() {
  return (
    <article className="sheet" aria-label={`${profile.name} on one page`}>
      <header className="sheet__head">
        <h3 className="display">{profile.name}</h3>
        <p>{profile.title}</p>
        <p>{profile.location}</p>
        <p className="sheet__contact">
          <a href={`mailto:${profile.email}`}>{profile.email}</a>
          {socials.map(({ id, label, href }) => (
            <a key={id} href={href} target="_blank" rel="noreferrer">
              {label}
              <span className="sr-only">, opens in a new tab</span>
            </a>
          ))}
        </p>
      </header>

      <Block title="Profile">
        <p>{profile.intro}</p>
      </Block>

      <Block title="Skills">
        <dl>
          {skillGroups.map(({ id, title, skills }) => (
            <div key={id}>
              <dt>{title}</dt>
              <dd>
                {skills
                  .filter(({ level }) => level !== 'learning')
                  .map(({ name }) => name)
                  .join(', ')}
              </dd>
            </div>
          ))}
        </dl>
      </Block>

      <Block title="Projects">
        {majorProjects.map(({ id, name, subtitle, stack, features }) => (
          <div key={id} className="sheet__entry">
            <h5>
              {name}, {subtitle}
            </h5>
            <ul>
              {features.slice(0, 3).map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
            <p className="sheet__small">{stack.join(', ')}</p>
          </div>
        ))}
        <p className="sheet__entry">
          <strong>Also built:</strong> {moreProjects.map(({ name, stack }) => `${name} (${stack[0]})`).join(', ')}
        </p>
      </Block>

      <Block title="Education">
        {[...education].reverse().map(({ id, degree, school, start, end }) => (
          <div key={id} className="sheet__entry">
            <h5>
              {degree} <span className="nowrap">{`${start} to ${end}`}</span>
            </h5>
            <p>{school}</p>
          </div>
        ))}
      </Block>

      <Block title="Certificates">
        <p>
          {PROGRAM}, 2026: {certificates.map(({ title }) => title).join('; ')}. Credential by {careerPathBadge.issuer}: {careerPathBadge.title}.
        </p>
      </Block>

      <Block title="Coding">
        <p>
          {leetcode.figures.solved} LeetCode problems solved, {leetcode.figures.languages[0].solved} of them in {leetcode.figures.languages[0].name} ({formatDate(leetcode.checkedOn)}).
        </p>
      </Block>
    </article>
  );
}

export default function Resume() {
  const root = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        // the sheet is put down on the desk
        gsap.from('.sheet', { y: 90, rotation: 2.4, duration: 0.8, clearProps: 'transform', scrollTrigger: { trigger: '.sheet', start: 'top 88%' } });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="resume" className="resume" data-tone="desk" aria-labelledby="resume-title">
      <div className="resume__side">
        <h2 id="resume-title" className="display">
          Résumé
        </h2>
        <p className="resume__lead">My profile on one page. Open it, download it as a PDF, or print it.</p>
        <p className="resume__actions">
          <a className="btn" href={resume.url} target="_blank" rel="noreferrer">
            View Resume
            <span className="sr-only">, PDF, opens in a new tab</span>
          </a>
          <a className="btn btn--line" href={resume.url} download={resume.downloadFilename}>
            <Download aria-hidden="true" />
            Download Resume
          </a>
          <button type="button" className="btn btn--line" onClick={printPage}>
            <Printer aria-hidden="true" />
            Print
          </button>
        </p>
        <p className="muted">The PDF holds the same page you see here.</p>
      </div>
      <Sheet />
    </section>
  );
}
