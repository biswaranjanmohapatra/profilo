import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Maximize, Minimize, X, ZoomIn, ZoomOut } from 'lucide-react';
import { gsap, MOTION } from '../../animations/gsap.js';
import { PREVIEW_SIZE } from '../../data/certificates.js';
import { formatDate } from '../../utils/format.js';
import CertificateDownloadButton from './CertificateDownloadButton.jsx';
import CopyId from './CopyId.jsx';

const ZOOMS = [1, 1.5, 2, 3, 4];
const RATIO = PREVIEW_SIZE.width / PREVIEW_SIZE.height;

/*
 * Full-window viewer in a native modal dialog: the browser keeps focus inside, closes it on Escape
 * and gives focus back to the button that opened it. Zooming makes the picture larger than its
 * frame, so reading a corner is ordinary scrolling, also with one finger on a phone.
 */
export default function CertificatePreview({ certificate, position, total, from, onMove, onClose }) {
  const dialog = useRef(null);
  const stage = useRef(null);
  const frame = useRef(null);
  const picture = useRef(null);
  const drag = useRef(null);
  const look = useRef({ x: 0.5, y: 0.5 });
  const [zoom, setZoom] = useState(1);
  const [fit, setFit] = useState(0);
  const [full, setFull] = useState(false);
  const [broken, setBroken] = useState(false);
  const { title, recipient, completionDate, institution, program, category, credentialId, preview, thumbnail, pdfUrl, downloadFilename, verificationUrl, verificationNote } = certificate;

  // size of the picture at 100 %: the largest that fits the frame
  useLayoutEffect(() => {
    dialog.current.showModal();
    const measure = () => {
      const { clientWidth: w, clientHeight: h } = frame.current;
      const pad = Math.min(48, w * 0.05);
      setFit(Math.floor(Math.min(w - pad * 2, (h - pad * 2) * RATIO)));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(frame.current);
    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = 'hidden';
    return () => {
      observer.disconnect();
      root.style.overflow = before;
    };
  }, []);

  // the print grows out of the place it had on the table
  useLayoutEffect(() => {
    if (!fit || !from.current || !window.matchMedia(MOTION).matches) return;
    const start = from.current;
    const end = picture.current.getBoundingClientRect();
    from.current = null;
    gsap.from(picture.current, { x: start.left + start.width / 2 - (end.left + end.width / 2), y: start.top + start.height / 2 - (end.top + end.height / 2), scale: start.width / end.width, duration: 0.5, ease: 'power3.out', clearProps: 'transform' });
  }, [fit, from]);

  useEffect(() => {
    const change = () => setFull(document.fullscreenElement === stage.current);
    document.addEventListener('fullscreenchange', change);
    return () => document.removeEventListener('fullscreenchange', change);
  }, []);

  const zoomTo = useCallback((next) => {
    const box = frame.current;
    look.current = { x: (box.scrollLeft + box.clientWidth / 2) / box.scrollWidth, y: (box.scrollTop + box.clientHeight / 2) / box.scrollHeight };
    setZoom(next);
  }, []);

  // keep looking at the same spot once the picture has its new size
  useLayoutEffect(() => {
    const box = frame.current;
    const { x, y } = look.current;
    box.scrollTo(x * box.scrollWidth - box.clientWidth / 2, y * box.scrollHeight - box.clientHeight / 2);
  }, [zoom]);

  const step = (by) => zoomTo(ZOOMS[Math.min(Math.max(ZOOMS.indexOf(zoom) + by, 0), ZOOMS.length - 1)]);

  const move = (by) => {
    look.current = { x: 0.5, y: 0.5 };
    setZoom(1);
    setBroken(false);
    onMove(by);
  };

  const keys = (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === 'ArrowRight' && zoom === 1) move(1);
    else if (event.key === 'ArrowLeft' && zoom === 1) move(-1);
    else if (event.key === '+' || event.key === '=') step(1);
    else if (event.key === '-') step(-1);
  };

  const grab = (event) => {
    if (event.pointerType !== 'mouse' || zoom === 1) return;
    drag.current = { x: event.clientX + frame.current.scrollLeft, y: event.clientY + frame.current.scrollTop };
    frame.current.setPointerCapture(event.pointerId);
  };
  const pull = (event) => drag.current && frame.current.scrollTo(drag.current.x - event.clientX, drag.current.y - event.clientY);
  const release = () => {
    drag.current = null;
  };

  return (
    <dialog ref={dialog} className="viewer" data-tone="dark" aria-labelledby="viewer-title" onClose={onClose} onKeyDown={keys}>
      <div ref={stage} className="viewer__stage" data-tone="dark">
        <div ref={frame} className="viewer__frame" data-zoomed={zoom > 1 || undefined} tabIndex={zoom > 1 ? 0 : -1} role="group" aria-label="Certificate picture" onPointerDown={grab} onPointerMove={pull} onPointerUp={release} onPointerCancel={release} onDoubleClick={() => zoomTo(zoom === 1 ? 2 : 1)}>
          {broken ? (
            <p className="viewer__broken">
              The picture did not load.{' '}
              <a className="link" href={pdfUrl} target="_blank" rel="noreferrer">
                Open the original PDF
              </a>{' '}
              instead.
            </p>
          ) : (
            <img
              key={certificate.id}
              ref={picture}
              src={preview}
              width={PREVIEW_SIZE.width}
              height={PREVIEW_SIZE.height}
              style={{ width: fit * zoom || undefined, backgroundImage: `url(${thumbnail})` }}
              alt={`Certificate of course completion: ${title}, awarded to ${recipient} on ${formatDate(completionDate)}`}
              draggable="false"
              onError={() => setBroken(true)}
            />
          )}
        </div>
        <div className="viewer__tools" role="toolbar" aria-label="Picture controls">
          <button type="button" className="icon-btn" onClick={() => move(-1)} aria-label="Previous certificate">
            <ChevronLeft aria-hidden="true" />
          </button>
          <button type="button" className="icon-btn" onClick={() => step(-1)} disabled={zoom === ZOOMS[0]} aria-label="Zoom out">
            <ZoomOut aria-hidden="true" />
          </button>
          <span className="viewer__zoom" aria-live="polite">
            {Math.round(zoom * 100)}%
          </span>
          <button type="button" className="icon-btn" onClick={() => step(1)} disabled={zoom === ZOOMS.at(-1)} aria-label="Zoom in">
            <ZoomIn aria-hidden="true" />
          </button>
          {typeof document !== 'undefined' && document.fullscreenEnabled && (
            <button type="button" className="icon-btn" onClick={() => (full ? document.exitFullscreen() : stage.current.requestFullscreen())} aria-label={full ? 'Leave full screen' : 'Full screen'}>
              {full ? <Minimize aria-hidden="true" /> : <Maximize aria-hidden="true" />}
            </button>
          )}
          <button type="button" className="icon-btn" onClick={() => move(1)} aria-label="Next certificate">
            <ChevronRight aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="viewer__details">
        <p className="viewer__bar">
          <span aria-live="polite">
            {position} of {total}
          </span>
          <button type="button" className="btn btn--small btn--line" onClick={() => dialog.current.close()}>
            <X aria-hidden="true" />
            Close
          </button>
        </p>
        <h2 id="viewer-title" className="statement">
          {title}
        </h2>
        <p className="viewer__actions">
          <CertificateDownloadButton className="btn" href={pdfUrl} filename={downloadFilename} about={title} />
          <a className="btn btn--line" href={pdfUrl} target="_blank" rel="noreferrer">
            Open Original PDF
            <ArrowUpRight aria-hidden="true" />
            <span className="sr-only">, opens in a new tab</span>
          </a>
        </p>
        <dl className="viewer__facts">
          <div>
            <dt>Awarded to</dt>
            <dd>{recipient}</dd>
          </div>
          <div>
            <dt>Completed</dt>
            <dd>
              <time dateTime={completionDate}>{formatDate(completionDate)}</time>
            </dd>
          </div>
          <div>
            <dt>Program</dt>
            <dd>{program}</dd>
          </div>
          <div>
            <dt>Institution</dt>
            <dd>{institution}</dd>
          </div>
          <div>
            <dt>Category</dt>
            <dd>{category}</dd>
          </div>
        </dl>
        <CopyId id={credentialId} title={title} />
        {verificationUrl && (
          <p>
            <a className="link" href={verificationUrl} target="_blank" rel="noreferrer">
              Verify this credential on Credly
            </a>
            {verificationNote && <span className="muted"> {verificationNote}</span>}
          </p>
        )}
      </div>
    </dialog>
  );
}
