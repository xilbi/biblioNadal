// Six themed sorting compartments, part of the workshop machinery
import { Ctx, INK, fs, circle, ellipse, rr, vgrad, hgrad, rgrad, star, brushTexture, SERIF, makeCanvas, heart } from './utils';
import { drawObject } from './objects';
import { CATS, CatId } from './data';

export const BOX_W = 170, BOX_H = 195, BOX_Y = 690;
export const BOX_X0 = 440, BOX_GAP = 22;
export function boxX(i: number) { return BOX_X0 + i * (BOX_W + BOX_GAP); }
const PAD_T = 70, PAD = 14;

function mouth(c: Ctx, x: number, y: number, w: number, h: number) {
  rr(c, x, y, w, h, 8); fs(c, vgrad(c, y, y + h, [[0, '#120806'], [1, '#3a2014']]), 2.4);
}

function plate(c: Ctx, label: string, num: number, bg: string, fg: string, y = 150) {
  rr(c, 22, y, 126, 30, 6); fs(c, bg, 2.2);
  c.fillStyle = fg; c.font = `bold 17px ${SERIF}`; c.textAlign = 'center'; c.textBaseline = 'middle';
  let s = 17; while (c.measureText(label).width > 100 && s > 11) { s--; c.font = `bold ${s}px ${SERIF}`; }
  c.fillText(label, 92, y + 15.5);
  circle(c, 34, y + 15, 9); fs(c, fg, 1.4); c.fillStyle = bg; c.font = `bold 12px ${SERIF}`; c.fillText(String(num), 34, y + 16);
}

function medallion(c: Ctx, x: number, y: number, cat: CatId) {
  const C = CATS.find(k => k.id === cat)!;
  circle(c, x, y, 19); fs(c, rgrad(c, x - 4, y - 4, 2, 20, [[0, '#fff6d8'], [1, '#e8d2a0']]), 2.4);
  circle(c, x, y, 15); c.lineWidth = 2; c.strokeStyle = C.color; c.stroke();
  c.save(); c.translate(x, y); drawObject(c, C.symbol, 24, 0.5); c.restore();
}

