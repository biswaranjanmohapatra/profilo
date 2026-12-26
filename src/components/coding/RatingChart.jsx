import { formatDate, formatNumber } from '../../utils/format.js';

const W = 480;
const H = 150;
const PAD = 14;

/** Contest rating over time. One contest is a point, not a line; none at all says so. */
export default function RatingChart({ contests, empty }) {
  if (!contests.length) {
    return (
      <div className="rating rating--empty">
        <p>{empty}</p>
      </div>
    );
  }
  const ratings = contests.map((c) => c.rating);
  const low = Math.min(...ratings) - 60;
  const high = Math.max(...ratings) + 60;
  const at = contests.map((c, i) => ({ ...c, x: contests.length === 1 ? W / 2 : PAD + (i / (contests.length - 1)) * (W - 2 * PAD), y: H - ((c.rating - low) / (high - low)) * H }));
  const last = at.at(-1);
  return (
    <figure className="rating">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Rating after each contest: ${contests.map((c) => `${formatNumber(c.rating)} on ${formatDate(c.on)}`).join(', ')}`}>
        <path className="rating__base" d={`M0 ${H - 1}H${W}`} />
        <path className="rating__line" d={`M${at.map((p) => `${p.x} ${p.y}`).join('L')}`} />
        {at.map((p) => (
          <circle key={p.on + p.name} cx={p.x} cy={p.y} r="5">
            <title>{`${p.name}, ${formatDate(p.on)}: ${formatNumber(p.rating)}`}</title>
          </circle>
        ))}
      </svg>
      <figcaption>
        Latest: {last.name}, {formatDate(last.on)}
      </figcaption>
    </figure>
  );
}
