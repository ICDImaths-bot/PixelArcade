import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Music, Volume2, VolumeX } from 'lucide-react';
import { useArcade } from '../context/ArcadeContext';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { retroAudio } from '../utils/sound';
import { PixelLogoMark } from './PixelArt';

const MODULE_NAMES = [
  'NUMBER GUESSING',
  'ROCK PAPER SCISSORS',
  'SNAKE WATER GUN',
  'WORD SCRAMBLE',
];

const TITLE_LINE_1 = 'PIXEL';
const TITLE_LINE_2 = 'ARCADE';

export function ArcadeEntrance() {
  const { enterArcade, soundEnabled, bgmEnabled, toggleSound, toggleBgm } = useArcade();
  const reducedMotion = useReducedMotion();

  const [tilt, setTilt] = useState({ rx: 0, ry: 0, px: 0, py: 0 });
  const [headingHovered, setHeadingHovered] = useState(false);

  // 5-second initialization sequence state
  const [isBooting, setIsBooting] = useState(false);
  const [bootPhase, setBootPhase] = useState(0); // 0..4
  const [bootMessage, setBootMessage] = useState('POWERING UP ARCADE SYSTEM...');
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [visibleModules, setVisibleModules] = useState([]);

  const timersRef = useRef([]);

  const clearAllTimers = () => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => () => clearAllTimers(), []);

  // Occasional subtle ambient digital ping on entrance screen (only if SFX enabled)
  useEffect(() => {
    if (isBooting || !soundEnabled) return undefined;
    const id = setInterval(() => {
      retroAudio.ambientPing();
    }, 6500);
    return () => clearInterval(id);
  }, [isBooting, soundEnabled]);

  const particles = useMemo(
    () =>
      Array.from({ length: 24 }, (_, i) => ({
        id: i,
        left: `${(i * 17 + 5) % 95}%`,
        top: `${(i * 23 + 9) % 88}%`,
        size: i % 3 === 0 ? 6 : 4,
        depth: (i % 3) + 1,
        color: ['#00F5FF', '#A855F7', '#FF2E93', '#39FF14'][i % 4],
        delay: `${(i % 5) * 0.7}s`,
        duration: `${5 + (i % 4)}s`,
      })),
    []
  );

  const handleMouseMove = (e) => {
    if (reducedMotion || isBooting) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: -ny * 8,
      ry: nx * 10,
      px: nx * 18,
      py: ny * 14,
    });
  };

  const handleEnterClick = () => {
    if (isBooting) return; // Prevent multiple simultaneous initialization sequences
    setIsBooting(true);
    clearAllTimers();

    retroAudio.enterConfirm();

    // 0-1s: Powering up arcade system
    setBootPhase(0);
    setBootMessage('POWERING UP ARCADE SYSTEM...');
    setLoadingProgress(8);
    setVisibleModules([]);
    const tPower = setTimeout(() => retroAudio.powerOn(), 160);

    // 1-2s: Initializing game modules + neon loading bar begins filling
    const t1 = setTimeout(() => {
      setBootPhase(1);
      setBootMessage('INITIALIZING GAME MODULES...');
      setLoadingProgress(36);
      retroAudio.loadingTick();
    }, 1000);

    // 2-3s: Loading game collection + pixel particles appear
    const t2 = setTimeout(() => {
      setBootPhase(2);
      setBootMessage('LOADING GAME COLLECTION...');
      setLoadingProgress(64);
      retroAudio.loadingTick();
    }, 2000);

    // 3-4s: Display 4 game module names one by one
    const t3 = setTimeout(() => {
      setBootPhase(3);
      setBootMessage('MOUNTING ARCADE CARTRIDGES...');
      setLoadingProgress(84);
    }, 3000);

    const modTimers = MODULE_NAMES.map((mod, idx) =>
      setTimeout(() => {
        setVisibleModules((prev) => (prev.includes(mod) ? prev : [...prev, mod]));
        setLoadingProgress(86 + idx * 2);
        retroAudio.moduleBeep(idx);
      }, 3100 + idx * 220)
    );

    // 4-5s: Loading bar reaches 100%, SYSTEM READY.
    const t4 = setTimeout(() => {
      setBootPhase(4);
      setLoadingProgress(100);
      setBootMessage('SYSTEM READY.');
      retroAudio.systemReady();
    }, 4100);

    // 5s: Smoothly transition into the arcade dashboard
    const t5 = setTimeout(() => {
      enterArcade();
    }, 5000);

    timersRef.current = [tPower, t1, t2, t3, ...modTimers, t4, t5];
  };

  const renderInteractiveWord = (word, keyPrefix) =>
    word.split('').map((char, idx) => (
      <span
        key={`${keyPrefix}-${idx}`}
        className={`inline-block transition-all duration-200 select-none ${
          reducedMotion ? '' : 'hover:-translate-y-2 hover:scale-110'
        } pixel-arcade-title pixel-arcade-chroma`}
        style={{
          filter: headingHovered
            ? 'drop-shadow(0 0 18px rgba(0, 245, 255, 0.72))'
            : undefined,
        }}
      >
        {char}
      </span>
    ));

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0, px: 0, py: 0 })}
      className="fixed inset-0 z-50 bg-[#080A12] text-[#F1F5F9] overflow-hidden flex flex-col justify-between"
    >
      {/* ATMOSPHERIC BACKGROUND LAYERS */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        {/* Atmospheric purple & cyan radial lighting */}
        <div
          className="absolute -top-32 left-1/4 w-[520px] h-[520px] rounded-full blur-3xl opacity-20"
          style={{ background: '#00F5FF' }}
        />
        <div
          className="absolute -bottom-24 right-1/4 w-[560px] h-[560px] rounded-full blur-3xl opacity-20"
          style={{ background: '#A855F7' }}
        />

        {/* Animated 3D Synthwave Neon Grid Floor extending into the horizon */}
        {!isBooting && (
          <div className="absolute inset-x-0 bottom-0 h-[44vh] overflow-hidden opacity-55">
            <div
              className="w-[180%] -ml-[40%] h-[220%] synthwave-grid-floor"
              style={{
                maskImage: 'linear-gradient(to bottom, transparent 0%, black 42%, black 100%)',
                WebkitMaskImage:
                  'linear-gradient(to bottom, transparent 0%, black 42%, black 100%)',
              }}
            />
            <div
              className="absolute top-0 inset-x-0 h-px"
              style={{
                background:
                  'linear-gradient(90deg, transparent 0%, #00F5FF 35%, #A855F7 65%, transparent 100%)',
                boxShadow: '0 0 18px #00F5FF',
              }}
            />
          </div>
        )}

        {/* Multi-layer Parallax Floating Pixel Particles */}
        {particles.map((p) => (
          <span
            key={p.id}
            className={reducedMotion ? 'absolute opacity-30' : 'absolute animate-float-pixel'}
            style={{
              left: p.left,
              top: p.top,
              width: `${p.size}px`,
              height: `${p.size}px`,
              backgroundColor: p.color,
              boxShadow: `0 0 10px ${p.color}`,
              animationDelay: p.delay,
              animationDuration: p.duration,
              transform: reducedMotion
                ? undefined
                : `translate3d(${tilt.px * p.depth * 0.35}px, ${tilt.py * p.depth * 0.35}px, 0)`,
            }}
          />
        ))}

        {/* Small Glowing Geometric Elements */}
        {!isBooting && !reducedMotion && (
          <>
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
              className="hidden sm:block absolute top-[20%] left-[10%] w-8 h-8 border border-[#00F5FF]/35"
            />
            <motion.div
              animate={{ rotate: -360 }}
              transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
              className="hidden sm:block absolute top-[24%] right-[12%] w-6 h-6 border border-[#A855F7]/40 rotate-45"
            />
          </>
        )}

        {/* CRT Scanlines + Occasional Horizontal Scanline Sweep + Vignette */}
        <div className="absolute inset-0 crt-scanlines opacity-30" />
        {!reducedMotion && (
          <div className="absolute inset-x-0 h-8 bg-gradient-to-b from-transparent via-[#00F5FF]/10 to-transparent animate-scanline-sweep" />
        )}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at center, transparent 55%, rgba(4, 5, 10, 0.85) 100%)',
          }}
        />
      </div>

      {/* TOP BAR: Minimal Branding + Visible Audio Toggles */}
      <div className="relative z-20 w-full max-w-7xl mx-auto px-4 sm:px-6 pt-5 flex items-center justify-between gap-3">
        <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-lg border border-white/10 bg-[#080A12]/70 backdrop-blur-sm">
          <PixelLogoMark className="w-5 h-5" />
          <span className="font-mono-retro text-[11px] tracking-widest text-[#00F5FF]">
            ARCADE PORTAL
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleBgm}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-mono-retro transition-all ${
              bgmEnabled
                ? 'border-[#A855F7]/80 bg-[#A855F7]/20 text-[#A855F7] shadow-[0_0_14px_rgba(168,85,247,0.3)]'
                : 'border-white/15 bg-[#080A12]/75 text-slate-400 hover:text-white hover:border-white/35'
            }`}
            aria-label={bgmEnabled ? 'Mute background music' : 'Play background music'}
          >
            <Music className="w-3.5 h-3.5" />
            <span>{bgmEnabled ? 'MUSIC ON' : 'MUSIC OFF'}</span>
          </button>

          <button
            type="button"
            onClick={toggleSound}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-mono-retro transition-all ${
              soundEnabled
                ? 'border-[#39FF14]/80 bg-[#39FF14]/15 text-[#39FF14] shadow-[0_0_14px_rgba(57,255,20,0.28)]'
                : 'border-white/15 bg-[#080A12]/75 text-slate-400 hover:text-white hover:border-white/35'
            }`}
            aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span>{soundEnabled ? 'SFX ON' : 'SFX OFF'}</span>
          </button>
        </div>
      </div>

      {/* CENTER STAGE: Either Entrance Title Screen OR 5-Second Initialization Sequence */}
      {!isBooting ? (
        <main className="relative z-20 flex-1 flex flex-col items-center justify-center px-4 text-center">
          {/* Interactive 3D Perspective PIXEL ARCADE Heading */}
          <div
            onMouseEnter={() => setHeadingHovered(true)}
            onMouseLeave={() => setHeadingHovered(false)}
            className="transition-transform duration-200 ease-out"
            style={{
              transform: reducedMotion
                ? undefined
                : `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
            }}
          >
            <h1
              className="font-pixel text-[2.4rem] sm:text-6xl md:text-7xl lg:text-[5.5rem] leading-[1.2] tracking-wider glitch-text"
              aria-label="PIXEL ARCADE"
            >
              <span className="block">{renderInteractiveWord(TITLE_LINE_1, 'l1')}</span>
              <span className="block mt-2 sm:mt-3">{renderInteractiveWord(TITLE_LINE_2, 'l2')}</span>
            </h1>
          </div>

          {/* Tagline & Supporting Line */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.15 }}
            className="mt-7 sm:mt-9 space-y-2.5 max-w-2xl"
          >
            <p className="text-base sm:text-xl md:text-2xl font-medium tracking-[0.18em] text-[#F1F5F9]">
              THE ARCADE IS WAITING FOR YOU.
            </p>
            <p className="font-mono-retro text-xs sm:text-sm tracking-[0.25em] text-[#00F5FF]/85">
              FOUR GAMES. INFINITE POSSIBILITIES.
            </p>
          </motion.div>

          {/* Prominent [ ENTER THE ARCADE ] Button */}
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.3 }}
            className="mt-10 sm:mt-12"
          >
            <button
              type="button"
              onClick={handleEnterClick}
              onMouseEnter={() => retroAudio.hover()}
              className={`group relative px-7 sm:px-10 py-4 sm:py-5 border-2 border-[#00F5FF] bg-[#080A12]/80 text-[#00F5FF] font-pixel text-xs sm:text-sm tracking-wider transition-all duration-200 shadow-[0_0_26px_rgba(0,245,255,0.35)] hover:bg-[#00F5FF] hover:text-[#080A12] hover:scale-105 hover:shadow-[0_0_42px_rgba(0,245,255,0.75)] focus:outline-none focus:ring-2 focus:ring-[#00F5FF] ${
                reducedMotion ? '' : 'animate-arcade-pulse'
              }`}
              style={{
                clipPath:
                  'polygon(8px 0, calc(100% - 8px) 0, 100% 8px, 100% calc(100% - 8px), calc(100% - 8px) 100%, 8px 100%, 0 calc(100% - 8px), 0 8px)',
              }}
            >
              [ ENTER THE ARCADE ]
            </button>
          </motion.div>
        </main>
      ) : (
        /* 5-SECOND ARCADE INITIALIZATION SEQUENCE */
        <main
          className="relative z-20 flex-1 flex flex-col items-center justify-center px-6 bg-black/95"
          aria-live="polite"
        >
          {/* Appearing Pixel Particles during phase 2+ */}
          {bootPhase >= 2 && !reducedMotion && (
            <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
              {particles.slice(0, 14).map((p) => (
                <motion.span
                  key={`boot-${p.id}`}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 0.75, scale: 1 }}
                  transition={{ duration: 0.35, delay: (p.id % 5) * 0.08 }}
                  className="absolute"
                  style={{
                    left: p.left,
                    top: p.top,
                    width: `${p.size}px`,
                    height: `${p.size}px`,
                    backgroundColor: p.color,
                    boxShadow: `0 0 12px ${p.color}`,
                  }}
                />
              ))}
            </div>
          )}

          <div className="relative z-10 w-full max-w-lg text-center space-y-6">
            <motion.p
              key={bootMessage}
              initial={reducedMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className={`font-pixel text-xs sm:text-sm ${
                bootPhase === 4 ? 'text-[#39FF14]' : 'text-[#00F5FF]'
              }`}
            >
              {bootMessage}
            </motion.p>

            {/* Neon Loading Bar (visible phase 1+) */}
            <div
              className={`w-full h-5 border-2 rounded p-0.5 transition-opacity duration-300 ${
                bootPhase >= 1 ? 'opacity-100 border-[#00F5FF]/80 bg-[#080A12]' : 'opacity-20 border-white/15'
              }`}
            >
              <div
                className="h-full transition-all duration-300 ease-out"
                style={{
                  width: `${loadingProgress}%`,
                  background:
                    bootPhase === 4
                      ? 'linear-gradient(90deg, #00F5FF 0%, #39FF14 100%)'
                      : 'linear-gradient(90deg, #00F5FF 0%, #A855F7 65%, #FF2E93 100%)',
                  boxShadow: '0 0 16px rgba(0, 245, 255, 0.75)',
                }}
              />
            </div>

            <div className="flex items-center justify-between font-mono-retro text-xs text-slate-400">
              <span>ARCADE KERNEL v2.0</span>
              <span className="text-[#00F5FF]">{loadingProgress}%</span>
            </div>

            {/* 4 Game Modules Revealed One by One (3-4s) */}
            <div className="min-h-[120px] flex flex-col items-center justify-center gap-2 pt-2">
              {visibleModules.map((mod, idx) => (
                <motion.div
                  key={mod}
                  initial={reducedMotion ? false : { opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.18 }}
                  className="font-pixel text-[10px] sm:text-xs tracking-wider px-3 py-1 rounded border border-white/10 bg-[#101525]/85"
                  style={{
                    color: ['#00F5FF', '#FF2E93', '#A855F7', '#39FF14'][idx],
                  }}
                >
                  ▸ {mod}
                </motion.div>
              ))}
            </div>
          </div>
        </main>
      )}

      {/* Subtle Bottom Status Line */}
      <div className="relative z-20 pb-5 text-center font-mono-retro text-[11px] text-slate-500 tracking-widest">
        {isBooting ? 'INITIALIZATION IN PROGRESS · DO NOT POWER OFF' : 'INSERT COIN · PRESS START'}
      </div>
    </div>
  );
}
