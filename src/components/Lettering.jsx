import { nameOutline } from '../data/nameOutline.js';
import { profile } from '../data/profile.js';

const { name, mark } = nameOutline;

// every letter knows its place in the whole name: B is 0, the last A is 19
const words = name.map((word, w) => ({
  ...word,
  letters: word.letters.map((letter, i) => ({ ...letter, order: name.slice(0, w).reduce((sum, { letters }) => sum + letters.length, 0) + i })),
}));

const DEPTH = [6, 5, 4, 3, 2, 1];

/** One letter as a solid block: its front, and behind it the same shape six times, each a little further away. */
function Letter({ ch, width, height, d, order, share }) {
  const id = `letter-${order}`;
  return (
    <svg className="name__letter" data-letter={ch} viewBox={`0 0 ${width} ${height}`} style={{ ...share, '--order': order, '--unit': `${(height * 0.0088).toFixed(2)}px` }} focusable="false">
      <g className="name__side">
        {DEPTH.map((i) => (
          <use key={i} href={`#${id}`} style={{ '--i': i }} />
        ))}
      </g>
      <path id={id} d={d} />
    </svg>
  );
}

const [biswa, ranjan, mohapatra] = words;
const percent = (part, whole) => `${((part / whole) * 100).toFixed(3)}%`;

/** Words side by side with capitals of one height; `gap` is a share of that height. */
function Line({ list, gap = 0, className, children }) {
  const wide = list.map((word) => 1000 / word.height);
  const total = wide.reduce((sum, w) => sum + w, gap * (list.length - 1));
  return (
    <span className={`name__line ${className}`} style={{ aspectRatio: total.toFixed(4) }} aria-hidden="true">
      <span className="name__turn">
        {list.map((word, w) => {
          const start = wide.slice(0, w).reduce((sum, v) => sum + v + gap, 0);
          return word.letters.map((letter) => (
            <Letter
              key={letter.order}
              {...letter}
              height={word.height}
              share={{ left: percent(start + letter.x / word.height, total), width: percent(letter.width / word.height, total) }}
            />
          ));
        })}
        {children}
      </span>
    </span>
  );
}

/**
 * The name on two lines. Each letter is a separate shape, so it can arrive on its own; the lines
 * have their final size from the first paint, so nothing moves around them. The motion is in
 * hero.css: without scripts, or with reduced motion, the name is simply there.
 */
export function NameTitle({ children }) {
  return (
    <h1 className="name">
      <span className="sr-only">{profile.name}</span>
      <Line list={[biswa, ranjan]} gap={0.3} className="name__line--first" />
      <Line list={[mohapatra]} className="name__line--last">
        {children}
      </Line>
    </h1>
  );
}

export function Mark({ className }) {
  return (
    <svg className={className} viewBox={`0 0 1000 ${mark.height}`} fill="currentColor" aria-hidden="true" focusable="false">
      <path d={mark.d} />
    </svg>
  );
}
