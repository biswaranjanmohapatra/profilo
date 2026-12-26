import { useEffect, useState } from 'react';
import { profile } from '../data/profile.js';

/** The four titles turning over like a departure board. Screen readers get all four at once. */
export default function Roles({ running }) {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (!running) return undefined;
    const timer = setInterval(() => setIndex((i) => (i + 1) % profile.roles.length), 2400);
    return () => clearInterval(timer);
  }, [running]);
  return (
    <p className="roles">
      <span className="sr-only">{profile.roles.join(', ')}</span>
      <span className="roles__window" aria-hidden="true">
        {profile.roles.map((role, i) => (
          <span key={role} data-state={i === index ? 'on' : i === (index + profile.roles.length - 1) % profile.roles.length ? 'gone' : 'next'}>
            {role}
          </span>
        ))}
      </span>
    </p>
  );
}
