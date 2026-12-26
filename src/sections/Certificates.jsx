import { ArrowUpRight } from 'lucide-react';
import CertificateDownloadButton from '../components/certificates/CertificateDownloadButton.jsx';
import CertificateGallery from '../components/certificates/CertificateGallery.jsx';
import { careerPathBadge, certificateArchive, certificates, credlyProfile } from '../data/certificates.js';
import { formatDate } from '../utils/format.js';

export default function Certificates() {
  return (
    <section id="certifications" className="certs" data-tone="film" data-nav="certifications" aria-labelledby="certs-title">
      <h2 id="certs-title" className="certs__title display">
        Certifications <span className="nowrap">&amp; Credentials</span>
      </h2>
      <div className="certs__intro">
        <p className="certs__lead">Explore my completed courses and technical learning achievements across networking, cybersecurity, programming, artificial intelligence, and data science.</p>
        <div className="certs__all">
          <CertificateDownloadButton className="btn" href={certificateArchive.url} filename={certificateArchive.downloadFilename} label="Download All Certificates" />
          <p className="muted">
            {certificates.length} original PDFs in one ZIP file, {certificateArchive.size}
          </p>
        </div>
      </div>

      <CertificateGallery certificates={certificates} />

      <div className="badge">
        <h3 className="statement">{careerPathBadge.title}</h3>
        <div>
          <p>
            A separate credential, issued by {careerPathBadge.issuer} on {formatDate(careerPathBadge.issuedOn)}. {careerPathBadge.detail}
          </p>
          <p className="badge__links">
            <a className="btn btn--line" href={careerPathBadge.verificationUrl} target="_blank" rel="noreferrer">
              Verify Credential
              <ArrowUpRight aria-hidden="true" />
              <span className="sr-only">: {careerPathBadge.title} on Credly, opens in a new tab</span>
            </a>
            <a className="link" href={credlyProfile} target="_blank" rel="noreferrer">
              All my badges on Credly
            </a>
          </p>
        </div>
      </div>
      <p className="certs__note muted">The CCNA entries are Cisco Networking Academy course certificates. They are not the separate CCNA certification exam.</p>
    </section>
  );
}
