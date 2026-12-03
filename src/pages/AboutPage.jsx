import { Cpu, HardDrive, Keyboard, Play, ShieldCheck, Volume2 } from 'lucide-react';
import { GAMES_META } from '../utils/gamesMeta';
import { useArcade } from '../context/ArcadeContext';

export function AboutPage() {
  const { launchGame } = useArcade();
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      <div>
        <p className="font-mono-retro text-xs text-[#A855F7] tracking-widest">SYSTEM MANUAL</p>
        <h1 className="font-pixel text-xl sm:text-2xl text-[#F1F5F9] mt-2">ABOUT PIXEL PLAY</h1>
        <p className="text-slate-300 mt-3 leading-relaxed max-w-2xl">
          PIXEL PLAY is a retro-futuristic 8-bit web arcade combining four beloved quick-play
          classics inside a cohesive neon cabinet interface.
        </p>
      </div>

      {/* Platform Features */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="arcade-glass rounded-xl border border-[#00F5FF]/35 p-5">
          <div className="flex items-center gap-2.5 text-[#00F5FF] font-pixel text-[11px]">
            <HardDrive className="w-4 h-4" />
            <span>ZERO-SERVER PERSISTENCE</span>
          </div>
          <p className="text-sm text-slate-300 mt-2.5 leading-relaxed">
            Your player tag, match history, personal bests, and unlocked badges are saved directly
            in browser <code className="text-[#00F5FF]">localStorage</code>. Switch nicknames anytime
            to compete locally with friends on the same device.
          </p>
        </div>

        <div className="arcade-glass rounded-xl border border-[#FF2E93]/35 p-5">
          <div className="flex items-center gap-2.5 text-[#FF2E93] font-pixel text-[11px]">
            <Volume2 className="w-4 h-4" />
            <span>SYNTHESIZED 8-BIT AUDIO</span>
          </div>
          <p className="text-sm text-slate-300 mt-2.5 leading-relaxed">
            Sound effects are generated in real time via the Web Audio API with zero external audio
            downloads. Sound starts muted by default—toggle SFX ON in the top bar whenever you want
            retro bleeps and win fanfares.
          </p>
        </div>

        <div className="arcade-glass rounded-xl border border-[#39FF14]/35 p-5">
          <div className="flex items-center gap-2.5 text-[#39FF14] font-pixel text-[11px]">
            <Keyboard className="w-4 h-4" />
            <span>KEYBOARD & TOUCH READY</span>
          </div>
          <p className="text-sm text-slate-300 mt-2.5 leading-relaxed">
            Play comfortably on desktop or mobile. Word Scramble supports quick keyboard typing and
            instant tile shuffling, while duel games support both click/tap and hotkeys.
          </p>
        </div>

        <div className="arcade-glass rounded-xl border border-[#A855F7]/35 p-5">
          <div className="flex items-center gap-2.5 text-[#A855F7] font-pixel text-[11px]">
            <ShieldCheck className="w-4 h-4" />
            <span>ACCESSIBILITY RESPECTED</span>
          </div>
          <p className="text-sm text-slate-300 mt-2.5 leading-relaxed">
            Honors <code className="text-[#A855F7]">prefers-reduced-motion</code> across particles,
            parallax, tile flips, and page transitions while keeping gameplay crisp and responsive.
          </p>
        </div>
      </div>

      {/* Game Rules Guide */}
      <section className="arcade-glass rounded-xl border border-white/15 p-6">
        <div className="flex items-center gap-2.5 mb-5">
          <Cpu className="w-5 h-5 text-[#00F5FF]" />
          <h2 className="font-pixel text-xs sm:text-sm text-[#F1F5F9]">CABINET RULES OVERVIEW</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {GAMES_META.map((game) => (
            <div
              key={game.id}
              className="rounded-lg border bg-[#080A12]/75 p-4 flex flex-col justify-between"
              style={{ borderColor: `${game.accent}40` }}
            >
              <div>
                <h3 className="font-pixel text-[11px]" style={{ color: game.accent }}>
                  {game.title.toUpperCase()}
                </h3>
                <ul className="mt-3 space-y-1.5 text-xs text-slate-300">
                  {game.rules.map((r, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span style={{ color: game.accent }}>▸</span>
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={() => launchGame(game.id)}
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-mono-retro hover:underline self-start"
                style={{ color: game.accent }}
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                Launch {game.title}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* About the Creator */}
      <section className="arcade-glass rounded-xl border border-[#A855F7]/35 p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-start gap-5">
          {/* Subtle Pixel-Art Controller / Computer Accent */}
          <div className="w-12 h-12 rounded-xl border border-[#00F5FF]/35 bg-[#080A12]/80 flex items-center justify-center shrink-0">
            <svg
              viewBox="0 0 16 16"
              shapeRendering="crispEdges"
              className="w-7 h-7"
              aria-hidden="true"
            >
              <rect x="2" y="2" width="12" height="9" fill="#1E293B" />
              <rect x="3" y="3" width="10" height="7" fill="#080A12" />
              <rect x="4" y="4" width="4" height="1" fill="#00F5FF" />
              <rect x="4" y="6" width="6" height="1" fill="#39FF14" />
              <rect x="4" y="8" width="3" height="1" fill="#A855F7" />
              <rect x="6" y="11" width="4" height="2" fill="#64748B" />
              <rect x="4" y="13" width="8" height="1" fill="#00F5FF" opacity="0.7" />
            </svg>
          </div>

          <div className="space-y-3">
            <div>
              <p className="font-mono-retro text-[11px] text-[#A855F7] tracking-widest">
                PLAYER PROFILE · BUILDER
              </p>
              <h2 className="font-pixel text-xs sm:text-sm text-[#00F5FF] mt-1.5">
                ABOUT THE CREATOR
              </h2>
            </div>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-3xl">
              Hey, I&apos;m Anubhav Choudhary! I&apos;m a first-year B.Tech Computer Science and
              Engineering student at BMSCE, Bengaluru, exploring the world of coding and trying to
              make fun, creative things along the way. PIXEL ARCADE is one of those experiments!
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
