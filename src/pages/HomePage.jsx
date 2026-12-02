import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Award,
  ChevronDown,
  Crown,
  Gamepad2,
  Play,
  Sparkles,
  Target,
  Trophy,
} from 'lucide-react';
import { GAMES_META } from '../utils/gamesMeta';
import { useArcade } from '../context/ArcadeContext';
import { retroAudio } from '../utils/sound';
import {
  HeroArcadeCabinet,
  PixelInvaderSprite,
  PixelLogoMark,
} from '../components/PixelArt';
import { GameCard } from '../components/GameCard';
import { ScoreCounter } from '../components/ScoreCounter';
import { useReducedMotion } from '../hooks/useReducedMotion';

const HOW_TO_STEPS = [
  {
    step: '01',
    title: 'CHOOSE YOUR GAME.',
    description:
      'Pick from Number Guessing, Rock Paper Scissors, Snake Water Gun, or Word Scramble.',
    accent: '#00F5FF',
    icon: Gamepad2,
  },
  {
    step: '02',
    title: 'PLAY YOUR BEST.',
    description:
      'Use strategy, speed, and progressive hints to outsmart the CPU or crack the puzzle.',
    accent: '#FF2E93',
    icon: Target,
  },
  {
    step: '03',
    title: 'BEAT YOUR HIGH SCORE.',
    description:
      'Earn arcade points, unlock achievement badges, and climb the local cabinet leaderboard.',
    accent: '#39FF14',
    icon: Trophy,
  },
];

