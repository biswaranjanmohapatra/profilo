/*
 * node scripts/optimize-models.js <raw-dir>
 * Shrinks the GLB files exported by design/3d/build.py: drops unused UVs, welds, quantizes and
 * meshopt-compresses them. Node and material names are kept because the scenes look them up.
 */
import { statSync } from 'node:fs';
import { join } from 'node:path';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, meshopt, prune, quantize, reorder, weld } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';

const raw = process.argv[2];
if (!raw) throw new Error('Pass the folder that holds the raw GLB files.');
await MeshoptEncoder.ready;
await MeshoptDecoder.ready;
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });

const TEXTURED = new Set(['keys', 'lift', 'screen']);

for (const name of ['laptop', 'internals']) {
  const file = join(raw, `${name}_raw.glb`);
  const doc = await io.read(file);
  for (const mesh of doc.getRoot().listMeshes()) {
    for (const prim of mesh.listPrimitives()) {
      if (!TEXTURED.has(prim.getMaterial()?.getName())) prim.setAttribute('TEXCOORD_0', null);
      if (!prim.getAttribute('_KEY')) continue;
      if (prim.getMaterial()?.getName() !== 'keys') prim.setAttribute('_KEY', null);
    }
  }
  await doc.transform(
    dedup(),
    weld(),
    prune({ keepLeaves: true, keepAttributes: true, keepSolidTextures: true }),
    reorder({ encoder: MeshoptEncoder }),
    quantize({ pattern: /^(POSITION|NORMAL|TEXCOORD_0)$/, quantizePosition: 14, quantizeNormal: 8, quantizeTexcoord: 12 }),
    meshopt({ encoder: MeshoptEncoder, level: 'medium', pattern: /^(POSITION|NORMAL|TEXCOORD_0)$/ }),
  );
  const out = `public/models/${name}.glb`;
  await io.write(out, doc);
  const nodes = doc.getRoot().listNodes().map((n) => n.getName());
  console.log(out, `${Math.round(statSync(file).size / 1024)} KB -> ${Math.round(statSync(out).size / 1024)} KB`, nodes.length, 'nodes');
  console.log('  ', nodes.join(' '));
}
