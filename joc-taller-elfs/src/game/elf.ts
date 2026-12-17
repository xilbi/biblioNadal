// Articulated, hand-painted elf rig with keyframed poses
import { Ctx, INK, fs, circle, ellipse, Pt, lerp, smooth, rgrad, heart } from './utils';

export interface Pose {
  x: number; y: number; lean: number; sq: number;
  head: number; hx: number; hy: number; look: number;
  ls: number; le: number; rs: number; re: number;
  ll: number; rl: number;
  eye: number; mouth: number; brow: number; hat: number;
  lh: number; rh: number; // hand shapes: 0 open, 1 fist, 2 point
  glasses: number;        // glasses scale (librarian)
}

export const BASE: Pose = {
  x: 0, y: 0, lean: 0, sq: 1, head: 0, hx: 0, hy: 0, look: 0,
  ls: 0.15, le: 0, rs: 0.15, re: 0, ll: 0, rl: 0,
  eye: 1, mouth: 1, brow: 0, hat: 0, lh: 0, rh: 0, glasses: 1,
};

export type PartialPose = Partial<Pose>;
export interface Key { t: number; p: PartialPose }

const DISCRETE: (keyof Pose)[] = ['mouth', 'lh', 'rh'];

export function mix(a: Pose, b: Pose, t: number): Pose {
  const o = { ...a };
  (Object.keys(a) as (keyof Pose)[]).forEach(k => {
    if (DISCRETE.includes(k)) o[k] = t < 0.5 ? a[k] : b[k];
    else o[k] = lerp(a[k], b[k], t);
  });
  return o;
}

export function full(base: Pose, p: PartialPose): Pose { return { ...base, ...p }; }

/** Sample a keyframed timeline (keys sorted by t) with smooth easing */
export function sample(keys: Key[], time: number, base: Pose): Pose {
  if (time <= keys[0].t) return full(base, keys[0].p);
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i], b = keys[i + 1];
    if (time >= a.t && time <= b.t) {
      const u = smooth((time - a.t) / Math.max(0.0001, b.t - a.t));
      return mix(full(base, a.p), full(base, b.p), u);
    }
  }
  return full(base, keys[keys.length - 1].p);
}

export interface ElfStyle {
  kind: 'elf' | 'librarian';
  tunic: string; tunicDark: string; trim: string; hat: string; hatDark: string;
  skin: string; cheek: string; hair: string; stockA: string; stockB: string; shoe: string;
  apron?: string; beardless?: boolean; freckles?: boolean;
}

export const STYLES: Record<string, ElfStyle> = {
  sack: { kind: 'elf', tunic: '#2f7a46', tunicDark: '#1f5532', trim: '#f4ead8', hat: '#c9342e', hatDark: '#8f1f1d', skin: '#f6cfae', cheek: '#ec8a7c', hair: '#c56a2a', stockA: '#c9342e', stockB: '#f4ead8', shoe: '#5a2e1a', freckles: true },
  librarian: { kind: 'librarian', tunic: '#a8282e', tunicDark: '#6e1a1f', trim: '#f6efe0', hat: '#2f6e48', hatDark: '#1d4a30', skin: '#f8d6ba', cheek: '#ee8f86', hair: '#7a3a1e', stockA: '#2f6e48', stockB: '#f6efe0', shoe: '#3a2016', apron: '#f2e8d2' },
  wrap: { kind: 'elf', tunic: '#c9342e', tunicDark: '#8f1f1d', trim: '#f4ead8', hat: '#2f7a46', hatDark: '#1f5532', skin: '#f2c6a2', cheek: '#e5806f', hair: '#e8c26a', stockA: '#2f7a46', stockB: '#f4ead8', shoe: '#4a2a18' },
  bow: { kind: 'elf', tunic: '#2b5f8a', tunicDark: '#1b3e5c', trim: '#f4ead8', hat: '#d9a43a', hatDark: '#a87820', skin: '#e9b892', cheek: '#dc7a68', hair: '#4a2a1a', stockA: '#d9a43a', stockB: '#2b5f8a', shoe: '#3a2016' },
  stack: { kind: 'elf', tunic: '#8a4a9a', tunicDark: '#5c2e68', trim: '#f4ead8', hat: '#c9342e', hatDark: '#8f1f1d', skin: '#f6cfae', cheek: '#ec8a7c', hair: '#9a5a2a', stockA: '#c9342e', stockB: '#f4ead8', shoe: '#5a2e1a', freckles: true },
  sleepy: { kind: 'elf', tunic: '#3a7a8a', tunicDark: '#24525e', trim: '#f4ead8', hat: '#c9342e', hatDark: '#8f1f1d', skin: '#f6d2b4', cheek: '#ec8a7c', hair: '#d8d0c0', stockA: '#c9342e', stockB: '#f4ead8', shoe: '#4a2a18' },
  runner: { kind: 'elf', tunic: '#d9a43a', tunicDark: '#a87820', trim: '#f4ead8', hat: '#2f7a46', hatDark: '#1f5532', skin: '#f2c6a2', cheek: '#e5806f', hair: '#7a3a1a', stockA: '#2f7a46', stockB: '#f4ead8', shoe: '#4a2a18', freckles: true },
};

