import { formatDate, formatMonth } from '../../utils/format.js';

const DAY = 864e5;
const WEEKS = 52;
const iso = (ms) => new Date(ms).toISOString().slice(0, 10);
const levelOf = (n) => (n === 0 ? 0 : n < 3 ? 1 : n < 6 ? 2 : n < 12 ? 3 : 4);

/** Submissions per day over a year. `days` holds only the days that had any. */
export default function ActivityHeatmap({ days, until }) {
  const end = Date.parse(iso(until));
  const start = end - ((WEEKS - 1) * 7 + new Date(end).getUTCDay()) * DAY; // a Sunday
  const active = Object.entries(days).filter(([date]) => Date.parse(date) >= start);
  const total = active.reduce((sum, [, n]) => sum + n, 0);
  const weeks = Array.from({ length: WEEKS }, (_, w) => Array.from({ length: 7 }, (_, d) => iso(start + (w * 7 + d) * DAY)).filter((date) => Date.parse(date) <= end));
  const text = `${total} submissions on ${active.length} days in the last year`;
  return (
    <figure className="heat">
      <div className="heat__grid" role="img" aria-label={`${text}: ${active.sort().map(([date, n]) => `${n} on ${formatDate(date)}`).join(', ')}.`}>
        {weeks.map((week) => (
          <span key={week[0]}>
            {week.map((date) => (
              <i key={date} data-l={levelOf(days[date] ?? 0)} title={days[date] ? `${days[date]} on ${formatDate(date)}` : undefined} />
            ))}
          </span>
        ))}
      </div>
      <figcaption>
        <span>{formatMonth(iso(start), true)}</span>
        <span>{text}</span>
      </figcaption>
    </figure>
  );
}
