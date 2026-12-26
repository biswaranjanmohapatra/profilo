import { useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';

/** Compiles every shader first, then reports back, so the picture is never swapped for a half-drawn scene. */
export default function Ready({ onReady }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  const report = useRef(onReady);
  useEffect(() => {
    let alive = true;
    let frame = 0;
    gl.compileAsync(scene, camera).then(() => {
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => alive && report.current());
      });
    });
    return () => {
      alive = false;
      cancelAnimationFrame(frame);
    };
  }, [gl, scene, camera]);
  return null;
}
