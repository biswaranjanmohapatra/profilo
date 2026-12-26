import { brandIcons } from '../data/brandIcons.js';

export default function BrandIcon({ name, className }) {
  const d = brandIcons[name];
  if (!d) return null;
  return (
    <svg className={className} viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true" focusable="false">
      <path d={d} />
    </svg>
  );
}
