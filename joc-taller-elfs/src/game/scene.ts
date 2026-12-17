// The painted workshop environment: static layers + animated machinery
import { Ctx, W, H, INK, fs, circle, ellipse, rr, vgrad, hgrad, rgrad, star, brushTexture, mulberry, SERIF, sparkle } from './utils';
import { drawObject } from './objects';

export const BELT = { x0: 235, x1: 1490, top: 520, surf: 550, front: 576, base: 544 };
export const WIN = [{ x: 352, y: 96, w: 140, h: 222 }, { x: 905, y: 96, w: 160, h: 222 }];
export const CLOCK = { x: 832, y: 112, r: 34 };
export const CHUTE = { x: 290, y0: 330, y1: 430 };
export const BASKET = { x: 1548, y: 640, w: 96 };

const PALETTE = ['#7b2f33', '#2f5a7a', '#3c6a4a', '#8a5a2a', '#5a3a6a', '#a8463a', '#2a4a5a', '#6a6a3a', '#b07a2a', '#4a2a3a', '#c9a046', '#9a3a5a'];

function windowPath(c: Ctx, w: { x: number; y: number; w: number; h: number }, keep = false) {
  const r = w.w / 2;
  if (!keep) c.beginPath();
  c.moveTo(w.x, w.y + w.h); c.lineTo(w.x, w.y + r); c.arc(w.x + r, w.y + r, r, Math.PI, 0); c.lineTo(w.x + w.w, w.y + w.h); c.closePath();
}

export function gear(c: Ctx, x: number, y: number, r: number, teeth: number, rot: number, col = '#b98a3a', dark = '#7a5520') {
  c.save(); c.translate(x, y); c.rotate(rot);
  c.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a0 = (i / teeth) * Math.PI * 2, a1 = a0 + Math.PI / teeth * 0.5, a2 = a0 + Math.PI / teeth, a3 = a2 + Math.PI / teeth * 0.5;
    c.lineTo(Math.cos(a0) * r, Math.sin(a0) * r); c.lineTo(Math.cos(a1) * (r + r * 0.18), Math.sin(a1) * (r + r * 0.18));
    c.lineTo(Math.cos(a2) * (r + r * 0.18), Math.sin(a2) * (r + r * 0.18)); c.lineTo(Math.cos(a3) * r, Math.sin(a3) * r);
  }
  c.closePath(); fs(c, rgrad(c, -r * 0.3, -r * 0.3, 1, r * 1.2, [[0, col], [1, dark]]), 2);
  circle(c, 0, 0, r * 0.62); c.strokeStyle = 'rgba(60,30,10,.5)'; c.lineWidth = 1.5; c.stroke();
  for (let i = 0; i < 4; i++) { c.save(); c.rotate(i * Math.PI / 2); c.beginPath(); c.rect(-r * 0.08, r * 0.15, r * 0.16, r * 0.45); c.fillStyle = 'rgba(60,30,10,.35)'; c.fill(); c.restore(); }
  circle(c, 0, 0, r * 0.18); fs(c, '#5a3a1a', 1.5);
  c.restore();
}

