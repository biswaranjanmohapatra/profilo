import { useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { gsap, MOTION, MOTION_WIDE, useGSAP } from '../animations/gsap.js';
import ActivityHeatmap from '../components/coding/ActivityHeatmap.jsx';
import CodingOverview from '../components/coding/CodingOverview.jsx';
import PlatformCard from '../components/coding/PlatformCard.jsx';
import ProgressRing from '../components/coding/ProgressRing.jsx';
import RatingChart from '../components/coding/RatingChart.jsx';
import Traces from '../components/coding/Traces.jsx';
import ContributionCalendar from '../components/ContributionCalendar.jsx';
import { contributions, featuredRepos } from '../data/github.js';
import { links } from '../data/profile.js';
import { useCoding } from '../hooks/useCoding.js';
import { useInView } from '../hooks/useInView.js';
import { formatNumber, formatShortDate } from '../utils/format.js';

const activeDays = contributions.counts.filter(Boolean).length;
const SHORT = { TypeScript: 'TS', JavaScript: 'JS', Python: 'Py' };

/** Label and value pairs, for the figures that need no picture. */
const Facts = ({ items }) => (
  <dl className="facts">
    {items.map(([term, value, detail]) => (
      <div key={term}>
        <dt>{term}</dt>
        <dd>
          {value} {detail && <span className="muted">{detail}</span>}
        </dd>
      </div>
    ))}
  </dl>
);

/** Horizontal bars with the number at the end of each one. */
const Bars = ({ title, note, items }) => {
  const most = Math.max(...items.map((i) => i.value));
  return (
    <div className="bars">
      <h4>{title}</h4>
      <dl>
        {items.map(({ name, value, part }) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>
              <span className="bars__bar" data-part={part} style={{ width: `${(value / most) * 100}%` }} />
              {value}
            </dd>
          </div>
        ))}
      </dl>
      {note && <p className="muted">{note}</p>}
    </div>
  );
};

function Leetcode({ platform }) {
  const { solved, difficulty, contest, ranking, badges, languages, topics } = platform.data;
  return (
    <PlatformCard id="leetcode" platform={platform} action="View LeetCode Profile">
      <div className="split">
        <ProgressRing total={solved} label="problems solved" parts={difficulty.map((d) => ({ name: d.name, value: d.solved }))} />
        <Bars title="By difficulty" items={difficulty.map((d) => ({ name: d.name, value: d.solved, part: d.name.toLowerCase() }))} />
      </div>
      <Facts
        items={[
          ['Contest rating', formatNumber(contest.rating), `after ${contest.attended} contests`],
          ['Global ranking', formatNumber(ranking)],
          ['Main language', languages[0].name, `${languages[0].solved} problems`],
          [
            'Badges',
            <span key="badges" className="badges">
              {badges.map((b) => (
                <span key={b}>{b}</span>
              ))}
            </span>,
          ],
        ]}
      />
      <Bars title="Where the practice goes" note="One problem can count towards several topics." items={topics.map((t) => ({ name: t.name, value: t.solved }))} />
    </PlatformCard>
  );
}

function Codeforces({ platform }) {
  const { solved, accepted, submissions, rating, rank, maxRating, contests, levels, days } = platform.data;
  return (
    <PlatformCard id="codeforces" platform={platform} action="View Codeforces Profile">
      <Facts
        items={[
          ['Problems solved', solved, `${accepted} accepted of ${submissions} submissions`],
          rating ? ['Rating', formatNumber(rating), `${rank}, highest ${formatNumber(maxRating)}`] : ['Rating', 'Unrated', 'no contests yet'],
        ]}
      />
      <RatingChart contests={contests} empty="Practice only so far. The rating chart starts with the first rated contest." />
      <Bars title="Solved by problem rating" items={levels.map((l) => ({ name: formatNumber(l.rating), value: l.solved }))} />
      <ActivityHeatmap days={days} until={platform.checkedAt} />
    </PlatformCard>
  );
}

function Codechef({ platform }) {
  const { solved, rating, provisional, highest, stars, division, globalRank, contests, challenges, days } = platform.data;
  return (
    <PlatformCard id="codechef" platform={platform} action="View CodeChef Profile">
      <Facts
        items={[
          ['Problems solved', solved],
          ['Rating', formatNumber(rating), `${provisional ? 'provisional, ' : ''}highest ${formatNumber(highest)}`],
          ['Stars', `${stars}★`, `Division ${division}`],
          ['Global rank', formatNumber(globalRank)],
        ]}
      />
      <p className="chip__contests">
        Entered {[...contests, ...challenges].map((c) => `${c.name} on ${formatShortDate(c.on)}`).join(' and ')}.
        {provisional && ' A CodeChef rating stays provisional until the fifth rated contest.'}
      </p>
      <ActivityHeatmap days={days} until={platform.checkedAt} />
    </PlatformCard>
  );
}

