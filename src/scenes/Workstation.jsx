import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useGLTF, useTexture } from '@react-three/drei';
import { Euler, MathUtils, Matrix4, NeutralToneMapping, PCFShadowMap, Quaternion, SRGBColorSpace, Vector3 } from 'three';
import { useMediaQuery } from '../hooks/useMediaQuery.js';
import { useTheme } from '../hooks/useTheme.js';
import Case from './Case.jsx';
import { keyIndex, KEY_CODES, LOOSE_KEYS } from './keyboard.js';
import { useMachineMaterials } from './materials.js';
import Part from './Part.jsx';
import { cameraDistance, FOV, HERO as pose, rad } from './poses.js';
import Ready from './Ready.jsx';
import Studio from './Studio.jsx';
import { useEditorTexture } from './useEditorTexture.js';

const MODEL = '/models/laptop.glb';
const euler = (deg) => new Euler(rad(deg[0]), rad(deg[1]), rad(deg[2]));
const { clamp, damp, smoothstep } = MathUtils;

/** Reads the frame the CSS gives the machine, so the live scene lands exactly on the picture. */
function useSheet(host) {
  const size = useThree((s) => s.size);
  const [sheet, setSheet] = useState(null);
  useLayoutEffect(() => {
    const still = host.current?.querySelector('.hero__still');
    if (!still) return;
    const css = getComputedStyle(still);
    setSheet({ w: size.width, h: size.height, bx: parseFloat(css.left), by: parseFloat(css.top), bw: parseFloat(css.width), bh: parseFloat(css.height) });
  }, [host, size.width, size.height]);
  return sheet;
}

function Camera({ sheet }) {
  const camera = useThree((s) => s.camera);
  useLayoutEffect(() => {
    const z = cameraDistance(pose.view);
    camera.fov = FOV;
    camera.aspect = sheet.bw / sheet.bh;
    camera.near = z * 0.3;
    camera.far = z * 2;
    camera.position.set(0, 0, z);
    // the canvas shows more than the frame the machine was composed in
    camera.setViewOffset(sheet.bw, sheet.bh, -sheet.bx, -sheet.by, sheet.w, sheet.h);
  }, [camera, sheet]);
  return null;
}