// ─────────────── STATIC WALL LAYER (windows punched out) ───────────────
export function paintWall(c: Ctx, banner: string, st: { s1: string; s2: string; s3: string; s4: string }) {
  void st;
  const R = mulberry(42);
  // wall
  c.fillStyle = vgrad(c, 0, 478, [[0, '#20403a'], [0.6, '#2f5d52'], [1, '#3a6a5c']]); c.fillRect(0, 0, W, 478);
  // wallpaper motif
  for (let y = 40, row = 0; y < 380; y += 56, row++) {
    for (let x = (row % 2) * 40; x < W; x += 80) {
      c.save(); c.translate(x, y); c.globalAlpha = 0.16;
      c.fillStyle = '#f2e2b8'; star(c, 0, 0, 7, 2.5, 4, 0); c.fill();
      c.globalAlpha = 0.12; c.fillStyle = '#c94a3a'; circle(c, 0, -14, 2.4); c.fill(); circle(c, 0, 14, 2.4); c.fill();
      c.restore();
    }
  }
  c.save(); c.beginPath(); c.rect(0, 0, W, 478); c.clip(); brushTexture(c, 0, 0, W, 478, 3, 0.9, 'rgba(255,240,200,0.05)', 'rgba(0,20,15,0.08)', 26); c.restore();

  // wainscot
  c.fillStyle = vgrad(c, 372, 478, [[0, '#7a4a2a'], [1, '#5a321c']]); c.fillRect(0, 372, W, 106);
  for (let x = 10; x < W; x += 120) { rr(c, x, 386, 104, 80, 6); c.fillStyle = 'rgba(40,20,8,.25)'; c.fill(); c.strokeStyle = 'rgba(255,220,160,.18)'; c.lineWidth = 2; c.stroke(); }
  c.fillStyle = '#c99a4a'; c.fillRect(0, 368, W, 8); c.fillStyle = 'rgba(60,30,10,.4)'; c.fillRect(0, 376, W, 3);

  // floor
  c.fillStyle = vgrad(c, 478, H, [[0, '#7a4a28'], [0.25, '#a8703e'], [1, '#c0884e']]); c.fillRect(0, 478, W, H - 478);
  c.save(); c.beginPath(); c.rect(0, 478, W, H - 478); c.clip();
  c.strokeStyle = 'rgba(60,30,10,.35)'; c.lineWidth = 2;
  for (let i = -22; i <= 22; i++) { const bx = 800 + i * 100; const tx = 800 + i * 100 * 0.45; c.beginPath(); c.moveTo(tx, 478); c.lineTo(bx, H); c.stroke(); }
  for (let i = 0; i < 70; i++) { const y = 490 + R() * 400; const x = R() * W; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 40 + R() * 30, y); c.strokeStyle = 'rgba(60,30,10,.25)'; c.stroke(); }
  brushTexture(c, 0, 478, W, H - 478, 9, 0.8, 'rgba(255,220,160,0.06)', 'rgba(60,30,10,0.07)', 40);
  c.fillStyle = vgrad(c, 478, 530, [[0, 'rgba(30,15,5,.45)'], [1, 'rgba(30,15,5,0)']]); c.fillRect(0, 478, W, 52);
  // rug (left foreground)
  ellipse(c, 230, 830, 210, 62); c.fillStyle = '#8f2a2a'; c.fill(); c.lineWidth = 6; c.strokeStyle = '#d9a43a'; c.stroke();
  ellipse(c, 230, 830, 180, 48); c.lineWidth = 2; c.strokeStyle = '#f2e2b8'; c.setLineDash([8, 6]); c.stroke(); c.setLineDash([]);
  ellipse(c, 230, 830, 120, 28); c.fillStyle = '#2f6e48'; c.fill();
  c.restore();

  // ceiling beam
  c.fillStyle = vgrad(c, 0, 30, [[0, '#4a2a16'], [1, '#6a3e22']]); c.fillRect(0, 0, W, 30);
  c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(0, 30, W, 5);
  for (let x = 40; x < W; x += 160) { circle(c, x, 15, 3); c.fillStyle = '#c99a4a'; c.fill(); }

  // ── windows: punch out then frame
  for (const w of WIN) {
    c.save(); c.globalCompositeOperation = 'destination-out'; windowPath(c, w); c.fill(); c.restore();
    // frame
    c.save(); windowPath(c, { x: w.x - 12, y: w.y - 12, w: w.w + 24, h: w.h + 18 }); windowPath(c, w, true);
    c.fillStyle = '#e9dcc0'; c.fill('evenodd'); c.lineWidth = 2.4; c.strokeStyle = INK; c.stroke(); c.restore();
    // mullions
    c.fillStyle = '#e9dcc0'; c.strokeStyle = INK; c.lineWidth = 1.6;
    c.beginPath(); c.rect(w.x + w.w / 2 - 4, w.y, 8, w.h); c.fill(); c.stroke();
    c.beginPath(); c.rect(w.x, w.y + w.h * 0.52, w.w, 8); c.fill(); c.stroke();
    // sill with snow
    rr(c, w.x - 22, w.y + w.h + 2, w.w + 44, 16, 4); fs(c, '#d9c8a4', 2);
    c.beginPath(); c.moveTo(w.x - 20, w.y + w.h + 4);
    for (let i = 0; i <= 10; i++) c.quadraticCurveTo(w.x - 20 + (w.w + 40) * (i - 0.5) / 10, w.y + w.h - 6, w.x - 20 + (w.w + 40) * i / 10, w.y + w.h + 3);
    c.closePath(); fs(c, '#ffffff', 1.4);
    // frost corners
    c.save(); windowPath(c, w); c.clip();
    c.fillStyle = rgrad(c, w.x, w.y + w.h, 0, 70, [[0, 'rgba(255,255,255,.5)'], [1, 'rgba(255,255,255,0)']]); c.fillRect(w.x, w.y, w.w, w.h);
    c.fillStyle = rgrad(c, w.x + w.w, w.y + w.h, 0, 60, [[0, 'rgba(255,255,255,.45)'], [1, 'rgba(255,255,255,0)']]); c.fillRect(w.x, w.y, w.w, w.h);
    c.restore();
  }
  // wreath on window 2
  wreath(c, WIN[1].x + WIN[1].w / 2, WIN[1].y + 34, 30);

  // ── book press machine (top-left)
  bookPress(c);
  // ── bookshelf behind librarian
  bookshelf(c, 536, 62, 232, 416, 5, 11);
  // ── small shelf right
  bookshelf(c, 1104, 150, 150, 328, 4, 23);
  // ── grandfather clock
  clockCase(c);
  // ── boiler & pipes
  machinery(c);
  // ── christmas tree
  tree(c, 1300, 478);
  // ── lamps
  [430, 1170].forEach(x => lamp(c, x));
  // ── garland
  garlandStatic(c);
  // ── banner
  bannerStatic(c, banner);
}

function wreath(c: Ctx, x: number, y: number, r: number) {
  const R = mulberry(5);
  for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2; c.save(); c.translate(x + Math.cos(a) * r, y + Math.sin(a) * r); c.rotate(a + 1); ellipse(c, 0, 0, 10, 5); fs(c, i % 2 ? '#2f6e48' : '#3d8a58', 1.2); c.restore(); }
  for (let i = 0; i < 8; i++) { const a = R() * 6.28; circle(c, x + Math.cos(a) * r, y + Math.sin(a) * r, 3); fs(c, '#d23b3b', 1); }
  c.beginPath(); c.moveTo(x, y + r); c.lineTo(x - 12, y + r + 18); c.lineTo(x - 4, y + r + 16); c.moveTo(x, y + r); c.lineTo(x + 12, y + r + 18); c.lineTo(x + 4, y + r + 16); c.lineWidth = 5; c.strokeStyle = '#c62f2a'; c.stroke();
  ellipse(c, x - 7, y + r, 8, 5); fs(c, '#c62f2a', 1.4); ellipse(c, x + 7, y + r, 8, 5); fs(c, '#c62f2a', 1.4);
}