export interface ElfOpts {
  scale: number; flip?: boolean; time: number;
  propR?: (c: Ctx) => void; propL?: (c: Ctx) => void; propChest?: (c: Ctx) => void;
}
export interface ElfOut { lh: Pt; rh: Pt; head: Pt; top: Pt }

const UA = 26, FA = 23; // arm segment lengths

/** Draw an elf with feet at (x,y). Returns world-space hand & head points. */
export function drawElf(c: Ctx, x: number, y: number, p: Pose, st: ElfStyle, o: ElfOpts): ElfOut {
  const s = o.scale, f = o.flip ? -1 : 1;
  const lib = st.kind === 'librarian';
  const cosL = Math.cos(p.lean), sinL = Math.sin(p.lean);
  // world transform of torso-local point (relative to hip pivot at y=-50)
  const tw = (lx: number, ly: number): Pt => {
    const ly2 = ly * p.sq;
    const rx = lx * cosL - ly2 * sinL, ry = lx * sinL + ly2 * cosL;
    return { x: x + (p.x + rx) * s * f, y: y + (p.y - 50 + ry) * s };
  };
  c.save();
  c.translate(x, y); c.scale(s * f, s); c.translate(p.x, p.y);
  c.lineJoin = 'round'; c.lineCap = 'round';

  // ground shadow
  c.save(); c.globalAlpha = 0.18; ellipse(c, -p.x * 0.6, -p.y + 2, 30, 6); c.fillStyle = '#2a1408'; c.fill(); c.restore();

  // ── legs (not rotated by lean)
  if (!lib) {
    const leg = (hx: number, ang: number) => {
      const fx = hx + Math.sin(ang) * 46, fy = -50 + Math.cos(ang) * 46;
      c.lineWidth = 15; c.strokeStyle = INK; c.beginPath(); c.moveTo(hx, -48); c.lineTo(fx, fy); c.stroke();
      c.lineWidth = 11; c.strokeStyle = st.stockA; c.beginPath(); c.moveTo(hx, -48); c.lineTo(fx, fy); c.stroke();
      c.setLineDash([5, 5]); c.strokeStyle = st.stockB; c.beginPath(); c.moveTo(hx, -48); c.lineTo(fx, fy); c.stroke(); c.setLineDash([]);
      // curly shoe
      c.save(); c.translate(fx, fy); c.rotate(ang * 0.5);
      c.beginPath(); c.moveTo(-8, -4); c.quadraticCurveTo(-9, 4, 0, 4); c.lineTo(12, 3); c.quadraticCurveTo(20, 2, 19, -7); c.quadraticCurveTo(15, -2, 10, -4); c.closePath();
      fs(c, st.shoe, 2.2);
      circle(c, 19, -8, 2.4); fs(c, '#e8c25a', 1.2);
      c.restore();
    };
    leg(-9, p.ll); leg(9, -p.rl);
  }

  // ── torso
  c.save();
  c.translate(0, -50); c.rotate(p.lean); c.scale(1, p.sq);
  if (lib) {
    // long skirt
    c.beginPath(); c.moveTo(-17, -10); c.quadraticCurveTo(-30, 20, -34, 48); c.quadraticCurveTo(0, 56, 34, 48); c.quadraticCurveTo(30, 20, 17, -10); c.closePath();
    fs(c, rgrad(c, -8, 0, 4, 60, [[0, st.tunic], [1, st.tunicDark]]), 2.4);
    c.beginPath(); c.moveTo(-33, 44); c.quadraticCurveTo(0, 54, 33, 44); c.lineWidth = 4; c.strokeStyle = st.trim; c.stroke();
    // apron
    c.beginPath(); c.moveTo(-12, -6); c.lineTo(-16, 40); c.quadraticCurveTo(0, 46, 16, 40); c.lineTo(12, -6); c.closePath(); fs(c, st.apron || '#fff', 1.8);
    c.strokeStyle = 'rgba(160,40,40,.5)'; c.lineWidth = 1.2; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-13, 30 + i * 4); c.quadraticCurveTo(0, 34 + i * 4, 13, 30 + i * 4); c.stroke(); }
    // bodice
    c.beginPath(); c.moveTo(-15, -60); c.quadraticCurveTo(-19, -30, -15, -4); c.lineTo(15, -4); c.quadraticCurveTo(19, -30, 15, -60); c.closePath();
    fs(c, rgrad(c, -5, -40, 4, 40, [[0, st.tunic], [1, st.tunicDark]]), 2.4);
    c.beginPath(); c.rect(-15, -10, 30, 6); fs(c, '#2f6e48', 1.6);
    // lace collar
    c.beginPath(); c.moveTo(-15, -60); c.quadraticCurveTo(-8, -48, 0, -56); c.quadraticCurveTo(8, -48, 15, -60); c.quadraticCurveTo(0, -64, -15, -60); fs(c, st.trim, 1.8);
    // brooch
    circle(c, 0, -52, 3.2); fs(c, '#e8c25a', 1.2);
  } else {
    // bell tunic with zig-zag hem
    c.beginPath(); c.moveTo(-16, -60); c.quadraticCurveTo(-24, -28, -28, 8);
    const pts = 6; for (let i = 0; i <= pts; i++) { const hx = -28 + (56 / pts) * i; c.lineTo(hx, i % 2 === 0 ? 8 : 16); }
    c.quadraticCurveTo(24, -28, 16, -60); c.closePath();
    fs(c, rgrad(c, -8, -30, 5, 50, [[0, st.tunic], [1, st.tunicDark]]), 2.4);
    // belt
    c.beginPath(); c.moveTo(-23, -14); c.lineTo(23, -14); c.lineTo(24, -6); c.lineTo(-24, -6); c.closePath(); fs(c, '#3a2216', 1.6);
    c.beginPath(); c.rect(-5, -16, 10, 12); fs(c, '#e8c25a', 1.6); c.beginPath(); c.rect(-2, -13, 4, 6); c.fillStyle = '#3a2216'; c.fill();
    // buttons
    [-40, -28].forEach(by => { circle(c, 0, by, 2.4); fs(c, '#e8c25a', 1.2); });
    // pointed collar
    c.beginPath(); c.moveTo(-17, -60);
    for (let i = 0; i <= 4; i++) { c.lineTo(-17 + i * 8.5, i % 2 === 0 ? -60 : -48); }
    c.quadraticCurveTo(0, -66, -17, -60); fs(c, st.trim, 1.8);
  }
  if (o.propChest) o.propChest(c);
  c.restore();

  // ── head
  const headLocal = { x: p.hx, y: -82 + p.hy };
  c.save();
  c.translate(0, -50); c.rotate(p.lean); c.scale(1, p.sq); c.translate(headLocal.x, headLocal.y); c.scale(1, 1 / p.sq); c.rotate(p.head);
  drawHead(c, p, st, o.time);
  c.restore();
  const headW = tw(headLocal.x, headLocal.y);

  // ── arms (drawn on top)
  const arm = (side: -1 | 1, a: number, e: number, hand: number, prop?: (c: Ctx) => void) => {
    const sx = side * 16, sy = -55;
    const ex = sx + side * Math.sin(a) * UA, ey = sy + Math.cos(a) * UA;
    const fa = a + e;
    const hx = ex + side * Math.sin(fa) * FA, hy = ey + Math.cos(fa) * FA;
    c.save(); c.translate(0, -50); c.rotate(p.lean); c.scale(1, p.sq);
    c.lineWidth = 15; c.strokeStyle = INK; c.beginPath(); c.moveTo(sx, sy); c.lineTo(ex, ey); c.lineTo(hx, hy); c.stroke();
    c.lineWidth = 11; c.strokeStyle = st.tunic; c.beginPath(); c.moveTo(sx, sy); c.lineTo(ex, ey); c.lineTo(hx, hy); c.stroke();
    c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.moveTo(sx - side * 2, sy); c.lineTo(ex - side * 2, ey); c.stroke();
    // cuff
    const dx = Math.sin(fa) * side, dy = Math.cos(fa);
    c.lineWidth = 13; c.strokeStyle = INK; c.beginPath(); c.moveTo(hx - dx * 6, hy - dy * 6); c.lineTo(hx - dx * 3, hy - dy * 3); c.stroke();
    c.lineWidth = 10; c.strokeStyle = st.trim; c.stroke();
    // hand
    c.save(); c.translate(hx, hy); c.rotate(-Math.atan2(dx, dy));
    if (prop) { c.save(); c.translate(0, 6); c.rotate(Math.atan2(dx, dy)); c.scale(1, 1 / p.sq); c.rotate(-p.lean); prop(c); c.restore(); }
    if (hand === 2) { c.beginPath(); c.roundRect(-2, 2, 4, 12, 2); fs(c, st.skin, 1.6); }
    ellipse(c, 0, 3, hand === 1 ? 5.6 : 6, hand === 1 ? 5.6 : 6.6); fs(c, st.skin, 1.8);
    if (hand === 0) { c.beginPath(); c.ellipse(side * 5, 0, 2.4, 3.4, 0.5 * side, 0, Math.PI * 2); fs(c, st.skin, 1.4); }
    c.restore();
    c.restore();
    return tw(hx, hy);
  };
  const lhW = arm(-1, p.ls, p.le, p.lh, o.propL);
  const rhW = arm(1, p.rs, p.re, p.rh, o.propR);
  c.restore();
  return { lh: lhW, rh: rhW, head: headW, top: { x: headW.x, y: headW.y - 50 * s } };
}

