// AGAR — composed views shared by the catalogue dialog and the poster page.
import { compose, drawEl, plates, makePaper, grain, INK } from './agar.js';

const INKC = '#2a292b';

// One specimen and a magnified crop of it, joined by an arrow.
export function detailView(cv, el, seed, o = {}) {
  const W = o.w || 1500, H = o.h || 760;
  cv.width = W; cv.height = H;
  const cx = cv.getContext('2d');
  if (o.paper !== false) cx.drawImage(makePaper(W, H, seed & 0xffff), 0, 0);
  const sz = Math.min(H - 80, W * 0.42), x0 = W * 0.06, y0 = (H - sz) / 2;
  cx.globalCompositeOperation = 'multiply';
  drawEl(cx, el, x0, y0, sz);
  // pick the crop with the most ink near the middle
  const N = el.N, c = Math.round(N * 0.34);
  let best = [N / 2 - c / 2, N / 2 - c / 2], bestScore = -1;
  for (let k = 0; k < 40; k++) {
    const cx0 = Math.floor(N * 0.15 + ((k * 7919) % 97) / 97 * (N * 0.7 - c)), cy0 = Math.floor(N * 0.15 + ((k * 104729) % 89) / 89 * (N * 0.7 - c));
    const seen = new Set(); let ink = 0;
    for (let y = cy0; y < cy0 + c; y++) for (let x = cx0; x < cx0 + c; x++) { const v = el.g[y * N + x]; if (v >= 0) { ink++; seen.add(v); } }
    const score = ink / (c * c) + seen.size * 0.12;
    if (score > bestScore) { bestScore = score; best = [cx0, cy0]; }
  }
  const zs = Math.min(H - 80, W * 0.4), zx = W - zs - W * 0.06, zy = (H - zs) / 2;
  const src = compose(el);
  cx.imageSmoothingEnabled = false;
  cx.drawImage(src, best[0], best[1], c, c, zx, zy, zs, zs);
  cx.globalCompositeOperation = 'source-over';
  cx.strokeStyle = INKC; cx.lineWidth = 2;
  cx.strokeRect(zx, zy, zs, zs);
  // arrow from the shape to the crop
  const ay = H / 2, ax0 = x0 + sz + 20, ax1 = zx - 22;
  cx.beginPath(); cx.moveTo(ax0, ay); cx.lineTo(ax1, ay); cx.stroke();
  cx.beginPath(); cx.moveTo(ax1 + 10, ay); cx.lineTo(ax1 - 4, ay - 6); cx.lineTo(ax1 - 4, ay + 6); cx.closePath(); cx.fillStyle = INKC; cx.fill();
  if (o.grain !== false) grain(cx, W, H, 0.55);
}

// The specimen = its plates, fanned out left to right (ink order).
export function platesView(cv, el, seed, o = {}) {
  const W = o.w || 1500, H = o.h || 760;
  cv.width = W; cv.height = H;
  const cx = cv.getContext('2d');
  if (o.paper !== false) cx.drawImage(makePaper(W, H, seed & 0xffff), 0, 0);
  const ps = plates(el), sz = Math.min(H - 100, W * 0.36), y0 = (H - sz) / 2;
  cx.globalCompositeOperation = 'multiply';
  drawEl(cx, el, W * 0.04, y0, sz);
  const fanX = W * 0.04 + sz + W * 0.07, fanW = W - fanX - W * 0.03 - sz;
  const step = ps.length > 1 ? fanW / (ps.length - 1) : 0;
  // black plate first so the fan reads like the reference: key, then colours
  const order = [...ps.filter((k) => k === 0), ...ps.filter((k) => k !== 0)];
  order.forEach((ink, i) => drawEl(cx, el, fanX + i * step, y0, sz, { only: ink }));
  cx.globalCompositeOperation = 'source-over';
  cx.fillStyle = INKC;
  const ex = W * 0.04 + sz + W * 0.035, ey = H / 2;
  cx.fillRect(ex - 18, ey - 8, 36, 3); cx.fillRect(ex - 18, ey + 5, 36, 3);
  cx.font = '15px "Space Grotesk", sans-serif'; cx.textAlign = 'center';
  order.forEach((ink, i) => {
    const x = fanX + i * step + sz / 2;
    cx.fillStyle = INK[ink];
    cx.fillRect(x - 5, y0 + sz + 26, 10, 10);
  });
  if (o.grain !== false) grain(cx, W, H, 0.55);
}
