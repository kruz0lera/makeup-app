// Малює PNG-іконки застосунку (око на теплому тлі) без зовнішніх бібліотек.
import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const BG = hex('#f4efe8'), INK = hex('#2f2622'), EYE = hex('#f4efe8');

// Квітка з 7 пелюстками й оком у центрі. Радіус пелюсток у полярних координатах.
const PETALS = 7, ROT = -Math.PI / 2;
const petalR = (a) => 0.3 + 0.32 * Math.pow(Math.abs(Math.cos((PETALS / 2) * (a - ROT))), 0.55);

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
  const r = Math.hypot(u, v), a = Math.atan2(v, u);
  if (r > petalR(a)) return BG;
  // око: мигдаль із зіницею
  const EW = 0.26, EH = 0.13;
  if (Math.abs(u) < EW && Math.abs(v) < EH * (1 - (u / EW) ** 2)) {
    return Math.hypot(u, v) < 0.075 ? INK : EYE;
  }
  return INK;
}

/** Той самий малюнок векторно — для favicon.svg. */
function svg() {
  const pts = [];
  for (let i = 0; i < 360; i++) {
    const a = (i / 360) * Math.PI * 2, r = petalR(a) * 30;
    pts.push(`${(32 + r * Math.cos(a)).toFixed(2)} ${(32 + r * Math.sin(a)).toFixed(2)}`);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#f4efe8"/><path d="M${pts.join(' L')} Z" fill="#2f2622"/><path d="M24.2 32 Q32 24.2 39.8 32 Q32 39.8 24.2 32 Z" fill="#f4efe8"/><circle cx="32" cy="32" r="2.3" fill="#2f2622"/></svg>
`;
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
writeFileSync(new URL('../public/favicon.svg', import.meta.url), svg());
console.log('іконки збережено в public/');
