import { useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { codingProfiles } from '../../data/codingProfiles.js';
import { formatDate, formatTime } from '../../utils/format.js';
import LogoKey from './LogoKey.jsx';

/** Says where the figures come from and when they were read. Old figures are never shown as new ones. */
function source(name, { status, checkedAt }) {
  const day = formatDate(checkedAt);
  if (status === 'dated') return `Last updated ${day}, read from my public profile. ${name} offers no public API, so the newest numbers are on the profile itself.`;
  if (status === 'loading') return `Asking ${name} for the latest figures. Until then: ${day}.`;
  if (status === 'live') return `Last updated ${day}, ${formatTime(checkedAt)}, from the official ${name} API.`;
  if (status === 'failed') return `${name} did not answer just now. Last updated ${day}.`;
  return `Last updated ${day}.`;
}

/** One platform as a module on the board. With a mouse it leans towards the pointer. */
export default function PlatformCard({ id, platform, action, children }) {
  const root = useRef(null);
  const { name, username, url } = codingProfiles[id];

  const lean = (event) => {
    if (event.pointerType !== 'mouse') return;
    const box = root.current.getBoundingClientRect();
    root.current.style.setProperty('--lean-x', ((event.clientX - box.left) / box.width - 0.5).toFixed(3));
    root.current.style.setProperty('--lean-y', ((event.clientY - box.top) / box.height - 0.5).toFixed(3));
  };
  const rest = () => {
    root.current.style.removeProperty('--lean-x');
    root.current.style.removeProperty('--lean-y');
  };

  return (
    <article ref={root} className="chip" data-tone="dark" data-platform={id} data-status={platform.status} aria-labelledby={`${id}-title`} onPointerMove={lean} onPointerLeave={rest}>
      <header className="chip__head">
        <LogoKey name={id} />
        <div>
          <h3 id={`${id}-title`}>{name}</h3>
          <p className="mono">{username}</p>
        </div>
      </header>
      {children}
      <footer className="chip__foot">
        <a className="btn" href={url} target="_blank" rel="noreferrer">
          {action}
          <ArrowUpRight aria-hidden="true" />
          <span className="sr-only">, opens in a new tab</span>
        </a>
        <p className="chip__source" role={platform.status === 'dated' ? undefined : 'status'}>
          {source(name, platform)}
        </p>
      </footer>
    </article>
  );
}
