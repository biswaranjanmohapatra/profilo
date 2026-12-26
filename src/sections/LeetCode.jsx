import { useRef } from 'react';
import { gsap, MOTION, useGSAP } from '../animations/gsap.js';
import BrandIcon from '../components/BrandIcon.jsx';
import { leetcode } from '../data/leetcode.js';
import { links } from '../data/profile.js';
import { formatDate, formatNumber } from '../utils/format.js';

const { solved, difficulty, topics, contest, ranking, badges, languages, takenOn } = leetcode;
const most = topics[0].solved;
const stops = difficulty.reduce((list, d) => [...list, (list.at(-1) ?? 0) + (d.solved / solved) * 100], []);

export default function LeetCode() {
  const root = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      // the number fills up in the order the problems get harder
      mm.add(MOTION, () => {
        gsap.from('.solved__number', { '--done': 0, duration: 0.8, ease: 'power2.inOut', scrollTrigger: { trigger: '.solved__number', start: 'top 70%' } });
        gsap.from('.topics__bar', { scaleX: 0, duration: 0.6, stagger: 0.03, scrollTrigger: { trigger: '.topics', start: 'top 82%' } });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="leetcode" className="solved" data-tone="blue" data-nav="coding" aria-labelledby="leetcode-title">
      <h2 id="leetcode-title">
        <span className="solved__title statement">Problems solved on LeetCode</span>{' '}
        <span className="solved__number display" style={{ '--easy': `${stops[0]}%`, '--medium': `${stops[1]}%` }}>
          {solved}
        </span>
      </h2>
      <ul className="solved__split" style={{ gridTemplateColumns: difficulty.map((d) => `minmax(0, ${d.solved}fr)`).join(' ') }}>
        {difficulty.map(({ name, solved: count }) => (
          <li key={name} data-level={name.toLowerCase()}>
            <span>
              <strong>{count}</strong> {name.toLowerCase()}
            </span>
          </li>
        ))}
      </ul>

      <div className="solved__more">
        <div>
          <h3>Where the practice goes</h3>
          <dl className="topics">
            {topics.map(({ name, solved: count }) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>
                  <span className="topics__bar" style={{ width: `${(count / most) * 100}%` }} />
                  {count}
                </dd>
              </div>
            ))}
          </dl>
          <p className="muted">Problems solved per topic. One problem can count towards several.</p>
        </div>

        <div className="solved__side">
          <p className="solved__interests">I practise data structures and algorithms in Java, {languages[0].solved} problems so far, and work through Striver’s A2Z DSA Sheet. My interests are competitive programming and algorithmic problem solving.</p>
          <dl className="solved__facts">
            <div>
              <dt>Contest rating</dt>
              <dd>
                {formatNumber(contest.rating)} <span className="muted">after {contest.attended} contests</span>
              </dd>
            </div>
            <div>
              <dt>Global ranking</dt>
              <dd>{ranking.toLocaleString('en-US')}</dd>
            </div>
            <div>
              <dt>Badges</dt>
              <dd>{badges.join(', ')}</dd>
            </div>
          </dl>
          <a className="btn" href={links.leetcode} target="_blank" rel="noreferrer">
            <BrandIcon name="leetcode" />
            View My LeetCode Profile
            <span className="sr-only">, opens in a new tab</span>
          </a>
          <p className="muted">Read from my public profile on {formatDate(takenOn)}. LeetCode has no public API, so the live numbers are on the profile.</p>
        </div>
      </div>
    </section>
  );
}
