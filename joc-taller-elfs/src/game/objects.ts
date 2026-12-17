// Hand-painted magical objects, drawn in a 50x50 box centred on (0,0)
import { Ctx, INK, fs, circle, ellipse, star, sparkle, rgrad, COMIC, SERIF, heart } from './utils';

type Drawer = (c: Ctx, t: number) => void;
const lw = 2;

const D: Record<string, Drawer> = {
  // ───────── CHILDREN ─────────
  unicorn(c) {
    // mane behind
    const mane = ['#f29bc0', '#c9a3e8', '#8fc4ef', '#f7d27a'];
    mane.forEach((col, i) => { circle(c, -13 - (i % 2) * 2, -10 + i * 8, 7); fs(c, col, 1.6); });
    c.beginPath();
    c.moveTo(-12, 24); c.bezierCurveTo(-17, 6, -12, -10, -2, -14);
    c.bezierCurveTo(6, -17, 12, -12, 16, -4); c.bezierCurveTo(21, 2, 20, 9, 14, 9);
    c.bezierCurveTo(9, 10, 5, 6, 2, 6); c.bezierCurveTo(0, 12, 4, 19, 7, 24); c.closePath();
    fs(c, rgrad(c, 0, -4, 2, 26, [[0, '#ffffff'], [1, '#e6dcef']]), lw);
    // ear
    c.beginPath(); c.moveTo(-5, -14); c.lineTo(-9, -24); c.lineTo(0, -16); fs(c, '#fff', 1.6);
    // horn
    c.beginPath(); c.moveTo(-1, -15); c.lineTo(7, -35); c.lineTo(5, -14); c.closePath(); fs(c, '#f4c74e', 1.6);
    c.strokeStyle = '#b8862a'; c.lineWidth = 1; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(0 + i * 2, -18 - i * 5); c.lineTo(6 + i * 0.5, -20 - i * 5); c.stroke(); }
    // face
    c.strokeStyle = INK; c.lineWidth = 1.8; c.beginPath(); c.arc(6, -6, 3, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
    circle(c, 9, 0, 3); c.fillStyle = 'rgba(240,120,140,.5)'; c.fill();
    circle(c, 16, 4, 1.2); c.fillStyle = INK; c.fill();
  },
  dragon(c, t) {
    // tail
    c.beginPath(); c.moveTo(6, 16); c.quadraticCurveTo(24, 22, 22, 6); c.lineWidth = 6; c.strokeStyle = INK; c.stroke(); c.lineWidth = 3.5; c.strokeStyle = '#5bab4f'; c.stroke();
    c.beginPath(); c.moveTo(22, 6); c.lineTo(17, 0); c.lineTo(27, 1); c.closePath(); fs(c, '#e2584a', 1.4);
    // wing
    const fl = Math.sin(t * 8) * 0.15;
    c.save(); c.translate(-6, -2); c.rotate(-0.2 + fl);
    c.beginPath(); c.moveTo(0, 0); c.lineTo(-18, -18); c.quadraticCurveTo(-16, -8, -22, -4); c.quadraticCurveTo(-14, -4, -16, 4); c.quadraticCurveTo(-8, 0, 0, 6); c.closePath(); fs(c, '#9fd38a', 1.6);
    c.restore();
    // body
    ellipse(c, 0, 9, 13, 14); fs(c, '#5bab4f', lw);
    ellipse(c, 2, 12, 7, 9); fs(c, '#f4e3a6', 1.4);
    // spikes
    for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-11 + i * 2, -2 + i * 7); c.lineTo(-17 + i * 2, 0 + i * 7); c.lineTo(-12 + i * 2, 4 + i * 7); fs(c, '#e2584a', 1.2); }
    // head
    circle(c, 3, -11, 10); fs(c, '#5bab4f', lw);
    ellipse(c, 12, -8, 7, 5.5); fs(c, '#6fbd60', lw);
    c.beginPath(); c.moveTo(-2, -19); c.lineTo(-4, -27); c.lineTo(2, -20); fs(c, '#f4e3a6', 1.2);
    c.beginPath(); c.moveTo(4, -20); c.lineTo(5, -28); c.lineTo(8, -19); fs(c, '#f4e3a6', 1.2);
    circle(c, 4, -12, 3.2); fs(c, '#fff', 1.2); circle(c, 5, -12, 1.8); c.fillStyle = INK; c.fill();
    circle(c, 15, -9, 1); c.fill();
    // little flame puff
    const p = (Math.sin(t * 5) + 1) / 2;
    circle(c, 22 + p * 3, -8, 3 + p * 2); c.fillStyle = 'rgba(255,170,60,.85)'; c.fill();
    circle(c, 27 + p * 4, -9, 2 + p); c.fillStyle = 'rgba(255,220,90,.85)'; c.fill();
  },
  wand(c, t) {
    c.save(); c.rotate(0.6);
    c.beginPath(); c.roundRect(-3, -6, 6, 34, 2); fs(c, '#2b1d25', 1.6);
    c.beginPath(); c.roundRect(-3, 20, 6, 8, 2); fs(c, '#f0e6d4', 1.4);
    c.restore();
    c.save(); c.translate(-9, -14); c.rotate(Math.sin(t * 3) * 0.2);
    star(c, 0, 0, 13, 5.5); fs(c, rgrad(c, 0, 0, 1, 13, [[0, '#fff6c0'], [1, '#f0b62a']]), lw);
    c.restore();
    sparkle(c, -22, -24, 5 + Math.sin(t * 6) * 2, '#fff7c2'); sparkle(c, 4, -26, 4 + Math.cos(t * 5) * 2, '#fff');
  },
  teddy(c) {
    const fur = '#a8693a', lt = '#e2b98a';
    circle(c, -11, -18, 6); fs(c, fur, lw); circle(c, 11, -18, 6); fs(c, fur, lw);
    circle(c, -11, -18, 3); c.fillStyle = lt; c.fill(); circle(c, 11, -18, 3); c.fill();
    ellipse(c, -13, 8, 5, 7, 0.5); fs(c, fur, lw); ellipse(c, 13, 8, 5, 7, -0.5); fs(c, fur, lw);
    ellipse(c, 0, 10, 13, 13); fs(c, fur, lw);
    ellipse(c, 0, 12, 7, 7); c.fillStyle = lt; c.fill();
    ellipse(c, -8, 22, 6, 5); fs(c, fur, lw); ellipse(c, 8, 22, 6, 5); fs(c, fur, lw);
    circle(c, 0, -8, 13); fs(c, fur, lw);
    ellipse(c, 0, -3, 6.5, 5); fs(c, lt, 1.4);
    ellipse(c, 0, -6, 2.6, 2); c.fillStyle = INK; c.fill();
    circle(c, -5, -11, 1.8); c.fill(); circle(c, 5, -11, 1.8); c.fill();
    c.beginPath(); c.moveTo(0, -4); c.quadraticCurveTo(0, -1, -2, -1); c.moveTo(0, -4); c.quadraticCurveTo(0, -1, 2, -1); c.lineWidth = 1.2; c.strokeStyle = INK; c.stroke();
    // bow
    c.beginPath(); c.moveTo(0, 3); c.lineTo(-8, -1); c.lineTo(-8, 7); c.closePath(); fs(c, '#d23b3b', 1.4);
    c.beginPath(); c.moveTo(0, 3); c.lineTo(8, -1); c.lineTo(8, 7); c.closePath(); fs(c, '#d23b3b', 1.4);
    circle(c, 0, 3, 2.4); fs(c, '#b02020', 1.2);
  },
  fairy(c, t) {
    const f = Math.abs(Math.sin(t * 10));
    c.save(); c.globalAlpha = 0.85;
    [[-1, 1], [1, 1]].forEach(([s]) => {
      ellipse(c, s * 11, -8, 10 * (0.6 + f * 0.4), 14, s * 0.5); fs(c, 'rgba(180,225,250,.75)', 1.3, '#5a8db0');
      ellipse(c, s * 9, 6, 7 * (0.6 + f * 0.4), 9, -s * 0.5); fs(c, 'rgba(210,190,250,.75)', 1.3, '#7a6ab0');
    });
    c.restore();
    c.beginPath(); c.moveTo(0, -6); c.lineTo(-9, 16); c.quadraticCurveTo(0, 20, 9, 16); c.closePath(); fs(c, '#f29bc0', lw);
    c.lineWidth = 3; c.strokeStyle = '#f2c9a0'; c.beginPath(); c.moveTo(-3, 17); c.lineTo(-4, 24); c.moveTo(3, 17); c.lineTo(4, 24); c.stroke();
    circle(c, 0, -12, 7); fs(c, '#f6d7b8', lw);
    c.beginPath(); c.arc(0, -13, 8, Math.PI, 0); fs(c, '#f4cf55', 1.6);
    circle(c, -2.5, -11, 1); c.fillStyle = INK; c.fill(); circle(c, 2.5, -11, 1); c.fill();
    c.strokeStyle = '#4a3a2a'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(6, 0); c.lineTo(16, -14); c.stroke();
    star(c, 17, -16, 5, 2); fs(c, '#f4cf55', 1);
    sparkle(c, 20, -24, 3 + f * 2, '#fff');
  },
  castle(c) {
    const wall = '#efd9e8', roof = '#5a7ec7';
    c.beginPath(); c.rect(-12, -6, 24, 30); fs(c, wall, lw);
    c.beginPath(); c.rect(-24, 0, 10, 24); fs(c, wall, lw); c.beginPath(); c.rect(14, 0, 10, 24); fs(c, wall, lw);
    c.beginPath(); c.moveTo(-26, 0); c.lineTo(-19, -16); c.lineTo(-12, 0); c.closePath(); fs(c, roof, lw);
    c.beginPath(); c.moveTo(12, 0); c.lineTo(19, -16); c.lineTo(26, 0); c.closePath(); fs(c, roof, lw);
    c.beginPath(); c.moveTo(-14, -6); c.lineTo(0, -28); c.lineTo(14, -6); c.closePath(); fs(c, '#c75a8a', lw);
    c.strokeStyle = INK; c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, -28); c.lineTo(0, -36); c.stroke();
    c.beginPath(); c.moveTo(0, -36); c.lineTo(8, -33); c.lineTo(0, -30); fs(c, '#e8b33a', 1);
    c.beginPath(); c.moveTo(-5, 24); c.lineTo(-5, 14); c.arc(0, 14, 5, Math.PI, 0); c.lineTo(5, 24); fs(c, '#8a5a3a', 1.4);
    [[-19, 8], [19, 8], [0, 2]].forEach(([x, y]) => { c.beginPath(); c.roundRect(x - 2.5, y, 5, 7, 2.5); fs(c, '#f7d36a', 1.2); });
  },
  // ───────── MANGA ─────────
  katana(c) {
    c.save(); c.rotate(-0.75);
    c.beginPath(); c.moveTo(-4, -2.5); c.quadraticCurveTo(16, -5, 34, -6); c.lineTo(31, 1); c.quadraticCurveTo(14, 2.5, -4, 2.5); c.closePath();
    const g = c.createLinearGradient(0, -5, 0, 3); g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, '#c9d2dc'); g.addColorStop(1, '#8b97a6'); fs(c, g, 1.6);
    c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, -1.5); c.quadraticCurveTo(16, -3.5, 30, -4.5); c.stroke();
    ellipse(c, -6, 0, 3, 7.5); fs(c, '#d9a63a', 1.6);
    c.beginPath(); c.roundRect(-28, -3.2, 21, 6.4, 2); fs(c, '#2a1d2a', 1.6);
    c.fillStyle = '#efe6d8'; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-25 + i * 5, 0); c.lineTo(-23 + i * 5, -2.4); c.lineTo(-21 + i * 5, 0); c.lineTo(-23 + i * 5, 2.4); c.fill(); }
    circle(c, -29, 0, 3.2); fs(c, '#d9a63a', 1.4);
    c.restore();
  },
  shuriken(c, t) {
    c.save(); c.rotate(t * 4);
    star(c, 0, 0, 24, 7, 4, 0);
    fs(c, rgrad(c, -6, -6, 2, 26, [[0, '#f4f6f8'], [0.6, '#9aa6b4'], [1, '#5c6672']]), lw);
    c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 1; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; c.beginPath(); c.moveTo(Math.cos(a) * 6, Math.sin(a) * 6); c.lineTo(Math.cos(a) * 20, Math.sin(a) * 20); c.stroke(); }
    circle(c, 0, 0, 4.5); fs(c, '#2a2a30', 1.4);
    c.restore();
  },
  mask(c) {
    c.beginPath();
    c.moveTo(0, 26); c.bezierCurveTo(-10, 18, -20, 8, -20, -4); c.lineTo(-22, -26); c.lineTo(-10, -14);
    c.quadraticCurveTo(0, -18, 10, -14); c.lineTo(22, -26); c.lineTo(20, -4); c.bezierCurveTo(20, 8, 10, 18, 0, 26); c.closePath();
    fs(c, rgrad(c, 0, -2, 3, 30, [[0, '#ffffff'], [1, '#ecdcd0']]), lw);
    c.beginPath(); c.moveTo(-19, -21); c.lineTo(-12, -14); c.lineTo(-18, -8); c.closePath(); c.fillStyle = '#d9342b'; c.fill();
    c.beginPath(); c.moveTo(19, -21); c.lineTo(12, -14); c.lineTo(18, -8); c.closePath(); c.fill();
    c.strokeStyle = '#d9342b'; c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(-14, -3); c.quadraticCurveTo(-8, -8, -3, -2); c.stroke(); c.beginPath(); c.moveTo(14, -3); c.quadraticCurveTo(8, -8, 3, -2); c.stroke();
    c.fillStyle = INK; c.beginPath(); c.ellipse(-8, -2, 4, 1.5, -0.2, 0, Math.PI * 2); c.fill(); c.beginPath(); c.ellipse(8, -2, 4, 1.5, 0.2, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.moveTo(0, -12); c.lineTo(0, -6); c.strokeStyle = '#d9342b'; c.lineWidth = 2; c.stroke();
    circle(c, -3, -14, 1.6); c.fillStyle = '#d9342b'; c.fill(); circle(c, 3, -14, 1.6); c.fill();
    c.beginPath(); c.moveTo(-6, 14); c.quadraticCurveTo(0, 19, 6, 14); c.strokeStyle = '#d9342b'; c.lineWidth = 2; c.stroke();
    circle(c, 0, 8, 2); c.fillStyle = INK; c.fill();
  },
  sigil(c, t) {
    c.save(); c.shadowColor = '#7fd8ff'; c.shadowBlur = 10;
    c.strokeStyle = '#6fd0ff'; c.lineWidth = 2.4; circle(c, 0, 0, 22); c.stroke();
    c.lineWidth = 1.4; circle(c, 0, 0, 17); c.stroke();
    c.rotate(t * 1.5);
    c.strokeStyle = '#c69bff'; c.lineWidth = 2;
    star(c, 0, 0, 16, 16 * Math.cos(Math.PI / 3), 3); c.stroke();
    c.rotate(Math.PI); star(c, 0, 0, 16, 8, 3); c.stroke();
    c.fillStyle = '#bdf0ff';
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; c.save(); c.rotate(a); c.fillRect(-1, -21, 2, 3); c.restore(); }
    c.restore();
    circle(c, 0, 0, 4); c.fillStyle = '#ffffff'; c.fill();
  },
  spirit(c, t) {
    const b = Math.sin(t * 4) * 2;
    c.save(); c.translate(0, b);
    c.beginPath(); c.moveTo(-14, 10); c.quadraticCurveTo(-4, 30, 6, 22); c.quadraticCurveTo(0, 18, 4, 12); fs(c, 'rgba(150,200,255,.7)', 1.4, '#5a7fb0');
    c.beginPath(); c.moveTo(-14, -6); c.lineTo(-16, -22); c.lineTo(-5, -14); c.closePath(); fs(c, '#eae4f7', lw);
    c.beginPath(); c.moveTo(14, -6); c.lineTo(16, -22); c.lineTo(5, -14); c.closePath(); fs(c, '#eae4f7', lw);
    ellipse(c, 0, 0, 17, 15); fs(c, rgrad(c, -4, -4, 2, 20, [[0, '#ffffff'], [1, '#d7cdf0']]), lw);
    ellipse(c, -6, -1, 3.4, 4.4); c.fillStyle = INK; c.fill(); ellipse(c, 6, -1, 3.4, 4.4); c.fill();
    circle(c, -5, -2.5, 1.2); c.fillStyle = '#fff'; c.fill(); circle(c, 7, -2.5, 1.2); c.fill();
    circle(c, -11, 5, 2.5); c.fillStyle = 'rgba(240,120,150,.5)'; c.fill(); circle(c, 11, 5, 2.5); c.fill();
    c.beginPath(); c.moveTo(-3, 6); c.quadraticCurveTo(0, 9, 3, 6); c.strokeStyle = INK; c.lineWidth = 1.4; c.stroke();
    c.restore();
  },
  // ───────── COMICS ─────────
  heromask(c) {
    c.beginPath();
    c.moveTo(-26, -6); c.bezierCurveTo(-20, -14, -6, -12, 0, -5); c.bezierCurveTo(6, -12, 20, -14, 26, -6);
    c.bezierCurveTo(26, 6, 14, 11, 7, 8); c.quadraticCurveTo(0, 3, -7, 8); c.bezierCurveTo(-14, 11, -26, 6, -26, -6); c.closePath();
    c.moveTo(-6, -1); c.ellipse(-12, -1, 6, 3.6, 0.15, 0, Math.PI * 2);
    c.moveTo(18, -1); c.ellipse(12, -1, 6, 3.6, -0.15, 0, Math.PI * 2);
    c.fillStyle = '#d93a32'; c.fill('evenodd'); c.lineWidth = lw; c.strokeStyle = INK; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-20, -8); c.quadraticCurveTo(-12, -11, -5, -6); c.stroke();
    c.strokeStyle = '#d93a32'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-26, -4); c.quadraticCurveTo(-32, 4, -28, 14); c.moveTo(26, -4); c.quadraticCurveTo(32, 4, 28, 14); c.stroke();
  },
  cape(c, t) {
    const w = Math.sin(t * 5) * 3;
    c.beginPath(); c.moveTo(-8, -20); c.quadraticCurveTo(0, -16, 8, -20);
    c.bezierCurveTo(14, -6, 20 + w, 10, 24 + w, 22); c.quadraticCurveTo(16, 18 - w, 10, 24); c.quadraticCurveTo(3, 18 + w, -3, 24); c.quadraticCurveTo(-10, 18, -16, 23); c.quadraticCurveTo(-20 - w, 18, -24 - w, 22);
    c.bezierCurveTo(-18, 8, -14, -6, -8, -20); c.closePath();
    const g = c.createLinearGradient(-24, 0, 24, 0); g.addColorStop(0, '#9c1f1f'); g.addColorStop(0.5, '#e0433a'); g.addColorStop(1, '#a52222'); fs(c, g, lw);
    c.strokeStyle = 'rgba(80,0,0,.35)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-2, -16); c.quadraticCurveTo(-4, 4, -6, 20); c.moveTo(4, -16); c.quadraticCurveTo(8, 4, 12, 20); c.stroke();
    circle(c, -8, -19, 3.5); fs(c, '#f2c230', 1.4); circle(c, 8, -19, 3.5); fs(c, '#f2c230', 1.4);
  },
  bubble(c) {
    c.beginPath(); c.ellipse(0, -4, 25, 17, 0, 0, Math.PI * 2); c.moveTo(-8, 10); c.lineTo(-16, 24); c.lineTo(2, 12);
    fs(c, '#ffffff', 0);
    c.beginPath(); c.moveTo(-6, 11.6); c.lineTo(-16, 24); c.lineTo(2, 12.6);
    c.ellipse(0, -4, 25, 17, 0, 1.47, 1.47 + Math.PI * 2 - 0.5);
    c.closePath(); fs(c, '#ffffff', lw);
    c.font = `bold 15px ${COMIC}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = '#d9342b'; c.fillText('WOW!', 0, -3); c.lineWidth = 0.8; c.strokeStyle = INK; c.strokeText('WOW!', 0, -3);
  },
  rocket(c, t) {
    c.save(); c.rotate(0.6);
    const fl = 6 + Math.sin(t * 20) * 3;
    c.beginPath(); c.moveTo(-6, 18); c.quadraticCurveTo(0, 22 + fl, 6, 18); fs(c, '#ffb43a', 1.2, '#d0601a');
    c.beginPath(); c.moveTo(-3, 18); c.quadraticCurveTo(0, 20 + fl * 0.6, 3, 18); c.fillStyle = '#fff2a0'; c.fill();
    c.beginPath(); c.moveTo(-8, 8); c.lineTo(-15, 20); c.lineTo(-6, 17); c.closePath(); fs(c, '#d93a32', 1.6);
    c.beginPath(); c.moveTo(8, 8); c.lineTo(15, 20); c.lineTo(6, 17); c.closePath(); fs(c, '#d93a32', 1.6);
    c.beginPath(); c.moveTo(0, -26); c.bezierCurveTo(12, -14, 10, 8, 7, 18); c.lineTo(-7, 18); c.bezierCurveTo(-10, 8, -12, -14, 0, -26); c.closePath();
    const g = c.createLinearGradient(-10, 0, 10, 0); g.addColorStop(0, '#d8d8e0'); g.addColorStop(0.4, '#ffffff'); g.addColorStop(1, '#a8a8b8'); fs(c, g, lw);
    c.beginPath(); c.moveTo(0, -26); c.bezierCurveTo(5, -21, 7, -17, 8, -14); c.lineTo(-8, -14); c.bezierCurveTo(-7, -17, -5, -21, 0, -26); fs(c, '#d93a32', 1.4);
    circle(c, 0, -3, 5); fs(c, '#7fc6ee', 1.6); circle(c, -1.5, -4.5, 1.6); c.fillStyle = '#fff'; c.fill();
    c.restore();
  },
  boom(c, t) {
    const s = 1 + Math.sin(t * 6) * 0.05;
    c.save(); c.scale(s, s);
    star(c, 0, 0, 26, 16, 11, 0.2); fs(c, '#f2c230', lw);
    star(c, 0, 0, 18, 11, 9, 0.5); c.fillStyle = '#e8572a'; c.fill();
    c.font = `bold 15px ${COMIC}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.save(); c.rotate(-0.15); c.fillStyle = '#fff'; c.fillText('BAM!', 0, 1); c.lineWidth = 1; c.strokeStyle = INK; c.strokeText('BAM!', 0, 1); c.restore();
    c.restore();
  },
  // ───────── ADULT FICTION ─────────
  key(c) {
    c.save(); c.rotate(-0.6);
    const gold = rgrad(c, -14, -3, 2, 30, [[0, '#fbe7a1'], [0.6, '#d4a43c'], [1, '#8f6a1f']]);
    c.beginPath(); c.rect(-6, -2.6, 32, 5.2); fs(c, gold, 1.6);
    c.beginPath(); c.moveTo(16, 2); c.lineTo(16, 10); c.lineTo(20, 10); c.lineTo(20, 6); c.lineTo(23, 6); c.lineTo(23, 11); c.lineTo(26, 11); c.lineTo(26, 2); fs(c, gold, 1.6);
    [[-14, -6], [-14, 6], [-22, 0]].forEach(([x, y]) => { circle(c, x, y, 6); fs(c, gold, 1.6); });
    circle(c, -16, 0, 6.5); fs(c, gold, 1.6);
    circle(c, -16, 0, 2.6); c.fillStyle = '#5a3a1a'; c.fill();
    c.restore();
  },
  magnifier(c) {
    c.save(); c.rotate(0.7);
    c.beginPath(); c.roundRect(-3.5, 14, 7, 18, 3); fs(c, '#6b3b22', 1.6);
    c.beginPath(); c.rect(-2.5, 10, 5, 6); fs(c, '#c9a046', 1.2);
    c.restore();
    circle(c, -5, -6, 16); fs(c, '#c9a046', lw);
    circle(c, -5, -6, 12.5); fs(c, rgrad(c, -9, -10, 1, 14, [[0, 'rgba(255,255,255,.95)'], [1, 'rgba(170,215,235,.75)']]), 1.2);
    c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 2; c.beginPath(); c.arc(-5, -6, 9, Math.PI * 1.1, Math.PI * 1.5); c.stroke();
  },
  watch(c, t) {
    c.strokeStyle = '#c9a046'; c.lineWidth = 2; c.setLineDash([3, 2]);
    c.beginPath(); c.moveTo(0, -24); c.bezierCurveTo(14, -30, 26, -18, 22, 4); c.stroke(); c.setLineDash([]);
    circle(c, 0, -22, 3.5); c.lineWidth = 2; c.strokeStyle = INK; c.stroke();
    c.beginPath(); c.rect(-3, -20, 6, 4); fs(c, '#d4a43c', 1.2);
    circle(c, 0, 0, 18); fs(c, rgrad(c, -5, -5, 2, 20, [[0, '#fbe7a1'], [1, '#a77c25']]), lw);
    circle(c, 0, 0, 14); fs(c, '#fbf6e8', 1.2);
    c.strokeStyle = INK; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; c.lineWidth = i % 3 === 0 ? 1.6 : 0.8; c.beginPath(); c.moveTo(Math.cos(a) * 11, Math.sin(a) * 11); c.lineTo(Math.cos(a) * 13, Math.sin(a) * 13); c.stroke(); }
    const m = t * 0.8, h = t * 0.08;
    c.lineWidth = 1.8; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.sin(h) * 7, -Math.cos(h) * 7); c.stroke();
    c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.sin(m) * 11, -Math.cos(m) * 11); c.stroke();
    circle(c, 0, 0, 1.6); c.fillStyle = INK; c.fill();
  },
  letter(c) {
    c.save(); c.rotate(-0.12);
    c.beginPath(); c.rect(-24, -15, 48, 30); fs(c, '#f4e6c8', lw);
    c.beginPath(); c.moveTo(-24, -15); c.lineTo(0, 4); c.lineTo(24, -15); c.lineWidth = 1.6; c.strokeStyle = INK; c.stroke();
    c.beginPath(); c.moveTo(-24, 15); c.lineTo(-6, 0); c.moveTo(24, 15); c.lineTo(6, 0); c.lineWidth = 1; c.stroke();
    circle(c, 0, 3, 6); fs(c, '#a8231f', 1.4);
    c.strokeStyle = '#e9b0a0'; c.lineWidth = 1; star(c, 0, 3, 3.5, 1.5); c.stroke();
    c.restore();
  },
  map(c) {
    c.beginPath(); c.moveTo(-22, -16); c.lineTo(22, -16); c.lineTo(22, 16); c.lineTo(-22, 16); c.closePath();
    fs(c, rgrad(c, 0, 0, 5, 30, [[0, '#f3e2b8'], [1, '#d4b37a']]), lw);
    ellipse(c, -22, 0, 4, 17); fs(c, '#e3c992', 1.6); ellipse(c, 22, 0, 4, 17); fs(c, '#e3c992', 1.6);
    c.strokeStyle = '#8a5a2b'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-14, -8); c.quadraticCurveTo(-6, -12, -2, -4); c.quadraticCurveTo(4, 4, -6, 8); c.stroke();
    c.strokeStyle = '#b8342b'; c.setLineDash([2.5, 2.5]); c.lineWidth = 1.6; c.beginPath(); c.moveTo(-12, 10); c.quadraticCurveTo(0, -2, 10, -6); c.stroke(); c.setLineDash([]);
    c.lineWidth = 2.4; c.beginPath(); c.moveTo(8, -10); c.lineTo(14, -3); c.moveTo(14, -10); c.lineTo(8, -3); c.stroke();
    c.strokeStyle = '#5a3a1a'; c.lineWidth = 1; star(c, 12, 9, 5, 1.4, 4, 0); c.stroke();
  },
  rose(c, t) {
    c.strokeStyle = '#3d7a3a'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -4); c.quadraticCurveTo(-4, 12, 4, 26); c.stroke();
    c.beginPath(); c.ellipse(-8, 12, 7, 3.5, -0.6, 0, Math.PI * 2); fs(c, '#5aa04e', 1.4);
    c.beginPath(); c.ellipse(9, 16, 7, 3.5, 0.6, 0, Math.PI * 2); fs(c, '#5aa04e', 1.4);
    c.save(); c.translate(0, -10); c.rotate(Math.sin(t * 2) * 0.08);
    ellipse(c, 0, 2, 14, 11); fs(c, '#b8202a', lw);
    ellipse(c, -6, 0, 8, 9, -0.3); fs(c, '#d8333a', 1.4);
    ellipse(c, 6, 0, 8, 9, 0.3); fs(c, '#d8333a', 1.4);
    ellipse(c, 0, -3, 7, 6); fs(c, '#e8474a', 1.4);
    c.strokeStyle = '#8a1018'; c.lineWidth = 1.4; c.beginPath(); c.arc(0, -3, 3.5, 0.3, Math.PI * 1.7); c.stroke();
    c.restore();
  },
  // ───────── NON-FICTION ─────────
  microscope(c) {
    c.beginPath(); c.roundRect(-18, 18, 30, 7, 2); fs(c, '#3a3a44', lw);
    c.beginPath(); c.moveTo(4, 18); c.quadraticCurveTo(16, 4, 6, -12); c.lineWidth = 7; c.strokeStyle = INK; c.stroke(); c.lineWidth = 4.5; c.strokeStyle = '#4a4a56'; c.stroke();
    c.beginPath(); c.rect(-14, 4, 18, 4); fs(c, '#4a4a56', 1.4);
    c.save(); c.translate(-2, -4); c.rotate(-0.45);
    c.beginPath(); c.rect(-5, -18, 10, 22); fs(c, '#d4a43c', lw);
    c.beginPath(); c.rect(-6.5, -24, 13, 7); fs(c, '#e8c060', 1.6);
    c.beginPath(); c.rect(-3, 4, 6, 6); fs(c, '#a8a8b8', 1.4);
    c.restore();
    circle(c, -6, 13, 3); fs(c, '#cfe8f5', 1.2);
  },
  telescope(c) {
    c.strokeStyle = '#6b3b22'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 2); c.lineTo(-12, 26); c.moveTo(0, 2); c.lineTo(12, 26); c.moveTo(0, 2); c.lineTo(2, 26); c.stroke();
    c.save(); c.rotate(-0.55);
    c.beginPath(); c.rect(-24, -4, 14, 8); fs(c, '#d4a43c', lw);
    c.beginPath(); c.rect(-11, -5.5, 18, 11); fs(c, '#2f4f7a', lw);
    c.beginPath(); c.rect(6, -7, 18, 14); fs(c, '#d4a43c', lw);
    ellipse(c, 24, 0, 2.5, 7); fs(c, '#bfe3f5', 1.4);
    c.strokeStyle = '#8f6a1f'; c.lineWidth = 1; c.beginPath(); c.moveTo(-6, -5.5); c.lineTo(-6, 5.5); c.stroke();
    c.restore();
    sparkle(c, 20, -24, 4, '#fff6c0');
  },
  fossil(c) {
    circle(c, 0, 0, 23); fs(c, rgrad(c, -6, -6, 4, 26, [[0, '#e9dcc0'], [1, '#b9a47e']]), lw);
    c.strokeStyle = '#6b5434'; c.lineWidth = 2.2; c.beginPath();
    for (let a = 0; a < Math.PI * 6; a += 0.1) { const r = 1.5 + a * 1.0; const x = Math.cos(a) * r, y = Math.sin(a) * r; if (a === 0) c.moveTo(x, y); else c.lineTo(x, y); }
    c.stroke();
    c.lineWidth = 1; for (let a = 1; a < Math.PI * 6; a += 0.55) { const r = 1.5 + a; c.beginPath(); c.moveTo(Math.cos(a) * r, Math.sin(a) * r); c.lineTo(Math.cos(a) * (r + 5.5), Math.sin(a) * (r + 5.5)); c.stroke(); }
  },
  globe(c, t) {
    c.strokeStyle = '#8f6a1f'; c.lineWidth = 3; c.beginPath(); c.arc(0, -3, 22, Math.PI * 0.6, Math.PI * 1.9); c.stroke();
    c.beginPath(); c.moveTo(0, 19); c.lineTo(0, 24); c.stroke();
    c.beginPath(); c.ellipse(0, 25, 11, 3.5, 0, 0, Math.PI * 2); fs(c, '#6b3b22', 1.6);
    c.save(); circle(c, 0, -3, 17); fs(c, rgrad(c, -6, -9, 2, 20, [[0, '#a8d8ef'], [1, '#3f7fb0']]), lw);
    c.clip();
    c.fillStyle = '#7fb85a';
    const off = ((t * 8) % 60) - 30;
    for (const dx of [off - 60, off, off + 60]) {
      c.beginPath(); c.ellipse(dx - 6, -10, 8, 5, 0.4, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.ellipse(dx + 4, 2, 5, 9, -0.3, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.ellipse(dx + 16, -8, 6, 4, 0.2, 0, Math.PI * 2); c.fill();
    }
    c.restore();
    circle(c, 0, -3, 17); c.lineWidth = 2; c.strokeStyle = INK; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1; c.beginPath(); c.ellipse(0, -3, 17, 6, 0, 0, Math.PI * 2); c.stroke();
  },
  planet(c) {
    c.save(); c.rotate(-0.35);
    c.beginPath(); c.ellipse(0, 0, 28, 8, 0, Math.PI, Math.PI * 2); c.lineWidth = 4.5; c.strokeStyle = INK; c.stroke(); c.lineWidth = 2.6; c.strokeStyle = '#e8d29a'; c.stroke();
    circle(c, 0, 0, 15); fs(c, rgrad(c, -5, -5, 2, 17, [[0, '#ffe2a8'], [1, '#d28a3a']]), lw);
    c.save(); circle(c, 0, 0, 15); c.clip(); c.fillStyle = 'rgba(160,80,30,.45)'; c.fillRect(-16, -5, 32, 3); c.fillRect(-16, 4, 32, 2.5); c.restore();
    c.beginPath(); c.ellipse(0, 0, 28, 8, 0, 0, Math.PI); c.lineWidth = 4.5; c.strokeStyle = INK; c.stroke(); c.lineWidth = 2.6; c.strokeStyle = '#e8d29a'; c.stroke();
    c.restore();
    sparkle(c, 20, -20, 3, '#fff'); sparkle(c, -22, 18, 2.5, '#fff');
  },
  flask(c, t) {
    c.beginPath(); c.moveTo(-5, -22); c.lineTo(-5, -8); c.lineTo(-18, 18); c.quadraticCurveTo(-19, 23, -13, 23); c.lineTo(13, 23); c.quadraticCurveTo(19, 23, 18, 18); c.lineTo(5, -8); c.lineTo(5, -22); c.closePath();
    fs(c, 'rgba(225,240,248,.85)', lw);
    c.save(); c.clip();
    c.beginPath(); c.moveTo(-20, 6 + Math.sin(t * 3) * 1.5); c.quadraticCurveTo(0, 2, 20, 6 - Math.sin(t * 3) * 1.5); c.lineTo(20, 25); c.lineTo(-20, 25); c.fillStyle = '#6fcf7a'; c.fill();
    c.restore();
    for (let i = 0; i < 3; i++) { const p = ((t * 0.7 + i / 3) % 1); circle(c, -3 + i * 3, 18 - p * 34, 1.6 + p * 1.6); c.strokeStyle = '#3a8a4a'; c.lineWidth = 1; c.stroke(); }
    c.beginPath(); c.rect(-7, -25, 14, 4); fs(c, '#c9a046', 1.4);
  },
  // ───────── POETRY ─────────
  quill(c) {
    c.save(); c.rotate(0.65);
    c.beginPath(); c.moveTo(0, 28); c.quadraticCurveTo(-12, 0, -3, -28); c.quadraticCurveTo(10, -6, 0, 28); c.closePath();
    fs(c, rgrad(c, -2, -8, 2, 30, [[0, '#ffffff'], [1, '#e2d8ea']]), lw);
    c.strokeStyle = '#9a8aa8'; c.lineWidth = 0.9;
    for (let i = -22; i < 18; i += 4) { c.beginPath(); c.moveTo(-1 + i * 0.04, i); c.lineTo(-7 + Math.abs(i) * 0.08, i - 5); c.moveTo(-1 + i * 0.04, i); c.lineTo(5 - Math.abs(i) * 0.08, i - 4); c.stroke(); }
    c.strokeStyle = INK; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-3, -28); c.quadraticCurveTo(-3, 0, 0, 28); c.stroke();
    c.beginPath(); c.moveTo(-1.5, 24); c.lineTo(0, 33); c.lineTo(1.5, 24); fs(c, '#2a2a3a', 1);
    c.restore();
  },
  ink(c) {
    c.beginPath(); c.moveTo(-14, -4); c.quadraticCurveTo(-18, 22, -10, 22); c.lineTo(10, 22); c.quadraticCurveTo(18, 22, 14, -4); c.quadraticCurveTo(0, -10, -14, -4); c.closePath();
    fs(c, rgrad(c, -5, 5, 2, 22, [[0, '#4a5aa8'], [1, '#1a1f48']]), lw);
    c.beginPath(); c.rect(-6, -14, 12, 8); fs(c, '#2a2f58', 1.6);
    c.beginPath(); c.roundRect(-7.5, -20, 15, 7, 2); fs(c, '#a8784a', 1.6);
    c.beginPath(); c.rect(-10, 4, 20, 10); fs(c, '#f4e6c8', 1.2);
    c.font = `italic bold 8px ${SERIF}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = INK; c.fillText('Ink', 0, 9.5);
    c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-10, 0); c.quadraticCurveTo(-12, 10, -9, 18); c.stroke();
  },
  flower(c, t) {
    c.strokeStyle = '#3d7a3a'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 2); c.quadraticCurveTo(3, 14, -2, 26); c.stroke();
    c.beginPath(); c.ellipse(-7, 16, 7, 3, -0.5, 0, Math.PI * 2); fs(c, '#5aa04e', 1.3);
    c.save(); c.translate(0, -6); c.rotate(t * 0.5);
    for (let i = 0; i < 7; i++) { c.save(); c.rotate(i * Math.PI * 2 / 7); ellipse(c, 0, -10, 5.5, 9); fs(c, i % 2 ? '#f7b6cf' : '#f29bc0', 1.4); c.restore(); }
    circle(c, 0, 0, 6); fs(c, '#f4cf55', 1.4);
    c.restore();
  },
  butterfly(c, t) {
    const f = 0.35 + Math.abs(Math.sin(t * 7)) * 0.65;
    c.save(); c.scale(f, 1);
    [[-1], [1]].forEach(([s]) => {
      c.beginPath(); c.moveTo(0, -2); c.bezierCurveTo(s * 10, -26, s * 30, -20, s * 24, -4); c.quadraticCurveTo(s * 16, 0, 0, 0); fs(c, '#4f8fd0', lw);
      c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(s * 20, 2, s * 24, 20, s * 10, 20); c.quadraticCurveTo(s * 4, 14, 0, 2); fs(c, '#f29a3a', lw);
      circle(c, s * 17, -12, 3); c.fillStyle = '#fff'; c.fill(); circle(c, s * 12, 11, 2.4); c.fillStyle = '#ffe2a0'; c.fill();
    });
    c.restore();
    ellipse(c, 0, 2, 2.6, 13); fs(c, '#3a2a2a', 1.2);
    c.strokeStyle = INK; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-1, -10); c.quadraticCurveTo(-4, -18, -8, -20); c.moveTo(1, -10); c.quadraticCurveTo(4, -18, 8, -20); c.stroke();
  },
  notes(c, t) {
    const b = Math.sin(t * 5) * 2;
    c.fillStyle = '#2a1f3a'; c.strokeStyle = '#2a1f3a';
    c.save(); c.translate(0, b);
    ellipse(c, -12, 12, 6, 4.5, -0.4); c.fill(); ellipse(c, 10, 6, 6, 4.5, -0.4); c.fill();
    c.lineWidth = 2.4; c.beginPath(); c.moveTo(-7, 11); c.lineTo(-7, -14); c.lineTo(15, -20); c.lineTo(15, 5); c.stroke();
    c.lineWidth = 4; c.beginPath(); c.moveTo(-7, -13); c.lineTo(15, -19); c.moveTo(-7, -7); c.lineTo(15, -13); c.stroke();
    c.restore();
    c.save(); c.translate(-18, -16 - b);
    ellipse(c, 0, 8, 4, 3, -0.4); c.fill(); c.lineWidth = 1.8; c.beginPath(); c.moveTo(3.5, 7); c.lineTo(3.5, -8); c.quadraticCurveTo(9, -4, 8, 2); c.stroke();
    c.restore();
  },
  letterA(c, t) {
    c.font = `italic bold 44px ${SERIF}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.lineWidth = 4; c.strokeStyle = '#8a1f2a'; c.strokeText('A', -2, 2);
    c.fillStyle = rgrad(c, -4, -6, 2, 24, [[0, '#fff3b0'], [1, '#d4a43c']]); c.fillText('A', -2, 2);
    c.font = `italic 16px ${SERIF}`; c.fillStyle = '#5a2a6a';
    c.fillText('b', 17, -14 + Math.sin(t * 3) * 3); c.fillText('c', -20, -16 + Math.cos(t * 3) * 3);
    c.strokeStyle = '#8a1f2a'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-22, 20); c.bezierCurveTo(-10, 28, 8, 12, 22, 22); c.stroke();
  },
  star(c) {
    star(c, 0, 0, 24, 10); fs(c, rgrad(c, -4, -6, 2, 26, [[0, '#fff6c0'], [1, '#f0b62a']]), lw);
  },
  heartObj(c) { heart(c, 0, 4, 22); fs(c, '#e04a5a', lw); },
};

export function drawObject(ctx: Ctx, id: string, size: number, t = 0) {
  const d = D[id]; if (!d) return;
  ctx.save(); ctx.scale(size / 50, size / 50); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  d(ctx, t);
  ctx.restore();
}

export const OBJECT_IDS = Object.keys(D);
