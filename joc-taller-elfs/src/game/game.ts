// The living workshop: simulation, animation controllers, rendering and input
import { W, H, Ctx, INK, SERIF, COMIC, clamp, lerp, smooth, easeOutBack, easeOutCubic, rand, pick, shuffle, rr, fs, circle, ellipse, star, sparkle, heart, wrapText, makeCanvas, brushTexture, grainCanvas, glowSprite, vgrad, Pt } from './utils';
import { BOOKS, BookDef, CAT, CATS, CatId, DIFF, Difficulty, Lang, STR } from './data';
import { drawObject } from './objects';
import { BASE, Pose, Key, sample, mix, full, drawElf, STYLES, ElfOut } from './elf';
import { BELT, CHUTE, BASKET, WIN, paintWall, paintWindowScene, paintBelt, drawBeltDynamic, drawClockDynamic, drawMachineryDynamic, drawLights, drawSack, drawBasket, drawPresentPile, paintLightOverlay, paintVignette, chimneyPoints, clipWindows, shadeHex, gear } from './scene';
import { renderBox, boxX, BOX_W, BOX_H, BOX_Y, BOX_PAD, drawRail } from './boxes';

export type Mode = 'demo' | 'play' | 'ending';
export interface HudState { score: number; time: number; streak: number }
export interface Results { score: number; correct: number; wrong: number; missed: number; bestStreak: number; perCat: Record<CatId, number>; difficulty: Difficulty }
export interface Sfx { play(name: string, opt?: number): void }

const BW = 84, BH = 108, COVER_RES = 2.6;
const COVER_PALETTE = ['#7b2f33', '#2f5a7a', '#3c6a4a', '#8a5a2a', '#5a3a6a', '#a8463a', '#2a4a5a', '#6a6a3a', '#9a3a5a', '#3a4a7a', '#7a5a3a', '#4a6a6a'];
const MOUTH_Y = [16, 48, 48, 53, 44, 54];
const LIB_X = 650, WRAP_X = 905, BOW_X = 1095;

interface Book {
  id: number; def: BookDef; cat: CatId; x: number;
  state: 'chute' | 'belt' | 'drag' | 'fly' | 'gone'; t: number;
  cover: HTMLCanvasElement; tilt: number;
  obj: string; objMerged: boolean; flash: number;
  gestured: boolean; badge: boolean; badgeT: number;
  wrapT: number; bowT: number;
  dx: number; dy: number;
  fly?: { x0: number; y0: number; s0: number; r0: number; tx: () => number; ty: () => number; s1: number; r1: number; dur: number; arc: number; done: () => void };
  fx: number; fy: number; fs: number; fr: number;
}
interface Obj { id: string; book: Book; phase: 'held' | 'fly' | 'hover' | 'merge' | 'poof'; t: number; x: number; y: number; sx: number; sy: number; rot: number; size: number }
interface Part { x: number; y: number; vx: number; vy: number; g: number; life: number; max: number; type: string; col: string; size: number; rot: number; vr: number; text?: string; back?: boolean }

class Rig {
  cur: Pose = { ...BASE }; from: Pose | null = null; bt = 0; bd = 0.3;
  blend(d = 0.3) { this.from = { ...this.cur }; this.bt = 0; this.bd = d; }
  update(target: Pose, dt: number) {
    if (this.from) { this.bt += dt; const u = smooth(this.bt / this.bd); this.cur = mix(this.from, target, u); if (u >= 1) this.from = null; }
    else this.cur = target;
  }
}

// ───────── keyframes ─────────
const SACK_IDLE: Pose = full(BASE, { ls: 0.3, le: -0.4, rs: 0.3, re: -0.4, look: 0.5, mouth: 1 });
const SACK_KEYS: Key[] = [
  { t: 0, p: { ls: 0.3, le: -0.4, rs: 0.3, re: -0.4, look: 0.5 } },
  { t: 0.3, p: { lean: -0.75, ls: -0.9, le: 0.2, rs: -0.7, re: 0.3, look: -0.8, head: -0.2, eye: 0.6, mouth: 0, y: 4, hat: -0.3 } },
  { t: 0.55, p: { lean: -0.85, ls: -1.1, le: 0.1, rs: -0.5, re: 0.5, look: -0.8, head: -0.3, eye: 0.6, mouth: 0, y: 6, hat: -0.4 } },
  { t: 0.8, p: { lean: -0.8, ls: -0.8, le: 0.3, rs: -0.9, re: 0.1, look: -0.8, head: -0.1, eye: 0.6, mouth: 0, y: 5, hat: -0.2 } },
  { t: 1.0, p: { lean: -0.05, ls: 0.4, le: -0.3, rs: 2.7, re: 0.2, look: 0.3, eye: 1.4, mouth: 2, brow: 1, y: -6, hat: 0.4, rh: 1 } },
  { t: 1.35, p: { lean: 0, ls: 0.4, le: -0.5, rs: 1.5, re: 2.2, look: 0.5, head: 0.15, eye: 1.4, mouth: 2, brow: 1, rh: 1 } },
  { t: 1.9, p: { lean: 0.03, ls: 0.6, le: -1.6, rs: 1.45, re: 2.25, look: 0.6, head: -0.12, eye: 1, mouth: 3, brow: 0.6, rh: 1 } },
  { t: 2.2, p: { lean: -0.28, ls: 1.0, le: 0, rs: 3.4, re: 0.5, look: 0.8, eye: 1, mouth: 0, brow: -0.6, rh: 1, hat: -0.3 } },
  { t: 2.4, p: { lean: 0.3, ls: 0.2, le: -0.4, rs: 1.6, re: 0.1, look: 0.9, eye: 1.4, mouth: 3, brow: 0.5, rh: 0, hat: 0.5 } },
  { t: 2.75, p: { lean: 0.12, ls: 0.3, le: -0.4, rs: 1.1, re: 0.1, look: 0.9, mouth: 3, rh: 0 } },
  { t: 3.1, p: { ls: 0.3, le: -0.4, rs: 0.3, re: -0.4, look: 0.5, mouth: 1 } },
];
const LIB_IDLE: Pose = full(BASE, { ls: 0.1, le: -1.5, rs: 0.1, re: -1.5, head: 0.1, look: -0.2, eye: 0.7, mouth: 1 });
const G = (p: Partial<Pose>) => p;
const GESTURES: Record<CatId, Key[]> = {
  kids: [
    { t: 0, p: G({}) },
    { t: 0.4, p: G({ ls: 2.1, le: 0.3, rs: 2.1, re: 0.3, mouth: 3, eye: 1.4, brow: 0.6, look: 0, head: 0 }) },
    { t: 0.95, p: G({ ls: -0.45, le: -2.1, rs: -0.45, re: -2.1, head: 0.22, eye: 0, mouth: 1, sq: 0.97 }) },
    { t: 1.45, p: G({ ls: -0.45, le: -2.1, rs: -0.45, re: -2.1, head: 0.32, lean: 0.12, eye: 0, mouth: 1 }) },
    { t: 1.95, p: G({ ls: -0.45, le: -2.1, rs: -0.45, re: -2.1, head: -0.12, lean: -0.12, eye: 0, mouth: 1 }) },
    { t: 2.4, p: G({ ls: 0.1, le: -1.5, rs: 0.1, re: -1.5, head: 0.1, look: -0.2, eye: 0.7, mouth: 1 }) },
  ],
  manga: [
    { t: 0, p: G({}) },
    { t: 0.25, p: G({ sq: 0.9, y: 6, ls: 0.9, le: 0.8, rs: 0.9, re: 0.8, brow: -1, eye: 0.6, mouth: 0 }) },
    { t: 0.55, p: G({ y: -26, lean: 0.1, ls: -0.4, le: -2.3, rs: -0.4, re: -2.3, eye: 0.5, brow: -1, mouth: 0, hat: 0.7, lh: 1, rh: 1 }) },
    { t: 0.95, p: G({ y: 0, lean: -0.16, ls: -0.4, le: -2.3, rs: -0.4, re: -2.3, look: 0.7, eye: 0.5, brow: -1, mouth: 0, lh: 1, rh: 1 }) },
    { t: 1.5, p: G({ y: 0, lean: -0.12, ls: -0.42, le: -2.25, rs: -0.42, re: -2.25, look: 0.8, eye: 0.5, brow: -1, mouth: 0, lh: 1, rh: 1 }) },
    { t: 1.85, p: G({ lean: 0.08, ls: 0.6, le: -1.8, rs: 1.6, re: 0, rh: 2, look: 0.9, eye: 0.5, brow: -1, mouth: 3 }) },
    { t: 2.4, p: G({ ls: 0.1, le: -1.5, rs: 0.1, re: -1.5, head: 0.1, look: -0.2, eye: 0.7, mouth: 1 }) },
  ],
  comics: [
    { t: 0, p: G({}) },
    { t: 0.35, p: G({ ls: 2.6, le: 0.6, rs: 2.6, re: 0.6, lh: 1, rh: 1, mouth: 3, brow: 0.6, eye: 1.4, sq: 1.05, y: -6 }) },
    { t: 0.75, p: G({ ls: 0.75, le: -2.1, rs: 2.75, re: 0.3, lh: 1, rh: 1, mouth: 3, brow: 0.8, sq: 1.04, y: -4 }) },
    { t: 1.1, p: G({ ls: 0.75, le: -2.1, rs: 1.25, re: 0, lh: 1, rh: 2, look: 0.8, mouth: 3, lean: 0.12, brow: 0.8 }) },
    { t: 1.9, p: G({ ls: 0.75, le: -2.1, rs: 1.2, re: 0, lh: 1, rh: 2, look: 0.8, mouth: 1, lean: 0.1, brow: 0.5 }) },
    { t: 2.4, p: G({ ls: 0.1, le: -1.5, rs: 0.1, re: -1.5, head: 0.1, look: -0.2, eye: 0.7, mouth: 1 }) },
  ],
  fiction: [
    { t: 0, p: G({}) },
    { t: 0.45, p: G({ rs: 2.2, re: -4.16, rh: 1, ls: 0.55, le: -2.0, look: 0.55, head: 0.18, brow: 1, eye: 1.4, mouth: 0, lean: 0.1 }) },
    { t: 0.85, p: G({ rs: 2.2, re: -4.16, rh: 1, ls: 0.55, le: -2.0, look: 0.6, head: 0.26, brow: 1, eye: 1.4, mouth: 0, lean: 0.14 }) },
    { t: 1.15, p: G({ rs: 2.2, re: -4.16, rh: 1, ls: 0.55, le: -2.0, look: 0.6, head: 0.02, brow: 1, eye: 1.4, mouth: 1, lean: 0.12 }) },
    { t: 1.45, p: G({ rs: 2.2, re: -4.16, rh: 1, ls: 0.55, le: -2.0, look: 0.6, head: 0.26, brow: 0.4, eye: 0.6, mouth: 1, lean: 0.12 }) },
    { t: 1.8, p: G({ rs: 0.5, re: -2.4, ls: 0.55, le: -2.0, look: 0.3, head: 0.05, brow: 0.8, eye: 0.6, mouth: 1 }) },
    { t: 2.4, p: G({ ls: 0.1, le: -1.5, rs: 0.1, re: -1.5, head: 0.1, look: -0.2, eye: 0.7, mouth: 1 }) },
  ],
  science: [
    { t: 0, p: G({}) },
    { t: 0.4, p: G({ rs: 2.35, re: -4.4, rh: 2, eye: 1.4, brow: 0.5, mouth: 0, glasses: 1.15 }) },
    { t: 0.8, p: G({ rs: 2.35, re: -4.4, rh: 2, eye: 1.4, brow: 0.8, mouth: 2, glasses: 1.8 }) },
    { t: 1.15, p: G({ rs: 2.95, re: 0.08, rh: 2, ls: 0.4, le: -0.6, eye: 1.4, brow: 1, mouth: 2, sq: 1.05, y: -8, glasses: 1.8 }) },
    { t: 1.9, p: G({ rs: 2.9, re: 0.12, rh: 2, ls: 0.45, le: -0.6, eye: 1.4, brow: 1, mouth: 3, sq: 1.04, y: -6, glasses: 1.7 }) },
    { t: 2.4, p: G({ ls: 0.1, le: -1.5, rs: 0.1, re: -1.5, head: 0.1, look: -0.2, eye: 0.7, mouth: 1, glasses: 1 }) },
  ],
  poetry: [
    { t: 0, p: G({}) },
    { t: 0.45, p: G({ ls: -0.25, le: -2.1, rs: 2.3, re: 0.5, head: -0.25, eye: 0, mouth: 1, lean: -0.05 }) },
    { t: 1.15, p: G({ ls: -0.25, le: -2.1, rs: 1.35, re: 0.9, head: -0.3, eye: 0, mouth: 1, lean: -0.1 }) },
    { t: 1.8, p: G({ ls: -0.25, le: -2.1, rs: 2.55, re: 0.25, head: -0.18, eye: 0, mouth: 1, lean: 0.05 }) },
    { t: 2.4, p: G({ ls: 0.1, le: -1.5, rs: 0.1, re: -1.5, head: 0.1, look: -0.2, eye: 0.7, mouth: 1 }) },
  ],
};
const WRAP_IDLE = (t: number): Pose => full(BASE, { ls: 0.7, le: -1.2, rs: 0.6 + Math.sin(t * 6) * 0.08, re: -1.3, look: 0.1, head: 0.12, eye: 0.7, mouth: 1, lean: Math.sin(t * 1.3) * 0.03 });
const WRAP_KEYS: Key[] = [
  { t: 0, p: { ls: 0.7, le: -1.2, rs: 0.6, re: -1.3 } },
  { t: 0.25, p: { lean: 0.2, ls: 0.9, le: 0.3, rs: 0.9, re: 0.3, look: 0, head: 0.25, mouth: 0, eye: 0.8 } },
  { t: 0.55, p: { lean: 0.15, ls: 1.5, le: -0.7, rs: 0.3, re: 0.6, head: 0.3, mouth: 1, eye: 0.6 } },
  { t: 0.85, p: { lean: 0.15, ls: 0.3, le: 0.6, rs: 1.5, re: -0.7, head: 0.25, mouth: 1 } },
  { t: 1.1, p: { ls: 0.7, le: -1.2, rs: 0.6, re: -1.3, mouth: 3, eye: 0 } },
];
const BOW_IDLE = (t: number): Pose => { const a = Math.sin(t * 1.8); return full(BASE, { ls: 1.0 + a * 0.25, le: -0.5, rs: 1.0 + a * 0.25, re: -0.5, look: Math.sin(t * 0.9) * 0.5, head: 0.08, eye: 0.8, mouth: 1 }); };
const BOW_KEYS: Key[] = [
  { t: 0, p: { ls: 1.0, le: -0.5, rs: 1.0, re: -0.5 } },
  { t: 0.25, p: { ls: -0.2, le: -1.3, rs: -0.2, re: -1.3, lean: 0.12, head: 0.25, mouth: 0 } },
  { t: 0.45, p: { ls: 0.1, le: -1.6, rs: 0.1, re: -1.6, lean: 0.12, head: 0.25, mouth: 0 } },
  { t: 0.7, p: { ls: 1.5, le: 0, rs: 1.5, re: 0, lean: -0.05, mouth: 3, eye: 1.4, brow: 0.5 } },
  { t: 1.0, p: { ls: 1.0, le: -0.5, rs: 1.0, re: -0.5, mouth: 1 } },
];
const BOW_DROP: Key[] = [
  { t: 0, p: { ls: 1.0, le: -0.5, rs: 1.0, re: -0.5 } },
  { t: 0.2, p: { ls: 2.5, le: 0.3, rs: 2.5, re: 0.3, eye: 1.4, mouth: 2, brow: 1, y: -6, hat: 0.5 } },
  { t: 0.8, p: { ls: 0.6, le: -0.3, rs: 0.6, re: -0.3, eye: 1.4, mouth: 2, brow: 1, head: 0.35, look: 0.6 } },
  { t: 1.2, p: { ls: 0.3, le: 0, rs: 0.3, re: 0, y: 70, lean: 0.4, head: 0.3, eye: 1, mouth: 0 } },
  { t: 1.9, p: { ls: 0.3, le: 0, rs: 0.3, re: 0, y: 70, lean: 0.4, head: 0.3, eye: 1, mouth: 0 } },
  { t: 2.3, p: { ls: 0.9, le: -0.6, rs: 2.6, re: 2.6, y: 0, eye: 0, mouth: 1, head: -0.1 } },
  { t: 3.0, p: { ls: 1.0, le: -0.5, rs: 1.0, re: -0.5, mouth: 1 } },
];
const SLEEP_POSE = (t: number): Pose => full(BASE, { y: 46, ll: 1.35, rl: -1.25, lean: -0.14, head: 0.35 + Math.sin(t * 1.6) * 0.05, sq: 1 + Math.sin(t * 1.6) * 0.02, eye: 0, mouth: 2, ls: 0.4, le: -1.5, rs: 0.4, re: -1.5, hat: 0.7, look: 0.2 });
const WAKE_KEYS: Key[] = [
  { t: 0, p: { y: 46, ll: 1.35, rl: -1.25, lean: -0.14, head: 0.35, eye: 0, mouth: 2, ls: 0.4, le: -1.5, rs: 0.4, re: -1.5, hat: 0.7 } },
  { t: 0.15, p: { y: 20, ll: 0.8, rl: -0.6, lean: 0, head: 0, eye: 1.4, mouth: 2, ls: 2.6, le: 0.3, rs: 2.6, re: 0.3, hat: -0.7, brow: 1 } },
  { t: 0.5, p: { y: 46, ll: 1.35, rl: -1.25, lean: 0, head: 0, eye: 1.4, mouth: 2, ls: 1.2, le: 0, rs: 1.2, re: 0, hat: -0.2, brow: 1, look: -1 } },
  { t: 1.0, p: { y: 46, ll: 1.35, rl: -1.25, eye: 1.4, mouth: 0, ls: 0.6, le: -0.5, rs: 0.6, re: -0.5, look: 1, brow: 0.6 } },
  { t: 1.6, p: { y: 46, ll: 1.35, rl: -1.25, eye: 1, mouth: 0, ls: 0.6, le: -0.5, rs: 2.5, re: 2.3, look: 0.2, head: -0.1 } },
  { t: 2.4, p: { y: 46, ll: 1.35, rl: -1.25, eye: 0, mouth: 2, ls: 2.9, le: 0.2, rs: 2.9, re: 0.2, lean: -0.2, head: -0.2 } },
  { t: 3.4, p: { y: 46, ll: 1.35, rl: -1.25, lean: -0.14, head: 0.35, eye: 0, mouth: 2, ls: 0.4, le: -1.5, rs: 0.4, re: -1.5, hat: 0.7 } },
];

