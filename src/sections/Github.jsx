import { useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { gsap, MOTION, useGSAP } from '../animations/gsap.js';
import BrandIcon from '../components/BrandIcon.jsx';
import ContributionCalendar from '../components/ContributionCalendar.jsx';
import { contributions, featuredRepos, githubSnapshot, githubUser } from '../data/github.js';
import { links } from '../data/profile.js';
import { useGithub } from '../hooks/useGithub.js';
import { useInView } from '../hooks/useInView.js';
import { formatDate, formatMonth, formatShortDate, formatTime } from '../utils/format.js';

const SHORT = { TypeScript: 'TS', JavaScript: 'JS', Python: 'Py' };

const busiest = (() => {
  const months = {};
  const start = Date.parse(contributions.from);
  contributions.counts.forEach((n, i) => {
    const m = new Date(start + i * 864e5).toISOString().slice(0, 7);
    months[m] = (months[m] ?? 0) + n;
  });
  const [month, count] = Object.entries(months).sort((a, b) => b[1] - a[1])[0];
  return { name: formatMonth(`${month}-01`, true).split(' ')[0], count };
})();

function Status({ status, checkedAt }) {
  const saved = formatDate(githubSnapshot.takenOn);
  const text = {
    saved: `Figures saved on ${saved}.`,
    loading: 'Asking GitHub for the latest figures…',
    live: `Live from the GitHub API, checked at ${checkedAt ? formatTime(checkedAt) : ''}. The calendar was saved on ${saved}.`,
    failed: `GitHub did not answer just now, so these are the figures saved on ${saved}.`,
  };
  return (
    <p className="github__status" role="status">
      {text[status]}
    </p>
  );
}

export default function Github() {
  const root = useRef(null);
  const near = useInView(root, { margin: '40% 0px', once: true });
  const { status, data, checkedAt } = useGithub(githubUser, githubSnapshot, near);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      // a hand running along the keys, once
      mm.add(MOTION, () => {
        gsap.from('.calendar__week', { yPercent: -18, duration: 0.45, stagger: { amount: 0.6 }, ease: 'back.out(2.2)', scrollTrigger: { trigger: '.calendar', start: 'top 78%' } });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const extras = [data.stars > 0 && `${data.stars} star${data.stars > 1 ? 's' : ''}`, data.followers > 0 && `${data.followers} follower${data.followers > 1 ? 's' : ''}`].filter(Boolean);

  return (
    <section ref={root} id="coding" className="github" data-tone="raised" data-nav="coding" aria-labelledby="github-title">
      <h2 id="github-title" className="github__title statement">
        {contributions.total} contributions on GitHub in the last year, {busiest.count} of them in {busiest.name}.
      </h2>

      <ContributionCalendar data={contributions} />

      <div className="github__more">
        <div>
          <h3>Repositories worth opening</h3>
          <ul className="repos">
            {featuredRepos.map(({ name, about, language, pushedOn }) => (
              <li key={name}>
                <a href={`${links.github}/${name}`} target="_blank" rel="noreferrer">
                  <span className="repos__name mono">{name}</span>
                  <span className="repos__about">{about}</span>
                  <span className="repos__meta">
                    {language}, last push {formatShortDate(data.pushedOn?.[name] ?? pushedOn)}
                  </span>
                  <ArrowUpRight aria-hidden="true" />
                  <span className="sr-only">Opens in a new tab</span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3>
            {data.publicRepos} public repositories, mostly {data.languages[0].name}
          </h3>
          <ul className="langkeys" aria-label="Main language of each repository that has code">
            {data.languages.map(({ name, repos }) => (
              <li key={name}>
                <span className="sr-only">
                  {name}: {repos}
                </span>
                {Array.from({ length: repos }, (_, i) => (
                  <span key={i} className="langkeys__key" aria-hidden="true" title={name}>
                    {SHORT[name] ?? name}
                  </span>
                ))}
              </li>
            ))}
          </ul>
          <p className="muted">One key per repository, labelled with its main language.{extras.length > 0 && ` ${extras.join(' and ')}.`}</p>

          {data.activity?.length > 0 && (
            <>
              <h3>Latest public activity</h3>
              <ul className="activity">
                {data.activity.map(({ phrase, name, href, on }) => (
                  <li key={phrase + name}>
                    {phrase}{' '}
                    <a className="link" href={href} target="_blank" rel="noreferrer">
                      {name}
                    </a>
                    <span className="muted"> {formatShortDate(on)}</span>
                  </li>
                ))}
              </ul>
            </>
          )}

          <a className="btn" href={links.github} target="_blank" rel="noreferrer">
            <BrandIcon name="github" />
            Explore My GitHub
            <span className="sr-only">, opens in a new tab</span>
          </a>
          <Status status={status} checkedAt={checkedAt} />
        </div>
      </div>
    </section>
  );
}
