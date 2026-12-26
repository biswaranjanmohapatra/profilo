import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { navigation, profile, socials } from '../data/profile.js';
import { useActiveSection } from '../hooks/useActiveSection.js';
import BrandIcon from './BrandIcon.jsx';
import { Mark } from './Lettering.jsx';
import ThemeToggle from './ThemeToggle.jsx';

export default function Navigation() {
  const { active, tone, top } = useActiveSection();
  const [open, setOpen] = useState(false);
  const menu = useRef(null);

  // A native modal dialog: focus stays inside, Escape closes it, focus returns to the button.
  useEffect(() => {
    const dialog = menu.current;
    if (!dialog) return undefined;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
    if (!open) return undefined;
    const wide = window.matchMedia('(min-width: 68rem)');
    const close = () => wide.matches && setOpen(false);
    wide.addEventListener('change', close);
    return () => wide.removeEventListener('change', close);
  }, [open]);

  return (
    <>
      <header className="nav" data-tone={tone} data-top={top || undefined}>
        <a className="nav__home" href="#home" aria-label="BRM, back to the start">
          <Mark className="nav__mark" />
        </a>

        <nav className="nav__links" aria-label="Main">
          <ul>
            {navigation.map(({ id, label }) => (
              <li key={id}>
                <a href={`#${id}`} aria-current={active === id ? 'location' : undefined}>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="nav__tools">
          <ThemeToggle />
          <a className="btn btn--small nav__resume" href="#resume">
            Resume
          </a>
          <button type="button" className="btn btn--small btn--line nav__menu" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}>
            Menu
          </button>
        </div>
        <span className="nav__progress" aria-hidden="true" />
      </header>

      <dialog ref={menu} className="menu" data-tone="blue" aria-label="Menu" onClose={() => setOpen(false)}>
        <div className="menu__bar">
          <Mark className="nav__mark" />
          <button type="button" className="icon-btn" onClick={() => setOpen(false)} aria-label="Close menu">
            <X aria-hidden="true" />
          </button>
        </div>
        <nav aria-label="Menu">
          <ul className="menu__links">
            {navigation.map(({ id, label }) => (
              <li key={id}>
                <a href={`#${id}`} aria-current={active === id ? 'location' : undefined} onClick={() => setOpen(false)}>
                  {label}
                </a>
              </li>
            ))}
            <li>
              <a href="#resume" onClick={() => setOpen(false)}>
                Resume
              </a>
            </li>
          </ul>
        </nav>
        <div className="menu__foot">
          <a className="link" href={`mailto:${profile.email}`}>
            {profile.email}
          </a>
          <div className="flex -ml-3">
            {socials.map(({ id, label, href }) => (
              <a key={id} className="icon-btn" href={href} target="_blank" rel="noreferrer" aria-label={`${label} (opens in a new tab)`}>
                <BrandIcon name={id} />
              </a>
            ))}
          </div>
        </div>
      </dialog>
    </>
  );
}
