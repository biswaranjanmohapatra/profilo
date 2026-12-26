import { Check, Copy } from 'lucide-react';
import { useCopy } from '../../hooks/useCopy.js';

/** The credential ID as printed on the certificate, and a button that copies it. */
export default function CopyId({ id, title }) {
  const [state, copy] = useCopy();
  return (
    <button type="button" className="copyid" onClick={() => copy(id)} data-state={state}>
      <span className="copyid__id mono">{id}</span>
      <span className="copyid__label">
        {state === 'done' ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
        <span aria-live="polite">{{ idle: 'Copy Certificate ID', done: 'ID copied', failed: 'Copying is blocked' }[state]}</span>
        <span className="sr-only"> of {title}</span>
      </span>
    </button>
  );
}