const ART: Record<CatId, (c: Ctx, label: string, n: number) => void> = {
  kids(c, label, n) {
    // storybook house
    c.beginPath(); c.rect(8, 44, 154, 148); fs(c, vgrad(c, 44, 192, [[0, '#cfe6f7'], [1, '#9cc6e6']]), 2.6);
    c.save(); c.beginPath(); c.rect(8, 44, 154, 148); c.clip(); brushTexture(c, 8, 44, 154, 148, 101, 1.4);
    c.strokeStyle = '#7a4a2a'; c.lineWidth = 5; c.beginPath(); c.moveTo(8, 100); c.lineTo(162, 100); c.moveTo(48, 44); c.lineTo(48, 192); c.moveTo(122, 44); c.lineTo(122, 192); c.stroke();
    c.restore();
    // roof
    c.beginPath(); c.moveTo(-6, 50); c.lineTo(85, -34); c.lineTo(176, 50); c.closePath(); fs(c, vgrad(c, -34, 50, [[0, '#e0543a'], [1, '#a8302a']]), 2.8);
    c.save(); c.clip(); c.strokeStyle = 'rgba(80,20,10,.35)'; c.lineWidth = 2; for (let y = -20; y < 50; y += 12) { for (let x = -10; x < 180; x += 16) { c.beginPath(); c.arc(x + ((y / 12) % 2) * 8, y, 8, 0, Math.PI); c.stroke(); } } c.restore();
    // snow on roof
    c.beginPath(); c.moveTo(-6, 50); c.lineTo(85, -34); c.lineTo(176, 50); c.lineTo(168, 54); c.quadraticCurveTo(140, 40, 85, -22); c.quadraticCurveTo(30, 40, 2, 54); c.closePath(); fs(c, '#ffffff', 1.6);
    // chimney
    c.beginPath(); c.rect(124, -14, 18, 30); fs(c, '#8a3a2a', 2);
    // drop opening (round attic window)
    circle(c, 85, 16, 25); fs(c, '#e8c25a', 2.4); circle(c, 85, 16, 20); fs(c, '#140a06', 2);
    // windows with animals
    rr(c, 18, 58, 26, 30, 12); fs(c, '#ffe08a', 2);
    c.save(); c.translate(31, 80); ellipse(c, -4, -14, 3, 8); fs(c, '#fff', 1.2); ellipse(c, 4, -14, 3, 8); fs(c, '#fff', 1.2); circle(c, 0, -3, 7); fs(c, '#fff', 1.4); circle(c, -2.5, -4, 1); c.fillStyle = INK; c.fill(); circle(c, 2.5, -4, 1); c.fill(); c.restore();
    rr(c, 126, 58, 26, 30, 12); fs(c, '#ffe08a', 2);
    c.save(); c.translate(139, 80); circle(c, -6, -10, 3.5); fs(c, '#a8693a', 1.2); circle(c, 6, -10, 3.5); fs(c, '#a8693a', 1.2); circle(c, 0, -4, 8); fs(c, '#a8693a', 1.4); ellipse(c, 0, -1, 3.5, 2.6); fs(c, '#e2b98a', 1); circle(c, -3, -6, 1); c.fillStyle = INK; c.fill(); circle(c, 3, -6, 1); c.fill(); c.restore();
    // door
    c.beginPath(); c.moveTo(66, 146); c.lineTo(66, 120); c.arc(85, 120, 19, Math.PI, 0); c.lineTo(104, 146); fs(c, '#7a4a2a', 2.2);
    circle(c, 98, 132, 2.4); c.fillStyle = '#e8c25a'; c.fill();
    // stars
    [[60, 70], [110, 66], [22, 120], [148, 118]].forEach(([x, y]) => { star(c, x, y, 7, 3); fs(c, '#f4cf55', 1.2); });
    plate(c, label, n, '#1f4f7a', '#fff4d8', 156);
    medallion(c, 85, 102, 'kids');
  },
  manga(c, label, n) {
    // torii-like frame
    c.beginPath(); c.rect(14, -18, 10, 70); fs(c, '#c62f2a', 2); c.beginPath(); c.rect(146, -18, 10, 70); fs(c, '#c62f2a', 2);
    c.beginPath(); c.moveTo(-4, -26); c.quadraticCurveTo(85, -12, 174, -26); c.lineTo(170, -16); c.quadraticCurveTo(85, -2, 0, -16); c.closePath(); fs(c, '#1e1416', 2.4);
    c.beginPath(); c.rect(8, -6, 154, 9); fs(c, '#c62f2a', 2);
    // lacquer box
    rr(c, 4, 32, 162, 160, 6); fs(c, vgrad(c, 32, 192, [[0, '#d63a30'], [1, '#8a1a16']]), 2.8);
    c.save(); rr(c, 4, 32, 162, 160, 6); c.clip(); brushTexture(c, 4, 32, 162, 160, 202, 1.2);
    c.fillStyle = '#1e1416'; c.fillRect(4, 32, 162, 30); c.fillRect(4, 178, 162, 14);
    // sun circle & waves
    circle(c, 120, 108, 30); c.fillStyle = '#f6ecd4'; c.fill(); circle(c, 120, 108, 20); c.fillStyle = '#c62f2a'; c.fill();
    c.strokeStyle = '#f6ecd4'; c.lineWidth = 2.4; for (let i = 0; i < 4; i++) { c.beginPath(); for (let x = 4; x < 170; x += 20) c.arc(x + 10, 150 + i * 0, 10, Math.PI, 0); c.stroke(); break; }
    c.restore();
    // gold corners
    [[4, 32], [166, 32], [4, 192], [166, 192]].forEach(([x, y]) => { c.beginPath(); c.moveTo(x, y); c.lineTo(x + (x < 80 ? 18 : -18), y); c.lineTo(x, y + (y < 100 ? 18 : -18)); c.closePath(); fs(c, '#e0b84a', 1.6); });
    // cherry blossoms
    [[26, 84], [44, 100], [30, 118], [148, 70]].forEach(([x, y]) => { for (let i = 0; i < 5; i++) { const a = i * 1.2566; circle(c, x + Math.cos(a) * 4, y + Math.sin(a) * 4, 3.2); c.fillStyle = '#f7c6d6'; c.fill(); } circle(c, x, y, 1.8); c.fillStyle = '#e0b84a'; c.fill(); });
    c.strokeStyle = '#1e1416'; c.lineWidth = 2; c.beginPath(); c.moveTo(14, 130); c.quadraticCurveTo(40, 96, 60, 80); c.stroke();
    mouth(c, 22, 38, 126, 20);
    plate(c, label, n, '#1e1416', '#f6d27a', 150);
    medallion(c, 70, 104, 'manga');
  },
  comics(c, label, n) {
    rr(c, 4, 30, 162, 162, 4); fs(c, '#f6d23a', 3.2);
    c.save(); rr(c, 4, 30, 162, 162, 4); c.clip();
    c.fillStyle = 'rgba(230,80,40,.5)'; for (let y = 36; y < 192; y += 9) for (let x = 6 + ((y / 9) % 2) * 4.5; x < 168; x += 9) { circle(c, x, y, 1.9); c.fill(); }
    // panels
    c.beginPath(); c.rect(12, 66, 64, 70); fs(c, '#5ac8e8', 3); c.beginPath(); c.rect(84, 66, 74, 70); fs(c, '#f2f2f2', 3);
    c.restore();
    // speed lines in panel
    c.strokeStyle = '#1e5a8a'; c.lineWidth = 1.5; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(44, 101); c.lineTo(44 + Math.cos(i * 0.9) * 40, 101 + Math.sin(i * 0.9) * 40); c.stroke(); }
    c.save(); c.beginPath(); c.rect(84, 66, 74, 70); c.clip(); c.translate(121, 100); drawObject(c, 'boom', 66, 0); c.restore();
    c.save(); c.translate(44, 100); drawObject(c, 'heromask', 50, 0); c.restore();
    mouth(c, 16, 38, 138, 20);
    // zig-zag top trim
    c.beginPath(); c.moveTo(0, 30); for (let x = 0; x <= 170; x += 10) c.lineTo(x, (x / 10) % 2 ? 22 : 30); c.lineTo(170, 30); c.closePath(); fs(c, '#e8402a', 2);
    // speech bubble sign above
    c.save(); c.translate(132, -6); c.rotate(0.12); drawObject(c, 'bubble', 56, 0); c.restore();
    plate(c, label, n, '#1e1e2a', '#ffe23a', 150);
  },
  fiction(c, label, n) {
    // open domed lid behind
    c.beginPath(); c.moveTo(10, 46); c.lineTo(18, -18); c.quadraticCurveTo(85, -44, 152, -18); c.lineTo(160, 46); c.closePath(); fs(c, vgrad(c, -40, 46, [[0, '#6a3a20'], [1, '#3a1e10']]), 2.6);
    c.beginPath(); c.moveTo(22, 40); c.lineTo(28, -10); c.quadraticCurveTo(85, -32, 142, -10); c.lineTo(148, 40); c.closePath(); c.fillStyle = '#7a2f33'; c.fill();
    c.strokeStyle = 'rgba(240,200,120,.35)'; c.lineWidth = 1; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(34 + i * 20, -6); c.lineTo(32 + i * 20, 36); c.stroke(); }
    // chest body
    rr(c, 4, 40, 162, 152, 8); fs(c, vgrad(c, 40, 192, [[0, '#8a5230'], [1, '#5a301a']]), 2.8);
    c.save(); rr(c, 4, 40, 162, 152, 8); c.clip(); brushTexture(c, 4, 40, 162, 152, 303, 1.6, 'rgba(255,220,170,.07)', 'rgba(30,10,0,.12)', 30);
    c.strokeStyle = 'rgba(40,20,8,.6)'; c.lineWidth = 2; for (let y = 76; y < 190; y += 34) { c.beginPath(); c.moveTo(4, y); c.lineTo(166, y); c.stroke(); }
    c.restore();
    // brass straps & corners
    [30, 128].forEach(x => { c.beginPath(); c.rect(x, 40, 12, 152); fs(c, hgrad(c, x, x + 12, [[0, '#a87a2a'], [0.5, '#f0cf70'], [1, '#a87a2a']]), 1.8); for (let y = 52; y < 190; y += 26) { circle(c, x + 6, y, 2); c.fillStyle = '#5a3a1a'; c.fill(); } });
    [[4, 40], [166, 40], [4, 192], [166, 192]].forEach(([x, y]) => { c.beginPath(); c.moveTo(x, y); c.lineTo(x + (x < 80 ? 20 : -20), y); c.lineTo(x, y + (y < 100 ? 20 : -20)); c.closePath(); fs(c, '#e0b84a', 1.6); });
    // lock plate
    rr(c, 70, 84, 30, 38, 6); fs(c, rgrad(c, 80, 94, 2, 30, [[0, '#fbe7a1'], [1, '#a77c25']]), 2);
    circle(c, 85, 98, 4.5); c.fillStyle = INK; c.fill(); c.beginPath(); c.moveTo(83, 100); c.lineTo(81, 112); c.lineTo(89, 112); c.lineTo(87, 100); c.fill();
    mouth(c, 16, 44, 138, 18);
    // little rose and key hanging
    c.save(); c.translate(148, 66); c.rotate(0.3); drawObject(c, 'key', 30, 0); c.restore();
    c.save(); c.translate(20, 22); drawObject(c, 'rose', 30, 0); c.restore();
    plate(c, label, n, '#2a140c', '#f0cf70', 150);
  },
  science(c, label, n) {
    // cabinet
    rr(c, 4, 26, 162, 166, 6); fs(c, vgrad(c, 26, 192, [[0, '#4a3020'], [1, '#2a1a10']]), 2.8);
    c.save(); rr(c, 4, 26, 162, 166, 6); c.clip(); brushTexture(c, 4, 26, 162, 166, 404, 1.2); c.restore();
    // crown
    c.beginPath(); c.moveTo(-2, 30); c.lineTo(10, 14); c.lineTo(160, 14); c.lineTo(172, 30); c.closePath(); fs(c, '#6a4228', 2.4);
    // glass compartments with specimens
    const cells: [number, number, string][] = [[14, 64, 'fossil'], [62, 64, 'flask'], [110, 64, 'planet']];
    cells.forEach(([x, y, o]) => {
      rr(c, x, y, 46, 50, 3); fs(c, '#1a2a2a', 2);
      c.save(); c.translate(x + 23, y + 26); drawObject(c, o, 34, 0.8); c.restore();
      c.fillStyle = 'rgba(200,240,255,.14)'; c.fillRect(x, y, 46, 50); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + 8, y + 4); c.lineTo(x + 4, y + 22); c.stroke();
      c.strokeStyle = '#d9b860'; c.lineWidth = 2; c.strokeRect(x, y, 46, 50);
    });
    // drawers
    for (let i = 0; i < 4; i++) { rr(c, 14 + i * 37, 120, 32, 24, 3); fs(c, '#6a4228', 1.8); circle(c, 30 + i * 37, 132, 2.6); fs(c, '#e0b84a', 1); }
    // map pinned
    c.save(); c.translate(-6, 96); c.rotate(-0.15); c.beginPath(); c.rect(0, 0, 26, 34); fs(c, '#efd9a8', 1.6); c.strokeStyle = '#8a5a2b'; c.lineWidth = 1; c.beginPath(); c.moveTo(4, 8); c.quadraticCurveTo(14, 2, 20, 14); c.quadraticCurveTo(10, 22, 18, 30); c.stroke(); c.restore();
    mouth(c, 18, 32, 134, 24);
    // globe on top
    c.save(); c.translate(140, -6); drawObject(c, 'globe', 44, 1); c.restore();
    c.save(); c.translate(30, -2); drawObject(c, 'telescope', 36, 0); c.restore();
    plate(c, label, n, '#1d3f2a', '#f0e6c0', 152);
  },
  poetry(c, label, n) {
    rr(c, 4, 34, 162, 158, 18); fs(c, vgrad(c, 34, 192, [[0, '#f8eef4'], [1, '#e6cfe0']]), 2.8);
    c.save(); rr(c, 4, 34, 162, 158, 18); c.clip(); brushTexture(c, 4, 34, 162, 158, 505, 1.2, 'rgba(255,255,255,.12)', 'rgba(120,60,100,.07)');
    // painted floral garland
    const fl = (x: number, y: number, col: string, r = 6) => { for (let i = 0; i < 5; i++) { const a = i * 1.2566; circle(c, x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8, r * 0.6); c.fillStyle = col; c.fill(); } circle(c, x, y, r * 0.35); c.fillStyle = '#f4cf55'; c.fill(); };
    c.strokeStyle = '#5a9a5a'; c.lineWidth = 2; c.beginPath(); c.moveTo(10, 140); c.bezierCurveTo(40, 110, 60, 160, 85, 130); c.bezierCurveTo(110, 100, 130, 150, 160, 120); c.stroke();
    [[20, 132, '#e88ab0'], [50, 140, '#b48ad8'], [85, 130, '#f29bc0'], [118, 124, '#8ab0e8'], [150, 124, '#e88ab0']].forEach(([x, y, col]) => fl(x as number, y as number, col as string, 9));
    c.restore();
    rr(c, 12, 42, 146, 140, 12); c.strokeStyle = '#c9a046'; c.lineWidth = 2; c.setLineDash([6, 3]); c.stroke(); c.setLineDash([]);
    // ribbon bow on top
    c.beginPath(); c.moveTo(85, 30); c.bezierCurveTo(60, 8, 50, 30, 85, 34); fs(c, '#a8578f', 2); c.beginPath(); c.moveTo(85, 30); c.bezierCurveTo(110, 8, 120, 30, 85, 34); fs(c, '#a8578f', 2);
    circle(c, 85, 32, 5); fs(c, '#8a3a72', 1.6);
    mouth(c, 20, 44, 130, 20);
    // quill in inkwell
    c.save(); c.translate(150, 6); drawObject(c, 'ink', 30, 0); c.restore();
    c.save(); c.translate(160, -16); c.rotate(-0.2); drawObject(c, 'quill', 42, 0); c.restore();
    c.save(); c.translate(20, 14); drawObject(c, 'butterfly', 28, 0.1); c.restore();
    heart(c, 85, 102, 8); fs(c, '#e88ab0', 1.4);
    plate(c, label, n, '#572448', '#fbe6f2', 152);
    medallion(c, 85, 92, 'poetry');
  },
};

