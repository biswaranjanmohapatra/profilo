import { useMemo } from 'react';
import { useTexture } from '@react-three/drei';
import { AlwaysStencilFunc, LinearFilter, LinearMipmapLinearFilter, MeshPhysicalMaterial, MeshStandardMaterial, ReplaceStencilOp, SRGBColorSpace } from 'three';
import { KEY_CODES } from './keyboard.js';

/*
 * Materials of the machine. Values mirror design/3d/build.py, where it was modelled and rendered.
 * z0 = where the part sits front to back, needed for the shade the open lid throws.
 */
const RECIPES = {
  alu: { color: '#43464d', metalness: 1, roughness: 0.32 },
  deck: { color: '#43464d', metalness: 1, roughness: 0.36, z0: 0 },
  pad: { color: '#43464d', metalness: 1, roughness: 0.34, z0: 0.672 },
  well: { color: '#0b0c0e', roughness: 0.7, z0: -0.3 },
  glass: { color: '#050506', roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.12 },
  rubber: { color: '#101113', roughness: 0.8 },
  scissor: { color: '#26282d', roughness: 0.45 },
  logo: { color: '#aeb4bb', metalness: 1, roughness: 0.12 },
  chip: { color: '#121316', roughness: 0.42 },
  pcb: { color: '#0d1f6b', metalness: 0.1, roughness: 0.45 },
  die: { color: '#9aa3ad', metalness: 1, roughness: 0.1 },
  gold: { color: '#d9a441', metalness: 1, roughness: 0.28 },
  copper: { color: '#c4703f', metalness: 1, roughness: 0.26 },
  cell: { color: '#17181b', roughness: 0.36 },
  label: { color: '#e8eaec', roughness: 0.6 },
  keys: { roughness: 0.52, z0: -0.3, map: 'keys', pressed: true },
  lift: { roughness: 0.42, map: 'caps' },
  screen: { color: '#000', roughness: 0.14, emissive: '#fff', envMapIntensity: 0.6, display: true },
};

function prepare(texture) {
  texture.flipY = false; // glTF texture coordinates start at the top left
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

/** Adds the behaviour the standard material lacks: key travel, shade of the lid, dissolving into a drawing. */
function tune(material, { z0, press, lid, fade, roof }) {
  const travels = Boolean(press);
  const shaded = lid && z0 !== undefined;
  const mapped = Boolean(material.map);
  material.onBeforeCompile = (shader) => {
    if (mapped) {
      // small legends turn grey when averaged down; a sharper level keeps them black
      shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', 'vec4 sampledDiffuseColor = texture2D(map, vMapUv, -1.0);\ndiffuseColor *= sampledDiffuseColor;');
    }
    if (travels) {
      shader.uniforms.uPress = { value: press };
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>\nattribute float _key;\nuniform float uPress[${KEY_CODES.length}];`)
        .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.y -= uPress[int(_key + 0.5)] * 0.03;');
    }
    if (shaded) {
      // image based light knows nothing about the lid standing in its way
      shader.uniforms.uZ0 = { value: z0 };
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying float vDepth;\nuniform float uZ0;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvDepth = position.z + uZ0;');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying float vDepth;')
        .replace(
          '#include <aomap_fragment>',
          `#include <aomap_fragment>
          float lidLight = mix(0.1, 1.0, smoothstep(-1.15, 1.0, vDepth));
          reflectedLight.indirectSpecular *= lidLight;
          reflectedLight.indirectDiffuse *= lidLight;
          reflectedLight.directSpecular *= mix(1.0, lidLight, 0.65);`,
        );
    }
    if (roof) {
      // nor about the layer hanging above this one: where the mirrored view or the surface points at
      // that layer, no light arrives, only a little of the blue sheet
      Object.assign(shader.uniforms, { uUnder: roof.under, uRoof: roof.box, uRoofY: roof.height });
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
          uniform mat4 uUnder;
          uniform vec4 uRoof;
          uniform float uRoofY;
          float covered(vec3 position, vec3 direction, float blur) {
            vec3 from = (uUnder * vec4(position, 1.0)).xyz;
            vec3 ray = normalize((uUnder * vec4(direction, 0.0)).xyz);
            float reach = (uRoofY - from.y) / max(ray.y, 0.05);
            vec2 outside = abs(from.xz + ray.xz * reach - uRoof.xy) - uRoof.zw;
            float soft = 0.03 + blur * reach;
            return step(0.0, ray.y) * (1.0 - smoothstep(-soft, soft, max(outside.x, outside.y)));
          }`,
        )
        .replace(
          '#include <aomap_fragment>',
          `#include <aomap_fragment>
          float mirrored = covered(-vViewPosition, reflect(-normalize(vViewPosition), normal), roughnessFactor * 0.5);
          float beneath = covered(-vViewPosition, normal, 0.9);
          reflectedLight.directSpecular *= 1.0 - 0.97 * mirrored;
          reflectedLight.indirectSpecular *= 1.0 - 0.9 * mirrored;
          reflectedLight.indirectSpecular += vec3(0.001, 0.004, 0.04) * mirrored;
          reflectedLight.directDiffuse *= 1.0 - 0.75 * beneath;
          reflectedLight.indirectDiffuse *= 1.0 - 0.75 * beneath;`,
        );
    }
    if (fade) {
      shader.uniforms.uFade = fade;
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform float uFade;')
        .replace(
          '#include <clipping_planes_fragment>',
          `#include <clipping_planes_fragment>
          if (uFade < 0.999 && fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) >= uFade) discard;`,
        );
    }
  };
  material.customProgramCacheKey = () => `machine-${mapped}-${travels}-${shaded}-${Boolean(fade)}-${Boolean(roof)}`;
  return material;
}

