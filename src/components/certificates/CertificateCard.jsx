import { useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { THUMB_SIZE } from '../../data/certificates.js';
import { formatDate } from '../../utils/format.js';
import CertificateDownloadButton from './CertificateDownloadButton.jsx';
import CopyId from './CopyId.jsx';

const LEAN = 7; // degrees, small enough to keep every line readable

/** One print on the light table. The picture is the real certificate, rendered from its PDF. */
export default function CertificateCard({ certificate, hidden, onView }) {
  const print = useRef(null);
  const view = useRef(null);
  const { title, program, institution, category, completionDate, credentialId, thumbnail, pdfUrl, downloadFilename, verificationUrl, verificationNote } = certificate;

  const lean = (event) => {
    if (event.pointerType !== 'mouse') return;
    const box = print.current.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;
    print.current.style.setProperty('--ry', `${(x - 0.5) * LEAN * 2}deg`);
    print.current.style.setProperty('--rx', `${(0.5 - y) * LEAN * 2}deg`);
    print.current.style.setProperty('--lx', `${x * 100}%`);
    print.current.style.setProperty('--ly', `${y * 100}%`);
  };
  const settle = () => ['--rx', '--ry'].forEach((name) => print.current.style.removeProperty(name));

  const open = () => {
    view.current.focus({ preventScroll: true }); // closing the viewer returns here
    onView(certificate, print.current);
  };

  return (
    <li className="certificate" hidden={hidden} data-id={certificate.id}>
      {/* the picture is a shortcut for the mouse; the button below does the same for everyone */}
      <div className="certificate__print" onPointerMove={lean} onPointerLeave={settle} onClick={open}>
        <img ref={print} src={thumbnail} width={THUMB_SIZE.width} height={THUMB_SIZE.height} loading="lazy" decoding="async" alt={`Certificate for ${title}, awarded to ${certificate.recipient}`} />
      </div>
      <h3>{title}</h3>
      <p className="certificate__date">
        {category}, <time dateTime={completionDate}>{formatDate(completionDate)}</time>
      </p>
      <p className="certificate__by">
        {program}
        <br />
        {institution}
      </p>
      <CopyId id={credentialId} title={title} />
      <p className="certificate__actions">
        <button ref={view} type="button" className="btn btn--small" onClick={open}>
          View Certificate
          <span className="sr-only">: {title}</span>
        </button>
        <CertificateDownloadButton href={pdfUrl} filename={downloadFilename} about={title} />
        {verificationUrl && (
          <a className="link certificate__verify" href={verificationUrl} target="_blank" rel="noreferrer" title={verificationNote ?? undefined}>
            Verify Credential
            <ArrowUpRight aria-hidden="true" />
            <span className="sr-only"> for {title} on Credly, opens in a new tab</span>
          </a>
        )}
      </p>
    </li>
  );
}
