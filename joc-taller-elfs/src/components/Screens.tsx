import { useMemo, useState } from 'react';
import ObjIcon from './ObjIcon';
import { CATS, CatId, Difficulty, GIFTS, Lang, STR, CAT } from '../game/data';
import type { Results } from '../game/game';

const DIFFS: Difficulty[] = ['easy', 'normal', 'hard'];

export function LangToggle({ lang, setLang }: { lang: Lang; setLang: (l: Lang) => void }) {
  return (
    <div className="inline-flex gap-1">
      {(['va', 'es'] as Lang[]).map(l => (
        <button key={l} onClick={() => setLang(l)} className={`chip px-3 py-1 text-sm font-bold ${lang === l ? 'on' : ''}`}>{l === 'va' ? 'Valencià' : 'Español'}</button>
      ))}
    </div>
  );
}

export function StartScreen({ lang, setLang, diff, setDiff, music, setMusic, best, onPlay, onHow }: {
  lang: Lang; setLang: (l: Lang) => void; diff: Difficulty; setDiff: (d: Difficulty) => void; music: boolean; setMusic: (m: boolean) => void; best: number; onPlay: () => void; onHow: () => void;
}) {
  const S = STR[lang];
  return (
    <div className="postcard fade-in relative w-[min(560px,92vw)] max-h-[90vh] overflow-y-auto scroll-soft px-[clamp(14px,3vw,30px)] py-[clamp(10px,2.4vh,24px)] text-center">
      <div className="absolute left-3 top-2 float hidden sm:block"><ObjIcon id="star" size={40} /></div>
      <div className="absolute right-3 top-2 float hidden sm:block" style={{ animationDelay: '1s' }}><ObjIcon id="teddy" size={42} /></div>
      <p className="text-[clamp(11px,1.6vh,14px)] uppercase tracking-[.3em] text-[#2f6e48] font-bold">✦ Anno MCMLII ✦</p>
      <h1 className="title-script text-[clamp(24px,5.4vh,46px)] leading-[1.05]">{S.title}</h1>
      <h2 className="title-script text-[clamp(18px,3.6vh,30px)] leading-tight" style={{ color: '#2f6e48' }}>{S.subtitle}</h2>
      <p className="mt-1 italic text-[clamp(12px,2vh,16px)] text-[#5a3a2a]">{S.tagline}</p>

      <div className="mt-[clamp(6px,1.6vh,14px)] flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
        <div className="flex items-center gap-2"><span className="text-sm font-bold">{S.language}:</span><LangToggle lang={lang} setLang={setLang} /></div>
        <div className="flex items-center gap-2"><span className="text-sm font-bold">{S.music}:</span>
          <button onClick={() => setMusic(!music)} className={`chip px-3 py-1 text-sm font-bold ${music ? 'on' : ''}`}>{music ? '♫ ' + S.on : '✕ ' + S.off}</button>
        </div>
      </div>

      <p className="mt-[clamp(6px,1.4vh,12px)] text-sm font-bold">{S.difficulty}</p>
      <div className="mt-1 grid grid-cols-3 gap-2">
        {DIFFS.map(d => (
          <button key={d} onClick={() => setDiff(d)} className={`chip px-2 py-[clamp(4px,1vh,8px)] text-left ${diff === d ? 'on' : ''}`}>
            <div className="font-bold text-[clamp(13px,2vh,16px)]">{d === 'easy' ? '★' : d === 'normal' ? '★★' : '★★★'} {S[d]}</div>
            <div className="text-[clamp(10px,1.5vh,12px)] leading-snug opacity-85">{S[(d + 'D') as 'easyD']}</div>
          </button>
        ))}
      </div>

      <div className="mt-[clamp(8px,2vh,18px)] flex flex-wrap justify-center gap-3">
        <button className="btn btn-red text-[clamp(16px,2.6vh,22px)]" onClick={onPlay}>🎁 {S.play}</button>
        <button className="btn btn-cream text-[clamp(14px,2.2vh,18px)]" onClick={onHow}>📜 {S.howto}</button>
      </div>
      {best > 0 && <p className="mt-2 text-sm italic">{S.best} ({S[diff]}): <b>{best}</b></p>}
    </div>
  );
}

