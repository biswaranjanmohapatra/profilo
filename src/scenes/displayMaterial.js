import { DataTexture, MeshPhysicalMaterial, SRGBColorSpace } from 'three';

const blank = new DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1);
blank.colorSpace = SRGBColorSpace;
blank.needsUpdate = true;

/**
 * A lit display that can hold two pictures and wipe from one to the other, top to bottom.
 * Screenshots keep their own colours, so tone mapping is off.
 */
export function createDisplay() {
  const uniforms = { uNext: { value: blank }, uMix: { value: 0 } };
  const material = new MeshPhysicalMaterial({ color: '#000', emissive: '#fff', emissiveMap: blank, roughness: 0.16, specularIntensity: 0.3, envMapIntensity: 0.8, toneMapped: false });
  material.polygonOffset = true;
  material.polygonOffsetFactor = -4;
  material.polygonOffsetUnits = -16;
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform sampler2D uNext;\nuniform float uMix;')
      .replace(
        '#include <emissivemap_fragment>',
        `vec3 showing = texture2D(emissiveMap, vEmissiveMapUv).rgb;
        vec3 coming = texture2D(uNext, vEmissiveMapUv).rgb;
        totalEmissiveRadiance *= mix(showing, coming, step(vEmissiveMapUv.y, uMix));`,
      );
  };
  material.customProgramCacheKey = () => 'display';

  let current = null;
  return {
    material,
    /** Shows a picture: at once the first time, with a wipe afterwards. */
    show(texture) {
      if (texture === current) return;
      if (current === null) {
        material.emissiveMap = texture;
        uniforms.uMix.value = 0;
      } else {
        if (uniforms.uMix.value > 0.5) material.emissiveMap = uniforms.uNext.value;
        uniforms.uNext.value = texture;
        uniforms.uMix.value = 0.0001;
      }
      current = texture;
    },
    /** Moves the wipe along; true while it is running. */
    advance(dt) {
      const m = uniforms.uMix.value;
      if (m <= 0) return false;
      if (m >= 1) {
        material.emissiveMap = uniforms.uNext.value;
        uniforms.uMix.value = 0;
        return false;
      }
      uniforms.uMix.value = Math.min(1, m + dt / 0.55);
      return true;
    },
  };
}
