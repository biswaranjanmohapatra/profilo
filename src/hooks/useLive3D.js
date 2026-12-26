import { useEffect, useState } from 'react';

let cached = null;

/** Decides once whether this device should run the live 3D scenes or keep the pre-rendered stills. */
export function canRunLive3D() {
  if (cached !== null) return cached;
  const forced = new URLSearchParams(window.location.search).get('render');
  if (forced === '3d') return (cached = true);
  if (forced === 'still') return (cached = false);
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return (cached = false);
  if (navigator.connection?.saveData) return (cached = false);
  if ((navigator.deviceMemory ?? 8) < 4 || (navigator.hardwareConcurrency ?? 8) < 4) return (cached = false);
  try {
    const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true });
    if (!gl) return (cached = false);
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    const name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    cached = !/swiftshader|llvmpipe|software|basic render/i.test(name);
  } catch {
    cached = false;
  }
  return cached;
}

/** False on the server and on first paint; turns true once the page is idle, if the device is up to it. */
export function useLive3D() {
  const [live, setLive] = useState(false);
  useEffect(() => {
    let idle;
    let timer;
    const start = () => {
      const run = () => setLive(canRunLive3D());
      if ('requestIdleCallback' in window) idle = requestIdleCallback(run, { timeout: 2500 });
      else timer = setTimeout(run, 600);
    };
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });
    return () => {
      window.removeEventListener('load', start);
      if (idle) cancelIdleCallback(idle);
      clearTimeout(timer);
    };
  }, []);
  return live;
}
