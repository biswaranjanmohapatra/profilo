import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useGLTF, useTexture } from '@react-three/drei';
import { CanvasTexture, LinearMipmapLinearFilter, MathUtils, NeutralToneMapping, SRGBColorSpace, Vector3 } from 'three';
import { createDisplay } from './displayMaterial.js';
import Case from './Case.jsx';
import { KEY_CODES, LOOSE_KEYS } from './keyboard.js';
import { useMachineMaterials } from './materials.js';
import Part from './Part.jsx';
import { FOV, rad } from './poses.js';
import Ready from './Ready.jsx';
import { STAGE_FRAME, STAGE_POSES } from './stagePoses.js';
import Studio from './Studio.jsx';

const MODEL = '/models/laptop.glb';
const { clamp, damp, lerp, smoothstep } = MathUtils;
const PAPERS = { film: { paper: '#e6eaed', room: '#8f969f', shade: 0.34 }, navy: { paper: '#0d1d48', room: '#1b2747', shade: 0.6 } };

function prepare(textures) {
  textures.forEach((t) => {
    t.flipY = false;
    t.colorSpace = SRGBColorSpace;
    t.minFilter = LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.anisotropy = 8;
    t.needsUpdate = true;
  });
}

/** Soft patch used for the devices' shadow on the page and for the lamplight. */
function makePatch(inner) {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const g = c.getContext('2d');
  const image = g.createImageData(128, 128);
  for (let y = 0; y < 128; y += 1) {
    for (let x = 0; x < 128; x += 1) {
      const dx = Math.max(Math.abs(x - 63.5) / 64 - inner, 0) / (1 - inner);
      const dy = Math.max(Math.abs(y - 63.5) / 64 - inner, 0) / (1 - inner);
      const d = 1 - Math.min(1, Math.hypot(dx, dy));
      const i = (y * 128 + x) * 4;
      image.data[i] = 255;
      image.data[i + 1] = 255;
      image.data[i + 2] = 255;
      image.data[i + 3] = 255 * d * d * (3 - 2 * d);
    }
  }
  g.putImageData(image, 0, 0);
  return new CanvasTexture(c);
}

