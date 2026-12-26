import { useEffect, useState } from 'react';
import { loadGithub } from '../services/github.js';

/** Asks GitHub once `enabled` turns true. Until then, and when it fails, the saved figures are used. */
export function useGithub(user, saved, enabled) {
  const [state, setState] = useState({ status: 'saved', data: saved });
  useEffect(() => {
    if (!enabled) return undefined;
    let current = true;
    setState((s) => ({ ...s, status: 'loading' }));
    loadGithub(user).then(
      ({ data, checkedAt }) => current && setState({ status: 'live', data, checkedAt }),
      () => current && setState({ status: 'failed', data: saved }),
    );
    return () => {
      current = false;
    };
  }, [user, saved, enabled]);
  return state;
}
