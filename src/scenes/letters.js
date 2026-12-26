import { ShapeGeometry } from 'three';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { nameOutline } from '../data/nameOutline.js';

/* The same outlines the page uses, as flat meshes. One unit is one thousandth of a line's width. */
const PATHS = {
  'tall-1': nameOutline.tall[0].d,
  'tall-2': nameOutline.tall[1].d,
  'wide-1': nameOutline.wide[0].d,
  'wide-2': nameOutline.wide[1].d,
  'stack-1': nameOutline.stack[0].d,
  'stack-2': nameOutline.stack[1].d,
};

const loader = new SVGLoader();
const cache = new Map();

function memo(key, make) {
  if (!cache.has(key)) cache.set(key, make());
  return cache.get(key);
}

const parse = (id) => memo(`path-${id}`, () => loader.parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${PATHS[id]}"/></svg>`).paths);

export const letterFill = (id) => memo(`fill-${id}`, () => new ShapeGeometry(parse(id).flatMap((p) => p.toShapes()), 10));

export const letterEdge = (id, width) =>
  memo(`edge-${id}-${width.toFixed(2)}`, () => {
    const style = { strokeWidth: width, strokeColor: '#fff', strokeLineJoin: 'miter', strokeLineCap: 'butt', strokeMiterLimit: 4 };
    const parts = parse(id).flatMap((p) => p.subPaths.map((s) => SVGLoader.pointsToStroke(s.getPoints(10), style))).filter(Boolean);
    return mergeGeometries(parts);
  });

/** Reads which lines the page is showing right now and where, relative to `frame`. */
export function measureLetters(root, frame) {
  const read = (el) => {
    const box = el.getBoundingClientRect();
    if (!box.width) return null;
    const id = [...el.classList].find((c) => c.startsWith('letters--')).slice(9);
    return { id, left: box.left - frame.left, top: box.top - frame.top, width: box.width };
  };
  return {
    back: [...root.querySelectorAll('.hero__art > .letters')].map(read).filter(Boolean),
    front: [...root.querySelectorAll('.hero__surname .letters')].map(read).filter(Boolean),
  };
}