function bookPress(c: Ctx) {
  // pipe from ceiling
  c.fillStyle = hgrad(c, 200, 236, [[0, '#8a5a2a'], [0.5, '#e0a860'], [1, '#8a5a2a']]); c.fillRect(200, 30, 36, 40); c.strokeStyle = INK; c.lineWidth = 2; c.strokeRect(200, 30, 36, 40);
  // body
  rr(c, 110, 66, 230, 200, 18); fs(c, vgrad(c, 66, 266, [[0, '#b8452e'], [1, '#7a2618']]), 3);
  c.save(); rr(c, 110, 66, 230, 200, 18); c.clip(); brushTexture(c, 110, 66, 230, 200, 21, 1.4); c.restore();
  rr(c, 122, 78, 206, 176, 12); c.lineWidth = 3; c.strokeStyle = '#e0b860'; c.stroke();
  for (let i = 0; i < 9; i++) { circle(c, 130 + i * 24, 72, 2.5); c.fillStyle = '#f0d080'; c.fill(); circle(c, 130 + i * 24, 260, 2.5); c.fill(); }
  // porthole showing stacked books
  circle(c, 182, 150, 40); fs(c, '#e0b860', 3); circle(c, 182, 150, 31); fs(c, '#2a1a14', 2);
  c.save(); circle(c, 182, 150, 31); c.clip();
  const R = mulberry(77);
  for (let i = 0; i < 7; i++) { c.fillStyle = PALETTE[Math.floor(R() * PALETTE.length)]; c.fillRect(150 + R() * 10, 120 + i * 9, 56, 8); c.fillStyle = 'rgba(255,230,160,.6)'; c.fillRect(160, 122 + i * 9, 30, 1.5); }
  c.fillStyle = 'rgba(255,240,200,.25)'; c.beginPath(); c.ellipse(170, 136, 16, 8, -0.6, 0, Math.PI * 2); c.fill();
  c.restore();
  // gauge
  circle(c, 282, 116, 20); fs(c, '#e0b860', 2.4); circle(c, 282, 116, 15); fs(c, '#f6ecd4', 1.4);
  // plaque
  rr(c, 240, 160, 76, 30, 4); fs(c, '#2a1a14', 2); c.fillStyle = '#f0d080'; c.font = `bold 13px ${SERIF}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('N° 1225', 278, 175);
  // lever
  c.lineWidth = 6; c.strokeStyle = INK; c.beginPath(); c.moveTo(330, 210); c.lineTo(362, 168); c.stroke(); c.lineWidth = 3.5; c.strokeStyle = '#9a9aa8'; c.stroke();
  circle(c, 362, 168, 8); fs(c, '#c62f2a', 2);
  // chute from machine to belt
  c.beginPath(); c.moveTo(254, 262); c.lineTo(326, 262); c.lineTo(338, 425); c.lineTo(242, 425); c.closePath(); fs(c, vgrad(c, 262, 425, [[0, '#6a3e22'], [1, '#4a2a16']]), 2.6);
  c.beginPath(); c.moveTo(262, 270); c.lineTo(318, 270); c.lineTo(326, 420); c.lineTo(254, 420); c.closePath(); c.fillStyle = '#2a1810'; c.fill();
  c.strokeStyle = '#c99a4a'; c.lineWidth = 3; c.beginPath(); c.moveTo(244, 300); c.lineTo(336, 300); c.moveTo(240, 380); c.lineTo(340, 380); c.stroke();
}

function bookshelf(c: Ctx, x: number, y: number, w: number, h: number, shelves: number, seed: number) {
  const R = mulberry(seed);
  c.fillStyle = '#3a2214'; c.fillRect(x, y, w, h);
  rr(c, x - 8, y - 14, w + 16, 18, 3); fs(c, '#6a3e22', 2.4);
  c.lineWidth = 2.4; c.strokeStyle = INK; c.strokeRect(x, y, w, h);
  c.fillStyle = '#6a3e22'; c.fillRect(x, y, 10, h); c.fillRect(x + w - 10, y, 10, h);
  const sh = h / shelves;
  for (let s = 0; s < shelves; s++) {
    const by = y + (s + 1) * sh;
    let bx = x + 12;
    while (bx < x + w - 24) {
      const bw = 9 + R() * 10, bh = sh * (0.6 + R() * 0.3);
      if (R() < 0.08 && s > 0) {
        // little decoration: candle / jar
        const t = R();
        if (t < 0.5) { rr(c, bx + 2, by - 26, 10, 26, 2); fs(c, '#f2e2b8', 1.6); c.fillStyle = '#ffb43a'; ellipse(c, bx + 7, by - 32, 3, 6); c.fill(); }
        else { circle(c, bx + 9, by - 12, 11); fs(c, '#4a8cc4', 1.6); c.fillStyle = '#7fb85a'; ellipse(c, bx + 6, by - 15, 5, 3); c.fill(); }
        bx += 22; continue;
      }
      const col = PALETTE[Math.floor(R() * PALETTE.length)];
      const lean = R() < 0.1 ? 0.18 : 0;
      c.save(); c.translate(bx, by); c.rotate(lean);
      c.beginPath(); c.rect(0, -bh, bw, bh); fs(c, col, 1.4);
      c.fillStyle = 'rgba(240,200,110,.8)'; c.fillRect(1.5, -bh + 6, bw - 3, 2); c.fillRect(1.5, -10, bw - 3, 2);
      c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(1, -bh, 2.5, bh);
      c.restore();
      bx += bw + (lean ? 6 : 0.5);
    }
    c.fillStyle = '#7a4a2a'; c.fillRect(x + 8, by - 3, w - 16, 9); c.strokeStyle = INK; c.lineWidth = 1.6; c.strokeRect(x + 8, by - 3, w - 16, 9);
  }
  c.fillStyle = vgrad(c, y, y + h, [[0, 'rgba(0,0,0,.25)'], [0.5, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.2)']]); c.fillRect(x, y, w, h);
}

function clockCase(c: Ctx) {
  const x = 784, w = 96;
  c.beginPath(); c.moveTo(x, 70); c.quadraticCurveTo(x + w / 2, 20, x + w, 70); c.lineTo(x + w, 160); c.lineTo(x + w - 10, 170); c.lineTo(x + w - 10, 320); c.lineTo(x + 10, 320); c.lineTo(x + 10, 170); c.lineTo(x, 160); c.closePath();
  fs(c, vgrad(c, 30, 320, [[0, '#7a4424'], [1, '#4a2614']]), 2.6);
  c.save(); c.clip(); brushTexture(c, x, 30, w, 300, 31, 1.6); c.restore();
  circle(c, CLOCK.x, CLOCK.y, CLOCK.r + 6); fs(c, '#d9a43a', 2.4);
  circle(c, CLOCK.x, CLOCK.y, CLOCK.r); fs(c, '#f6ecd4', 1.6);
  c.fillStyle = INK; c.font = `bold 10px ${SERIF}`; c.textAlign = 'center'; c.textBaseline = 'middle';
  ['XII', 'III', 'VI', 'IX'].forEach((n, i) => { const a = i * Math.PI / 2 - Math.PI / 2; c.fillText(n, CLOCK.x + Math.cos(a) * 25, CLOCK.y + Math.sin(a) * 25); });
  for (let i = 0; i < 12; i++) { if (i % 3 === 0) continue; const a = i * Math.PI / 6; circle(c, CLOCK.x + Math.cos(a) * 26, CLOCK.y + Math.sin(a) * 26, 1.4); c.fill(); }
  // pendulum window
  rr(c, x + 24, 176, w - 48, 128, 22); fs(c, '#1e120c', 2.2);
  // finial
  star(c, x + w / 2, 30, 9, 4); fs(c, '#d9a43a', 1.6);
}

function machinery(c: Ctx) {
  // pipes along top
  const pipe = (x0: number, y0: number, x1: number, y1: number, r = 9) => {
    c.lineCap = 'butt';
    c.lineWidth = r * 2 + 4; c.strokeStyle = INK; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
    c.lineWidth = r * 2; c.strokeStyle = '#b8723a'; c.stroke();
    c.lineWidth = r * 0.6; c.strokeStyle = 'rgba(255,220,170,.45)'; c.beginPath(); c.moveTo(x0, y0 - r * 0.4); c.lineTo(x1, y1 - r * 0.4); c.stroke();
    c.lineCap = 'round';
  };
  pipe(1080, 52, 1600, 52); pipe(1452, 52, 1452, 120); pipe(1380, 52, 1380, 160);
  [1180, 1300, 1520].forEach(x => { c.beginPath(); c.rect(x - 5, 38, 10, 28); fs(c, '#8a5020', 1.6); });
  // boiler
  rr(c, 1450, 110, 120, 262, 40); fs(c, hgrad(c, 1450, 1570, [[0, '#7a3a1a'], [0.35, '#d08a4a'], [0.6, '#b8682e'], [1, '#6a2e12']]), 3);
  for (let y = 150; y < 360; y += 50) { c.fillStyle = 'rgba(60,20,5,.4)'; c.fillRect(1452, y, 116, 4); for (let x = 1462; x < 1566; x += 14) { circle(c, x, y + 2, 2); c.fillStyle = '#f0c080'; c.fill(); } }
  // gauge face (needle dynamic)
  circle(c, 1510, 186, 26); fs(c, '#e0b860', 2.6); circle(c, 1510, 186, 20); fs(c, '#f6ecd4', 1.4);
  c.strokeStyle = '#c62f2a'; c.lineWidth = 3; c.beginPath(); c.arc(1510, 186, 15, -0.3, 0.5); c.stroke();
  // valve wheel
  circle(c, 1380, 172, 14); c.lineWidth = 4; c.strokeStyle = '#c62f2a'; c.stroke(); c.beginPath(); c.moveTo(1366, 172); c.lineTo(1394, 172); c.moveTo(1380, 158); c.lineTo(1380, 186); c.lineWidth = 3; c.stroke();
  // gear housing plate
  rr(c, 1288, 210, 140, 130, 10); fs(c, '#4a3a30', 2.4);
  for (let i = 0; i < 4; i++) { circle(c, 1298 + (i % 2) * 120, 220 + Math.floor(i / 2) * 110, 3); c.fillStyle = '#c99a4a'; c.fill(); }
}

function tree(c: Ctx, x: number, base: number) {
  c.beginPath(); c.rect(x - 10, base - 30, 20, 30); fs(c, '#5a321c', 2);
  rr(c, x - 26, base - 30, 52, 30, 4); fs(c, '#c62f2a', 2); c.fillStyle = '#d9a43a'; c.fillRect(x - 26, base - 20, 52, 4);
  const layers = 4;
  for (let i = 0; i < layers; i++) {
    const w = 80 - i * 15, y = base - 30 - i * 52;
    c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x - w * 0.4, y - 20, x, y - 80);
    c.quadraticCurveTo(x + w * 0.4, y - 20, x + w, y); c.quadraticCurveTo(x, y + 12, x - w, y); c.closePath();
    fs(c, vgrad(c, y - 80, y, [[0, '#3d8a58'], [1, '#1f5532']]), 2.2);
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - w + 6, y - 2); c.quadraticCurveTo(x, y + 6, x + w - 6, y - 2); c.stroke();
  }
  // tinsel garland
  c.strokeStyle = '#e8c25a'; c.lineWidth = 2; c.setLineDash([2, 3]);
  for (let i = 0; i < 4; i++) { const y = base - 50 - i * 52; c.beginPath(); c.moveTo(x - 60 + i * 12, y - 14); c.quadraticCurveTo(x, y + 4, x + 60 - i * 12, y - 26); c.stroke(); }
  c.setLineDash([]);
  // ornaments
  const R = mulberry(12);
  for (let i = 0; i < 14; i++) { const t = R(); const yy = base - 40 - t * 190; const ww = (1 - t) * 64; const xx = x + (R() * 2 - 1) * ww; circle(c, xx, yy, 5); fs(c, ['#c62f2a', '#d9a43a', '#4a8cc4', '#f2e2b8'][i % 4], 1.4); }
  star(c, x, base - 254, 16, 7); fs(c, rgrad(c, x, base - 254, 1, 16, [[0, '#fff6c0'], [1, '#f0b62a']]), 2);
  // presents under tree
  [[x - 50, 34, '#4a8cc4'], [x + 34, 28, '#c62f2a'], [x - 8, 22, '#d9a43a']].forEach(([px, s, col]) => {
    const pX = px as number, sz = s as number;
    c.beginPath(); c.rect(pX - sz / 2, base - sz, sz, sz); fs(c, col as string, 2);
    c.fillStyle = '#f2e2b8'; c.fillRect(pX - 3, base - sz, 6, sz); c.fillRect(pX - sz / 2, base - sz / 2 - 3, sz, 6);
  });
}

export const TREE_LIGHTS: { x: number; y: number; c: string; p: number }[] = (() => {
  const R = mulberry(99); const arr = []; const cols = ['#ff5a4a', '#ffd25a', '#6ad0ff', '#8aff8a', '#ff9ad0'];
  for (let i = 0; i < 22; i++) { const t = R(); const yy = 478 - 40 - t * 190; const ww = (1 - t) * 66; arr.push({ x: 1300 + (R() * 2 - 1) * ww, y: yy, c: cols[i % cols.length], p: R() * 6.28 }); }
  return arr;
})();

function lamp(c: Ctx, x: number) {
  c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(x, 30); c.lineTo(x, 62); c.stroke();
  c.beginPath(); c.moveTo(x - 6, 62); c.lineTo(x + 6, 62); c.lineTo(x + 26, 84); c.lineTo(x - 26, 84); c.closePath(); fs(c, '#2f6e48', 2);
  ellipse(c, x, 85, 26, 5); fs(c, '#f2e2b8', 1.6);
  circle(c, x, 88, 7); fs(c, '#fff2b0', 1.4);
}

export const GARLAND: { x: number; y: number; c: string; p: number }[] = [];
function garlandCurve(t: number, x0: number, x1: number, sag: number) { const x = x0 + (x1 - x0) * t; return { x, y: 32 + Math.sin(t * Math.PI) * sag }; }
const SWAGS: [number, number, number][] = [[0, 270, 34], [270, 520, 30], [1080, 1340, 30], [1340, 1600, 34]];
(() => {
  const cols = ['#ff4a3a', '#ffd04a', '#5ac8ff', '#7aef7a', '#ff8ad0'];
  let k = 0;
  for (const [a, b2, s] of SWAGS) for (let i = 1; i < 8; i++) { const p = garlandCurve(i / 8, a, b2, s); GARLAND.push({ x: p.x, y: p.y + 6, c: cols[k % cols.length], p: k * 1.7 }); k++; }
})();
function garlandStatic(c: Ctx) {
  for (const [a, b2, s] of SWAGS) {
    for (let i = 0; i <= 40; i++) { const p = garlandCurve(i / 40, a, b2, s); c.save(); c.translate(p.x, p.y); c.rotate(i * 1.3); ellipse(c, 0, 0, 9, 4); fs(c, i % 2 ? '#2f6e48' : '#3d8a58', 1); c.restore(); }
    circle(c, a + 2, 32, 6); fs(c, '#c62f2a', 1.4);
  }
}

function bannerStatic(c: Ctx, text: string) {
  const x0 = 540, x1 = 1060, y = 44;
  c.strokeStyle = INK; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x0 + 20, 30); c.lineTo(x0 + 30, y); c.moveTo(x1 - 20, 30); c.lineTo(x1 - 30, y); c.stroke();
  c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.lineTo(x1 - 14, y + 22); c.lineTo(x1, y + 44); c.quadraticCurveTo(800, y + 56, x0, y + 44); c.lineTo(x0 + 14, y + 22); c.closePath();
  fs(c, vgrad(c, y, y + 50, [[0, '#f6ecd4'], [1, '#e2d0a8']]), 2.6);
  c.strokeStyle = '#c62f2a'; c.lineWidth = 2; c.beginPath(); c.moveTo(x0 + 22, y + 6); c.lineTo(x1 - 22, y + 6); c.stroke();
  c.fillStyle = '#9a1f1f'; c.font = `italic bold 23px ${SERIF}`; c.textAlign = 'center'; c.textBaseline = 'middle';
  let fsz = 23; while (c.measureText(text).width > 440 && fsz > 14) { fsz--; c.font = `italic bold ${fsz}px ${SERIF}`; }
  c.fillText(text, 800, y + 26);
  [x0 + 28, x1 - 28].forEach(x => { ellipse(c, x - 6, y + 26, 7, 3.5, -0.5); fs(c, '#2f6e48', 1); ellipse(c, x + 6, y + 26, 7, 3.5, 0.5); fs(c, '#2f6e48', 1); circle(c, x, y + 28, 3); fs(c, '#d23b3b', 1); });
}

// ─────────────── WINDOW SCENES (behind wall) ───────────────
export function paintWindowScene(c: Ctx, idx: number) {
  const w = WIN[idx];
  c.save(); windowPath(c, w); c.clip();
  c.fillStyle = vgrad(c, w.y, w.y + w.h, [[0, '#14244a'], [0.6, '#2c3f78'], [1, '#5a5a98']]); c.fillRect(w.x, w.y, w.w, w.h);
  if (idx === 1) { circle(c, w.x + 118, w.y + 70, 18); c.fillStyle = '#fff6d8'; c.fill(); c.fillStyle = 'rgba(255,246,216,.15)'; circle(c, w.x + 118, w.y + 70, 34); c.fill(); }
  // hills
  c.fillStyle = '#c8d4ec'; c.beginPath(); c.moveTo(w.x, w.y + 170); c.quadraticCurveTo(w.x + w.w * 0.5, w.y + 130, w.x + w.w, w.y + 165); c.lineTo(w.x + w.w, w.y + w.h); c.lineTo(w.x, w.y + w.h); c.fill();
  // pines
  const R = mulberry(idx + 3);
  for (let i = 0; i < 5; i++) { const px = w.x + 10 + R() * (w.w - 20), py = w.y + 150 + R() * 30; c.fillStyle = '#1e3a40'; c.beginPath(); c.moveTo(px, py - 34); c.lineTo(px - 10, py); c.lineTo(px + 10, py); c.fill(); c.fillStyle = '#eef'; c.beginPath(); c.moveTo(px, py - 34); c.lineTo(px - 4, py - 22); c.lineTo(px + 4, py - 22); c.fill(); }
  // houses
  const hs = idx === 0 ? [[w.x + 34, w.y + 190], [w.x + 98, w.y + 178]] : [[w.x + 40, w.y + 188], [w.x + 112, w.y + 196]];
  hs.forEach(([hx, hy], i) => {
    c.fillStyle = i ? '#8a3a2a' : '#6a4a3a'; c.fillRect(hx - 18, hy - 22, 36, 30);
    c.fillStyle = '#f4f6ff'; c.beginPath(); c.moveTo(hx - 24, hy - 20); c.lineTo(hx, hy - 42); c.lineTo(hx + 24, hy - 20); c.fill();
    c.fillStyle = '#5a3a2a'; c.fillRect(hx + 8, hy - 46, 7, 16);
    c.fillStyle = '#ffd36a'; c.fillRect(hx - 12, hy - 12, 8, 8); c.fillRect(hx + 4, hy - 12, 8, 8);
  });
  c.fillStyle = '#e8eefc'; c.fillRect(w.x, w.y + w.h - 14, w.w, 14);
  c.restore();
}
export function chimneyPoints(): { x: number; y: number }[] {
  const a = WIN[0], b = WIN[1];
  return [{ x: a.x + 45.5, y: a.y + 190 - 46 }, { x: a.x + 109.5, y: a.y + 178 - 46 }, { x: b.x + 51.5, y: b.y + 188 - 46 }, { x: b.x + 123.5, y: b.y + 196 - 46 }];
}
export function clipWindows(c: Ctx) { c.beginPath(); for (const w of WIN) { const r = w.w / 2; c.moveTo(w.x, w.y + w.h); c.lineTo(w.x, w.y + r); c.arc(w.x + r, w.y + r, r, Math.PI, 0); c.lineTo(w.x + w.w, w.y + w.h); c.closePath(); } c.clip(); }

// ─────────────── BELT LAYER (static) ───────────────
export function paintBelt(c: Ctx, st: { s1: string; s2: string; s3: string; s4: string }) {
  const { x0, x1, top, surf, front } = BELT;
  // floor shadow
  c.fillStyle = 'rgba(30,12,4,.28)'; ellipse(c, (x0 + x1) / 2, 662, (x1 - x0) / 2 + 30, 14); c.fill();
  // legs
  for (let x = x0 + 60; x < x1; x += 230) {
    c.beginPath(); c.rect(x - 7, front - 2, 14, 86); fs(c, '#3a3036', 2);
    c.beginPath(); c.rect(x - 14, front + 80, 28, 8); fs(c, '#2a2026', 2);
    c.strokeStyle = '#3a3036'; c.lineWidth = 4; c.beginPath(); c.moveTo(x, front + 20); c.lineTo(x + 115, front + 60); c.stroke();
  }
  // back panel
  rr(c, x0 - 6, 476, x1 - x0 + 12, 48, 4); fs(c, vgrad(c, 476, 524, [[0, '#356a50'], [1, '#24503a']]), 2.6);
  c.save(); rr(c, x0 - 6, 476, x1 - x0 + 12, 48, 4); c.clip(); brushTexture(c, x0, 476, x1 - x0, 48, 55, 1.2); c.restore();
  rr(c, x0 + 2, 482, x1 - x0 - 4, 36, 3); c.strokeStyle = '#d9b860'; c.lineWidth = 1.6; c.stroke();
  // station labels
  const lab = (x: number, n: number, txt: string) => {
    c.save(); c.translate(x, 500);
    circle(c, 0, 0, 11); fs(c, '#c62f2a', 1.6);
    c.fillStyle = '#fff4d8'; c.font = `bold 13px ${SERIF}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(n), 0, 1);
    c.font = `italic bold 15px ${SERIF}`; c.textAlign = 'left'; c.fillStyle = '#f6e6b8'; c.fillText(txt, 18, 1);
    c.restore();
  };
  lab(330, 1, st.s1); lab(720, 2, st.s2); lab(1140, 3, st.s3); lab(1330, 4, st.s4 + ' ▾');
  // arrows
  c.fillStyle = 'rgba(246,230,184,.5)';
  [560, 980, 1290].forEach(x => { c.beginPath(); c.moveTo(x, 494); c.lineTo(x + 14, 500); c.lineTo(x, 506); c.fill(); });
  // belt surface base
  c.beginPath(); c.rect(x0, top, x1 - x0, surf - top); fs(c, vgrad(c, top, surf, [[0, '#3a2c26'], [1, '#5a463a']]), 2);
  // front face
  rr(c, x0 - 10, surf - 2, x1 - x0 + 20, front - surf + 4, 6); fs(c, vgrad(c, surf, front, [[0, '#c23a30'], [1, '#86221c']]), 2.6);
  c.strokeStyle = '#e8c25a'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(x0, surf + 5); c.lineTo(x1, surf + 5); c.stroke();
  // motor box
  rr(c, 248, 590, 70, 52, 8); fs(c, '#3a5a6a', 2.4); c.fillStyle = '#e8c25a'; c.fillRect(256, 600, 54, 4);
  for (let i = 0; i < 4; i++) { c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(258, 610 + i * 7, 50, 3); }
}

