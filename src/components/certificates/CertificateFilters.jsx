import { CERTIFICATE_CATEGORIES } from '../../data/certificates.js';

export const ALL = 'All Certificates';

/** One button per category, each with the number of certificates counted from the data. */
export default function CertificateFilters({ certificates, value, onChange }) {
  const options = [{ name: ALL, count: certificates.length }, ...CERTIFICATE_CATEGORIES.map((name) => ({ name, count: certificates.filter((c) => c.category === name).length }))];
  return (
    <div className="filters" role="group" aria-label="Filter certificates by category">
      {options.map(({ name, count }) => (
        <button key={name} type="button" className="filter" aria-pressed={value === name} onClick={() => onChange(name)}>
          {name}
          <span className="filter__count">
            {count}
            <span className="sr-only"> certificates</span>
          </span>
        </button>
      ))}
    </div>
  );
}
