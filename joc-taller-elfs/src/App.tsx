import { useCallback, useEffect, useRef, useState } from 'react';
import { Game, HudState, Results } from './game/game';
import { AudioEngine } from './game/audio';
import { Difficulty, Lang, STR } from './game/data';
import { HowScreen, ResultsScreen, StartScreen } from './components/Screens';

type Screen = 'menu' | 'how' | 'play' | 'results';
const bestKey = (d: Difficulty) => `elf-workshop-best-${d}`;
const getBest = (d: Difficulty) => { try { return Number(localStorage.getItem(bestKey(d)) || 0); } catch { return 0; } };

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameRef = useRef<Game | null>(null);
  const audioRef = useRef<AudioEngine>(new AudioEngine());
  const [screen, setScreen] = useState<Screen>('menu');
  const [lang, setLangS] = useState<Lang>(() => { try { return (localStorage.getItem('elf-lang') as Lang) || 'va'; } catch { return 'va'; } });
  const [diff, setDiff] = useState<Difficulty>('normal');
  const [music, setMusicS] = useState(true);
  const [paused, setPaused] = useState(false);
  const [hud, setHud] = useState<HudState>({ score: 0, time: 120, streak: 0 });
  const [results, setResults] = useState<Results | null>(null);
  const [best, setBest] = useState(0);
  const [isBest, setIsBest] = useState(false);
  const [hint, setHint] = useState(false);
  const [portrait, setPortrait] = useState(false);
  const S = STR[lang];

  const onEnd = useCallback((r: Results) => {
    const prev = getBest(r.difficulty);
    const nb = r.score > prev; if (nb) { try { localStorage.setItem(bestKey(r.difficulty), String(r.score)); } catch { /* ignore */ } }
    setIsBest(nb && r.score > 0); setBest(Math.max(prev, r.score));
    audioRef.current.sfxOn = false;
    setResults(r); setScreen('results');
  }, []);

  useEffect(() => {
    const g = new Game(canvasRef.current!, audioRef.current, setHud, onEnd);
    gameRef.current = g; g.setLang(lang);
    const ro = new ResizeObserver(() => g.resize()); ro.observe(canvasRef.current!);
    return () => { ro.disconnect(); g.destroy(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => { setBest(getBest(diff)); }, [diff]);
  useEffect(() => { document.documentElement.lang = lang === 'va' ? 'ca-valencia' : 'es'; document.title = S.title + ' ' + S.subtitle; }, [lang, S]);
  useEffect(() => {
    const f = () => setPortrait(window.innerHeight > window.innerWidth * 1.05);
    f(); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f);
  }, []);

  const setLang = (l: Lang) => { setLangS(l); gameRef.current?.setLang(l); try { localStorage.setItem('elf-lang', l); } catch { /* ignore */ } };
  const setMusic = (m: boolean) => { setMusicS(m); audioRef.current.ensure(); audioRef.current.setMusic(m); };
  const kickAudio = () => { const a = audioRef.current; a.ensure(); if (music) a.startMusic(); };

  const play = () => {
    kickAudio();
    audioRef.current.sfxOn = true;
    setPaused(false); setResults(null); setIsBest(false);
    gameRef.current?.start(diff);
    setScreen('play'); setHint(true);
    window.setTimeout(() => setHint(false), 7000);
  };
  const togglePause = () => { const p = !paused; setPaused(p); gameRef.current?.setPaused(p); };
  const quit = () => { setPaused(false); gameRef.current?.setPaused(false); gameRef.current?.toDemo(); audioRef.current.sfxOn = false; setScreen('menu'); };

  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (screen === 'play' && (e.key === 'Escape' || e.key === 'p' || e.key === 'P')) togglePause(); };
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  });

  const lowTime = screen === 'play' && hud.time <= 10;

  return (
    <div className="fixed inset-0 select-none" onPointerDown={() => { if (screen !== 'play') kickAudio(); }}>
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

      {screen === 'play' && (
        <>
          <div className="pointer-events-none absolute left-2 top-2 flex gap-2 text-[clamp(12px,2.2vh,18px)]">
            <div className="hud-pill px-3 py-1 text-center">
              <div className="text-[0.65em] font-bold uppercase tracking-wider opacity-70">{S.score}</div>
              <div className="font-bold leading-none text-[1.5em] text-[#9a1f1f]">{hud.score}</div>
            </div>
            <div className="hud-pill px-3 py-1 text-center">
              <div className="text-[0.65em] font-bold uppercase tracking-wider opacity-70">{S.streak}</div>
              <div className="font-bold leading-none text-[1.5em] text-[#2f6e48]">{hud.streak > 0 ? `×${hud.streak}` : '–'}</div>
            </div>
          </div>
          <div className="absolute right-2 top-2 flex items-start gap-2 text-[clamp(12px,2.2vh,18px)]">
            <div className="hud-pill pointer-events-none px-3 py-1 text-center">
              <div className="text-[0.65em] font-bold uppercase tracking-wider opacity-70">{S.time}</div>
              <div className={`font-bold leading-none text-[1.5em] tabular-nums ${lowTime ? 'pulse-time' : ''}`}>⏱ {Math.floor(hud.time / 60)}:{String(hud.time % 60).padStart(2, '0')}</div>
            </div>
            <button className="hud-pill hud-btn text-[1.1em]" title={S.music} onClick={() => setMusic(!music)}>{music ? '♫' : '🔇'}</button>
            <button className="hud-pill hud-btn text-[1.1em]" title={S.pause} onClick={togglePause}>❚❚</button>
          </div>
          {hint && !paused && (
            <div className="pointer-events-none absolute left-1/2 top-[13%] -translate-x-1/2 fade-in hud-pill max-w-[80vw] px-4 py-2 text-center text-[clamp(11px,2vh,16px)] font-bold">👆 {S.dragHint}</div>
          )}
          {paused && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/45">
              <div className="postcard fade-in px-8 py-6 text-center">
                <h2 className="title-script text-[clamp(24px,5vh,40px)]">{S.paused}</h2>
                <div className="mt-3 flex flex-col items-center gap-3">
                  <button className="btn btn-green" onClick={togglePause}>▶ {S.resume}</button>
                  <div className="flex items-center gap-2"><span className="text-sm font-bold">{S.language}:</span>
                    {(['va', 'es'] as Lang[]).map(l => <button key={l} onClick={() => setLang(l)} className={`chip px-3 py-1 text-sm font-bold ${lang === l ? 'on' : ''}`}>{l === 'va' ? 'Valencià' : 'Español'}</button>)}
                  </div>
                  <button className="btn btn-cream" onClick={quit}>⌂ {S.quit}</button>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {screen !== 'play' && (
        <div className="absolute inset-0 flex items-center justify-center bg-[radial-gradient(ellipse_at_center,rgba(20,8,4,.15),rgba(20,8,4,.55))] p-2">
          {screen === 'menu' && <StartScreen lang={lang} setLang={setLang} diff={diff} setDiff={setDiff} music={music} setMusic={setMusic} best={best} onPlay={play} onHow={() => setScreen('how')} />}
          {screen === 'how' && <HowScreen lang={lang} onBack={() => setScreen('menu')} onPlay={play} />}
          {screen === 'results' && results && <ResultsScreen lang={lang} r={results} best={best} isBest={isBest} onAgain={play} onMenu={() => setScreen('menu')} />}
        </div>
      )}

      {portrait && (
        <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 hud-pill px-4 py-2 text-center text-sm font-bold">📱↻ {S.rotate}</div>
      )}
    </div>
  );
}