export function drawBeltDynamic(c: Ctx, offset: number, time: number) {
  const { x0, x1, top, surf, front } = BELT;
  c.save(); c.beginPath(); c.rect(x0, top, x1 - x0, surf - top); c.clip();
  const step = 26; const off = offset % step;
  for (let x = x0 - step + off; x < x1 + step; x += step) {
    c.strokeStyle = 'rgba(20,10,6,.55)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x + 4, top); c.lineTo(x, surf); c.stroke();
    c.strokeStyle = 'rgba(255,220,180,.12)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + 7, top); c.lineTo(x + 3, surf); c.stroke();
  }
  c.restore();
  // rollers on the front face
  for (let x = x0 + 30; x < x1; x += 70) {
    circle(c, x, (surf + front) / 2 + 1, 8); fs(c, '#5a4a44', 1.6);
    const a = offset / 8; c.strokeStyle = '#d9b860'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x + Math.cos(a) * 6, (surf + front) / 2 + 1 + Math.sin(a) * 6); c.lineTo(x - Math.cos(a) * 6, (surf + front) / 2 + 1 - Math.sin(a) * 6); c.stroke();
  }
  // end drums
  for (const ex of [x0, x1]) {
    circle(c, ex, (top + front) / 2, 30); fs(c, rgrad(c, ex - 8, 540, 2, 32, [[0, '#d9b860'], [1, '#8a6020']]), 2.6);
    for (let i = 0; i < 6; i++) { const a = offset / 30 + i * Math.PI / 3; c.strokeStyle = '#5a3a1a'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(ex, 548); c.lineTo(ex + Math.cos(a) * 24, 548 + Math.sin(a) * 24); c.stroke(); }
    circle(c, ex, 548, 6); fs(c, '#5a3a1a', 1.6);
  }
  // motor gear + drive belt
  gear(c, 283, 616, 13, 10, offset / 13, '#d9b860', '#8a6020');
  c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(283, 603); c.lineTo(BELT.x0 + 4, 520); c.moveTo(296, 616); c.lineTo(BELT.x0 + 28, 556); c.stroke();
  void time;
}

