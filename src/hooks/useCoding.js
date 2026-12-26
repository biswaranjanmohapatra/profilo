import { useEffect, useState } from 'react';
import { loadCoding, savedFigures } from '../services/coding.js';

/** Asks for fresh figures once `enabled` turns true. The saved ones are on the page all the time. */
export function useCoding(enabled) {
  const [platforms, setPlatforms] = useState(() => savedFigures());
  useEffect(() => {
    if (!enabled) return undefined;
    let current = true;
    setPlatforms(savedFigures('loading'));
    loadCoding().then((fresh) => current && setPlatforms(fresh));
    return () => {
      current = false;
    };
  }, [enabled]);
  return platforms;
}
