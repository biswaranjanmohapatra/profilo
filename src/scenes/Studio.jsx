import { useMemo } from 'react';
import { Environment, Lightformer } from '@react-three/drei';
import { RectAreaLight, setConsoleFunction, Vector3 } from 'three';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';

RectAreaLightUniformsLib.init();

// React Three Fiber 9 still creates three's old Clock; that notice means nothing to a visitor
setConsoleFunction((type, message, ...rest) => {
  if (!message.startsWith('THREE.Clock: This module has been deprecated')) console[type](message, ...rest);
});

/*
 * The studios the stills were taken in, softbox by softbox, positions relative to the machine.
 * Lights that must shape the metal are real area lights; the rest live in a small generated
 * environment, so no HDR file has to be downloaded.
 */
export const STUDIOS = {
  hero: {
    env: [
      { at: [0, 11, 6], size: [14, 5], power: 10.5, color: '#f2f7ff' },
      { at: [8, 2, 0.5], size: [2, 9], power: 23, color: '#dbebff' },
      { at: [-8, -1, 1], size: [1.5, 8], power: 18.6, color: '#cce0ff' },
    ],
    area: [
      { at: [-6.87, 10.2, 11.4], size: [5.5, 4.5], power: 20, color: '#ffffff' },
      { at: [-0.87, -6.8, 8.4], size: [12, 3], power: 4.6, color: '#e0ebff' },
    ],
    sun: 0.9,
  },
  exploded: {
    env: [
      { at: [11, 3, 2], size: [3, 10], power: 15.9, color: '#dbebff' },
      { at: [-11, -2, 3], size: [2, 9], power: 15.9, color: '#cce0ff' },
      { at: [0, -7, 14], size: [12, 4], power: 6, color: '#e0ebff' },
    ],
    // these two hang close above the machine: their reflection has to end halfway across it
    area: [
      { at: [-8, 10, 12], size: [6, 5], power: 22, color: '#ffffff' },
      { at: [1, 10.5, -4], size: [13, 5], power: 4, color: '#f2f7ff' },
      { at: [2, 13, 3], size: [14, 6], power: 5.7, color: '#f2f7ff' },
    ],
    sun: 0.5,
    page: -6,
  },
  stage: {
    env: [
      { at: [1, 12, 2], size: [14, 6], power: 6.5, color: '#f2f7ff' },
      { at: [11, 3, 2], size: [3, 10], power: 11.7, color: '#dbebff' },
      { at: [-11, 3, 2], size: [3, 10], power: 7, color: '#dbebff' },
    ],
    area: [
      { at: [-8, 10, 11], size: [6, 5], power: 20, color: '#ffffff' },
      { at: [0, -8, 11], size: [12, 4], power: 3.6, color: '#e0ebff' },
    ],
    sun: 0.7,
  },
};

function Softbox({ at, size, power, color, target, scale }) {
  const light = useMemo(() => {
    const l = new RectAreaLight(color, power, size[0] * scale, size[1] * scale);
    l.position.set(target[0] + at[0] * scale, target[1] + at[1] * scale, target[2] + at[2] * scale);
    l.lookAt(new Vector3(...target));
    return l;
  }, [at, size, power, color, target, scale]);
  return <primitive object={light} />;
}

const ORIGIN = [0, 0, 0];

export default function Studio({ set = 'hero', target = ORIGIN, scale = 1, shadowSize = 2048, room = '#1d2230', paper = '#1a3fd6', bounce = 0.12 }) {
  const { env, area, sun, page = -2.4 } = STUDIOS[set];
  return (
    <>
      <Environment key={`${room}${paper}`} resolution={256} frames={1}>
        <color attach="background" args={[room]} />
        {env.map((box) => (
          <Lightformer key={box.at.join()} form="rect" position={box.at} scale={[...box.size, 1]} intensity={box.power} color={box.color} target={ORIGIN} />
        ))}
        {/* the page itself throws some of its colour back into the metal */}
        <Lightformer form="rect" position={[0, 0, page]} scale={[60, 60, 1]} intensity={bounce} color={paper} target={ORIGIN} />
      </Environment>
      {area.map((box) => (
        <Softbox key={box.at.join()} {...box} target={target} scale={scale} />
      ))}
      <directionalLight
        castShadow={shadowSize > 0}
        position={[-7 * scale, 9 * scale, 13 * scale]}
        intensity={sun}
        shadow-mapSize={[shadowSize || 512, shadowSize || 512]}
        shadow-camera-left={-6 * scale}
        shadow-camera-right={6 * scale}
        shadow-camera-top={5 * scale}
        shadow-camera-bottom={-5 * scale}
        shadow-camera-near={2 * scale}
        shadow-camera-far={30 * scale}
        shadow-bias={-0.0006}
        shadow-normalBias={0.012 * scale}
        shadow-radius={5}
      />
    </>
  );
}