export function HomePage() {
  const { activeNickname, recordedPlayers, setProfileModalOpen } = useArcade();
  const reducedMotion = useReducedMotion();
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  // Derive live arcade statistics strictly from actual stored player data
  const totalGamesPlayed = recordedPlayers.reduce((sum, p) => sum + (p.totalGames || 0), 0);
  const totalVictories = recordedPlayers.reduce((sum, p) => sum + (p.totalWins || 0), 0);
  const highestPersonalScore = recordedPlayers.reduce(
    (max, p) => Math.max(max, p.arcadeScore || 0),
    0
  );

  const handleHeroMouseMove = (e) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width - 0.5;
    const relY = (e.clientY - rect.top) / rect.height - 0.5;
    setParallax({ x: relX * 16, y: relY * 16 });
  };

  const scrollToGames = () => {
    retroAudio.click();
    const el = document.getElementById('games-grid');
    if (el) {
      el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  };

  return (
    <div>
      {/* FULL-SCREEN HERO SECTION */}
      <section
        onMouseMove={handleHeroMouseMove}
        onMouseLeave={() => setParallax({ x: 0, y: 0 })}
        className="relative min-h-[calc(100vh-4rem)] flex items-center max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14 overflow-hidden"
      >
        {/* Floating Pixel-Art Characters & Neon Geometric Accents */}
        {!reducedMotion && (
          <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
            <motion.div
              animate={{ y: [0, -14, 0], rotate: [0, 6, 0] }}
              transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
              className="hidden md:block absolute top-10 left-8 opacity-45"
            >
              <PixelInvaderSprite color="#39FF14" className="w-9 h-9" />
            </motion.div>

            <motion.div
              animate={{ y: [0, 12, 0], rotate: [0, -8, 0] }}
              transition={{ duration: 6.2, repeat: Infinity, ease: 'easeInOut' }}
              className="hidden md:block absolute bottom-14 left-1/3 opacity-40"
            >
              <PixelInvaderSprite color="#FF2E93" className="w-7 h-7" />
            </motion.div>

            <motion.div
              animate={{ rotate: [0, 90, 180, 270, 360] }}
              transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
              className="hidden lg:block absolute top-16 right-1/3 w-7 h-7 border-2 border-[#A855F7]/40"
            />
          </div>
        )}

        <div className="relative z-10 w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Copy */}
          <div className="lg:col-span-7 text-center lg:text-left">
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full border border-[#00F5FF]/45 bg-[#00F5FF]/10 text-[#00F5FF] text-xs font-mono-retro mb-6"
            >
              <PixelLogoMark className="w-4 h-4" />
              <span>PIXEL PLAY · WELCOME {activeNickname}</span>
            </motion.div>

            <motion.h1
              initial={reducedMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.05 }}
              className="font-pixel text-2xl sm:text-4xl lg:text-[2.75rem] leading-[1.4] text-[#F1F5F9] glitch-text"
            >
              <span className="text-[#00F5FF] drop-shadow-[0_0_18px_rgba(0,245,255,0.5)]">
                READY PLAYER ONE?
              </span>
            </motion.h1>

            <motion.p
              initial={reducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.12 }}
              className="mt-4 font-pixel text-xs sm:text-sm text-[#FF2E93] leading-relaxed"
            >
              Your arcade. Your rules. Your next high score.
            </motion.p>

            <motion.p
              initial={reducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.18 }}
              className="mt-4 text-base sm:text-lg text-slate-300 max-w-xl mx-auto lg:mx-0 leading-relaxed"
            >
              Step into the pixel universe. Challenge your mind, test your reflexes, and conquer
              four addictive mini-games.
            </motion.p>

            {/* Primary CTAs */}
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.24 }}
              className="mt-8 flex flex-wrap items-center justify-center lg:justify-start gap-4"
            >
              <Link
                to="/games"
                onClick={() => retroAudio.gameStart()}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-lg font-pixel text-[11px] bg-[#00F5FF] text-[#080A12] hover:bg-[#66f9ff] shadow-[0_0_24px_rgba(0,245,255,0.5)] hover:shadow-[0_0_32px_rgba(0,245,255,0.75)] transition-all"
              >
                <Play className="w-4 h-4 fill-current" />
                ENTER THE ARCADE
              </Link>

              <button
                type="button"
                onClick={scrollToGames}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-lg font-pixel text-[11px] border border-[#A855F7]/75 bg-[#A855F7]/15 text-[#A855F7] hover:bg-[#A855F7] hover:text-[#080A12] shadow-[0_0_20px_rgba(168,85,247,0.25)] hover:shadow-[0_0_28px_rgba(168,85,247,0.55)] transition-all"
              >
                EXPLORE GAMES
                <ChevronDown className="w-4 h-4" />
              </button>
            </motion.div>
          </div>

          {/* Right Interactive Arcade Machine with subtle parallax */}
          <div
            className="lg:col-span-5 flex justify-center transition-transform duration-200 ease-out"
            style={{
              transform: reducedMotion
                ? undefined
                : `translate3d(${parallax.x}px, ${parallax.y}px, 0)`,
            }}
          >
            <HeroArcadeCabinet onPlayClick={scrollToGames} />
          </div>
        </div>
      </section>

      {/* GAME SHOWCASE SECTION */}
      <section id="games-grid" className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.4 }}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8"
        >
          <div>
            <p className="font-mono-retro text-xs text-[#00F5FF] tracking-widest uppercase">
              SELECT CARTRIDGE
            </p>
            <h2 className="font-pixel text-base sm:text-xl text-[#F1F5F9] mt-2 leading-relaxed">
              CHOOSE YOUR GAME. OWN YOUR SCORE.
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                retroAudio.click();
                setProfileModalOpen(true);
              }}
              className="px-3.5 py-2 rounded-lg border border-white/15 bg-[#101525] text-xs font-mono-retro text-slate-300 hover:border-[#00F5FF] hover:text-[#00F5FF] transition"
            >
              PLAYER: {activeNickname}
            </button>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          {GAMES_META.map((game, index) => (
            <GameCard key={game.id} game={game} index={index} />
          ))}
        </div>
      </section>

      {/* LIVE ARCADE STATISTICS SECTION (Derived strictly from real stored data) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.4 }}
          className="arcade-glass rounded-2xl border border-[#00F5FF]/35 p-6 sm:p-8"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <div>
              <p className="font-mono-retro text-xs text-[#39FF14] tracking-widest">
                CABINET TELEMETRY · REAL LOCAL DATA
              </p>
              <h2 className="font-pixel text-sm sm:text-base text-[#F1F5F9] mt-1.5">
                LIVE ARCADE STATISTICS
              </h2>
            </div>
            <Link
              to="/leaderboard"
              onClick={() => retroAudio.click()}
              className="inline-flex items-center gap-1.5 text-xs font-mono-retro text-[#00F5FF] hover:underline"
            >
              <Award className="w-4 h-4" />
              VIEW FULL LEADERBOARD
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-[#080A12]/85 border border-[#00F5FF]/25 rounded-xl p-4 sm:p-5">
              <p className="text-[11px] font-mono-retro text-slate-400">TOTAL GAMES PLAYED</p>
              <p className="font-pixel text-xl sm:text-2xl text-[#00F5FF] mt-2">
                <ScoreCounter value={totalGamesPlayed} />
              </p>
            </div>
            <div className="bg-[#080A12]/85 border border-[#39FF14]/25 rounded-xl p-4 sm:p-5">
              <p className="text-[11px] font-mono-retro text-slate-400">TOTAL VICTORIES</p>
              <p className="font-pixel text-xl sm:text-2xl text-[#39FF14] mt-2">
                <ScoreCounter value={totalVictories} />
              </p>
            </div>
            <div className="bg-[#080A12]/85 border border-[#A855F7]/25 rounded-xl p-4 sm:p-5">
              <p className="text-[11px] font-mono-retro text-slate-400">AVAILABLE GAMES</p>
              <p className="font-pixel text-xl sm:text-2xl text-[#A855F7] mt-2">
                <ScoreCounter value={GAMES_META.length} />
              </p>
            </div>
            <div className="bg-[#080A12]/85 border border-[#FF2E93]/25 rounded-xl p-4 sm:p-5">
              <p className="text-[11px] font-mono-retro text-slate-400 flex items-center gap-1">
                <Crown className="w-3.5 h-3.5 text-[#FF2E93]" /> HIGHEST SCORE
              </p>
              <p className="font-pixel text-xl sm:text-2xl text-[#FF2E93] mt-2">
                <ScoreCounter value={highestPersonalScore} />
              </p>
            </div>
          </div>
        </motion.div>
      </section>

      {/* HOW TO PLAY SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="text-center mb-10">
          <p className="font-mono-retro text-xs text-[#FF2E93] tracking-widest">QUICK START</p>
          <h2 className="font-pixel text-base sm:text-xl text-[#F1F5F9] mt-2">HOW TO PLAY</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {HOW_TO_STEPS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.step}
                initial={reducedMotion ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: idx * 0.08 }}
                className="arcade-glass rounded-xl border p-6 relative overflow-hidden"
                style={{ borderColor: `${item.accent}45` }}
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="font-pixel text-lg" style={{ color: item.accent }}>
                    {item.step}
                  </span>
                  <div
                    className="p-2.5 rounded-lg border bg-[#080A12]/80"
                    style={{ borderColor: `${item.accent}45`, color: item.accent }}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                </div>
                <h3 className="font-pixel text-xs text-[#F1F5F9] leading-relaxed">
                  {item.step} — {item.title}
                </h3>
                <p className="text-sm text-slate-300 mt-2.5 leading-relaxed">{item.description}</p>
              </motion.div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