/** Continuous position in the text: 1.5 means half way between the second and the third step. */
function useReadingPosition(flow) {
  const stops = useRef([]);
  useEffect(() => {
    const el = flow.current;
    if (!el) return undefined;
    const measure = () => {
      const top = el.getBoundingClientRect().top;
      stops.current = [...el.querySelectorAll('[data-stop]')].map((s) => {
        const r = s.getBoundingClientRect();
        return r.top - top + r.height / 2;
      });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [flow]);
  return () => {
    const list = stops.current;
    if (!flow.current || list.length < 2) return 0;
    const at = window.innerHeight * 0.52 - flow.current.getBoundingClientRect().top;
    if (at <= list[0]) return 0;
    for (let i = 0; i < list.length - 1; i += 1) {
      if (at < list[i + 1]) return i + smoothstep((at - list[i]) / (list[i + 1] - list[i]), 0.28, 0.74);
    }
    return list.length - 1;
  };
}

const mix3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

function Devices({ project, flow, host, side, paper }) {
  const { nodes } = useGLTF(MODEL, false, true);
  const screens = useTexture(project.screens.map((s) => s.src), prepare);
  const phones = useTexture(project.phone.map((s) => s.src), prepare);
  const press = useMemo(() => new Float32Array(KEY_CODES.length), []);
  const get = useMachineMaterials({ press });
  const laptopDisplay = useMemo(createDisplay, []);
  const phoneDisplay = useMemo(createDisplay, []);
  const [shadow, glow] = useMemo(() => [makePatch(0.28), makePatch(0)], []);
  const read = useReadingPosition(flow);
  const poses = STAGE_POSES[project.id];

  const size = useThree((s) => s.size);
  const camera = useThree((s) => s.camera);
  const scene = useThree((s) => s.scene);
  const rig = useRef(null);
  const laptop = useRef(null);
  const lid = useRef(null);
  const phone = useRef(null);
  const laptopShade = useRef(null);
  const phoneShade = useRef(null);
  const lamp = useRef(null);
  const pool = useRef(null);
  const sim = useRef({ at: null, x: 0, y: 0, tx: 0, ty: 0, turn: 0, drag: 0, lamp: 0 });
  const target = useMemo(() => new Vector3(), []);

  // the text takes a third of the width; the devices fill the rest
  useEffect(() => {
    const free = size.width * 0.66;
    const k = Math.min(free / STAGE_FRAME[0], size.height / STAGE_FRAME[1]);
    const z = size.height / k / 200 / Math.tan(rad(FOV / 2));
    camera.fov = FOV;
    camera.aspect = size.width / size.height;
    camera.near = z * 0.35;
    camera.far = z * 1.7;
    camera.position.set(0, 0, z);
    camera.updateProjectionMatrix();
    rig.current.position.x = (side * 0.17 * size.width) / k / 100;
  }, [camera, size, side]);

  useEffect(() => {
    const s = sim.current;
    const el = host.current;
    let from = null;
    const move = (e) => {
      s.tx = (e.clientX / window.innerWidth) * 2 - 1;
      s.ty = (e.clientY / window.innerHeight) * 2 - 1;
      if (from !== null) s.drag = clamp((e.clientX - from) / 260, -1, 1) * rad(38);
    };
    const down = (e) => {
      if (e.pointerType === 'mouse' && e.button === 0) from = e.clientX;
    };
    const up = () => {
      from = null;
      s.drag = 0;
    };
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerup', up);
    window.addEventListener('blur', up);
    el.addEventListener('pointerdown', down);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('blur', up);
      el.removeEventListener('pointerdown', down);
    };
  }, [host]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const s = sim.current;
    const goal = read();
    s.at = s.at === null ? goal : damp(s.at, goal, 7, dt);
    s.x = damp(s.x, s.tx, 3, dt);
    s.y = damp(s.y, s.ty, 3, dt);
    s.turn = damp(s.turn, s.drag, s.drag === 0 ? 5 : 14, dt);

    const i = clamp(Math.floor(s.at), 0, poses.length - 2);
    const t = clamp(s.at - i, 0, 1);
    const a = poses[i];
    const b = poses[i + 1];
    const near = t < 0.5 ? a : b;

    const lp = mix3(a.laptop.pos, b.laptop.pos, t);
    const lr = mix3(a.laptop.rot, b.laptop.rot, t);
    const ls = lerp(a.laptop.scale, b.laptop.scale, t);
    laptop.current.position.set(...lp);
    laptop.current.rotation.set(rad(lr[0] + s.y * 1.6), rad(lr[1] + s.x * 3) + s.turn, rad(lr[2]));
    laptop.current.scale.setScalar(ls);
    lid.current.rotation.x = -rad(lerp(a.laptop.lid, b.laptop.lid, t));

    const pp = mix3(a.phone.pos, b.phone.pos, t);
    const pr = mix3(a.phone.rot, b.phone.rot, t);
    const ps = lerp(a.phone.scale, b.phone.scale, t);
    phone.current.position.set(pp[0] + s.x * 0.12, pp[1] - s.y * 0.08, pp[2]);
    phone.current.rotation.set(rad(pr[0] + s.y * 2), rad(pr[1]), rad(pr[2]) - rad(s.x * 5) - s.turn * 1.2);
    phone.current.scale.setScalar(ps);

    laptopShade.current.position.set(lp[0] + 0.75, lp[1] + 0.35, -3.4);
    laptopShade.current.scale.set(ls * 4.5, ls * 3.5, 1);
    phoneShade.current.position.set(pp[0] + 0.85 + pp[2] * 0.12, pp[1] - 0.9 - pp[2] * 0.12, -3.39);
    phoneShade.current.scale.set(ps * 1.5, ps * 2.3, 1);

    laptopDisplay.show(screens[near.screen]);
    phoneDisplay.show(phones[near.phoneScreen]);
    laptopDisplay.advance(dt);
    phoneDisplay.advance(dt);

    // the lamp on the sign-in page lights the whole table, and the studio steps back
    if (lamp.current) {
      s.lamp = damp(s.lamp, near.lamp ?? 0, 9, dt);
      lamp.current.intensity = s.lamp * 26;
      lamp.current.position.set(pp[0] + ps * 0.3, pp[1] + ps * 0.5, pp[2] - 0.4);
      lamp.current.lookAt(target.set(rig.current.position.x + lp[0], lp[1] + 1, lp[2] + 1));
      pool.current.material.opacity = s.lamp * 0.3;
      pool.current.position.set(pp[0] + 1, pp[1] + ps * 0.4, -3.3);
      scene.environmentIntensity = 1 - s.lamp * 0.62;
    }
  });

  return (
    <group ref={rig}>
      <mesh ref={laptopShade} renderOrder={-2}>
        <planeGeometry />
        <meshBasicMaterial map={shadow} color="#05070d" opacity={PAPERS[paper].shade} transparent depthWrite={false} toneMapped={false} dithering />
      </mesh>
      <mesh ref={phoneShade} renderOrder={-2}>
        <planeGeometry />
        <meshBasicMaterial map={shadow} color="#05070d" opacity={PAPERS[paper].shade * 0.8} transparent depthWrite={false} toneMapped={false} dithering />
      </mesh>

      <group ref={laptop}>
        <Case nodes={nodes} get={get} />
        <Part node={nodes.keys} material={get('keys')} receiveShadow />
        {LOOSE_KEYS.map((code) => (
          <Part key={code} node={nodes[`lift_${code}`]} material={get('lift')} receiveShadow />
        ))}
        <group ref={lid} position={nodes.lid.position}>
          <Part node={nodes.hinge} material={get('rubber')} />
          <Part node={nodes.lidshell} material={get('alu')} castShadow />
          <Part node={nodes.lidglass} material={get('glass')} />
          <Part node={nodes.webcam} material={get('chip')} />
          <Part node={nodes.logo} material={get('logo')} />
          <Part node={nodes.screen} position={nodes.screen.position.clone().setY(nodes.screen.position.y - 0.0015)} material={laptopDisplay.material} />
        </group>
      </group>

      <group ref={phone}>
        <Part node={nodes.phonebody} material={get('alu')} castShadow />
        <Part node={nodes.phoneglass} material={get('glass')} />
        <Part node={nodes.phonescreen} position={nodes.phonescreen.position.clone().setY(nodes.phonescreen.position.y + 0.0015)} material={phoneDisplay.material} />
      </group>

      {paper === 'navy' && (
        <>
          <rectAreaLight ref={lamp} color="#ffab45" intensity={0} width={2.2} height={2.6} />
          <mesh ref={pool} scale={[17, 15, 1]} renderOrder={-3}>
            <planeGeometry />
            <meshBasicMaterial map={glow} color="#a8703a" opacity={0} transparent dithering depthWrite={false} toneMapped={false} />
          </mesh>
        </>
      )}
    </group>
  );
}

export default function DeviceStage({ project, flow, host, side, visible, onReady }) {
  const { paper, room } = PAPERS[project.tone];
  return (
    <div className="case__canvas" aria-hidden="true">
      <Canvas
        dpr={[1, 1.75]}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance', toneMapping: NeutralToneMapping }}
        shadows="percentage"
        camera={{ manual: true, fov: FOV }}
        frameloop={visible ? 'always' : 'never'}
        resize={{ scroll: false, debounce: 80 }}
        style={{ pointerEvents: 'none' }}
      >
        <Studio set="stage" room={room} paper={paper} bounce={project.tone === 'film' ? 0.55 : 0.5} />
        <Devices project={project} flow={flow} host={host} side={side} paper={project.tone} />
        <Ready onReady={onReady} />
      </Canvas>
    </div>
  );
}
