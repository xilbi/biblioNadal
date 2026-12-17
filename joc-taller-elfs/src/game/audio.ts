// Original synthesized Christmas soundtrack + SFX (Web Audio API, no files)
import type { Sfx } from './game';

type N = [string | null, number];
const m = (s: string): N[] => s.trim().split(/\s+/).map(tok => { const [n, d] = tok.split(':'); return [n === '-' ? null : n, Number(d)]; });

// ── "Llums del Taller" (original) — 132 bpm, C major, 8 eighths per bar
const A_MEL = [
  m('G4:2 C5:2 E5:2 G5:2'), m('A5:3 G5:1 E5:2 C5:2'), m('D5:2 F5:2 A5:2 F5:2'), m('G5:4 F5:2 D5:2'),
  m('E5:2 G5:2 C6:3 B5:1'), m('B5:2 G#5:2 E5:2 D5:2'), m('C5:2 F5:2 Ab5:2 G5:2'), m('E5:4 D5:2 B4:2'),
];
const A2_MEL = [...A_MEL.slice(0, 7), m('C5:6 -:2')];
const B_MEL = [
  m('A5:2 A5:1 A5:1 C6:2 A5:2'), m('G5:2 E5:1 G5:1 C6:4'), m('F#5:2 A5:2 D6:2 C6:2'), m('B5:4 G5:2 -:2'),
  m('G5:2 E5:2 C#5:2 E5:2'), m('F5:2 D5:2 B4:2 D5:2'), m('E5:2 G5:2 A5:2 C6:2'), m('D6:2 B5:2 G5:2 F5:2'),
];
const A_CH = [['C', 'C'], ['Am', 'Am'], ['Dm', 'Dm'], ['G7', 'G7'], ['C', 'C'], ['E7', 'E7'], ['F', 'Fm'], ['C', 'G7']];
const A2_CH = [...A_CH.slice(0, 7), ['C', 'C']];
const B_CH = [['F', 'F'], ['C', 'C'], ['D7', 'D7'], ['G7', 'G7'], ['Em', 'A7'], ['Dm', 'G7'], ['C', 'Am'], ['D7', 'G7']];
const CHORDS: Record<string, { r: number; t: number[] }> = {
  C: { r: 36, t: [60, 64, 67] }, Am: { r: 45, t: [60, 64, 69] }, Dm: { r: 38, t: [62, 65, 69] }, G7: { r: 43, t: [59, 62, 65, 67] },
  E7: { r: 40, t: [59, 62, 64, 68] }, F: { r: 41, t: [60, 65, 69] }, Fm: { r: 41, t: [60, 65, 68] }, D7: { r: 38, t: [60, 62, 66, 69] },
  Em: { r: 40, t: [59, 64, 67] }, A7: { r: 45, t: [61, 64, 67, 69] },
};
interface Bar { mel: N[]; ch: string[]; sec: 'A' | 'B' | 'I'; first?: boolean }
const SONG: Bar[] = [
  ...A_MEL.map((mel, i) => ({ mel, ch: A_CH[i], sec: 'A' as const, first: i === 0 })),
  ...A2_MEL.map((mel, i) => ({ mel, ch: A2_CH[i], sec: 'A' as const })),
  ...B_MEL.map((mel, i) => ({ mel, ch: B_CH[i], sec: 'B' as const, first: i === 0 })),
  ...A2_MEL.map((mel, i) => ({ mel, ch: A2_CH[i], sec: 'A' as const })),
];

