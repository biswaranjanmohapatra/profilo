import { memo, useMemo, useRef, useState } from 'react';
import { formatDate, formatMonth } from '../utils/format.js';

const DAY = 864e5;
const LEVELS = [
  { from: 0, label: 'None' },
  { from: 1, label: '1' },
  { from: 2, label: '2 to 3' },
  { from: 4, label: '4 to 9' },
  { from: 10, label: '10 or more' },
];
const levelOf = (count) => LEVELS.findLastIndex((l) => count >= l.from);
const plural = (n) => `${n === 0 ? 'No' : n} contribution${n === 1 ? '' : 's'}`;

function layOut({ from, counts }) {
  const start = Date.parse(from);
  const days = counts.map((count, i) => ({ i, count, date: new Date(start + i * DAY).toISOString().slice(0, 10) }));
  const weeks = [];
  for (let i = 0; i < days.length; i += 7) weeks.push(days.slice(i, i + 7));
  const months = new Map();
  for (const { date, count } of days) months.set(date.slice(0, 7), (months.get(date.slice(0, 7)) ?? 0) + count);
  return { days, weeks, months: [...months].map(([month, count]) => ({ month, count })) };
}

const Weeks = memo(function Weeks({ weeks }) {
  return weeks.map((week) => {
    const first = week.find((d) => d.date.endsWith('-01'));
    return (
      <span key={week[0].date} className="calendar__week">
        {first && <span className="calendar__month">{formatMonth(first.date)}</span>}
        {week.map((d) => (
          <i key={d.i} data-i={d.i} data-l={levelOf(d.count)} />
        ))}
      </span>
    );
  });
});

/** One key per day. Hover or touch a key to read it; the same data is available as a table. */
export default function ContributionCalendar({ data }) {
  const { days, weeks, months } = useMemo(() => layOut(data), [data]);
  const root = useRef(null);
  const [tip, setTip] = useState(null);

  const point = (event) => {
    const key = event.target.closest('[data-i]');
    if (!key) return setTip(null);
    const box = root.current.getBoundingClientRect();
    const at = key.getBoundingClientRect();
    const day = days[key.dataset.i];
    return setTip({ ...day, x: at.left - box.left + at.width / 2, y: at.top - box.top, edge: Math.min(Math.max((at.left - box.left) / box.width, 0), 1) });
  };

  return (
    <figure className="calendar">
      <div ref={root} className="calendar__keys" onPointerMove={point} onPointerDown={point} onPointerLeave={() => setTip(null)} role="img" aria-label={`Contribution calendar from ${formatDate(data.from)} to ${formatDate(data.to)}: ${data.total} contributions in total. The table below lists them by month.`}>
        <Weeks weeks={weeks} />
        {tip && (
          <span className="calendar__tip" style={{ left: tip.x, top: tip.y, '--edge': tip.edge }}>
            <strong>{plural(tip.count)}</strong> {formatDate(tip.date)}
          </span>
        )}
      </div>
      <figcaption className="calendar__foot">
        <span className="calendar__legend">
          Contributions a day
          {LEVELS.map(({ from, label }, l) => (
            <span key={from}>
              <i data-l={l} aria-hidden="true" />
              {label}
            </span>
          ))}
        </span>
        <details>
          <summary>Show as a table</summary>
          <table>
            <thead>
              <tr>
                <th scope="col">Month</th>
                <th scope="col">Contributions</th>
              </tr>
            </thead>
            <tbody>
              {months.map(({ month, count }) => (
                <tr key={month}>
                  <th scope="row">{formatMonth(`${month}-01`, true)}</th>
                  <td>{count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      </figcaption>
    </figure>
  );
}
