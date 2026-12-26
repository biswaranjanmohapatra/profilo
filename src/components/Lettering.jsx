import { nameOutline } from '../data/nameOutline.js';
import { profile } from '../data/profile.js';

const { name, mark } = nameOutline;

// every letter knows its place in the whole name: B is 0, the last A is 19
const words = name.map((word, w) => ({
  ...word,
  letters: word.letters.map((letter, i) => ({ ...letter, order: name.slice(0, w).reduce((sum, { letters }) => sum + letters.length, 0) + i })),
}));

/**
 * The name, three words fitted to one width. Each letter is a separate shape, so it can arrive on
 * its own; the boxes have their final size from the first paint, so nothing moves around them.
 * The motion is in hero.css: without scripts, or with reduced motion, the name is simply there.
 */
export function NameTitle() {
  return (
    <h1 className="name">
      <span className="sr-only">{profile.name}</span>
      {words.map((word) => (
        <span key={word.text} className="name__word" style={{ aspectRatio: 1000 / word.height }} aria-hidden="true">
          {word.letters.map(({ ch, x, width, d, order }) => (
            <svg
              key={order}
              className="name__letter"
              data-letter={ch}
              viewBox={`0 0 ${width} ${word.height}`}
              style={{ left: `${x / 10}%`, width: `${width / 10}%`, '--order': order }}
              focusable="false"
            >
              <path d={d} />
            </svg>
          ))}
        </span>
      ))}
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