export class Game {
  canvas: HTMLCanvasElement; ctx: Ctx;
  view = { s: 1, ox: 0, oy: 0, rs: 1, cw: 0, ch: 0 };
  lang: Lang = 'va'; diff: Difficulty = 'normal'; mode: Mode = 'demo';
  sfx: Sfx; onHud: (h: HudState) => void; onEnd: (r: Results) => void;
  // layers
  L: Record<string, HTMLCanvasElement> = {}; boxC: HTMLCanvasElement[] = []; glows: HTMLCanvasElement[] = []; grain: HTMLCanvasElement; grainPat: CanvasPattern | null = null;
  // sim
  time = 0; beltOff = 0; speed = 60; spawnT = 0; nextId = 1; bag: BookDef[] = [];
  books: Book[] = []; objs: Obj[] = []; parts: Part[] = []; smoke: Part[] = []; snow: { x: number; y: number; r: number; v: number; p: number }[] = [];
  sack = { rig: new Rig(), t: -1, book: null as Book | null, obj: null as Obj | null, k: 1, out: null as ElfOut | null, wob: 0 };
  lib = { rig: new Rig(), mode: 'idle' as 'idle' | 'gesture', cat: 'kids' as CatId, t: 0, dur: 2.4, fired: new Set<string>(), out: null as ElfOut | null, book: null as Book | null, emit: 0 };
  wrap = { rig: new Rig(), act: -1, out: null as ElfOut | null };
  bow = { rig: new Rig(), act: -1, drop: -1, nextDrop: 14, out: null as ElfOut | null, ribbon: null as Part | null };
  stack = { rig: new Rig(), t: 0, count: 2, placed: false, out: null as ElfOut | null, toppled: false };
  runner = { rig: new Rig(), t: -1, dir: -1 as -1 | 1, next: 5 };
  sleepy = { rig: new Rig(), wake: -1, next: 9 };
  boxFx = CATS.map(() => ({ t: 9, ok: true }));
  // game state
  score = 0; timeLeft = 120; streak = 0; bestStreak = 0; correct = 0; wrong = 0; missed = 0; perCat = {} as Record<CatId, number>; endT = 0;
  lastHud = '';
  // input
  drag: { b: Book; ox: number; oy: number; sx: number; sy: number; t0: number; moved: boolean } | null = null;
  pointer: Pt = { x: -999, y: -999 }; pointerType = 'mouse'; hoverBox = -1; hoverBook: Book | null = null; selected: Book | null = null;
  paused = false; raf = 0; last = 0; dirty = true;