// ─────────────── DYNAMIC WALL DETAILS ───────────────
export function drawClockDynamic(c: Ctx, time: number) {
  const m = time * (Math.PI * 2 / 90) - 0.4, h = m / 12 + 1.8;
  c.strokeStyle = INK; c.lineCap = 'round';
  c.lineWidth = 3.4; c.beginPath(); c.moveTo(CLOCK.x, CLOCK.y); c.lineTo(CLOCK.x + Math.sin(h) * 16, CLOCK.y - Math.cos(h) * 16); c.stroke();
  c.lineWidth = 2; c.beginPath(); c.moveTo(CLOCK.x, CLOCK.y); c.lineTo(CLOCK.x + Math.sin(m) * 26, CLOCK.y - Math.cos(m) * 26); c.stroke();
  circle(c, CLOCK.x, CLOCK.y, 3); c.fillStyle = '#c62f2a'; c.fill();
  // pendulum
  const a = Math.sin(time * Math.PI) * 0.28;
  c.save(); c.translate(CLOCK.x, 180); c.rotate(a);
  c.strokeStyle = '#d9a43a'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 92); c.stroke();
  circle(c, 0, 100, 14); fs(c, rgrad(c, -4, 96, 1, 16, [[0, '#fff0a0'], [1, '#b8862a']]), 2);
  c.restore();
  c.fillStyle = 'rgba(255,255,255,.08)'; c.beginPath(); c.moveTo(810, 180); c.lineTo(826, 180); c.lineTo(812, 300); c.lineTo(808, 300); c.fill();
}