const NOTE: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
function midi(n: string) { const mm = /^([A-G])(#|b)?(\d)$/.exec(n)!; return NOTE[mm[1]] + (mm[2] === '#' ? 1 : mm[2] === 'b' ? -1 : 0) + (Number(mm[3]) + 1) * 12; }
const hz = (mi: number) => 440 * Math.pow(2, (mi - 69) / 12);

export class AudioEngine implements Sfx {
  ctx: AudioContext | null = null;
  master!: GainNode; music!: GainNode; sfx!: GainNode; verb!: ConvolverNode; verbSend!: GainNode; noise!: AudioBuffer;
  musicOn = true; sfxOn = false; playing = false;
  nextT = 0; step = 0; loops = 0; timer: number | null = null;
  readonly e8 = 60 / 132 / 2;

  ensure() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    const c = new AC(); this.ctx = c;
    this.master = c.createGain(); this.master.gain.value = 0.8; this.master.connect(c.destination);
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 3; comp.connect(this.master);
    this.music = c.createGain(); this.music.gain.value = this.musicOn ? 0.55 : 0; this.music.connect(comp);
    this.sfx = c.createGain(); this.sfx.gain.value = 0.7; this.sfx.connect(comp);
    this.verb = c.createConvolver(); this.verb.buffer = this.impulse(2.4); this.verbSend = c.createGain(); this.verbSend.gain.value = 0.35;
    this.verbSend.connect(this.verb); this.verb.connect(comp);
    this.noise = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = this.noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  impulse(sec: number) {
    const c = this.ctx!; const len = c.sampleRate * sec; const b = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
    return b;
  }
  startMusic() {
    this.ensure(); if (!this.ctx || this.playing) return;
    this.playing = true; this.nextT = this.ctx.currentTime + 0.1; this.step = 0;
    this.timer = window.setInterval(() => this.schedule(), 25);
  }
  setMusic(on: boolean) {
    this.musicOn = on;
    if (this.ctx) this.music.gain.setTargetAtTime(on ? 0.55 : 0, this.ctx.currentTime, 0.1);
    if (on) this.startMusic();
  }

  // ── scheduler
  schedule() {
    const c = this.ctx!; if (!c) return;
    while (this.nextT < c.currentTime + 0.18) { this.playStep(this.step, this.nextT); this.nextT += this.e8; this.step++; if (this.step >= SONG.length * 8) { this.step = 0; this.loops++; } }
  }
  playStep(step: number, t: number) {
    const bi = Math.floor(step / 8), e = step % 8; const bar = SONG[bi]; const ch = CHORDS[bar.ch[e < 4 ? 0 : 1]];
    const swing = e % 2 === 1 ? this.e8 * 0.12 : 0; const tt = t + swing;
    // melody
    let acc = 0; for (const [n, d] of bar.mel) { if (acc === e && n) this.celesta(hz(midi(n)), tt, d * this.e8); acc += d; }
    // oom-pah bass & chords
    if (e === 0 || e === 4) this.bass(hz(ch.r + (e === 4 ? 7 : 0)), t);
    if (e === 2 || e === 6) ch.t.forEach(n => this.pah(hz(n), tt));
    if (e === 0 || e === 4) this.pad(ch.t.map(hz), t, this.e8 * 4);
    // countermelody (horns) on second pass of the A' sections
    if ((this.loops % 2 === 1 || bi >= 24) && bar.sec === 'A' && (e === 0 || e === 4)) this.horn(hz(ch.t[1] - 12), t, this.e8 * 3.6);
    // sleigh bells
    this.bell(tt, e % 2 === 1 ? 0.06 : 0.035);
    if (e === 0 && bi % 2 === 0) this.shake(t);
    // clip-clop in bridge
    if (bar.sec === 'B' && e % 2 === 1) this.block(t + swing, e % 4 === 1 ? 980 : 760);
    if (bar.first && e === 0) [72, 76, 79, 84].forEach((n, i) => this.celesta(hz(n + 12), t + i * 0.06, 0.3, 0.05));
  }

  // ── instruments
  env(g: GainNode, t: number, a: number, peak: number, dec: number) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec); }
  osc(type: OscillatorType, f: number, t: number, len: number, dest: AudioNode) { const o = this.ctx!.createOscillator(); o.type = type; o.frequency.value = f; o.connect(dest); o.start(t); o.stop(t + len + 0.05); return o; }
  celesta(f: number, t: number, dur: number, vol = 0.12) {
    const c = this.ctx!; const g = c.createGain(); g.connect(this.music); g.connect(this.verbSend);
    const dec = Math.max(0.5, dur * 1.8); this.env(g, t, 0.004, vol, dec);
    this.osc('sine', f, t, dec, g);
    const g2 = c.createGain(); g2.gain.value = 0.35; g2.connect(g); this.osc('sine', f * 2.002, t, dec, g2);
    const g3 = c.createGain(); g3.connect(g); this.env(g3, t, 0.002, 0.25, 0.12); this.osc('triangle', f * 4, t, 0.15, g3);
  }
  bass(f: number, t: number) {
    const c = this.ctx!; const g = c.createGain(); g.connect(this.music); this.env(g, t, 0.01, 0.22, 0.38);
    this.osc('triangle', f, t, 0.4, g); const g2 = c.createGain(); g2.gain.value = 0.5; g2.connect(g); this.osc('sine', f / 2, t, 0.4, g2);
  }
  pah(f: number, t: number) {
    const c = this.ctx!; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1800; lp.connect(this.music);
    const g = c.createGain(); g.connect(lp); this.env(g, t, 0.008, 0.035, 0.16); this.osc('triangle', f, t, 0.2, g);
  }
  pad(fs: number[], t: number, len: number) {
    const c = this.ctx!; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; lp.connect(this.music); lp.connect(this.verbSend);
    fs.forEach((f, i) => { const g = c.createGain(); g.connect(lp); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.012, t + 0.25); g.gain.linearRampToValueAtTime(0.0001, t + len); const o = this.osc('sawtooth', f * (i % 2 ? 1.003 : 0.997), t, len, g); void o; });
  }
  horn(f: number, t: number, len: number) {
    const c = this.ctx!; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(500, t); lp.frequency.linearRampToValueAtTime(1500, t + 0.1); lp.frequency.linearRampToValueAtTime(900, t + len); lp.connect(this.music); lp.connect(this.verbSend);
    const g = c.createGain(); g.connect(lp); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.05, t + 0.06); g.gain.linearRampToValueAtTime(0.035, t + len * 0.7); g.gain.linearRampToValueAtTime(0.0001, t + len);
    this.osc('sawtooth', f, t, len, g);
  }
  noiseHit(t: number, vol: number, hp: number, dec: number, dest: AudioNode, bp?: number) {
    const c = this.ctx!; const s = c.createBufferSource(); s.buffer = this.noise; s.playbackRate.value = 1 + Math.random() * 0.2;
    const f = c.createBiquadFilter(); f.type = bp ? 'bandpass' : 'highpass'; f.frequency.value = bp || hp; if (bp) f.Q.value = 1.2;
    const g = c.createGain(); this.env(g, t, 0.002, vol, dec); s.connect(f); f.connect(g); g.connect(dest); s.start(t, Math.random() * 0.5); s.stop(t + dec + 0.05);
  }
  bell(t: number, v: number) { this.noiseHit(t, v, 7000, 0.07, this.music); this.noiseHit(t + 0.015, v * 0.6, 9000, 0.05, this.music); }
  shake(t: number) { for (let i = 0; i < 6; i++) this.noiseHit(t + i * 0.025, 0.03, 6500, 0.06, this.music); }
  block(t: number, f: number) {
    const c = this.ctx!; const g = c.createGain(); g.connect(this.music); this.env(g, t, 0.001, 0.07, 0.07);
    const o = this.osc('sine', f, t, 0.08, g); o.frequency.exponentialRampToValueAtTime(f * 0.6, t + 0.07);
  }

  // ── SFX
  tone(f: number, t: number, len: number, type: OscillatorType = 'sine', vol = 0.15, slide = 0) {
    const c = this.ctx!; const g = c.createGain(); g.connect(this.sfx); g.connect(this.verbSend); this.env(g, t, 0.005, vol, len);
    const o = this.osc(type, f, t, len, g); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f * slide), t + len);
  }
  play(name: string, opt = 0) {
    if (!this.ctx || !this.sfxOn) return;
    const t = this.ctx.currentTime + 0.01;
    switch (name) {
      case 'correct': { const base = 72 + Math.min(opt, 8); [0, 4, 7, 12].forEach((s, i) => this.tone(hz(base + s), t + i * 0.055, 0.45, 'triangle', 0.1)); this.shake(t); break; }
      case 'wrong': this.tone(180, t, 0.35, 'square', 0.06, 0.6); this.tone(150, t + 0.12, 0.35, 'square', 0.05, 0.6); break;
      case 'miss': this.tone(700, t, 0.5, 'triangle', 0.09, 0.3); break;
      case 'pick': this.tone(660, t, 0.08, 'triangle', 0.07, 1.4); break;
      case 'whoosh': this.noiseHit(t, 0.08, 0, 0.22, this.sfx, 1200); break;
      case 'clunk': this.tone(110, t, 0.12, 'triangle', 0.08, 0.7); this.noiseHit(t, 0.03, 0, 0.06, this.sfx, 400); break;
      case 'magic': [84, 88, 91, 96, 100].forEach((n, i) => this.tone(hz(n), t + i * 0.04, 0.4, 'sine', 0.045)); break;
      case 'throw': this.noiseHit(t, 0.05, 0, 0.18, this.sfx, 2200); this.tone(500, t, 0.2, 'sine', 0.04, 2); break;
      case 'surprise': this.tone(520, t, 0.16, 'sine', 0.06, 1.6); break;
      case 'rustle': for (let i = 0; i < 4; i++) this.noiseHit(t + i * 0.07, 0.025, 0, 0.06, this.sfx, 3000); break;
      case 'paper': this.noiseHit(t, 0.03, 0, 0.3, this.sfx, 4500); break;
      case 'pop': this.tone(900, t, 0.08, 'sine', 0.07, 0.5); break;
      case 'stamp': this.tone(240, t, 0.1, 'triangle', 0.08, 0.6); break;
      case 'tick': this.tone(1400, t, 0.05, 'square', 0.03); break;
      case 'end': [79, 76, 72, 67, 72, 76, 79, 84].forEach((n, i) => this.tone(hz(n), t + i * 0.09, 0.5, 'triangle', 0.08)); break;
      case 'boing': this.tone(200, t, 0.35, 'sine', 0.05, 2.5); break;
      case 'thump': this.tone(90, t, 0.12, 'sine', 0.06, 0.6); break;
      case 'topple': for (let i = 0; i < 5; i++) this.tone(140 - i * 10, t + i * 0.08, 0.12, 'triangle', 0.05, 0.6); break;
      case 'g_kids': this.tone(hz(84), t, 0.4, 'sine', 0.04); this.tone(hz(88), t + 0.12, 0.5, 'sine', 0.04); break;
      case 'g_manga': this.noiseHit(t + 0.12, 0.06, 0, 0.15, this.sfx, 2500); this.tone(1200, t + 0.25, 0.1, 'square', 0.02, 0.5); break;
      case 'g_comics': this.tone(300, t + 0.45, 0.2, 'square', 0.04, 0.5); this.noiseHit(t + 0.45, 0.05, 0, 0.15, this.sfx, 900); break;
      case 'g_fiction': this.tone(hz(57), t + 0.2, 0.6, 'triangle', 0.05); this.tone(hz(60), t + 0.5, 0.6, 'triangle', 0.05); break;
      case 'g_science': this.tone(hz(96), t + 0.45, 0.6, 'sine', 0.05); break;
      case 'g_poetry': [72, 76, 79, 83, 86].forEach((n, i) => this.tone(hz(n), t + 0.15 + i * 0.07, 0.6, 'sine', 0.03)); break;
    }
  }
}
