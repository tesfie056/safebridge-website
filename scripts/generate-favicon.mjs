import { createHash } from "node:crypto";
import { deflateSync } from "node:zlib";
import { writeFileSync } from "node:fs";

function crc32(buf) {
  let c = ~0;
  for (let i = 0; i < buf.length; i += 1) {
    c ^= buf[i];
    for (let k = 0; k < 8; k += 1) {
      c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
    }
  }
  return ~c >>> 0;
}

function chunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const typeBuf = Buffer.from(type);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])));
  return Buffer.concat([length, typeBuf, data, crc]);
}

function roundedOut(x, y, size, radius) {
  const cx = x < radius ? radius : x >= size - radius ? size - 1 - radius : null;
  const cy = y < radius ? radius : y >= size - radius ? size - 1 - radius : null;
  if (cx === null || cy === null) return false;
  const dx = x - cx;
  const dy = y - cy;
  return dx * dx + dy * dy > radius * radius;
}

function pixel(x, y) {
  const navy = [12, 35, 64, 255];
  const green = [143, 206, 176, 255];
  const white = [244, 247, 245, 255];
  const clear = [0, 0, 0, 0];
  if (roundedOut(x, y, 32, 6)) return clear;
  if (y >= 21 && y <= 22 && x >= 6 && x <= 25) return white;
  if (x >= 15 && x <= 16 && y >= 14 && y <= 22) return white;
  const dx = x + 0.5 - 16;
  const dy = y + 0.5 - 22;
  const outer = (dx * dx) / 81 + (dy * dy) / 64;
  const inner = (dx * dx) / (7.2 * 7.2) + (dy * dy) / (6.2 * 6.2);
  if (y <= 22 && y >= 12 && outer <= 1 && inner >= 1) return green;
  return navy;
}

function png(size) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y += 1) {
    const row = y * (size * 4 + 1);
    raw[row] = 0;
    for (let x = 0; x < size; x += 1) {
      const [r, g, b, a] = pixel(x, y);
      const i = row + 1 + x * 4;
      raw[i] = r;
      raw[i + 1] = g;
      raw[i + 2] = b;
      raw[i + 3] = a;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([
    signature,
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

function ico(pngBuffer, size) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(1, 4);
  const entry = Buffer.alloc(16);
  entry[0] = size;
  entry[1] = size;
  entry.writeUInt16LE(1, 4);
  entry.writeUInt16LE(32, 6);
  entry.writeUInt32LE(pngBuffer.length, 8);
  entry.writeUInt32LE(22, 12);
  return Buffer.concat([header, entry, pngBuffer]);
}

const file = ico(png(32), 32);
writeFileSync(new URL("../app/favicon.ico", import.meta.url), file);
console.log(`wrote app/favicon.ico (${file.length} bytes, ${createHash("sha256").update(file).digest("hex").slice(0, 12)})`);
