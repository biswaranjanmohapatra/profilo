import { codingProfiles } from '../../data/codingProfiles.js';
import Count from './Count.jsx';

/** The core the three platforms feed. GitHub is not part of the total: it has no problems to solve. */
export default function CodingOverview({ solved, facts }) {
  const total = solved.reduce((sum, p) => sum + p.solved, 0);
  return (
    <div className="core">
      <div className="core__chip">
        <Count value={total} className="core__number display" />
        <p className="core__label">Total solved across platforms</p>
        <div className="core__bar" aria-hidden="true">
          {solved.map(({ id, solved: n }) => (
            <span key={id} data-platform={id} style={{ flexGrow: n }} />
          ))}
        </div>
        <ul className="core__split">
          {solved.map(({ id, solved: n }) => (
            <li key={id} data-platform={id}>
              {codingProfiles[id].name} <strong>{n}</strong>
            </li>
          ))}
        </ul>
      </div>
      <dl className="core__facts">
        {facts.map(({ term, value }) => (
          <div key={term}>
            <dt>{term}</dt>
            <dd>
              <Count value={value} />
            </dd>
          </div>
        ))}
      </dl>
      <p className="core__note">A problem solved on two platforms counts on both.</p>
    </div>
  );
}