function PageShadow() {
  const map = useTexture(pose.shadow);
  map.colorSpace = SRGBColorSpace;
  return (
    <mesh position-z={-0.01} renderOrder={-1}>
      <planeGeometry args={[pose.view[0] / 100, pose.view[1] / 100]} />
      <meshBasicMaterial map={map} transparent depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

function Machine({ host, sheet, running }) {
  const { nodes } = useGLTF(MODEL, false, true);
  const press = useMemo(() => new Float32Array(KEY_CODES.length), []);
  const get = useMachineMaterials({ press });
  const body = useRef(null);
  const lid = useRef(null);
  const loose = useRef([]);

  const sim = useMemo(() => {
    const float = LOOSE_KEYS.map((code, i) => ({
      code,
      rest: new Vector3(...pose.keys[code].pos),
      turn: new Quaternion().setFromEuler(euler(pose.keys[code].rot)),
      off: new Vector3(),
      vel: new Vector3(),
      spin: 0,
      spinVel: 0,
      phase: i * 1.9,
      socket: new Matrix4().compose(nodes[`lift_${code}`].position, nodes[`lift_${code}`].quaternion, nodes[`lift_${code}`].scale),
    }));
    return { float, held: new Float32Array(KEY_CODES.length), clock: 0, px: 0, py: 0, tx: 0, ty: 0, mx: 99, my: 99, near: 0 };
  }, [nodes]);

  const hit = useRef(null);
  useEffect(() => {
    hit.current = (code, hold) => {
      const i = keyIndex.get(code);
      if (i === undefined) return;
      const k = LOOSE_KEYS.indexOf(code);
      if (k >= 0) {
        // the keyboard misses this one: the loose key answers instead
        sim.float[k].vel.z += 2.6 * pose.scale;
        sim.float[k].spinVel += k % 2 ? -5 : 5;
      } else {
        sim.held[i] = hold;
      }
    };
  }, [sim]);

  const texture = useEditorTexture(running, (code) => code && hit.current(code, 0.07));
  get('screen').emissiveMap = texture;

  // The visitor's own keyboard and pointer. Nothing is intercepted: keys keep doing what they do.
  useEffect(() => {
    const down = (e) => !e.repeat && hit.current(e.code, 9);
    const up = (e) => {
      const i = keyIndex.get(e.code);
      if (i !== undefined) sim.held[i] = 0;
    };
    const move = (e) => {
      const space = host.current?.querySelector('.hero__space');
      if (!space || e.pointerType === 'touch') return;
      const box = space.getBoundingClientRect();
      sim.tx = clamp(((e.clientX - box.left) / box.width) * 2 - 1, -1, 1);
      sim.ty = clamp(((e.clientY - box.top) / box.height) * 2 - 1, -1, 1);
      const unit = pose.view[0] / 100 / sheet.bw;
      sim.mx = (e.clientX - box.left - sheet.bx - sheet.bw / 2) * unit;
      sim.my = -(e.clientY - box.top - sheet.by - sheet.bh / 2) * unit;
      sim.near = 1.2;
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('pointermove', move, { passive: true });
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('pointermove', move);
    };
  }, [host, sheet, sim]);

  const tmp = useMemo(() => ({ home: new Matrix4(), pos: new Vector3(), quat: new Quaternion(), scale: new Vector3(), q: new Quaternion(), axis: new Vector3(0.4, 0.2, 1).normalize(), e: euler(pose.rot) }), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (running) sim.clock += dt;
    const box = host.current.getBoundingClientRect();
    const out = clamp(-box.top / box.height, 0, 1);

    // keys on the board
    for (let i = 0; i < press.length; i += 1) {
      sim.held[i] = Math.max(0, sim.held[i] - dt);
      const goal = sim.held[i] > 0 ? 1 : 0;
      if (press[i] !== goal) press[i] = Math.abs(goal - press[i]) < 0.004 ? goal : damp(press[i], goal, goal ? 42 : 20, dt);
    }

    // the machine leans towards the pointer and turns away as the page scrolls on
    sim.px = damp(sim.px, sim.tx, 3.2, dt);
    sim.py = damp(sim.py, sim.ty, 3.2, dt);
    const lean = 1 - out;
    // and never stands quite still; both waves start at zero, where the picture hands over
    const swing = Math.sin(sim.clock * 0.55) * lean;
    const rise = Math.sin(sim.clock * 0.8) * lean;
    body.current.position.y = pose.pos[1] + (rise + Math.abs(rise)) * 0.05;
    body.current.rotation.set(tmp.e.x + rad(sim.py * 2.8 * lean + rise * 1.1 + out * 9), tmp.e.y + rad(sim.px * 5 * lean + swing * 2.6 - out * 12), tmp.e.z + rad(swing * 0.7 - out * 3));
    // and its lid comes down behind the reader
    lid.current.rotation.x = -rad(pose.lid * (1 - 0.72 * smoothstep(out, 0.35, 1)));
    body.current.updateMatrixWorld();

    // loose keys: float, dodge the pointer, and click back into place while leaving
    const z = state.camera.position.z;
    sim.near = Math.max(0, sim.near - dt);
    sim.float.forEach((k, i) => {
      const mesh = loose.current[i];
      if (!mesh) return;
      const bob = Math.sin(sim.clock * 0.9 + k.phase) * 0.055 * pose.scale;
      const depth = 1 - k.rest.z / z;
      const dx = k.rest.x + k.off.x - sim.mx * depth;
      const dy = k.rest.y + k.off.y - sim.my * depth;
      const d = Math.hypot(dx, dy) || 1;
      const reach = 0.75 * pose.scale;
      if (sim.near > 0 && d < reach) {
        const f = (1 - d / reach) * 26 * dt;
        k.vel.x += (dx / d) * f;
        k.vel.y += (dy / d) * f;
        k.spinVel += (dx / d) * f * 0.5;
      }
      k.vel.addScaledVector(k.off, -17 * dt).multiplyScalar(Math.exp(-3.4 * dt));
      k.off.addScaledVector(k.vel, dt);
      k.spinVel = (k.spinVel - k.spin * 24 * dt) * Math.exp(-3.6 * dt);
      k.spin += k.spinVel * dt;

      const home = smoothstep(out, 0.16 + i * 0.045, 0.46 + i * 0.045);
      tmp.home.copy(body.current.matrixWorld).multiply(k.socket).decompose(tmp.pos, tmp.quat, tmp.scale);
      mesh.position.set(k.rest.x + k.off.x, k.rest.y + k.off.y + bob, k.rest.z + k.off.z).lerp(tmp.pos, home);
      mesh.quaternion
        .copy(k.turn)
        .premultiply(tmp.q.setFromAxisAngle(tmp.axis, k.spin + Math.sin(sim.clock * 0.7 + k.phase) * 0.05))
        .slerp(tmp.quat, home);

    });
  });

  const lift = (code) => nodes[`lift_${code}`];
  return (
    <>
      <group ref={body} position={pose.pos} rotation={tmp.e} scale={pose.scale}>
        <Case nodes={nodes} get={get} />
        <Part node={nodes.keys} material={get('keys')} castShadow receiveShadow />
        <group ref={lid} position={nodes.lid.position} rotation-x={-rad(pose.lid)}>
          <Part node={nodes.hinge} material={get('rubber')} />
          <Part node={nodes.lidshell} material={get('alu')} castShadow />
          <Part node={nodes.lidglass} material={get('glass')} />
          <Part node={nodes.webcam} material={get('chip')} />
          <Part node={nodes.screen} position={nodes.screen.position.clone().setY(nodes.screen.position.y - 0.0015)} material={get('screen')} renderOrder={5} />
        </group>
      </group>
      {LOOSE_KEYS.map((code, i) => (
        <mesh key={code} ref={(el) => (loose.current[i] = el)} geometry={lift(code).geometry} scale={lift(code).scale.x * pose.scale} material={get('lift')} castShadow receiveShadow />
      ))}
    </>
  );
}

function Scene({ host, running, phone, onReady }) {
  const sheet = useSheet(host);
  const { theme } = useTheme();
  if (!sheet) return null;
  return (
    <>
      <Camera sheet={sheet} />
      <Studio
        target={pose.pos}
        shadowSize={phone ? 1024 : 2048}
        room={theme === 'light' ? '#8f969f' : '#1d2230'}
        paper={theme === 'light' ? '#edf0f2' : '#1a3fd6'}
      />
      <PageShadow />
      <Machine host={host} sheet={sheet} running={running} />
      <Ready onReady={onReady} />
    </>
  );
}

export default function Workstation({ host, running, visible, onReady }) {
  const phone = useMediaQuery('(max-width: 37.49rem)');
  return (
    <div className="hero__canvas">
      <Canvas
        dpr={[1, phone ? 2 : 1.75]}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance', toneMapping: NeutralToneMapping }}
        shadows={{ type: PCFShadowMap }}
        camera={{ manual: true, fov: FOV }}
        frameloop={visible ? 'always' : 'never'}
        resize={{ scroll: false, debounce: 80 }}
        style={{ pointerEvents: 'none' }}
      >
        <Scene host={host} running={running} phone={phone} onReady={onReady} />
      </Canvas>
    </div>
  );
}

useGLTF.preload(MODEL, false, true);