  constructor(canvas: HTMLCanvasElement, sfx: Sfx, onHud: (h: HudState) => void, onEnd: (r: Results) => void) {
    this.canvas = canvas; this.ctx = canvas.getContext('2d')!; this.sfx = sfx; this.onHud = onHud; this.onEnd = onEnd;
    this.grain = grainCanvas(256);
    this.glows = ['rgba(255,120,90,1)', 'rgba(255,220,110,1)', 'rgba(120,210,255,1)', 'rgba(150,255,150,1)', 'rgba(255,150,210,1)'].map(c => glowSprite(c, 64));
    for (const w of WIN) for (let i = 0; i < 34; i++) this.snow.push({ x: w.x + Math.random() * w.w, y: w.y + Math.random() * w.h, r: rand(1, 2.6), v: rand(14, 34), p: rand(0, 6) });
    this.resize();
    this.bindInput();
    this.speed = DIFF.easy.speed;
    // pre-populate belt for an alive first impression
    for (let i = 0; i < 5; i++) { const b = this.spawnBook(); b.state = 'belt'; b.x = 520 + i * 230; b.objMerged = true; b.gestured = b.x > 700; b.wrapT = b.x > 900 ? 1 : -1; b.bowT = b.x > 1100 ? 1 : -1; b.badge = true; }
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.loop);
  }

  destroy() { cancelAnimationFrame(this.raf); this.unbind(); }

  // ───────── layers ─────────
  resize() {
    const r = this.canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cw = Math.max(1, r.width), ch = Math.max(1, r.height);
    this.canvas.width = Math.round(cw * dpr); this.canvas.height = Math.round(ch * dpr);
    const s = Math.min(cw / W, ch / H);
    this.view = { s, ox: (cw - W * s) / 2, oy: (ch - H * s) / 2, rs: Math.min(2.2, s * dpr), cw, ch };
    this.buildLayers();
  }
  setLang(l: Lang) { this.lang = l; this.buildLayers(); }
  buildLayers() {
    const rs = Math.max(0.5, this.view.rs);
    const mk = (paint: (c: Ctx) => void) => { const cv = makeCanvas(W * rs, H * rs); const c = cv.getContext('2d')!; c.scale(rs, rs); c.lineJoin = 'round'; c.lineCap = 'round'; paint(c); return cv; };
    const S = STR[this.lang]; const st = { s1: S.st1, s2: S.st2, s3: S.st3, s4: S.st4 };
    this.L.win = mk(c => { paintWindowScene(c, 0); paintWindowScene(c, 1); });
    this.L.wall = mk(c => paintWall(c, S.banner, st));
    this.L.belt = mk(c => paintBelt(c, st));
    this.L.light = mk(c => paintLightOverlay(c));
    this.L.vig = mk(c => paintVignette(c));
    this.boxC = CATS.map((k, i) => renderBox(k.id, S.cat[k.id], i + 1, rs));
    this.grainPat = this.ctx.createPattern(this.grain, 'repeat');
    // re-render covers? covers are language dependent
    for (const b of this.books) b.cover = this.makeCover(b.def, b.cat);
  }

  // ───────── game control ─────────
  start(diff: Difficulty) {
    this.diff = diff; const cfg = DIFF[diff];
    this.mode = 'play'; this.score = 0; this.timeLeft = cfg.time; this.streak = 0; this.bestStreak = 0; this.correct = 0; this.wrong = 0; this.missed = 0;
    this.perCat = { kids: 0, manga: 0, comics: 0, fiction: 0, science: 0, poetry: 0 };
    this.books.forEach(b => { if (b.state !== 'gone') this.poof(b); });
    this.books = []; this.objs = []; this.selected = null; this.drag = null;
    this.sack.t = -1; this.sack.book = null; this.sack.obj = null;
    this.spawnT = 0.6; this.paused = false; this.bag = [];
    this.emitHud(true);
  }
  toDemo() { this.mode = 'demo'; this.paused = false; this.drag = null; this.selected = null; }
  setPaused(p: boolean) { this.paused = p; }

  emitHud(force = false) {
    const h = { score: this.score, time: Math.ceil(this.timeLeft), streak: this.streak };
    const key = `${h.score}|${h.time}|${h.streak}`;
    if (force || key !== this.lastHud) { this.lastHud = key; this.onHud(h); }
  }

  // ───────── books ─────────
  nextDef(): BookDef { if (!this.bag.length) this.bag = shuffle([...BOOKS]); return this.bag.pop()!; }
  makeCover(def: BookDef, cat: CatId): HTMLCanvasElement {
    const cv = makeCanvas(BW * COVER_RES, BH * COVER_RES); const c = cv.getContext('2d')!; c.scale(COVER_RES, COVER_RES);
    const cfg = DIFF[this.diff];
    const seed = def.va.length * 31 + def.author.length * 7;
    const col = cfg.catColors && this.mode === 'play' ? CAT[cat].color : COVER_PALETTE[seed % COVER_PALETTE.length];
    const lum = (() => { const n = parseInt(col.slice(1), 16); return (((n >> 16) & 255) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11) / 255; })();
    const ink = lum > 0.6 ? '#2a1a10' : '#f8ecd0';
    rr(c, 0, 0, BW, BH, 4); c.fillStyle = vgrad(c, 0, BH, [[0, shadeHex(col, 0.12)], [1, shadeHex(col, -0.25)]]); c.fill();
    c.save(); rr(c, 0, 0, BW, BH, 4); c.clip(); brushTexture(c, 0, 0, BW, BH, seed, 2.5, 'rgba(255,240,210,.09)', 'rgba(30,10,0,.1)', 10);
    c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(0, 0, 9, BH); c.fillStyle = 'rgba(255,220,150,.55)'; c.fillRect(1, 12, 7, 2.5); c.fillRect(1, BH - 16, 7, 2.5);
    c.restore();
    rr(c, 14, 6, BW - 20, BH - 12, 3); c.strokeStyle = lum > 0.6 ? 'rgba(80,40,10,.7)' : 'rgba(240,200,110,.85)'; c.lineWidth = 1.4; c.stroke();
    // corner flourishes
    c.fillStyle = c.strokeStyle as string; [[18, 10], [BW - 10, 10], [18, BH - 10], [BW - 10, BH - 10]].forEach(([x, y]) => { star(c, x, y, 3, 1.2, 4, 0); c.fill(); });
    const title = def[this.lang];
    let size = 13; c.font = `bold ${size}px ${SERIF}`; let lines = wrapText(c, title, BW - 26);
    while ((lines.length > 3 || lines.some(l => c.measureText(l).width > BW - 24)) && size > 8.5) { size -= 0.5; c.font = `bold ${size}px ${SERIF}`; lines = wrapText(c, title, BW - 26); }
    c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle';
    const cx = (BW + 8) / 2; const y0 = 26 - (lines.length - 1) * size * 0.3;
    lines.forEach((l, i) => c.fillText(l, cx, y0 + i * size * 1.08));
    const yo = y0 + lines.length * size * 1.08 + 3;
    c.strokeStyle = ink; c.globalAlpha = 0.7; c.lineWidth = 1; c.beginPath(); c.moveTo(cx - 16, yo); c.lineTo(cx + 16, yo); c.stroke();
    star(c, cx, yo, 3, 1.3, 4, 0); c.fillStyle = ink; c.fill(); c.globalAlpha = 1;
    c.font = `italic ${8.5}px ${SERIF}`; let a = def.author; while (c.measureText(a).width > BW - 24 && a.length > 4) a = a.slice(0, -2) + '…';
    c.fillText(a, cx, yo + 10);
    // ornament at bottom
    c.globalAlpha = 0.45; c.strokeStyle = ink; c.lineWidth = 1;
    c.beginPath(); c.moveTo(cx - 20, BH - 22); c.bezierCurveTo(cx - 10, BH - 30, cx - 4, BH - 14, cx, BH - 22); c.bezierCurveTo(cx + 4, BH - 30, cx + 10, BH - 14, cx + 20, BH - 22); c.stroke();
    c.globalAlpha = 1;
    return cv;
  }
  spawnBook(): Book {
    const def = this.nextDef();
    const b: Book = { id: this.nextId++, def, cat: def.cat, x: CHUTE.x, state: 'chute', t: 0, cover: this.makeCover(def, def.cat), tilt: rand(-0.04, 0.04), obj: pick(CAT[def.cat].objects), objMerged: false, flash: 0, gestured: false, badge: false, badgeT: 0, wrapT: -1, bowT: -1, dx: 0, dy: 0, fx: 0, fy: 0, fs: 1, fr: 0 };
    this.books.push(b);
    return b;
  }
  poof(b: Book) { b.state = 'gone'; for (let i = 0; i < 10; i++) this.part({ x: b.x, y: BELT.base - 50, vx: rand(-60, 60), vy: rand(-80, 10), g: 0, life: 0.6, type: 'dust', col: '#efe6d8', size: rand(6, 14) }); }
  badgeVisible(b: Book) { const m = DIFF[this.diff].badge; if (this.mode !== 'play') return false; return m === 'always' || (m === 'afterGesture' && b.badge); }
  bookPos(b: Book): { x: number; y: number; s: number; r: number } {
    if (b.state === 'drag') return { x: b.dx, y: b.dy, s: 1.3, r: Math.sin(this.time * 7) * 0.03 };
    if (b.state === 'fly') return { x: b.fx, y: b.fy, s: b.fs, r: b.fr };
    if (b.state === 'chute') { const u = clamp(b.t / 0.55, 0, 1); return { x: CHUTE.x, y: lerp(CHUTE.y0 + 20, BELT.base, u * u), s: 1, r: (1 - u) * 0.3 + b.tilt }; }
    return { x: b.x, y: BELT.base + Math.sin(b.x * 0.09) * 0.6, s: 1, r: b.tilt };
  }
  flyBook(b: Book, tx: () => number, ty: () => number, s1: number, r1: number, dur: number, arc: number, done: () => void) {
    const p = this.bookPos(b);
    b.fly = { x0: p.x, y0: p.y, s0: p.s, r0: p.r, tx, ty, s1, r1, dur, arc, done }; b.state = 'fly'; b.t = 0; b.fx = p.x; b.fy = p.y; b.fs = p.s; b.fr = p.r;
  }

  sortInto(b: Book, i: number) {
    if (this.selected === b) this.selected = null;
    const cat = CATS[i].id;
    this.sfx.play('whoosh');
    this.flyBook(b, () => boxX(i) + BOX_W / 2, () => BOX_Y + MOUTH_Y[i] + 30, 0.4, rand(-0.6, 0.6), 0.32, 50, () => {
      b.state = 'gone';
      const ok = b.cat === cat;
      this.boxFx[i] = { t: 0, ok };
      const bx = boxX(i) + BOX_W / 2, by = BOX_Y + MOUTH_Y[i];
      if (this.mode !== 'play') { this.boxBurst(i, bx, by, true, false); return; }
      if (ok) {
        const pts = 100 + Math.min(this.streak, 10) * 10;
        this.score += pts; this.streak++; this.bestStreak = Math.max(this.bestStreak, this.streak); this.correct++; this.perCat[b.cat]++;
        this.text(bx, by - 30, `+${pts}`, '#ffe27a', 30);
        if (this.streak >= 3 && this.streak % 3 === 0) this.text(bx, by - 66, `×${this.streak}!`, '#ffffff', 22);
        this.boxBurst(i, bx, by, true, true);
        this.sfx.play('correct', this.streak);
      } else {
        const pen = DIFF[this.diff].wrong;
        this.score = Math.max(0, this.score - pen); this.streak = 0; this.wrong++;
        this.text(bx, by - 30, `−${pen}`, '#ff8a7a', 28);
        this.text(bx, by - 62, STR[this.lang].cat[b.cat], '#fff4d8', 17);
        this.boxBurst(i, bx, by, false, true);
        this.sfx.play('wrong');
      }
      this.emitHud();
    });
  }

  // ───────── particles ─────────
  part(p: Partial<Part> & { x: number; y: number }) {
    this.parts.push({ vx: 0, vy: 0, g: 0, life: 1, max: p.life ?? 1, type: 'spark', col: '#fff', size: 6, rot: rand(0, 6), vr: rand(-3, 3), ...p } as Part);
  }
  text(x: number, y: number, text: string, col: string, size: number) { this.part({ x, y, vy: -40, life: 1.3, type: 'text', col, size, text, rot: 0, vr: 0 }); }
  sparkBurst(x: number, y: number, n: number, cols: string[], spd = 120) {
    for (let i = 0; i < n; i++) { const a = rand(0, Math.PI * 2), v = rand(spd * 0.3, spd); this.part({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, g: 60, life: rand(0.5, 1.1), type: 'spark', col: pick(cols), size: rand(4, 9) }); }
  }
  boxBurst(i: number, x: number, y: number, ok: boolean, loud: boolean) {
    if (!ok) { for (let k = 0; k < 12; k++) this.part({ x: x + rand(-30, 30), y: y + rand(-10, 10), vx: rand(-50, 50), vy: rand(-90, -20), life: 0.9, type: 'dust', col: '#6a6a6a', size: rand(8, 16) }); return; }
    const cat = CATS[i].id;
    this.sparkBurst(x, y, loud ? 22 : 10, ['#fff6c0', '#ffd25a', '#ffffff', CATS[i].light]);
    const n = loud ? 8 : 4;
    for (let k = 0; k < n; k++) {
      const a = -Math.PI / 2 + rand(-1, 1), v = rand(80, 180);
      const type = cat === 'kids' ? pick(['star', 'heart']) : cat === 'poetry' ? pick(['petal', 'letter']) : cat === 'manga' ? 'petal' : cat === 'comics' ? 'conf' : cat === 'fiction' ? 'spark' : 'star';
      this.part({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 120, life: 1.4, type, col: cat === 'manga' ? '#f7c6d6' : cat === 'comics' ? pick(['#e8402a', '#5ac8e8', '#f6d23a']) : cat === 'poetry' ? '#f29bc0' : '#ffd25a', size: rand(7, 12), text: pick(['a', 'e', 'ó', 'v', 'r', 's']) });
    }
    if (cat === 'comics' && loud) this.part({ x: x + 30, y: y - 40, life: 0.8, type: 'pow', col: '#f6d23a', size: 1, text: 'BAM!', rot: 0, vr: 0 });
  }

  // ───────── update ─────────
  loop = (now: number) => {
    const dt = Math.min(0.05, (now - this.last) / 1000); this.last = now;
    if (!this.paused) this.update(dt);
    this.render();
    this.raf = requestAnimationFrame(this.loop);
  };

  update(dt: number) {
    this.time += dt;
    const play = this.mode === 'play';
    const cfg = DIFF[play ? this.diff : 'easy'];
    const prog = play ? 1 - this.timeLeft / cfg.time : 0;
    this.speed = cfg.speed * (1 + 0.3 * prog);
    const interval = Math.max(2.5, cfg.interval / (1 + 0.25 * prog));
    this.beltOff += this.speed * dt;

    if (play) {
      this.timeLeft -= dt;
      if (this.timeLeft <= 10 && Math.ceil(this.timeLeft) !== Math.ceil(this.timeLeft + dt) && this.timeLeft > 0) this.sfx.play('tick');
      if (this.timeLeft <= 0) { this.timeLeft = 0; this.mode = 'ending'; this.endT = 0; this.drag = null; this.selected = null; this.sfx.play('end'); this.text(800, 380, STR[this.lang].timeUp, '#fff4d8', 54); }
      this.emitHud();
    } else if (this.mode === 'ending') {
      this.endT += dt;
      if (this.endT > 1.6) {
        this.mode = 'demo';
        this.onEnd({ score: this.score, correct: this.correct, wrong: this.wrong, missed: this.missed, bestStreak: this.bestStreak, perCat: { ...this.perCat }, difficulty: this.diff });
      }
    }

    // spawning (stop while ending)
    if (this.mode !== 'ending') {
      this.spawnT -= dt;
      if (this.spawnT <= 0) { this.spawnT = interval; this.spawnBook(); this.sfx.play('clunk'); }
    }

    // books
    for (const b of this.books) {
      b.t += dt; if (b.flash > 0) b.flash -= dt * 1.6; if (b.badge) b.badgeT += dt;
      if (b.wrapT >= 0) b.wrapT += dt; if (b.bowT >= 0) b.bowT += dt;
      if (b.state === 'chute' && b.t >= 0.55) { b.state = 'belt'; b.x = CHUTE.x; b.t = 0; this.startSackCycle(b, interval); this.sparkBurst(b.x, BELT.base, 5, ['#efe6d8'], 50); }
      if (b.state === 'belt' || b.state === 'drag') b.x += this.speed * dt;
      if (b.state === 'fly' && b.fly) {
        const f = b.fly; const u = clamp(b.t / f.dur, 0, 1), e = easeOutCubic(u);
        b.fx = lerp(f.x0, f.tx(), e); b.fy = lerp(f.y0, f.ty(), e) - Math.sin(u * Math.PI) * f.arc; b.fs = lerp(f.s0, f.s1, e); b.fr = lerp(f.r0, f.r1, e);
        if (u >= 1) { b.fly = undefined; f.done(); }
      }
      if (b.state === 'belt') {
        // librarian trigger
        if (!b.gestured && b.x >= LIB_X - 70) {
          if (this.lib.mode === 'idle' || this.lib.t > this.lib.dur - 0.15) { b.gestured = true; this.startGesture(b, Math.min(2.4, interval - 0.12)); }
          else if (b.x > LIB_X + 120) { b.gestured = true; b.badge = true; }
        }
        if (b.wrapT < 0 && b.x >= WRAP_X - 30) { b.wrapT = 0; this.wrap.act = 0; this.wrap.rig.blend(0.15); this.sfx.play('paper'); }
        if (b.bowT < 0 && b.x >= BOW_X - 25) { if (this.bow.drop < 0) { b.bowT = 0; this.bow.act = 0; this.bow.rig.blend(0.12); } else b.bowT = -2; }
        if (b.bowT >= 0.55 && b.bowT - dt < 0.55) { this.sparkBurst(b.x, BELT.base - 40, 8, ['#ffd25a', '#ff6a5a', '#fff'], 70); this.sfx.play('pop'); }
        // end of the belt
        if (this.mode === 'demo' && b.x >= 1300) {
          const i = CATS.findIndex(c => c.id === b.cat); this.sortInto(b, i);
        } else if (b.x >= BELT.x1 - 10) this.dropToBasket(b);
      }
    }
    this.books = this.books.filter(b => b.state !== 'gone');
    if (this.selected && this.selected.state !== 'belt') this.selected = null;

    this.updateSack(dt);
    this.updateLibrarian(dt);
    this.updateWorkers(dt);
    this.updateObjs(dt);

    for (const fx of this.boxFx) fx.t += dt;
    // particles
    for (const p of this.parts) { p.life -= dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; if (p.type === 'petal' || p.type === 'letter' || p.type === 'heart') p.x += Math.sin(this.time * 3 + p.rot) * 0.6; }
    this.parts = this.parts.filter(p => p.life > 0);
    // window snow and chimney smoke
    for (const f of this.snow) { f.y += f.v * dt; f.x += Math.sin(this.time + f.p) * 0.25; if (f.y > 330) { f.y = 80; } }
    if (Math.random() < dt * 6) { const ch = pick(chimneyPoints()); this.smoke.push({ x: ch.x, y: ch.y, vx: rand(4, 9), vy: rand(-14, -9), g: 0, life: 4, max: 4, type: 'smoke', col: '', size: rand(3, 5), rot: 0, vr: 0 }); }
    for (const s of this.smoke) { s.life -= dt; s.x += s.vx * dt; s.y += s.vy * dt; s.size += dt * 3; }
    this.smoke = this.smoke.filter(s => s.life > 0);
  }

  dropToBasket(b: Book) {
    if (this.selected === b) this.selected = null;
    this.flyBook(b, () => BASKET.x + rand(-10, 10), () => BASKET.y - 40, 0.75, rand(1.5, 2.5), 0.55, 30, () => {
      b.state = 'gone';
      this.sparkBurst(BASKET.x, BASKET.y - 50, 6, ['#efe6d8'], 50);
      if (this.mode === 'play') {
        const pen = DIFF[this.diff].miss; this.missed++; this.streak = 0; this.score = Math.max(0, this.score - pen);
        this.text(BASKET.x - 20, BASKET.y - 90, `−${pen}`, '#ff8a7a', 26); this.sfx.play('miss'); this.emitHud();
      }
    });
  }

  startSackCycle(b: Book, interval: number) {
    const s = this.sack; s.t = 0; s.book = b; s.k = clamp(interval / 3.3, 0.72, 1); s.rig.blend(0.2);
    s.obj = { id: b.obj, book: b, phase: 'held', t: 0, x: 0, y: 0, sx: 0, sy: 0, rot: 0, size: 46 };
  }
  updateSack(dt: number) {
    const s = this.sack;
    let target: Pose;
    if (s.t >= 0) {
      s.t += dt / s.k;
      target = sample(SACK_KEYS, s.t, SACK_IDLE);
      s.wob = s.t > 0.25 && s.t < 0.95 ? 1 : Math.max(0, s.wob - dt * 3);
      if (s.t >= 0.25 && s.t - dt / s.k < 0.25) this.sfx.play('rustle');
      if (s.obj && s.t >= 0.98 && s.obj.phase === 'held' && !this.objs.includes(s.obj)) { this.objs.push(s.obj); this.sparkBurst(80, 520, 8, ['#fff3b0', '#ffffff'], 80); this.sfx.play('surprise'); }
      if (s.obj && s.t >= 2.4 && s.obj.phase === 'held') {
        const o = s.obj; o.phase = 'fly'; o.t = 0; o.sx = o.x; o.sy = o.y; this.sfx.play('throw');
        if (o.book.state === 'gone') o.phase = 'poof';
      }
      if (s.t > 3.2) { s.t = -1; s.obj = null; s.rig.blend(0.3); }
    } else {
      const t = this.time;
      const peek = (t % 7) > 5.6;
      target = full(SACK_IDLE, { lean: Math.sin(t * 1.5) * 0.03 + (peek ? -0.12 : 0), head: Math.sin(t * 1.1) * 0.06, look: peek ? -0.8 : 0.5, sq: 1 + Math.sin(t * 2.4) * 0.012, ls: peek ? 0.6 : 0.3, le: peek ? -1.9 : -0.4, rs: 0.3 + Math.sin(t * 1.3) * 0.05 });
      s.wob = Math.max(0, s.wob - dt * 3);
    }
    s.rig.update(target, dt);
  }

  startGesture(b: Book, dur: number) {
    const l = this.lib; l.mode = 'gesture'; l.cat = b.cat; l.t = 0; l.dur = dur; l.fired.clear(); l.book = b; l.rig.blend(0.18);
    this.sfx.play('g_' + b.cat);
  }
  updateLibrarian(dt: number) {
    const l = this.lib; const t = this.time;
    let target: Pose;
    if (l.mode === 'gesture') {
      l.t += dt; const gt = l.t * (2.4 / l.dur);
      target = sample(GESTURES[l.cat], gt, LIB_IDLE);
      target.sq *= 1 + Math.sin(t * 2) * 0.01;
      this.gestureFx(gt, dt);
      if (gt >= 1.25 && l.book && !l.book.badge) { l.book.badge = true; if (this.badgeVisible(l.book)) this.sfx.play('stamp'); }
      if (gt >= 2.4) { l.mode = 'idle'; l.rig.blend(0.3); if (l.book) l.book.badge = true; l.book = null; }
    } else {
      const c = t % 6.5;
      const lookUp = c > 3 && c < 4.6;
      const turn = c > 5 && c < 5.4;
      target = full(LIB_IDLE, { sq: 1 + Math.sin(t * 2) * 0.012, look: lookUp ? -0.7 : -0.15, head: lookUp ? -0.04 : 0.1 + Math.sin(t * 0.8) * 0.03, eye: lookUp ? 1 : 0.65, rs: turn ? 0.35 : 0.1, re: turn ? -2.0 : -1.5 });
    }
    l.rig.update(target, dt);
  }
  gestureFx(gt: number, dt: number) {
    const l = this.lib; const o = l.out; if (!o) return;
    const once = (k: string, at: number, fn: () => void) => { if (gt >= at && !l.fired.has(k)) { l.fired.add(k); fn(); } };
    l.emit -= dt;
    const emit = (rate: number, fn: () => void) => { if (l.emit <= 0) { l.emit = rate; fn(); } };
    const hx = o.head.x, hy = o.head.y;
    switch (l.cat) {
      case 'kids':
        if (gt > 0.9 && gt < 2.0) emit(0.09, () => this.part({ x: hx + rand(-40, 40), y: hy + 40 + rand(-10, 20), vx: rand(-20, 20), vy: rand(-70, -40), life: 1.4, type: Math.random() < 0.55 ? 'heart' : 'star', col: Math.random() < 0.5 ? '#ef5a6a' : '#ffd25a', size: rand(7, 12) }));
        break;
      case 'manga':
        once('l1', 0.55, () => { for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; this.part({ x: hx + Math.cos(a) * 60, y: hy + 50 + Math.sin(a) * 70, vx: Math.cos(a) * 160, vy: Math.sin(a) * 160, life: 0.35, type: 'line', col: '#1e1416', size: 30, rot: a, vr: 0 }); } });
        once('l2', 0.95, () => { for (let i = 0; i < 8; i++) this.part({ x: o.head.x + rand(-40, 40), y: 505, vx: rand(-60, 60), vy: rand(-30, -5), life: 0.6, type: 'dust', col: '#e8dcc8', size: rand(6, 12) }); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; this.part({ x: hx + Math.cos(a) * 70, y: hy + 50 + Math.sin(a) * 80, vx: Math.cos(a) * 120, vy: Math.sin(a) * 120, life: 0.3, type: 'line', col: '#c62f2a', size: 24, rot: a, vr: 0 }); } });
        once('l3', 1.85, () => this.part({ x: o.rh.x + 26, y: o.rh.y - 10, life: 0.6, type: 'sparkle', col: '#ffffff', size: 18 }));
        break;
      case 'comics':
        once('pow', 1.1, () => { this.part({ x: o.rh.x + 84, y: o.rh.y + 6, life: 1.0, type: 'pow', col: '#f6d23a', size: 1, text: 'POW!', rot: 0, vr: 0 }); this.sparkBurst(o.rh.x + 40, o.rh.y - 20, 8, ['#ffd25a', '#e8402a', '#fff'], 120); });
        once('fist', 0.35, () => this.sparkBurst(o.top.x, o.top.y - 10, 6, ['#ffd25a', '#fff'], 80));
        break;
      case 'fiction':
        once('q', 1.15, () => this.part({ x: hx + 34, y: hy - 56, vy: -16, life: 1.2, type: 'text', col: '#3a2216', size: 26, text: '?', rot: 0, vr: 0 }));
        if (gt > 0.5 && gt < 1.7) emit(0.15, () => this.part({ x: o.rh.x + rand(-14, 14), y: o.rh.y - 4 + rand(-14, 14), vy: -10, life: 0.6, type: 'sparkle', col: '#fff3b0', size: 6 }));
        break;
      case 'science':
        once('bulb', 1.15, () => { this.part({ x: o.rh.x, y: o.rh.y - 46, vy: -10, life: 1.3, type: 'bulb', col: '#ffe27a', size: 1, rot: 0, vr: 0 }); this.sparkBurst(o.rh.x, o.rh.y - 40, 10, ['#fff6c0', '#ffffff'], 90); });
        once('ex', 1.25, () => this.part({ x: hx - 42, y: hy - 40, vy: -20, life: 1.1, type: 'text', col: '#c62f2a', size: 30, text: '!', rot: 0, vr: 0 }));
        break;
      case 'poetry':
        if (gt > 0.4 && gt < 2.1) emit(0.08, () => { const lt = Math.random() < 0.45; this.part({ x: hx + rand(-70, 70), y: hy + rand(-10, 80), vx: rand(-15, 15), vy: rand(-45, -20), life: 1.8, type: lt ? 'letter' : 'petal', col: lt ? '#5a2a6a' : pick(['#f29bc0', '#f7c6d6', '#ffffff']), size: rand(8, 13), text: pick(['a', 'm', 'o', 'r', 'v', 'e', 's', 'ç', 'l']) }); });
        break;
    }
  }

  updateWorkers(dt: number) {
    const t = this.time;
    // wrapper
    const w = this.wrap;
    if (w.act >= 0) { w.act += dt; w.rig.update(sample(WRAP_KEYS, w.act, WRAP_IDLE(t)), dt); if (w.act > 1.1) { w.act = -1; w.rig.blend(0.25); } }
    else w.rig.update(WRAP_IDLE(t), dt);
    if (w.act < 0 && Math.sin(t * 6) > 0.97) { /* snip */ }
    // bow tier
    const b = this.bow;
    if (b.drop >= 0) {
      b.drop += dt; b.rig.update(sample(BOW_DROP, b.drop, BOW_IDLE(t)), dt);
      if (b.drop > 3.0) { b.drop = -1; b.rig.blend(0.25); }
    } else if (b.act >= 0) {
      b.act += dt; b.rig.update(sample(BOW_KEYS, b.act, BOW_IDLE(t)), dt); if (b.act > 1.0) { b.act = -1; b.rig.blend(0.25); }
    } else {
      b.rig.update(BOW_IDLE(t), dt);
      b.nextDrop -= dt;
      if (b.nextDrop <= 0) {
        b.nextDrop = rand(16, 26); b.drop = 0; b.rig.blend(0.15);
        const o = b.out; if (o) this.part({ x: (o.lh.x + o.rh.x) / 2, y: (o.lh.y + o.rh.y) / 2, vx: rand(-20, 20), vy: -40, g: 300, life: 0.75, type: 'ribbon', col: '#c62f2a', size: 1, back: true });
        this.text(BOW_X + 40, 330, '!', '#c62f2a', 30);
      }
    }
    // stacker
    const s = this.stack; s.t += dt; const L = 11;
    if (s.t > L) { s.t = 0; s.placed = false; s.toppled = false; }
    // runner
    const r = this.runner;
    if (r.t >= 0) { r.t += dt; const x = r.dir < 0 ? 1640 - r.t * 280 : -60 + r.t * 280; if (x < -80 || x > 1680) { r.t = -1; r.next = rand(6, 11); r.dir = (r.dir * -1) as -1 | 1; } }
    else { r.next -= dt; if (r.next <= 0) r.t = 0; }
    // sleepy
    const z = this.sleepy;
    if (z.wake >= 0) { z.wake += dt; z.rig.update(sample(WAKE_KEYS, z.wake, SLEEP_POSE(t)), dt); if (z.wake > 3.4) { z.wake = -1; z.rig.blend(0.4); } }
    else {
      z.rig.update(SLEEP_POSE(t), dt); z.next -= dt;
      if (Math.random() < dt * 0.9) this.part({ x: 232, y: 640, vx: rand(8, 18), vy: -22, life: 2, type: 'z', col: '#f6ecd4', size: rand(14, 22), rot: 0, vr: 0 });
      if (z.next <= 0) { z.next = rand(13, 22); z.wake = 0; z.rig.blend(0.08); this.sfx.play('boing'); this.text(250, 600, '!', '#fff4d8', 30); }
    }
  }

  updateObjs(dt: number) {
    for (const o of this.objs) {
      o.t += dt;
      const bp = this.bookPos(o.book);
      const tx = bp.x, ty = bp.y - BH * bp.s - 34;
      if (o.phase === 'held') {
        const h = this.sack.out; if (h) { o.x = h.rh.x + 4; o.y = h.rh.y - 26; }
        o.rot = Math.sin(o.t * 4) * 0.15; o.size = 46;
      } else if (o.phase === 'fly') {
        if (o.book.state === 'gone') { o.phase = 'poof'; o.t = 0; continue; }
        const u = clamp(o.t / 0.62, 0, 1);
        o.x = lerp(o.sx, tx, u); o.y = lerp(o.sy, ty, u) - Math.sin(u * Math.PI) * 120; o.rot += dt * 9; o.size = 46 + Math.sin(u * Math.PI) * 6;
        if (Math.random() < 0.6) this.part({ x: o.x, y: o.y, vx: rand(-20, 20), vy: rand(-20, 20), life: 0.5, type: 'sparkle', col: pick(['#fff3b0', '#ffffff', CAT[o.book.cat].light]), size: rand(4, 8) });
        if (u >= 1) { o.phase = 'hover'; o.t = 0; o.rot = 0; }
      } else if (o.phase === 'hover') {
        if (o.book.state === 'gone') { o.phase = 'poof'; o.t = 0; continue; }
        o.x = tx; o.y = ty + Math.sin(o.t * 6) * 4; o.rot = lerp(o.rot, Math.sin(o.t * 3) * 0.12, 0.2); o.size = 52;
        if (o.t > 0.75) { o.phase = 'merge'; o.t = 0; }
      } else if (o.phase === 'merge') {
        if (o.book.state === 'gone') { o.phase = 'poof'; o.t = 0; continue; }
        const u = clamp(o.t / 0.55, 0, 1);
        o.x = tx + Math.sin(u * 12) * 10 * (1 - u); o.y = lerp(ty, bp.y - BH * 0.55 * bp.s, u * u); o.size = 52 * (1 - u * 0.9); o.rot += dt * 12 * u;
        for (let i = 0; i < 2; i++) { const a = o.t * 14 + i * Math.PI; this.part({ x: o.x + Math.cos(a) * 28 * (1 - u), y: o.y + Math.sin(a) * 18 * (1 - u), vx: 0, vy: -10, life: 0.5, type: 'sparkle', col: pick(['#fff3b0', '#ffffff', '#ffd25a', CAT[o.book.cat].light]), size: rand(4, 8) }); }
        if (u >= 1) {
          o.phase = 'poof'; o.t = 99; o.book.objMerged = true; o.book.flash = 1;
          this.sparkBurst(o.x, o.y, 16, ['#fff3b0', '#ffffff', '#ffd25a', CAT[o.book.cat].light], 140);
          this.part({ x: o.x, y: o.y, life: 0.6, type: 'ring', col: '#fff3b0', size: 10, rot: 0, vr: 0 });
          this.sfx.play('magic');
        }
      } else if (o.phase === 'poof' && o.t < 1) { this.sparkBurst(o.x, o.y, 6, ['#efe6d8'], 60); o.t = 99; }
    }
    this.objs = this.objs.filter(o => o.phase !== 'poof');
  }

  // ───────── render ─────────
  render() {
    const c = this.ctx, v = this.view, dpr = this.canvas.width / v.cw;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = '#1a0f0a'; c.fillRect(0, 0, this.canvas.width, this.canvas.height);
    c.setTransform(v.s * dpr, 0, 0, v.s * dpr, v.ox * dpr, v.oy * dpr);
    c.save(); c.beginPath(); c.rect(0, 0, W, H); c.clip();
    c.lineJoin = 'round'; c.lineCap = 'round';
    const t = this.time;

    // windows (behind wall)
    c.drawImage(this.L.win, 0, 0, W, H);
    c.save(); clipWindows(c);
    for (const s of this.smoke) { c.globalAlpha = (s.life / s.max) * 0.5; circle(c, s.x, s.y, s.size); c.fillStyle = '#c8cce0'; c.fill(); }
    c.globalAlpha = 1; c.fillStyle = '#ffffff';
    for (const f of this.snow) { circle(c, f.x, f.y, f.r); c.fill(); }
    c.restore();
    c.drawImage(this.L.wall, 0, 0, W, H);
    drawClockDynamic(c, t);
    drawMachineryDynamic(c, t);
    drawLights(c, t, this.glows);
    // steam puffs from boiler
    for (let i = 0; i < 3; i++) { const p = (t * 0.35 + i / 3) % 1; c.globalAlpha = (1 - p) * 0.45; circle(c, 1536 + p * 20, 100 - p * 70, 6 + p * 18); c.fillStyle = '#f0ece4'; c.fill(); }
    c.globalAlpha = 1;

    this.drawWorkstationProps(c, t);
    this.drawStacker(c, t);
    for (const p of this.parts) if (p.back) this.drawPart(c, p);
    // librarian & wrappers behind belt
    const L = this.lib;
    const libProp = L.mode === 'idle' && !L.rig.from ? (k: Ctx) => { k.save(); k.translate(-14, -6); k.rotate(-0.1); k.beginPath(); k.moveTo(0, 0); k.lineTo(14, -3); k.lineTo(28, 0); k.lineTo(28, 16); k.lineTo(14, 13); k.lineTo(0, 16); k.closePath(); fs(k, '#f6ecd4', 1.6); k.fillStyle = '#2f5a7a'; k.fillRect(-1, 15, 30, 3); k.restore(); } : undefined;
    L.out = drawElf(c, LIB_X, 506, L.rig.cur, STYLES.librarian, { scale: 1.15, time: t, propR: libProp });
    if (L.mode === 'gesture' && L.cat === 'fiction') { const gt = L.t * (2.4 / L.dur); if (gt > 0.4 && gt < 1.75) { c.save(); c.globalAlpha = 0.75 * Math.min(1, (gt - 0.4) * 4, (1.75 - gt) * 4); c.setLineDash([3, 4]); c.strokeStyle = '#fff3b0'; c.lineWidth = 2.4; circle(c, L.out.rh.x - 6, L.out.rh.y - 16, 15); c.stroke(); c.setLineDash([]); c.globalAlpha *= 0.25; c.fillStyle = '#dff4ff'; c.fill(); c.restore(); } }
    this.wrap.out = drawElf(c, WRAP_X, 512, this.wrap.rig.cur, STYLES.wrap, { scale: 1.0, time: t + 1.3, propR: this.wrap.act < 0 ? (k: Ctx) => this.scissors(k, t) : undefined });
    if (this.wrap.act >= 0 && this.wrap.out) { const o = this.wrap.out; c.save(); c.globalAlpha = 0.95; c.beginPath(); c.moveTo(o.lh.x, o.lh.y); c.quadraticCurveTo((o.lh.x + o.rh.x) / 2, Math.max(o.lh.y, o.rh.y) + 24, o.rh.x, o.rh.y); c.lineTo(o.rh.x, o.rh.y + 14); c.quadraticCurveTo((o.lh.x + o.rh.x) / 2, Math.max(o.lh.y, o.rh.y) + 38, o.lh.x, o.lh.y + 14); c.closePath(); fs(c, this.paperPattern(c), 1.6); c.restore(); }
    const bo = this.bow;
    bo.out = drawElf(c, BOW_X, 512, bo.rig.cur, STYLES.bow, { scale: 0.98, time: t + 2.1 });
    if (bo.drop < 0 || bo.drop > 2.0) { const o = bo.out; c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.moveTo(o.lh.x, o.lh.y); c.quadraticCurveTo((o.lh.x + o.rh.x) / 2, Math.max(o.lh.y, o.rh.y) + 16, o.rh.x, o.rh.y); c.stroke(); c.strokeStyle = '#d23b3b'; c.lineWidth = 3; c.stroke(); }

    // belt
    c.drawImage(this.L.belt, 0, 0, W, H);
    drawBeltDynamic(c, this.beltOff, t);
    drawBasket(c, 'back', STR[this.lang].lost);

    // books on belt / chute
    const onBelt = this.books.filter(b => b.state === 'belt' || b.state === 'chute').sort((a, b) => a.x - b.x);
    for (const b of onBelt) this.drawBook(c, b);
    // falling into basket
    for (const b of this.books) if (b.state === 'fly' && b.fly && b.fly.tx() > BELT.x1 - 50) this.drawBook(c, b);
    drawBasket(c, 'front', STR[this.lang].lost);

    // runner (between belt and boxes)
    this.drawRunner(c, t);
    // sorting boxes
    drawRail(c, this.beltOff);
    for (let i = 0; i < 6; i++) this.drawBox(c, i, t);
    for (const b of this.books) if (b.state === 'fly' && b.fly && b.fly.tx() <= BELT.x1 - 50) this.drawBook(c, b);

    // sack elf (foreground)
    const S = this.sack;
    S.out = drawElf(c, 168, 648, S.rig.cur, STYLES.sack, { scale: 1.05, time: t });
    drawSack(c, 72, 650, S.wob, t);
    // present pile + sleepy elf
    drawPresentPile(c);
    drawElf(c, 210, 724, this.sleepy.rig.cur, STYLES.sleepy, { scale: 0.92, time: t + 0.7 });

    // magical objects
    for (const o of this.objs) {
      c.save(); c.translate(o.x, o.y);
      if (o.phase === 'hover' || o.phase === 'held') { c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.5 + Math.sin(t * 6) * 0.15; c.drawImage(this.glows[1], -40, -40, 80, 80); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; }
      c.rotate(o.rot); drawObject(c, o.id, o.size, t); c.restore();
    }
    // particles
    for (const p of this.parts) if (!p.back) this.drawPart(c, p);

    // dragged book on top
    if (this.drag) { this.drawBook(c, this.drag.b); this.drawTooltip(c, this.drag.b, this.drag.b.dx, this.drag.b.dy - BH * 1.3 - 18); }
    else {
      const tb = this.selected || (this.pointerType === 'mouse' ? this.hoverBook : null);
      if (tb && (tb.state === 'belt')) { const p = this.bookPos(tb); this.drawTooltip(c, tb, p.x, p.y - BH - 46); }
    }

    // overlays
    c.globalCompositeOperation = 'screen'; c.drawImage(this.L.light, 0, 0, W, H); c.globalCompositeOperation = 'source-over';
    c.drawImage(this.L.vig, 0, 0, W, H);
    if (this.grainPat) { c.globalAlpha = 0.55; c.fillStyle = this.grainPat; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
    c.restore();
  }

  scissors(k: Ctx, t: number) {
    const a = Math.abs(Math.sin(t * 6)) * 0.5;
    k.save(); k.translate(4, -4);
    [a, -a].forEach((r, i) => { k.save(); k.rotate(r - 0.6); k.beginPath(); k.moveTo(0, 0); k.lineTo(20, -1.5); k.lineTo(20, 1.5); k.closePath(); fs(k, '#d8dce4', 1.2); circle(k, -5, i ? 3 : -3, 3.5); k.lineWidth = 2; k.strokeStyle = '#c62f2a'; k.stroke(); k.restore(); });
    k.restore();
  }
  pp: CanvasPattern | null = null;
  paperPattern(c: Ctx): CanvasPattern | string {
    if (!this.pp) {
      const cv = makeCanvas(24, 24); const k = cv.getContext('2d')!;
      k.fillStyle = '#c62f2a'; k.fillRect(0, 0, 24, 24); k.fillStyle = '#2f7a46'; k.fillRect(0, 0, 24, 6); k.fillRect(0, 12, 24, 6);
      k.fillStyle = '#f6e6b8'; star(k, 12, 9, 3, 1.3, 5); k.fill(); star(k, 0, 21, 3, 1.3, 5); k.fill(); star(k, 24, 21, 3, 1.3, 5); k.fill();
      this.pp = c.createPattern(cv, 'repeat');
    }
    return this.pp || '#c62f2a';
  }

  drawWorkstationProps(c: Ctx, t: number) {
    // paper roll stand for wrapper
    c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(830, 478); c.lineTo(838, 404); c.moveTo(862, 478); c.lineTo(854, 404); c.stroke();
    c.save(); c.translate(846, 404);
    ellipse(c, 0, 0, 22, 22); fs(c, this.paperPattern(c), 2.2);
    c.rotate(this.beltOff * 0.01); circle(c, 0, 0, 6); fs(c, '#d9b860', 1.6); c.restore();
    c.beginPath(); c.moveTo(846, 426); c.quadraticCurveTo(860, 450, 856, 478); c.lineTo(840, 478); c.quadraticCurveTo(842, 450, 828, 418); c.closePath(); fs(c, this.paperPattern(c), 1.4);
    // ribbon spool rack for bow-tier
    c.beginPath(); c.rect(1150, 400, 60, 8); fs(c, '#6a3e22', 2);
    c.beginPath(); c.moveTo(1158, 408); c.lineTo(1156, 478); c.moveTo(1202, 408); c.lineTo(1204, 478); c.lineWidth = 4; c.strokeStyle = '#6a3e22'; c.stroke();
    ['#c62f2a', '#d9a43a', '#2f7a46'].forEach((col, i) => { c.save(); c.translate(1164 + i * 16, 392); c.rotate(t * (0.5 + i * 0.2)); circle(c, 0, 0, 8); fs(c, col, 1.8); circle(c, 0, 0, 2.4); c.fillStyle = INK; c.fill(); c.restore(); });
    // little stamping piston near station 2/3
    const py = Math.max(0, Math.sin(t * 2.6 + 1)) * 12;
    c.beginPath(); c.rect(1012, 404 + py, 14, 30); fs(c, '#9a9aa8', 1.6); c.beginPath(); c.rect(1000, 392, 38, 16); fs(c, '#3a5a6a', 2);
    gear(c, 1046, 400, 10, 8, t * 2, '#d9b860', '#8a6020');
  }

  drawStacker(c: Ctx, t: number) {
    const s = this.stack; const T = s.t;
    const baseX = 1438, pickX = 1250;
    // the stack
    const boxCols = ['#c62f2a', '#2f6e48', '#4a8cc4', '#d9a43a', '#8a4a9a', '#c62f2a'];
    let x = pickX, carry = false, lean = 0, bob = 0, facing = 1;
    let pose: Partial<Pose> = {};
    if (T < 1) { x = pickX; const u = T; pose = { y: Math.sin(u * Math.PI) * 30, lean: Math.sin(u * Math.PI) * 0.4, ls: 0.8, le: -0.5, rs: 0.8, re: -0.5, eye: 1, mouth: 0 }; carry = T > 0.6; if (carry) pose = { ls: 2.7, le: 0.3, rs: 2.7, re: 0.3, mouth: 0, eye: 1.4, brow: 1 }; }
    else if (T < 5) { const u = (T - 1) / 4; x = lerp(pickX, baseX - 40, u + Math.sin(u * 20) * 0.02); carry = true; lean = Math.sin(T * 5) * 0.14; bob = -Math.abs(Math.sin(T * 7)) * 5; pose = { ls: 2.7 + lean, le: 0.3, rs: 2.7 - lean, re: 0.3, lean, y: bob, eye: 1.4, mouth: 3, brow: -0.6, look: 0.5 }; if (Math.random() < 0.04) this.part({ x: x - 16, y: 340, vx: -20, vy: -30, g: 200, life: 0.6, type: 'drop', col: '#8ad0ff', size: 4 }); }
    else if (T < 5.8) { x = baseX - 40; const u = (T - 5) / 0.8; carry = u < 0.6; pose = { ls: 2.4 - u, le: 0.2, rs: 2.4 - u, re: 0.2, lean: 0.15, mouth: 1 }; if (!carry && !s.placed) { s.placed = true; s.count++; this.sfx.play('thump'); if (s.count >= 6) { s.toppled = true; this.toppleStack(baseX); } } }
    else if (T < 6.8) { x = baseX - 40; pose = s.toppled ? { rs: 2.4, re: 2.5, ls: 0.5, le: -0.8, mouth: -1, eye: 0, head: 0.2 } : { rs: 2.6, re: 2.4, ls: 0.6, le: -0.6, mouth: 3, eye: 0 }; }
    else { const u = (T - 6.8) / 4.2; x = lerp(baseX - 40, pickX, clamp(u * 1.2, 0, 1)); facing = -1; const sw = Math.sin(T * 9) * 0.5; pose = { ls: 0.2 + sw, le: -0.3, rs: 0.2 - sw, re: -0.3, y: -Math.abs(Math.sin(T * 9)) * 4, look: -0.6, mouth: 1 }; }
    // stack
    for (let i = 0; i < s.count; i++) { const y = 512 - i * 34; const off = Math.sin(i * 2.3) * 5; c.beginPath(); c.rect(baseX - 28 + off, y - 34, 56, 34); fs(c, boxCols[i % 6], 2); c.fillStyle = '#f2e2b8'; c.fillRect(baseX - 4 + off, y - 34, 8, 34); }
    s.rig.update(full(BASE, pose), 1 / 60);
    s.out = drawElf(c, x, 512, s.rig.cur, STYLES.stack, { scale: 0.95, time: t + 3, flip: facing < 0 });
    if (carry && s.out) {
      const o = s.out; const cx = (o.lh.x + o.rh.x) / 2, cy = Math.min(o.lh.y, o.rh.y) - 26;
      c.save(); c.translate(cx, cy); c.rotate(lean * 0.6);
      c.beginPath(); c.rect(-40, -30, 80, 56); fs(c, '#c62f2a', 2.4); c.fillStyle = '#f2e2b8'; c.fillRect(-6, -30, 12, 56); c.fillRect(-40, -6, 80, 12);
      c.beginPath(); c.ellipse(-10, -34, 12, 7, -0.4, 0, Math.PI * 2); fs(c, '#d9a43a', 1.6); c.beginPath(); c.ellipse(10, -34, 12, 7, 0.4, 0, Math.PI * 2); fs(c, '#d9a43a', 1.6);
      c.restore();
    }
  }
  toppleStack(baseX: number) {
    const cols = ['#c62f2a', '#2f6e48', '#4a8cc4', '#d9a43a', '#8a4a9a', '#c62f2a'];
    for (let i = 0; i < this.stack.count; i++) this.part({ x: baseX, y: 495 - i * 34, vx: rand(20, 90), vy: rand(-160, -60), g: 500, life: 1.1, type: 'box', col: cols[i % 6], size: 1, vr: rand(-6, 6), back: true });
    this.stack.count = 0; this.sfx.play('topple');
    this.text(baseX, 330, 'Oops!', '#fff4d8', 24);
  }

  drawRunner(c: Ctx, t: number) {
    const r = this.runner; if (r.t < 0) return;
    const x = r.dir < 0 ? 1640 - r.t * 280 : -60 + r.t * 280;
    const ph = t * 16; const carry = r.dir < 0;
    const p = full(BASE, { ll: Math.sin(ph) * 0.8, rl: Math.sin(ph) * 0.8, y: -Math.abs(Math.sin(ph)) * 8, lean: 0.12, look: 0.8, mouth: carry ? 0 : 3, eye: carry ? 1 : 0.2, ls: carry ? -0.3 : 0.2 + Math.sin(ph) * 0.9, le: carry ? -1.5 : -0.8, rs: carry ? -0.3 : 2.6, re: carry ? -1.5 : 0.3, hat: -0.4 });
    r.rig.update(p, 1 / 60);
    drawElf(c, x, 668, r.rig.cur, STYLES.runner, { scale: 0.62, time: t * 2, flip: r.dir < 0, propChest: carry ? (k: Ctx) => { k.beginPath(); k.rect(-22, -46, 44, 34); fs(k, '#2f6e48', 2); k.fillStyle = '#d23b3b'; k.fillRect(-4, -46, 8, 34); k.fillRect(-22, -32, 44, 7); } : undefined });
  }

  drawBox(c: Ctx, i: number, t: number) {
    const fx = this.boxFx[i]; const x = boxX(i);
    const hover = this.hoverBox === i && (this.drag || this.selected);
    let sx = 1, sy = 1, dx = 0, lift = 0;
    if (fx.t < 0.6) { const u = fx.t / 0.6; if (fx.ok) { const k = Math.sin(u * Math.PI * 3) * (1 - u); sx = 1 + k * 0.08; sy = 1 - k * 0.1; } else dx = Math.sin(u * 40) * 8 * (1 - u); }
    if (hover) lift = -6 - Math.sin(t * 8) * 2;
    // hover / success glow
    const glowA = hover ? 0.8 : fx.ok && fx.t < 0.8 ? 1 - fx.t / 0.8 : 0;
    if (glowA > 0) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = glowA * 0.7; c.drawImage(this.glows[1], x - 40, BOX_Y - 60, BOX_W + 80, BOX_H + 80); c.restore(); }
    if (!fx.ok && fx.t < 0.6) { c.save(); c.globalAlpha = (1 - fx.t / 0.6) * 0.8; c.globalCompositeOperation = 'lighter'; c.drawImage(this.glows[0], x - 30, BOX_Y - 40, BOX_W + 60, BOX_H + 60); c.restore(); }
    c.save(); c.translate(x + BOX_W / 2 + dx, BOX_Y + BOX_H + lift); c.scale(sx, sy);
    c.drawImage(this.boxC[i], -BOX_W / 2 - BOX_PAD.s, -BOX_H - BOX_PAD.t, BOX_W + BOX_PAD.s * 2, BOX_H + BOX_PAD.t + BOX_PAD.s);
    c.restore();
    // box idle animations
    const bx = x + BOX_W / 2;
    if (i === 0) { for (let k = 0; k < 2; k++) { const p = (t * 0.4 + k * 0.5) % 1; c.globalAlpha = (1 - p) * 0.5; circle(c, x + 133 + p * 10, BOX_Y - 24 - p * 40, 4 + p * 8); c.fillStyle = '#efe8e0'; c.fill(); } c.globalAlpha = 1; }
    if (i === 1) { const p = (t * 0.3) % 1; c.save(); c.translate(x + 20 + p * 130, BOX_Y + 20 + Math.sin(p * 9) * 10); c.rotate(p * 8); ellipse(c, 0, 0, 4, 2.4); c.fillStyle = '#f7c6d6'; c.fill(); c.restore(); }
    if (i === 3) { sparkle(c, x + 150, BOX_Y + 40, 3 + Math.sin(t * 4) * 2.5, '#fff6c0'); }
    if (i === 5) { const p = (t * 0.25) % 1; c.save(); c.translate(x + 20 + p * 120, BOX_Y + 10 - Math.sin(p * Math.PI) * 30); drawObject(c, 'butterfly', 18, t); c.restore(); }
    if (hover) { c.save(); c.strokeStyle = '#fff3b0'; c.lineWidth = 3; c.setLineDash([8, 6]); c.lineDashOffset = -t * 30; rr(c, x - 6, BOX_Y - 24 + lift, BOX_W + 12, BOX_H + 28, 12); c.stroke(); c.restore(); }
    void bx;
  }

  drawBook(c: Ctx, b: Book) {
    const p = this.bookPos(b); const t = this.time;
    c.save(); c.translate(p.x, p.y); c.rotate(p.r); c.scale(p.s, p.s);
    if (b.state === 'drag') { c.save(); c.globalAlpha = 0.3; ellipse(c, 10, 30, 46, 10); c.fillStyle = '#000'; c.fill(); c.restore(); }
    else { c.save(); c.globalAlpha = 0.25; ellipse(c, 2, 0, 44, 5); c.fillStyle = '#000'; c.fill(); c.restore(); }
    // spirit glow after merge
    if (b.objMerged && b.state !== 'fly') {
      c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.25 + Math.sin(t * 3 + b.id) * 0.08 + Math.max(0, b.flash) * 0.6;
      c.drawImage(this.glows[1], -BW, -BH * 1.5, BW * 2, BH * 2); c.restore();
    }
    // page block
    c.beginPath(); c.moveTo(-BW / 2 + 4, -BH); c.lineTo(-BW / 2 + 10, -BH - 6); c.lineTo(BW / 2 + 6, -BH - 6); c.lineTo(BW / 2 + 6, -6); c.lineTo(BW / 2, 0); c.lineTo(BW / 2, -BH); c.closePath(); fs(c, '#efe2c2', 1.6);
    c.strokeStyle = 'rgba(120,90,50,.45)'; c.lineWidth = 0.8; for (let k = 1; k < 4; k++) { c.beginPath(); c.moveTo(BW / 2 + k * 1.5, -BH - k * 1.5 + 2); c.lineTo(BW / 2 + k * 1.5, -k * 1.5); c.stroke(); }
    c.drawImage(b.cover, -BW / 2, -BH, BW, BH);
    rr(c, -BW / 2, -BH, BW, BH, 4); c.lineWidth = 2; c.strokeStyle = INK; c.stroke();
    // wrapping band
    if (b.wrapT >= 0) {
      const u = easeOutCubic(b.wrapT / 0.9);
      c.save(); c.beginPath(); c.rect(-BW / 2 - 2, -40, (BW + 10) * u, 24); fs(c, this.paperPattern(c), 1.6); c.restore();
    }
    if (b.bowT >= 0) {
      const u = clamp(b.bowT / 0.55, 0, 1);
      c.fillStyle = '#e8c25a'; c.fillRect(-BW / 2 - 2, -30, (BW + 10) * u, 4);
      if (u >= 1) {
        const s = easeOutBack(clamp((b.bowT - 0.55) / 0.35, 0, 1));
        c.save(); c.translate(BW / 2 - 18, -28); c.scale(s, s);
        c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-18, -16, -22, 6, 0, 2); fs(c, '#e8c25a', 1.6);
        c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(18, -16, 22, 6, 0, 2); fs(c, '#e8c25a', 1.6);
        c.beginPath(); c.moveTo(-2, 2); c.lineTo(-8, 14); c.moveTo(2, 2); c.lineTo(8, 14); c.lineWidth = 3; c.strokeStyle = '#c99a2a'; c.stroke();
        circle(c, 0, 1, 3.5); fs(c, '#d4a43c', 1.4);
        c.restore();
      }
    }
    if (b.flash > 0) { c.save(); c.globalAlpha = b.flash * 0.6; c.globalCompositeOperation = 'lighter'; rr(c, -BW / 2, -BH, BW, BH, 4); c.fillStyle = '#fff3c0'; c.fill(); c.restore(); }
    // category badge
    if (this.badgeVisible(b)) {
      const cat = CAT[b.cat]; const bs = DIFF[this.diff].badge === 'always' ? 1 : easeOutBack(clamp(b.badgeT / 0.35, 0, 1));
      c.save(); c.translate(BW / 2 - 6, -BH + 6); c.scale(bs, bs);
      circle(c, 0, 0, 14); fs(c, cat.light, 2); circle(c, 0, 0, 11); c.lineWidth = 2; c.strokeStyle = cat.color; c.stroke();
      drawObject(c, cat.symbol, 17, 0); c.restore();
    }
    // floating spirit of the magical object
    if (b.objMerged && b.state !== 'fly') {
      c.save(); c.translate(-BW / 2 + 4, -BH - 4 + Math.sin(t * 2.5 + b.id) * 3); c.globalAlpha = 0.9; c.rotate(Math.sin(t * 2 + b.id) * 0.15);
      circle(c, 0, 0, 15); c.fillStyle = 'rgba(255,248,225,.88)'; c.fill(); c.lineWidth = 1.4; c.strokeStyle = 'rgba(200,160,80,.9)'; c.stroke();
      drawObject(c, b.obj, 22, t); c.restore();
    }
    // selection
    if (this.selected === b) { c.save(); c.strokeStyle = '#fff3b0'; c.lineWidth = 3.5; c.setLineDash([7, 5]); c.lineDashOffset = -t * 30; rr(c, -BW / 2 - 7, -BH - 13, BW + 20, BH + 18, 8); c.stroke(); c.restore(); }
    c.restore();
  }

  drawTooltip(c: Ctx, b: Book, x: number, y: number) {
    const title = b.def[this.lang];
    c.save();
    c.font = `bold 19px ${SERIF}`; const w1 = c.measureText(title).width; c.font = `italic 14px ${SERIF}`; const w2 = c.measureText(b.def.author).width;
    const w = Math.max(w1, w2) + 30; const h = 50;
    x = clamp(x, w / 2 + 6, W - w / 2 - 6); y = Math.max(h + 4, y);
    rr(c, x - w / 2, y - h, w, h, 10); fs(c, 'rgba(250,242,222,.96)', 2.4);
    c.beginPath(); c.moveTo(x - 8, y); c.lineTo(x, y + 9); c.lineTo(x + 8, y); fs(c, 'rgba(250,242,222,.96)', 0);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = '#5a1a14'; c.font = `bold 19px ${SERIF}`; c.fillText(title, x, y - 32);
    c.fillStyle = '#5a4a3a'; c.font = `italic 14px ${SERIF}`; c.fillText(b.def.author, x, y - 13);
    c.restore();
  }

  drawPart(c: Ctx, p: Part) {
    const a = clamp(p.life / p.max, 0, 1);
    c.save(); c.globalAlpha = Math.min(1, a * 1.6);
    switch (p.type) {
      case 'spark': sparkle(c, p.x, p.y, p.size * (0.4 + a * 0.6), p.col); break;
      case 'sparkle': sparkle(c, p.x, p.y, p.size * a, p.col); break;
      case 'heart': c.translate(p.x, p.y); heart(c, 0, 0, p.size); fs(c, p.col, 1.4); break;
      case 'star': c.translate(p.x, p.y); c.rotate(p.rot); star(c, 0, 0, p.size, p.size * 0.45); fs(c, p.col, 1.4); break;
      case 'petal': c.translate(p.x, p.y); c.rotate(p.rot); ellipse(c, 0, 0, p.size * 0.6, p.size * 0.32); c.fillStyle = p.col; c.fill(); c.lineWidth = 0.8; c.strokeStyle = 'rgba(150,60,90,.6)'; c.stroke(); break;
      case 'letter': c.translate(p.x, p.y); c.rotate(p.rot * 0.2); c.font = `italic bold ${p.size * 1.6}px ${SERIF}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = p.col; c.fillText(p.text || 'a', 0, 0); break;
      case 'dust': circle(c, p.x, p.y, p.size * (1.4 - a * 0.4)); c.fillStyle = p.col; c.globalAlpha = a * 0.6; c.fill(); break;
      case 'z': c.font = `bold ${p.size}px ${SERIF}`; c.fillStyle = p.col; c.strokeStyle = INK; c.lineWidth = 2.5; c.strokeText('z', p.x, p.y); c.fillText('z', p.x, p.y); break;
      case 'line': c.strokeStyle = p.col; c.lineWidth = 3; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x + Math.cos(p.rot) * p.size, p.y + Math.sin(p.rot) * p.size); c.stroke(); break;
      case 'ring': circle(c, p.x, p.y, 10 + (1 - a) * 50); c.strokeStyle = p.col; c.lineWidth = 3 * a; c.stroke(); break;
      case 'drop': c.translate(p.x, p.y); c.beginPath(); c.moveTo(0, -p.size * 1.6); c.quadraticCurveTo(p.size, 0, 0, p.size); c.quadraticCurveTo(-p.size, 0, 0, -p.size * 1.6); fs(c, p.col, 1); break;
      case 'conf': c.translate(p.x, p.y); c.rotate(p.rot); c.fillStyle = p.col; c.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2); break;
      case 'ribbon': c.translate(p.x, p.y); c.rotate(p.rot); c.strokeStyle = p.col; c.lineWidth = 3.5; c.beginPath(); c.moveTo(-20, 0); c.bezierCurveTo(-8, -14, 8, 14, 20, 0); c.stroke(); break;
      case 'box': c.translate(p.x, p.y); c.rotate(p.rot); c.beginPath(); c.rect(-28, -17, 56, 34); fs(c, p.col, 2); c.fillStyle = '#f2e2b8'; c.fillRect(-4, -17, 8, 34); break;
      case 'bulb': {
        c.translate(p.x, p.y); const s = easeOutBack(clamp((p.max - p.life) / 0.3, 0, 1)); c.scale(s, s);
        c.globalCompositeOperation = 'lighter'; c.drawImage(this.glows[1], -40, -40, 80, 80); c.globalCompositeOperation = 'source-over';
        circle(c, 0, -4, 13); fs(c, '#fff3a0', 2); c.beginPath(); c.rect(-6, 8, 12, 9); fs(c, '#b8b8c0', 1.6);
        c.strokeStyle = '#d4a43c'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-4, 6); c.lineTo(-2, -4); c.lineTo(2, -4); c.lineTo(4, 6); c.stroke();
        break;
      }
      case 'pow': {
        const s = easeOutBack(clamp((p.max - p.life) / 0.25, 0, 1)) * (1 + (1 - a) * 0.15);
        c.translate(p.x, p.y); c.scale(s, s); c.rotate(-0.12);
        star(c, 0, 0, 44, 26, 12, 0.1); fs(c, '#f6d23a', 3); star(c, 0, 0, 32, 20, 10, 0.4); c.fillStyle = '#e8402a'; c.fill();
        c.font = `bold 26px ${COMIC}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.lineWidth = 4; c.strokeStyle = INK; c.strokeText(p.text || 'POW!', 0, 2); c.fillText(p.text || 'POW!', 0, 2);
        break;
      }
      case 'text': {
        const s = easeOutBack(clamp((p.max - p.life) / 0.25, 0, 1));
        c.translate(p.x, p.y); c.scale(s, s);
        c.font = `bold ${p.size}px ${SERIF}`; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.lineWidth = Math.max(3, p.size / 6); c.strokeStyle = '#3a1a10'; c.strokeText(p.text || '', 0, 0); c.fillStyle = p.col; c.fillText(p.text || '', 0, 0);
        break;
      }
    }
    c.restore();
  }

  // ───────── input ─────────
  toVirtual(e: { clientX: number; clientY: number }): Pt {
    const r = this.canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left - this.view.ox) / this.view.s, y: (e.clientY - r.top - this.view.oy) / this.view.s };
  }
  hitBook(p: Pt): Book | null {
    const list = this.books.filter(b => b.state === 'belt').sort((a, b) => b.x - a.x);
    for (const b of list) { const bp = this.bookPos(b); if (p.x > bp.x - BW / 2 - 10 && p.x < bp.x + BW / 2 + 12 && p.y > bp.y - BH - 40 && p.y < bp.y + 12) return b; }
    return null;
  }
  hitBox(p: Pt): number {
    for (let i = 0; i < 6; i++) { const x = boxX(i); if (p.x >= x - 11 && p.x <= x + BOX_W + 11 && p.y >= BOX_Y - 70 && p.y <= BOX_Y + BOX_H + 10) return i; }
    return -1;
  }
  handlers: [string, EventListener, EventTarget][] = [];
  bindInput() {
    const on = (target: EventTarget, ev: string, fn: (e: never) => void, opts?: AddEventListenerOptions) => { target.addEventListener(ev, fn as EventListener, opts); this.handlers.push([ev, fn as EventListener, target]); };
    const cv = this.canvas;
    on(cv, 'pointerdown', (e: PointerEvent) => {
      this.pointerType = e.pointerType;
      if (this.mode !== 'play' || this.paused) return;
      const p = this.toVirtual(e); this.pointer = p;
      const b = this.hitBook(p);
      if (b) {
        e.preventDefault();
        const bp = this.bookPos(b);
        b.state = 'drag'; b.dx = bp.x; b.dy = bp.y;
        this.drag = { b, ox: p.x - bp.x, oy: p.y - bp.y, sx: p.x, sy: p.y, t0: performance.now(), moved: false };
        try { cv.setPointerCapture(e.pointerId); } catch { /* noop */ }
        this.sfx.play('pick');
        return;
      }
      const bi = this.hitBox(p);
      if (bi >= 0 && this.selected && this.selected.state === 'belt') { this.sortInto(this.selected, bi); this.selected = null; return; }
      this.selected = null;
    });
    on(cv, 'pointermove', (e: PointerEvent) => {
      this.pointerType = e.pointerType;
      const p = this.toVirtual(e); this.pointer = p;
      if (this.drag) {
        const d = this.drag;
        if (Math.hypot(p.x - d.sx, p.y - d.sy) > 10) d.moved = true;
        d.b.dx = p.x - d.ox * 0.4; d.b.dy = p.y - d.oy * 0.4 + 30;
        this.hoverBox = this.hitBox({ x: p.x, y: p.y });
      } else {
        this.hoverBook = this.mode === 'play' ? this.hitBook(p) : null;
        this.hoverBox = this.selected ? this.hitBox(p) : -1;
        cv.style.cursor = this.hoverBook ? 'grab' : this.hoverBox >= 0 ? 'pointer' : 'default';
      }
    });
    const up = (e: PointerEvent) => {
      if (!this.drag) return;
      const d = this.drag; this.drag = null; const b = d.b;
      const p = this.toVirtual(e);
      const bi = this.hitBox(p);
      if (!d.moved && performance.now() - d.t0 < 450) {
        b.state = 'belt'; this.selected = this.selected === b ? null : b; this.hoverBox = -1; return;
      }
      if (bi >= 0 && this.mode === 'play') { this.sortInto(b, bi); }
      else if (b.x >= BELT.x1 - 10) this.dropToBasket(b);
      else { this.flyBook(b, () => b.x, () => BELT.base, 1, b.tilt, 0.22, 10, () => { b.state = 'belt'; }); }
      this.hoverBox = -1;
    };
    on(cv, 'pointerup', up); on(cv, 'pointercancel', up);
    on(cv, 'pointerleave', () => { this.hoverBook = null; });
    on(window, 'keydown', (e: KeyboardEvent) => {
      if (this.mode !== 'play' || this.paused) return;
      const n = parseInt(e.key, 10);
      if (n >= 1 && n <= 6) {
        const target = this.selected && this.selected.state === 'belt' ? this.selected : this.books.filter(b => b.state === 'belt').sort((a, b) => b.x - a.x)[0];
        if (target) this.sortInto(target, n - 1);
      }
    });
    on(window, 'resize', () => this.resize());
  }
  unbind() { for (const [ev, fn, t] of this.handlers) t.removeEventListener(ev, fn); this.handlers = []; }
}

// re-export for UI helpers
export { drawObject };
