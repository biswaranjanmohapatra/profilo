import { useCallback, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useGLTF, useTexture } from '@react-three/drei';
import { LineBasicMaterial, MathUtils, Matrix4, NeutralToneMapping, Vector4 } from 'three';
import Case from './Case.jsx';
import { LOOSE_KEYS } from './keyboard.js';
import { asDisplay, useMachineMaterials } from './materials.js';
import Part from './Part.jsx';
import { cameraDistance, EXPLODED, FOV, rad } from './poses.js';
import Ready from './Ready.jsx';
import Studio from './Studio.jsx';

const LAPTOP = '/models/laptop.glb';
const INTERNALS = '/models/internals.glb';
const { clamp, damp, lerp } = MathUtils;
const asStillDisplay = (texture) => asDisplay(texture, true);
const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

/** Which layer of the drawing belongs to which group of skills. */
const LAYER_OF = { frontend: 'display', languages: 'case', fundamentals: 'board', data: 'ssd', tools: 'bottom', learning: 'battery' };

/** What hangs above each layer and takes its light: half its size, and its middle front to back. */
const ROOFS = {
  display: { at: [-3.8, 1.5, -1.9], half: [3, 3] }, // a black card, as in a photo studio: it keeps the glare off the code
  case: { of: 'display', at: [0, 0, 0], half: [1.56, 1.06] },
  board: { of: 'case', at: [0, 0, 0], half: [1.9, 1.5] },
  ssd: { of: 'board', at: [0, 0, 0.03], half: [1.44, 0.53] },
  battery: { of: 'board', at: [0, 0, 0.03], half: [1.44, 0.53] },
  bottom: { of: 'battery', at: [0, 0, -0.04], half: [1.39, 0.44] },
};

const SOLIDS = {
  display: [['panel', 'alu'], ['panelglass', 'glass'], ['panelscreen', 'screen']],
  case: [['keys', 'keys'], ...LOOSE_KEYS.map((k) => [`lift_${k}`, 'lift'])],
  board: [['pcb', 'pcb'], ['chips', 'chip'], ['dies', 'die'], ['fans', 'chip'], ['hubs', 'die'], ['goldbits', 'gold'], ['metalbits', 'die'], ['pipes', 'copper']],
  ssd: [['ssdpcb', 'pcb'], ['ssdchips', 'chip'], ['ssdgold', 'gold']],
  battery: [['cells', 'cell'], ['celllabels', 'label']],
  bottom: [['cover', 'alu'], ['screws', 'die'], ['vents', 'well']],
};

const LINES = {
  display: ['L_display_lines'],
  case: ['L_case_lines', 'L_keys_lines'],
  board: ['L_board_lines'],
  ssd: ['L_ssd_lines'],
  battery: ['L_battery_lines'],
  bottom: ['L_bottom_lines'],
};

/** One layer: solid parts that can dissolve, and the white line drawing underneath them. */
function Layer({ id, nodes, register }) {
  const group = useRef(null);
  const fade = useMemo(() => ({ value: 1 }), []);
  const line = useMemo(() => new LineBasicMaterial({ color: '#e4eaff', transparent: true, opacity: 0, toneMapped: false }), []);
  const press = useMemo(() => new Float32Array(78), []);
  const roof = useMemo(() => ({ under: { value: new Matrix4() }, box: { value: new Vector4() }, height: { value: 1 } }), []);
  const get = useMachineMaterials({ press, lid: false, fade, roof });
  const picture = useTexture('/textures/editor.webp', asStillDisplay);
  if (id === 'display') {
    get('screen').emissiveMap = picture;
    get('glass').clearcoat = 0;
    get('glass').specularIntensity = 0.4;
    get('screen').specularIntensity = 0.4;
  }
  useEffect(() => {
    register(id, { group: group.current, fade, line, roof });
  }, [id, fade, line, roof, register]);
  return (
    <group ref={group}>
      {id === 'case' && <Case nodes={nodes} get={get} />}
      {SOLIDS[id].map(([name, material]) => (
        <Part key={name} node={nodes[name]} material={get(material)} castShadow={id === 'case' || id === 'display'} receiveShadow />
      ))}
      {LINES[id].map((name) => (
        <lineSegments key={name} geometry={nodes[name].geometry} position={nodes[name].position} scale={nodes[name].scale} material={line} />
      ))}
    </group>
  );
}

