import { ArrowUp } from 'lucide-react';
import { useSyncExternalStore } from 'react';
import { navigation, profile, socials } from '../data/profile.js';
import { Mark } from './Lettering.jsx';

const never = () => () => {};
const useYear = () =>
  useSyncExternalStore(
    never,
    () => new Date().getFullYear(),
    () => __BUILD_YEAR__,
  );

/** Laid out like the title block in the corner of an engineering drawing. */
export default function Footer() {
  const year = useYear();
  return (
    <footer className="titleblock" data-tone="ground">
      <div className="titleblock__grid">
        <a className="titleblock__mark" href="#home" aria-label="BRM, back to the start">
          <Mark />
        </a>
        <div className="titleblock__who">
          <div>
            <p className="titleblock__name statement">{profile.name}</p>
            <p className="muted">{profile.title}</p>
          </div>
          <p>
            Designed &amp; Developed by {profile.name} <span className="nowrap">© {year}</span>
          </p>
        </div>
        <nav aria-label="Footer">
          <ul>
            {navigation.map(({ id, label }) => (
              <li key={id}>
                <a href={`#${id}`}>{label}</a>
              </li>
            ))}
          </ul>
        </nav>
        <ul>
          {socials.map(({ id, label, href }) => (
            <li key={id}>
              <a href={href} target="_blank" rel="noreferrer">
                {label}
                <span className="sr-only">, opens in a new tab</span>
              </a>
            </li>
          ))}
          <li>
            <a href={`mailto:${profile.email}`}>Email</a>
          </li>
          <li>
            <a href="#resume">Resume</a>
          </li>
          <li>
            <a href="#certifications">Certificates</a>
          </li>
        </ul>
        <a className="titleblock__top" href="#home">
          Back to top
          <ArrowUp aria-hidden="true" />
        </a>
      </div>
    </footer>
  );
}
