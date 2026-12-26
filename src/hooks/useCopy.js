import { useCallback, useEffect, useRef, useState } from 'react';

/** Copies text and reports 'idle' | 'done' | 'failed' for two seconds, for visible feedback. */
export function useCopy() {
  const [state, setState] = useState('idle');
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = useCallback(async (text) => {
    let ok = true;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const field = document.createElement('textarea');
      field.value = text;
      field.style.cssText = 'position:fixed;opacity:0';
      document.body.append(field);
      field.select();
      ok = document.execCommand('copy');
      field.remove();
    }
    setState(ok ? 'done' : 'failed');
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState('idle'), 2200);
    return ok;
  }, []);
  return [state, copy];
}