export function drawMachineryDynamic(c: Ctx, time: number) {
  // press gears
  gear(c, 136, 74, 20, 12, time * 0.8);
  gear(c, 168, 60, 13, 9, -time * 1.23 + 0.2, '#c9a046', '#7a5520');
  // right gear train
  gear(c, 1330, 260, 30, 14, time * 0.5, '#c9a046', '#7a5520');
  gear(c, 1380, 300, 19, 9, -time * 0.79 + 0.3, '#d9b860', '#8a6020');
  gear(c, 1394, 244, 14, 8, -time * 1.07, '#b98a3a', '#6a4510');
  // gauge needle
  const n = -0.9 + Math.sin(time * 0.7) * 0.3 + Math.sin(time * 3.1) * 0.05;
  c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(1510, 186); c.lineTo(1510 + Math.sin(n + 1.6) * 16, 186 - Math.cos(n + 1.6) * 16); c.stroke();
  circle(c, 1510, 186, 3); c.fillStyle = INK; c.fill();
  const pn = Math.sin(time * 1.3) * 0.6;
  c.beginPath(); c.moveTo(282, 116); c.lineTo(282 + Math.sin(pn) * 12, 116 - Math.cos(pn) * 12); c.stroke();
  // piston on press
  const py = Math.max(0, Math.sin(time * 2.2)) * 10;
  c.beginPath(); c.rect(212, 70 - py, 12, 14); fs(c, '#9a9aa8', 1.6);
}

