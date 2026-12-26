import { useEffect, useRef, useState } from 'react';
import { Check, Download } from 'lucide-react';

/**
 * A plain link to the original file with a `download` attribute, so it works without scripts,
 * on phones and with the keyboard. The state only says that the browser has taken over.
 */
export default function CertificateDownloadButton({ href, filename, label = 'Download PDF', about, className = 'btn btn--line btn--small' }) {
  const [started, setStarted] = useState(false);
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);

  const start = () => {
    setStarted(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStarted(false), 2200);
  };

  return (
    <a className={className} href={href} download={filename} data-state={started ? 'done' : 'idle'} onClick={start}>
      {started ? <Check aria-hidden="true" /> : <Download aria-hidden="true" />}
      <span aria-live="polite">{started ? 'Download started' : label}</span>
      {about && <span className="sr-only">: {about}</span>}
    </a>
  );
}