function drawHead(c: Ctx, p: Pose, st: ElfStyle, time: number) {
  const lib = st.kind === 'librarian';
  const lk = p.look;
  // hair back (librarian bun)
  if (lib) {
    circle(c, -lk * 4, -22, 11); fs(c, st.hair, 2);
    ellipse(c, -18, 6, 8, 14, 0.2); fs(c, st.hair, 2); ellipse(c, 18, 6, 8, 14, -0.2); fs(c, st.hair, 2);
  }
  // ears
  const ear = (sd: number) => {
    c.beginPath(); c.moveTo(sd * 17, -4); c.quadraticCurveTo(sd * 34, -16, sd * 36, -20); c.quadraticCurveTo(sd * 30, 4, sd * 17, 8); c.closePath();
    fs(c, st.skin, 2); c.beginPath(); c.moveTo(sd * 20, -1); c.quadraticCurveTo(sd * 29, -10, sd * 31, -13); c.strokeStyle = st.cheek; c.lineWidth = 1.6; c.stroke();
  };
  ear(-1); ear(1);
  // face
  ellipse(c, 0, 0, 21, 22); fs(c, rgrad(c, -6 + lk * 4, -6, 3, 26, [[0, '#fff1e2'], [0.55, st.skin], [1, st.skin]]), 2.4);
  // hair fringe
  if (!lib) {
    c.beginPath(); c.moveTo(-20, -6); c.quadraticCurveTo(-16, -14, -8, -12); c.quadraticCurveTo(-4, -6, 0, -12); c.quadraticCurveTo(6, -6, 10, -12); c.quadraticCurveTo(18, -14, 20, -6); c.lineTo(20, -14); c.lineTo(-20, -14); c.closePath();
    fs(c, st.hair, 1.6);
  } else {
    c.beginPath(); c.moveTo(-21, 2); c.quadraticCurveTo(-22, -16, -4, -16); c.quadraticCurveTo(-8, -8, -17, 2); c.closePath(); fs(c, st.hair, 1.6);
    c.beginPath(); c.moveTo(21, 2); c.quadraticCurveTo(22, -16, 2, -16); c.quadraticCurveTo(8, -8, 17, 2); c.closePath(); fs(c, st.hair, 1.6);
  }
  // cheeks
  c.fillStyle = st.cheek; c.globalAlpha = 0.55;
  circle(c, -11 + lk * 3, 7, 5); c.fill(); circle(c, 11 + lk * 3, 7, 5); c.fill(); c.globalAlpha = 1;
  if (st.freckles) { c.fillStyle = '#b86a3a'; [[-12, 4], [-9, 6], [-13, 8], [12, 4], [9, 6], [13, 8]].forEach(([fx, fy]) => { circle(c, fx + lk * 3, fy, 0.8); c.fill(); }); }
  // eyes
  const ex = 7.5, ey = -2, eo = lk * 5;
  for (const sd of [-1, 1]) {
    const cx = sd * ex + eo;
    if (p.eye < 0.3) {
      c.strokeStyle = INK; c.lineWidth = 2; c.beginPath();
      if (p.mouth >= 1) c.arc(cx, ey + 1.5, 3.4, Math.PI * 1.1, Math.PI * 1.9); else { c.moveTo(cx - 3.5, ey); c.quadraticCurveTo(cx, ey + 2, cx + 3.5, ey); }
      c.stroke();
    } else if (p.eye > 1.25) {
      ellipse(c, cx, ey, 5, 5.6); fs(c, '#fff', 1.6);
      circle(c, cx + lk * 1.5, ey + 0.5, 2.6); c.fillStyle = INK; c.fill();
      circle(c, cx + lk * 1.5 - 1, ey - 0.8, 0.9); c.fillStyle = '#fff'; c.fill();
    } else {
      ellipse(c, cx, ey, 2.6, 3.4 * Math.min(1, p.eye)); c.fillStyle = INK; c.fill();
      circle(c, cx - 0.8, ey - 1.2, 0.9); c.fillStyle = '#fff'; c.fill();
      if (lib) { c.strokeStyle = INK; c.lineWidth = 1.4; c.beginPath(); c.moveTo(cx + sd * 2, ey - 3); c.lineTo(cx + sd * 4.5, ey - 4.8); c.stroke(); }
    }
    // brows
    c.strokeStyle = lib ? st.hair : INK; c.lineWidth = 2;
    const by = ey - 7 - p.brow * 3;
    const tilt = p.brow < 0 ? -p.brow * 2.5 * sd : 0;
    c.beginPath(); c.moveTo(cx - 3.5, by + tilt); c.quadraticCurveTo(cx, by - 1.5, cx + 3.5, by - tilt); c.stroke();
  }
  // nose
  ellipse(c, lk * 7, 4, 4.2, 3.6); fs(c, rgrad(c, lk * 7 - 1, 3, 0.5, 5, [[0, '#ffd8c8'], [1, st.cheek]]), 1.6);
  // mouth
  const mx = lk * 5, my = 12, m = Math.round(p.mouth);
  c.strokeStyle = INK; c.lineWidth = 1.8;
  if (m <= -1) { c.beginPath(); c.arc(mx, my + 5, 4.5, Math.PI * 1.2, Math.PI * 1.8); c.stroke(); }
  else if (m === 0) { c.beginPath(); c.moveTo(mx - 3.5, my); c.lineTo(mx + 3.5, my); c.stroke(); }
  else if (m === 1) { c.beginPath(); c.arc(mx, my - 3, 5.5, Math.PI * 0.2, Math.PI * 0.8); c.stroke(); if (lib) { c.strokeStyle = '#c24a4a'; c.lineWidth = 1.2; c.stroke(); } }
  else if (m === 2) { ellipse(c, mx, my + 1, 3.2, 4); fs(c, '#7a2a2a', 1.6); }
  else { c.beginPath(); c.moveTo(mx - 7, my - 2); c.quadraticCurveTo(mx, my - 1, mx + 7, my - 2); c.quadraticCurveTo(mx, my + 10, mx - 7, my - 2); fs(c, '#7a2a2a', 1.6); ellipse(c, mx, my + 3.5, 3, 1.8); c.fillStyle = '#e07a7a'; c.fill(); }
  // glasses
  if (lib) {
    const g = p.glasses;
    c.save(); c.translate(eo, ey); c.scale(g, g);
    c.strokeStyle = '#6a4a1a'; c.lineWidth = 1.6 / g + 0.6;
    circle(c, -7.5, 0, 5.6); c.fillStyle = 'rgba(220,240,255,.25)'; c.fill(); c.stroke();
    circle(c, 7.5, 0, 5.6); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-2, -1); c.quadraticCurveTo(0, -3, 2, -1); c.stroke();
    c.restore();
  }
  // hat
  drawHat(c, p, st, time);
}