export function renderBox(cat: CatId, label: string, n: number, scale: number): HTMLCanvasElement {
  const cv = makeCanvas((BOX_W + PAD * 2) * scale, (BOX_H + PAD_T + PAD) * scale);
  const c = cv.getContext('2d')!;
  c.scale(scale, scale); c.translate(PAD, PAD_T); c.lineJoin = 'round'; c.lineCap = 'round';
  // shadow
  c.save(); c.globalAlpha = 0.3; ellipse(c, 85, 194, 92, 10); c.fillStyle = '#2a1408'; c.fill(); c.restore();
  ART[cat](c, label, n);
  return cv;
}
export const BOX_PAD = { t: PAD_T, s: PAD };
// rail / machine connector drawn behind boxes
export function drawRail(c: Ctx, offset: number) {
  const y = 676;
  c.lineCap = 'butt';
  c.lineWidth = 16; c.strokeStyle = INK; c.beginPath(); c.moveTo(BOX_X0 - 10, y); c.lineTo(boxX(5) + BOX_W + 10, y); c.stroke();
  c.lineWidth = 12; c.strokeStyle = '#b8723a'; c.stroke();
  c.lineWidth = 3; c.strokeStyle = 'rgba(255,220,170,.5)'; c.beginPath(); c.moveTo(BOX_X0 - 10, y - 3); c.lineTo(boxX(5) + BOX_W + 10, y - 3); c.stroke();
  c.lineCap = 'round';
  for (let i = 0; i <= 6; i++) {
    const x = i === 6 ? boxX(5) + BOX_W + 11 : boxX(i) - 11;
    c.save(); c.translate(x, y); c.rotate(offset / 9 * (i % 2 ? -1 : 1));
    circle(c, 0, 0, 10); fs(c, '#d9b860', 2); for (let k = 0; k < 3; k++) { c.rotate(Math.PI / 3); c.beginPath(); c.moveTo(-8, 0); c.lineTo(8, 0); c.strokeStyle = '#7a5520'; c.lineWidth = 2; c.stroke(); }
    c.restore();
  }
}
