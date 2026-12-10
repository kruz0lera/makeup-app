// Малює PNG-іконки застосунку (око на теплому тлі) без зовнішніх бібліотек.
import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const BG = hex('#efe4dc'), WHITE = hex('#fffaf7'), LINE = hex('#4a3428'), IRIS = hex('#7f97a3'), PUPIL = hex('#2b2220'), LID = hex('#d8b2a0');

function draw(size) {
  const px = Buffer.alloc(size * size * 3);
  const S = 4; // суперсемплінг
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const acc = [0, 0, 0];
    for (let sy = 0; sy < S; sy++) for (let sx = 0; sx < S; sx++) {
      const u = ((x + (sx + 0.5) / S) / size) * 2 - 1; // -1..1
      const v = ((y + (sy + 0.5) / S) / size) * 2 - 1;
      const c = color(u, v);
      acc[0] += c[0]; acc[1] += c[1]; acc[2] += c[2];
    }
    const o = (y * size + x) * 3;
    for (let k = 0; k < 3; k++) px[o + k] = Math.round(acc[k] / (S * S));
  }
  return png(size, px);
}

function color(u, v) {
  // мигдалеподібне око: верх і низ — параболи
  const top = 0.08 - 0.5 * (1 - u * u / 0.42);
  const bot = 0.08 + 0.3 * (1 - u * u / 0.42);
  const inEye = Math.abs(u) < 0.648 && v > top && v < bot;
  const lid = Math.abs(u) < 0.7 && v > top - 0.22 && v < top && v < 0.05;
  const d = Math.hypot(u, v - 0.02);
  if (inEye) {
    if (d < 0.11) return PUPIL;
    if (d < 0.26) return IRIS;
    if (v - top < 0.045) return LINE;
    return WHITE;
  }
  if (lid) return LID;
  return BG;
}

function png(size, rgb) {
  const raw = Buffer.alloc((size * 3 + 1) * size);
  for (let y = 0; y < size; y++) rgb.copy(raw, y * (size * 3 + 1) + 1, y * size * 3, (y + 1) * size * 3);
  const crcT = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
  const crc = (b) => { let c = -1; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
  const chunk = (type, data) => {
    const t = Buffer.concat([Buffer.from(type), data]);
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
    const c = Buffer.alloc(4); c.writeUInt32BE(crc(t));
    return Buffer.concat([len, t, c]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4); ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

for (const [name, size] of [['icon-192.png', 192], ['icon-512.png', 512], ['apple-touch-icon.png', 180]])
  writeFileSync(new URL(`../public/${name}`, import.meta.url), draw(size));
console.log('іконки збережено в public/');
