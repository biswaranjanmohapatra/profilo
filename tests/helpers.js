import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { crc32, inflateRawSync } from 'node:zlib';

const root = new URL('../', import.meta.url);
export const pathOf = (file) => fileURLToPath(new URL(file.replace(/^\//, ''), root));
export const publicFile = (url) => pathOf(`public/${decodeURI(url).replace(/^\//, '')}`);
export const isThere = (url) => existsSync(publicFile(url));
export const bytes = (file) => readFileSync(pathOf(file));

/** Reads a ZIP the way an unpacking program does, through its central directory, and checks every CRC. */
export function readZip(zip) {
  const end = zip.lastIndexOf(Buffer.from('PK\x05\x06', 'latin1'));
  if (end < 0) throw new Error('Not a ZIP file');
  const files = new Map();
  let at = zip.readUInt32LE(end + 16);
  for (let i = 0; i < zip.readUInt16LE(end + 10); i += 1) {
    if (zip.toString('latin1', at, at + 4) !== 'PK\x01\x02') throw new Error('Broken central directory');
    const [crc, packed, size] = [16, 20, 24].map((o) => zip.readUInt32LE(at + o));
    const [nameLength, extraLength, commentLength] = [28, 30, 32].map((o) => zip.readUInt16LE(at + o));
    const name = zip.toString('utf8', at + 46, at + 46 + nameLength);
    const local = zip.readUInt32LE(at + 42);
    const from = local + 30 + zip.readUInt16LE(local + 26) + zip.readUInt16LE(local + 28);
    const data = inflateRawSync(zip.subarray(from, from + packed));
    if (data.length !== size || crc32(data) !== crc) throw new Error(`${name} is damaged`);
    files.set(name, data);
    at += 46 + nameLength + extraLength + commentLength;
  }
  return files;
}
