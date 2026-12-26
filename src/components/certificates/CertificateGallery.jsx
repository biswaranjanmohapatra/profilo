import { useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Flip } from 'gsap/Flip';
import { gsap, MOTION } from '../../animations/gsap.js';
import CertificateCard from './CertificateCard.jsx';
import CertificateFilters, { ALL } from './CertificateFilters.jsx';
import CertificatePreview from './CertificatePreview.jsx';

gsap.registerPlugin(Flip);

export default function CertificateGallery({ certificates }) {
  const list = useRef(null);
  const before = useRef(null);
  const from = useRef(null);
  const [filter, setFilter] = useState(ALL);
  const [openId, setOpenId] = useState(null);
  const shown = certificates.filter((c) => filter === ALL || c.category === filter);
  const index = shown.findIndex((c) => c.id === openId);

  const choose = (name) => {
    if (window.matchMedia(MOTION).matches) before.current = Flip.getState(list.current.children);
    setFilter(name);
  };

  // the prints that stay slide to their new places
  useLayoutEffect(() => {
    if (!before.current) return;
    const state = before.current;
    before.current = null;
    Flip.from(state, {
      duration: 0.5,
      ease: 'power3.inOut',
      absolute: true,
      onEnter: (items) => gsap.fromTo(items, { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: 0.4, delay: 0.12, clearProps: 'opacity,transform' }),
      onLeave: (items) => gsap.to(items, { opacity: 0, scale: 0.92, duration: 0.2 }),
      onComplete: () => gsap.set(list.current?.children ?? [], { clearProps: 'all' }),
    });
  }, [filter]);

  const view = (certificate, picture) => {
    from.current = picture.getBoundingClientRect();
    setOpenId(certificate.id);
  };

  return (
    <>
      <CertificateFilters certificates={certificates} value={filter} onChange={choose} />
      <p className="sr-only" role="status">
        {shown.length} {shown.length === 1 ? 'certificate' : 'certificates'} shown
      </p>
      <ul ref={list} className="gallery">
        {certificates.map((certificate) => (
          <CertificateCard key={certificate.id} certificate={certificate} hidden={!shown.includes(certificate)} onView={view} />
        ))}
      </ul>
      {index >= 0 &&
        createPortal(
          <CertificatePreview certificate={shown[index]} position={index + 1} total={shown.length} from={from} onMove={(by) => setOpenId(shown[(index + by + shown.length) % shown.length].id)} onClose={() => setOpenId(null)} />,
          document.body,
        )}
    </>
  );
}