function drawHat(c: Ctx, p: Pose, st: ElfStyle, time: number) {
  const lib = st.kind === 'librarian';
  const sw = p.hat + Math.sin(time * 2.1) * 0.05;
  const len = lib ? 34 : 48;
  const tipX = Math.sin(0.6 + sw) * len + 6, tipY = -14 - Math.cos(0.6 + sw) * len;
  c.beginPath(); c.moveTo(-20, -12); c.quadraticCurveTo(-12, -40, tipX - 4, tipY);
  c.quadraticCurveTo(tipX + 6, tipY + 6, tipX + 2, tipY + 10);
  c.quadraticCurveTo(14, -30, 21, -12); c.closePath();
  fs(c, rgrad(c, -4, -30, 4, 40, [[0, st.hat], [1, st.hatDark]]), 2.4);
  // fur band
  c.beginPath(); c.roundRect(-23, -18, 46, 10, 5); fs(c, st.trim, 2);
  c.fillStyle = 'rgba(180,160,130,.35)'; for (let i = -18; i < 20; i += 6) { circle(c, i, -13, 1.6); c.fill(); }
  if (lib) {
    // holly sprig
    c.save(); c.translate(14, -16);
    ellipse(c, -5, -3, 6, 2.8, -0.5); fs(c, '#2f7a46', 1.2); ellipse(c, 5, -3, 6, 2.8, 0.5); fs(c, '#2f7a46', 1.2);
    circle(c, -1.5, 0, 2.2); fs(c, '#d23b3b', 1); circle(c, 2, 0.5, 2.2); fs(c, '#d23b3b', 1);
    c.restore();
  } else {
    circle(c, tipX + 3, tipY + 9, 6); fs(c, rgrad(c, tipX + 1, tipY + 7, 1, 7, [[0, '#ffffff'], [1, '#e7dcc8']]), 2);
  }
}

/** Little helper used by gesture effects */
export function drawHeartP(c: Ctx, x: number, y: number, s: number, col = '#e04a5a') { heart(c, x, y, s); fs(c, col, 1.4); }