function Github({ platform }) {
  const { publicRepos, stars, followers, languages, pushedOn, activity } = platform.data;
  return (
    <PlatformCard id="github" platform={platform} action="Explore My GitHub">
      <Facts
        items={[
          ['Public repositories', publicRepos, `mostly ${languages[0].name}`],
          ['Contributions in a year', contributions.total, `on ${activeDays} days`],
          stars > 0 && ['Stars', stars],
          followers > 0 && ['Followers', followers],
        ].filter(Boolean)}
      />
      <ContributionCalendar data={contributions} />
      <div className="github__more">
        <div>
          <h4>Repositories worth opening</h4>
          <ul className="repos">
            {featuredRepos.map(({ name, about, language, pushedOn: known }) => (
              <li key={name}>
                <a href={`${links.github}/${name}`} target="_blank" rel="noreferrer">
                  <span className="repos__name mono">{name}</span>
                  <span className="repos__about">{about}</span>
                  <span className="repos__meta">
                    {language}, last push {formatShortDate(pushedOn?.[name] ?? known)}
                  </span>
                  <ArrowUpRight aria-hidden="true" />
                  <span className="sr-only">Opens in a new tab</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4>Main language of each repository</h4>
          <ul className="langkeys">
            {languages.map(({ name, repos }) => (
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
          {activity?.length > 0 && (
            <>
              <h4>Latest public activity</h4>
              <ul className="activity">
                {activity.map(({ phrase, name, href, on }) => (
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
        </div>
      </div>
    </PlatformCard>
  );
}

export default function Coding() {
  const root = useRef(null);
  const board = useRef(null);
  const near = useInView(root, { margin: '60% 0px', once: true });
  const platforms = useCoding(near);
  const { leetcode, codeforces, codechef, github } = platforms;

  // set up when the section comes near: measuring four hundred parts would hold up the first screen
  useGSAP(
    () => {
      if (!near) return undefined;
      const mm = gsap.matchMedia();
      // the chips are set into the board one after the other
      mm.add(MOTION_WIDE, () => {
        gsap.from('.core__chip, .chip:not([data-platform="github"])', { '--seat': 1, duration: 0.7, stagger: 0.1, ease: 'power3.out', scrollTrigger: { trigger: board.current, start: 'top 72%', once: true } });
      });
      mm.add(MOTION, () => {
        for (const bars of root.current.querySelectorAll('.bars')) {
          gsap.from(bars.querySelectorAll('.bars__bar'), { scaleX: 0, duration: 0.6, stagger: 0.04, scrollTrigger: { trigger: bars, start: 'top 88%', once: true } });
        }
        // a hand running along the keys
        gsap.from('.calendar__week', { yPercent: -18, duration: 0.45, stagger: { amount: 0.6 }, ease: 'back.out(2.2)', scrollTrigger: { trigger: '.calendar', start: 'top 78%', once: true } });
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [near] },
  );

  const contestsEntered = leetcode.data.contest.attended + codeforces.data.contests.length + codechef.data.contests.length + codechef.data.challenges.length;

  return (
    <section ref={root} id="coding" className="board" data-tone="blue" data-nav="coding" aria-labelledby="coding-title">
      <header className="board__head">
        <h2 id="coding-title" className="statement">
          Beyond the Code
        </h2>
        <div>
          <p className="board__sub">Competitive Programming &amp; Problem Solving</p>
          <p>I practise data structures and algorithms in Java, work through Striver’s A2Z DSA Sheet, and enter contests to test it against the clock.</p>
        </div>
      </header>

      <div ref={board} className="board__sheet">
        <Traces board={board} />
        <CodingOverview
          solved={[
            { id: 'leetcode', solved: leetcode.data.solved },
            { id: 'codeforces', solved: codeforces.data.solved },
            { id: 'codechef', solved: codechef.data.solved },
          ]}
          facts={[
            { term: 'Competitive platforms', value: 3 },
            { term: 'Contests entered', value: contestsEntered },
            { term: 'LeetCode badges', value: leetcode.data.badges.length },
            { term: 'Days active on GitHub', value: activeDays },
          ]}
        />
        <Leetcode platform={leetcode} />
        <Codeforces platform={codeforces} />
        <Codechef platform={codechef} />
        <Github platform={github} />
      </div>
    </section>
  );
}