export function drawLights(c: Ctx, time: number, glow: HTMLCanvasElement[]) {
  const all = [...GARLAND, ...TREE_LIGHTS];
  c.save();
  all.forEach((b, i) => {
    const tw = 0.55 + 0.45 * Math.sin(time * (1.3 + (i % 5) * 0.37) + b.p);
    const on = (Math.floor(time * 0.9 + b.p) % 7) !== 0 || i % 3 !== 0;
    const k = on ? tw : 0.15;
    c.globalAlpha = k * 0.9; c.globalCompositeOperation = 'lighter';
    const g = glow[i % glow.length]; c.drawImage(g, b.x - 15, b.y - 15, 30, 30);
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    ellipse(c, b.x, b.y, 3.4, 4.6); c.fillStyle = b.c; c.fill(); c.lineWidth = 1; c.strokeStyle = 'rgba(40,20,10,.6)'; c.stroke();
    if (k > 0.7) { circle(c, b.x - 1, b.y - 1.5, 1.2); c.fillStyle = 'rgba(255,255,255,.9)'; c.fill(); }
  });
  c.restore();
  // tree top star twinkle
  sparkle(c, 1300, 478 - 254, 10 + Math.sin(time * 3) * 4, 'rgba(255,250,220,.9)');
}

// ─────────────── FOREGROUND PROPS ───────────────
export function drawSack(c: Ctx, x: number, y: number, wob: number, time: number) {
  c.save(); c.translate(x, y);
  c.save(); c.globalAlpha = 0.2; ellipse(c, 0, 4, 62, 10); c.fillStyle = '#2a1408'; c.fill(); c.restore();
  const sq = 1 + wob * 0.04 * Math.sin(time * 18);
  c.scale(1 / sq, sq);
  c.beginPath(); c.moveTo(-50, 0); c.bezierCurveTo(-74, -50, -48, -110, -30, -118); c.quadraticCurveTo(0, -128, 34, -118); c.bezierCurveTo(52, -108, 74, -50, 50, 0); c.quadraticCurveTo(0, 10, -50, 0); c.closePath();
  fs(c, rgrad(c, -16, -70, 6, 90, [[0, '#c65a3a'], [1, '#7a2a1a']]), 2.8);
  c.save(); c.clip(); brushTexture(c, -70, -130, 140, 140, 61, 1.6, 'rgba(255,220,180,.08)', 'rgba(40,10,0,.1)', 14); c.restore();
  // patches
  rr(c, 12, -54, 22, 20, 3); fs(c, '#d9a43a', 1.6); c.strokeStyle = INK; c.lineWidth = 1; c.setLineDash([2, 2]); c.strokeRect(14, -52, 18, 16); c.setLineDash([]);
  star(c, -22, -50, 12, 5); fs(c, '#f2e2b8', 1.6);
  // mouth of the sack with glow
  ellipse(c, 2, -118, 34, 10); fs(c, '#3a120a', 2.4);
  c.save(); c.globalCompositeOperation = 'lighter'; ellipse(c, 2, -122, 30, 14); c.fillStyle = `rgba(255,210,120,${0.18 + 0.12 * Math.sin(time * 3)})`; c.fill(); c.restore();
  c.lineWidth = 4; c.strokeStyle = '#e8c25a'; c.beginPath(); c.moveTo(-30, -110); c.quadraticCurveTo(0, -100, 32, -110); c.stroke();
  c.restore();
  // sparkles escaping
  for (let i = 0; i < 3; i++) { const p = (time * 0.6 + i / 3) % 1; sparkle(c, x + 2 + Math.sin(i * 2 + time) * 18, y - 124 - p * 50, 4 * (1 - p), '#fff3b0', 1 - p); }
}

