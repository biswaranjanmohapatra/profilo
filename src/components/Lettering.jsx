import { nameOutline } from '../data/nameOutline.js';

/*
 * The name as outlines. Every line is drawn exactly as wide as the page allows, which is why the
 * page, the pre-rendered machine and the live scene can all agree on where each letter sits.
 * tall = most screens, wide = very wide windows, stack = phones.
 */
const { tall, wide, stack, mark } = nameOutline;

const lines = {
  'tall-1': tall[0],
  'tall-2': tall[1],
  'wide-1': wide[0],
  'wide-2': wide[1],
  'stack-1': stack[0],
  'stack-2': stack[1],
};

/** Put once in the page; everything else refers to these shapes. */
export function LetteringDefs() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
      <defs>
        {Object.entries(lines).map(([id, line]) => (
          <path key={id} id={`name-${id}`} d={line.d} />
        ))}
      </defs>
    </svg>
  );
}

function Line({ id, className }) {
  return (
    <svg className={`letters letters--${id} ${className ?? ''}`} viewBox={`0 0 1000 ${lines[id].height}`} aria-hidden="true" focusable="false">
      <use href={`#name-${id}`} />
    </svg>
  );
}

/** First name(s): behind the machine. */
export const BackLetters = () => (
  <>
    <Line id="tall-1" />
    <Line id="wide-1" />
    <Line id="stack-1" />
    <Line id="stack-2" />
  </>
);

/** Surname: in front of the machine. */
export const FrontLetters = () => (
  <>
    <Line id="tall-2" />
    <Line id="wide-2" />
  </>
);

export function Mark({ className }) {
  return (
    <svg className={className} viewBox={`0 0 1000 ${mark[0].height}`} fill="currentColor" aria-hidden="true" focusable="false">
      <path d={mark[0].d} />
    </svg>
  );
}
