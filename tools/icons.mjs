// Writes the favicons from the engine itself.
//   node tools/icons.mjs
// Outputs: assets/icon.svg, assets/icon-32.png, assets/icon-180.png
// PNGs are encoded here with node:zlib, so there are no dependencies.
import { writeFileSync, mkdirSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { generate, toSVG, INK } from '../agar.js';

const OUT = new URL('../assets/', import.meta.url);
mkdirSync(OUT, { recursive: true });
const ICON = { seed: 303, kind: 'star', style: 'bands', register: 0 }; // yellow-and-black star with a green core
const RGB = INK.map((h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16)));
const PAPER = [235, 233, 225];
const ORDER = [1, 3, 2, 4, 0, 5];

function png(w, h, d) {
  const crcT = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc = (buf) => { let c = 0xffffffff; for (const b of buf) c = crcT[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const chunk = (type, data) => {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
    const td = Buffer.concat([Buffer.from(type), data]), c = Buffer.alloc(4); c.writeUInt32BE(crc(td));
    return Buffer.concat([len, td, c]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6;
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) d.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

// draw a specimen of n cells at cell size s, offset (ox, oy), into an RGBA buffer
function icon(size, n, s, paper) {
  const d = Buffer.alloc(size * size * 4), el = generate(ICON.seed, { ...ICON, N: n });
  if (paper) for (let i = 0; i < size * size; i++) { d[i * 4] = PAPER[0]; d[i * 4 + 1] = PAPER[1]; d[i * 4 + 2] = PAPER[2]; d[i * 4 + 3] = 255; }
  const o = Math.floor((size - n * s) / 2);
  for (const ink of ORDER) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    if (el.g[y * n + x] !== ink) continue;
    for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) {
      const p = ((o + y * s + j) * size + o + x * s + i) * 4;
      d[p] = RGB[ink][0]; d[p + 1] = RGB[ink][1]; d[p + 2] = RGB[ink][2]; d[p + 3] = 255;
    }
  }
  return png(size, size, d);
}

writeFileSync(new URL('icon-32.png', OUT), icon(32, 32, 1, false));
writeFileSync(new URL('icon-180.png', OUT), icon(180, 40, 4, true));
writeFileSync(new URL('icon.svg', OUT), toSVG(generate(ICON.seed, { ...ICON, N: 48 }), 1).replace('width="48" height="48"', 'width="32" height="32"'));
console.log('wrote assets/icon.svg, icon-32.png, icon-180.png');