export function drawBasket(c: Ctx, part: 'back' | 'front', label: string) {
  const { x, y, w } = BASKET;
  if (part === 'back') {
    // ramp from belt end
    c.beginPath(); c.moveTo(BELT.x1 + 10, 534); c.lineTo(x - 30, 596); c.lineTo(x - 38, 604); c.lineTo(BELT.x1 + 4, 546); c.closePath(); fs(c, '#6a3e22', 2);
    ellipse(c, x, y - 52, w / 2, 14); fs(c, '#4a2a16', 2.4);
    return;
  }
  c.beginPath(); c.moveTo(x - w / 2, y - 52); c.lineTo(x - w / 2 + 10, y); c.quadraticCurveTo(x, y + 10, x + w / 2 - 10, y); c.lineTo(x + w / 2, y - 52); c.quadraticCurveTo(x, y - 38, x - w / 2, y - 52); c.closePath();
  fs(c, vgrad(c, y - 52, y, [[0, '#c9954a'], [1, '#8a5a2a']]), 2.4);
  c.save(); c.clip(); c.strokeStyle = 'rgba(70,40,10,.55)'; c.lineWidth = 2;
  for (let yy = y - 46; yy < y; yy += 8) { c.beginPath(); c.moveTo(x - w / 2, yy); c.quadraticCurveTo(x, yy + 8, x + w / 2, yy); c.stroke(); }
  for (let xx = x - w / 2; xx < x + w / 2; xx += 12) { c.beginPath(); c.moveTo(xx, y - 52); c.lineTo(xx + 4, y + 6); c.stroke(); }
  c.restore();
  ellipse(c, x, y - 52, w / 2, 14); c.lineWidth = 5; c.strokeStyle = '#a87a3a'; c.stroke(); c.lineWidth = 1.6; c.strokeStyle = INK; c.stroke();
  // tag
  rr(c, x - 34, y - 34, 68, 20, 4); fs(c, '#f6ecd4', 1.6);
  c.fillStyle = '#7a1f1f'; c.font = `italic bold 12px ${SERIF}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(label, x, y - 23.5);
}

export function drawPresentPile(c: Ctx) {
  const items: [number, number, number, number, string, string][] = [
    [150, 812, 120, 72, '#c62f2a', '#f2e2b8'], [270, 820, 100, 64, '#2f6e48', '#d9a43a'], [370, 836, 66, 48, '#4a8cc4', '#f2e2b8'],
    [200, 750, 92, 62, '#d9a43a', '#c62f2a'], [96, 860, 60, 40, '#8a4a9a', '#f2e2b8'],
  ];
  items.sort((a, b) => a[1] - b[1]);
  for (const [x, y, w, h, col, rib] of items) {
    c.beginPath(); c.rect(x - w / 2, y - h / 2, w, h); fs(c, vgrad(c, y - h / 2, y + h / 2, [[0, col], [1, shadeHex(col, -0.25)]]), 2.4);
    c.fillStyle = 'rgba(255,255,255,.18)'; for (let i = 0; i < 4; i++) { circle(c, x - w / 2 + 12 + i * (w / 4), y - h / 4 + (i % 2) * 14, 3); c.fill(); }
    c.fillStyle = rib; c.fillRect(x - 5, y - h / 2, 10, h); c.fillRect(x - w / 2, y - 5, w, 10);
    c.strokeStyle = INK; c.lineWidth = 1; c.strokeRect(x - 5, y - h / 2, 10, h);
  }
  // loose ribbon & tag on floor
  c.strokeStyle = '#c62f2a'; c.lineWidth = 4; c.beginPath(); c.moveTo(60, 884); c.bezierCurveTo(120, 860, 150, 900, 220, 880); c.stroke();
}

export function shadeHex(hex: string, k: number) {
  const n = parseInt(hex.slice(1), 16); let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const f = (v: number) => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k);
  r = f(r); g = f(g); b = f(b);
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
}

// overlay: warm light pools, vignette
export function paintLightOverlay(c: Ctx) {
  [[430, 100, 260], [1170, 100, 260], [650, 380, 300], [182, 300, 200], [1300, 300, 220]].forEach(([x, y, r]) => {
    c.fillStyle = rgrad(c, x, y, 0, r, [[0, 'rgba(255,190,110,0.22)'], [1, 'rgba(255,190,110,0)']]); c.fillRect(x - r, y - r, r * 2, r * 2);
  });
  WIN.forEach(w => { c.fillStyle = rgrad(c, w.x + w.w / 2, w.y + w.h, 0, 160, [[0, 'rgba(150,180,255,0.12)'], [1, 'rgba(150,180,255,0)']]); c.fillRect(w.x - 160, w.y, w.w + 320, 400); });
}
export function paintVignette(c: Ctx) {
  c.fillStyle = rgrad(c, W / 2, H / 2, H * 0.45, W * 0.68, [[0, 'rgba(40,15,5,0)'], [1, 'rgba(40,15,5,0.5)']]); c.fillRect(0, 0, W, H);
}

export { drawObject };
