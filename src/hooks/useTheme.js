import { useCallback, useSyncExternalStore } from 'react';

const listeners = new Set();
const read = () => document.documentElement.dataset.theme || 'dark';

function subscribe(notify) {
  listeners.add(notify);
  return () => listeners.delete(notify);
}

function apply(theme) {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem('brm-theme', theme);
  } catch {
    // private mode: the choice simply lasts for this visit
  }
  listeners.forEach((notify) => notify());
}

export function useTheme() {
  const theme = useSyncExternalStore(subscribe, read, () => 'dark');
  const toggle = useCallback(() => {
    const next = read() === 'dark' ? 'light' : 'dark';
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (document.startViewTransition && !calm) document.startViewTransition(() => apply(next));
    else apply(next);
  }, []);
  return { theme, toggle };
}