function Machine({ host, picked }) {
  const laptop = useGLTF(LAPTOP, false, true).nodes;
  const internals = useGLTF(INTERNALS, false, true).nodes;
  const nodes = useMemo(() => ({ ...laptop, ...internals }), [laptop, internals]);
  const body = useRef(null);
  const layers = useRef({});
  const register = useCallback((id, layer) => {
    layers.current[id] = layer;
  }, []);
  const sim = useRef({ x: 0, y: 0, tx: 0, ty: 0, open: null });

  useEffect(() => {
    const move = (e) => {
      sim.current.tx = (e.clientX / window.innerWidth) * 2 - 1;
      sim.current.ty = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => window.removeEventListener('pointermove', move);
  }, []);

  useFrame(({ camera }, delta) => {
    const dt = Math.min(delta, 0.05);
    const s = sim.current;
    // it opens while the drawing travels up the window, and closes again on the way back
    const top = host.current.getBoundingClientRect().top / window.innerHeight;
    const goal = clamp((0.86 - top) / 0.62, 0, 1);
    s.open = s.open === null ? goal : damp(s.open, goal, 6, dt);
    host.current.style.setProperty('--open', s.open.toFixed(3)); // the shadow on the page is a picture under the canvas
    s.x = damp(s.x, s.tx, 3, dt);
    s.y = damp(s.y, s.ty, 3, dt);
    const [rx, ry] = EXPLODED.rot;
    body.current.rotation.set(rad(rx + s.y * 2.5), rad(ry + s.x * 5 + (1 - s.open) * 16), 0);

    Object.entries(EXPLODED.layers).forEach(([id, { open, shut }], i) => {
      const layer = layers.current[id];
      if (!layer) return;
      const t = ease(clamp(s.open * 1.3 - Math.abs(i - 1.5) * 0.06, 0, 1));
      const on = !picked || LAYER_OF[picked] === id;
      layer.group.position.set(lerp(shut[0], open[0], t), lerp(shut[1], open[1], t), lerp(shut[2], open[2], t));
      layer.fade.value = damp(layer.fade.value, on ? 1 : 0, 9, dt);
      layer.line.opacity = 1 - layer.fade.value;
      layer.line.visible = layer.line.opacity > 0.01;
    });

    Object.entries(ROOFS).forEach(([id, { of, at, half }]) => {
      const layer = layers.current[id];
      const above = layers.current[of];
      if (!layer || (of && !above)) return;
      const { group: here, roof } = layer;
      const from = here.position;
      const to = above?.group.position ?? from;
      here.updateWorldMatrix(true, false);
      roof.under.value.multiplyMatrices(camera.matrixWorldInverse, here.matrixWorld).invert();
      roof.box.value.set(to.x + at[0] - from.x, to.z + at[2] - from.z, ...half);
      roof.height.value = to.y + at[1] - from.y;
    });
  });

  return (
    <group ref={body} position={EXPLODED.pos} scale={EXPLODED.scale}>
      {Object.keys(EXPLODED.layers).map((id) => (
        <Layer key={id} id={id} nodes={nodes} register={register} />
      ))}
    </group>
  );
}

function Camera() {
  const camera = useThree((s) => s.camera);
  useEffect(() => {
    const z = cameraDistance(EXPLODED.view);
    camera.fov = FOV;
    camera.aspect = EXPLODED.view[0] / EXPLODED.view[1];
    camera.near = z * 0.5;
    camera.far = z * 1.6;
    camera.position.set(0, 0, z);
    camera.updateProjectionMatrix();
  }, [camera]);
  return null;
}

export default function Exploded({ host, visible, picked, onReady }) {
  return (
    <div className="skills__canvas" aria-hidden="true">
      <Canvas
        dpr={[1, 1.75]}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance', toneMapping: NeutralToneMapping }}
        shadows="percentage"
        camera={{ manual: true, fov: FOV }}
        frameloop={visible ? 'always' : 'never'}
        resize={{ scroll: false, debounce: 80 }}
        style={{ pointerEvents: 'none' }}
      >
        <Camera />
        <Studio set="exploded" />
        <Machine host={host} picked={picked} />
        <Ready onReady={onReady} />
      </Canvas>
    </div>
  );
}