/**
 * Returns `get(name)`, which builds each material once.
 * press: Float32Array, one entry per key (0 up, 1 down); the vertex shader moves each key by its own
 *        entry, so 78 keys stay a single draw call.
 * lid:   whether an open lid shades the back of the keyboard.
 * fade:  uniform { value: 0..1 }; at 0 the part has dissolved and only its line drawing remains.
 * roof:  uniforms { under, box, height } of the layer hanging above this one, see Exploded.jsx.
 */
export function useMachineMaterials({ press, lid = true, fade, roof } = {}) {
  const [keys, caps] = useTexture(['/textures/keys.webp', '/textures/keycaps.webp'], (t) => t.forEach(prepare));
  return useMemo(() => {
    const made = new Map();
    return (name) => {
      if (made.has(name)) return made.get(name);
      const { z0, map, pressed, display, ...params } = RECIPES[name];
      if (map) params.map = map === 'keys' ? keys : caps;
      if (name === 'lift' && lid) Object.assign(params, { color: '#d8d6d2', envMapIntensity: 0.16 }); // these float in front of the lights
      const Material = params.clearcoat || display ? MeshPhysicalMaterial : MeshStandardMaterial;
      const material = tune(new Material(params), { z0, press: pressed ? press : null, lid, fade, roof });
      if (display) {
        // the display lies a hair above its glass; the offset keeps the two apart at every distance
        material.polygonOffset = true;
        material.polygonOffsetFactor = -4;
        material.polygonOffsetUnits = -16;
        // marks the visible part of the display, so lettering behind it can be drawn only there
        material.stencilWrite = true;
        material.stencilRef = 1;
        material.stencilFunc = AlwaysStencilFunc;
        material.stencilZPass = ReplaceStencilOp;
      }
      made.set(name, material);
      return material;
    };
  }, [keys, caps, press, lid, fade, roof]);
}

/** Settings for any picture shown on one of the displays. Pictures that never change also get smaller copies, for a display seen at an angle. */
export function asDisplay(texture, still = false) {
  texture.flipY = false;
  texture.colorSpace = SRGBColorSpace;
  texture.generateMipmaps = still;
  texture.minFilter = still ? LinearMipmapLinearFilter : LinearFilter;
  texture.anisotropy = still ? 8 : 1;
  return texture;
}