export function HowScreen({ lang, onBack, onPlay }: { lang: Lang; onBack: () => void; onPlay: () => void }) {
  const S = STR[lang];
  const steps = [S.how1, S.how2, S.how3, S.how4];
  return (
    <div className="postcard fade-in w-[min(860px,94vw)] max-h-[90vh] overflow-y-auto scroll-soft px-[clamp(12px,3vw,28px)] py-[clamp(10px,2vh,20px)]">
      <h2 className="title-script text-center text-[clamp(22px,4.4vh,36px)]">{S.howTitle}</h2>
      <ol className="mt-2 grid gap-2 sm:grid-cols-2">
        {steps.map((s, i) => (
          <li key={i} className="flex items-start gap-2 rounded-xl border-2 border-[#3a2216]/30 bg-white/40 p-2 text-[clamp(12px,1.9vh,15px)]">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 border-[#3a2216] bg-[#c62f2a] font-bold text-[#fff4d8]">{i + 1}</span>
            <span>{s}</span>
          </li>
        ))}
      </ol>
      <p className="mt-2 text-center text-[clamp(11px,1.7vh,14px)] italic">{S.scoring}</p>
      <h3 className="mt-3 text-center font-bold text-[clamp(15px,2.4vh,20px)] text-[#2f6e48]">✦ {S.clues} ✦</h3>
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        {CATS.map((c, i) => (
          <div key={c.id} className="flex gap-2 rounded-xl border-2 p-2" style={{ borderColor: c.color, background: c.light + 'aa' }}>
            <div className="flex flex-col items-center">
              <ObjIcon id={c.symbol} size={38} />
              <span className="text-xs font-bold">[{i + 1}]</span>
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-bold text-[clamp(14px,2.1vh,17px)]" style={{ color: c.dark }}>{S.cat[c.id]}</div>
              <div className="flex flex-wrap items-center gap-0.5">{c.objects.map(o => <ObjIcon key={o} id={o} size={28} />)}</div>
              <div className="text-[clamp(11px,1.6vh,13px)] leading-snug"><b>{S.gestureL}:</b> {S.gest[c.id]}</div>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-3 flex justify-center gap-3">
        <button className="btn btn-cream" onClick={onBack}>← {S.back}</button>
        <button className="btn btn-red" onClick={onPlay}>🎁 {S.play}</button>
      </div>
    </div>
  );
}

function rankOf(score: number) { return score < 600 ? 0 : score < 1400 ? 1 : score < 2400 ? 2 : score < 3600 ? 3 : 4; }

export function ResultsScreen({ lang, r, best, isBest, onAgain, onMenu }: { lang: Lang; r: Results; best: number; isBest: boolean; onAgain: () => void; onMenu: () => void }) {
  const S = STR[lang];
  const [open, setOpen] = useState(false);
  const total = r.correct + r.wrong + r.missed;
  const acc = total ? Math.round((r.correct / total) * 100) : 0;
  const gift = useMemo(() => {
    const max = Math.max(...Object.values(r.perCat));
    const cats = (Object.keys(r.perCat) as CatId[]).filter(k => r.perCat[k] === max);
    const cat = cats[Math.floor(Math.random() * cats.length)];
    const opts = GIFTS.filter(g => g.cat === cat);
    return opts[Math.floor(Math.random() * opts.length)];
  }, [r]);
  const maxCat = Math.max(1, ...Object.values(r.perCat));
  const stats: [string, string | number][] = [[S.correct, r.correct], [S.wrong, r.wrong], [S.missed, r.missed], [S.accuracy, acc + '%'], [S.bestStreak, r.bestStreak]];
  return (
    <div className="postcard fade-in w-[min(900px,95vw)] max-h-[92vh] overflow-y-auto scroll-soft px-[clamp(12px,3vw,28px)] py-[clamp(10px,2vh,20px)]">
      <h2 className="title-script text-center text-[clamp(22px,4.4vh,36px)]">{S.results}</h2>
      <div className="grid gap-4 md:grid-cols-[1.1fr_1fr]">
        <div>
          <div className="text-center">
            <div className="text-[clamp(36px,8vh,64px)] font-bold leading-none text-[#9a1f1f]">{r.score}</div>
            <div className="text-sm">{S.score} · {S[r.difficulty]} {isBest && <span className="ml-1 rounded-full bg-[#2f6e48] px-2 py-0.5 text-xs font-bold text-white">{S.newBest}</span>}</div>
            <div className="mt-1 text-[clamp(14px,2.3vh,18px)]">{S.rank}: <b className="italic text-[#2f6e48]">{S.ranks[rankOf(r.score)]}</b></div>
            <div className="text-xs italic opacity-80">{S.best}: {best}</div>
          </div>
          <div className="mt-2 grid grid-cols-5 gap-1">
            {stats.map(([k, v]) => (
              <div key={k} className="rounded-lg border-2 border-[#3a2216]/30 bg-white/50 p-1 text-center">
                <div className="text-[clamp(16px,2.8vh,22px)] font-bold">{v}</div>
                <div className="text-[10px] leading-tight">{k}</div>
              </div>
            ))}
          </div>
          <p className="mt-2 text-sm font-bold">{S.perCat}</p>
          <div className="mt-1 space-y-1">
            {CATS.map(c => (
              <div key={c.id} className="flex items-center gap-2 text-sm">
                <ObjIcon id={c.symbol} size={22} />
                <span className="w-24 truncate">{S.cat[c.id]}</span>
                <div className="h-3 flex-1 overflow-hidden rounded-full border border-[#3a2216]/40 bg-white/60">
                  <div className="h-full rounded-full transition-all duration-700" style={{ width: `${(r.perCat[c.id] / maxCat) * 100}%`, background: c.color }} />
                </div>
                <b className="w-6 text-right">{r.perCat[c.id]}</b>
              </div>
            ))}
          </div>
        </div>
        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#a8282e]/60 bg-white/40 p-3 text-center">
          <h3 className="title-script text-[clamp(18px,3.2vh,26px)]">{S.giftTitle}</h3>
          {!open ? (
            <>
              <div className={`gift mt-4`} onClick={() => setOpen(true)} role="button" aria-label={S.giftOpen}>
                <div className="lid" /><div className="box" />
                <svg className="bow" viewBox="0 0 70 34"><path d="M35 26 C10 0 0 22 33 28 Z" fill="#e8c25a" stroke="#3a2216" strokeWidth="2.5" /><path d="M35 26 C60 0 70 22 37 28 Z" fill="#e8c25a" stroke="#3a2216" strokeWidth="2.5" /><circle cx="35" cy="27" r="5" fill="#d4a43c" stroke="#3a2216" strokeWidth="2" /></svg>
              </div>
              <p className="mt-3 animate-pulse text-sm italic">{S.giftOpen}</p>
            </>
          ) : (
            <div className="reveal mt-2 flex items-center gap-3">
              <div className="relative flex h-[150px] w-[112px] shrink-0 flex-col items-center justify-center rounded-md border-[3px] border-[#3a2216] p-2 text-[#f8ecd0] shadow-[6px_6px_0_rgba(58,34,22,.35)]" style={{ background: `linear-gradient(${CAT[gift.cat].color}, ${CAT[gift.cat].dark})` }}>
                <div className="absolute inset-1.5 rounded-sm border border-[#f0d080]/70" />
                <div className="text-[13px] font-bold leading-tight">{lang === 'va' ? gift.va : gift.es}</div>
                <div className="mt-1 text-[10px] italic opacity-90">{gift.author}</div>
                <div className="mt-2"><ObjIcon id={CAT[gift.cat].symbol} size={30} animate /></div>
              </div>
              <div className="text-left">
                <div className="font-bold text-[clamp(15px,2.4vh,19px)] text-[#9a1f1f]">{lang === 'va' ? gift.va : gift.es}</div>
                <div className="text-sm italic">{gift.author} · {S.cat[gift.cat]}</div>
                <p className="mt-2 text-[clamp(12px,1.9vh,15px)]">“{lang === 'va' ? gift.noteVa : gift.noteEs}”</p>
                <p className="mt-2 text-xs italic text-[#2f6e48]">— {S.giftFrom} ✦</p>
              </div>
            </div>
          )}
        </div>
      </div>
      <div className="mt-3 flex justify-center gap-3">
        <button className="btn btn-red" onClick={onAgain}>↻ {S.again}</button>
        <button className="btn btn-cream" onClick={onMenu}>⌂ {S.menu}</button>
      </div>
    </div>
  );
}
