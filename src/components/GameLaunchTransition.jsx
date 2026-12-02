import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { GAME_BY_ID } from '../utils/gamesMeta';
import { useArcade } from '../context/ArcadeContext';
import { retroAudio } from '../utils/sound';

const TWO_LINE_TITLES = {
  numberGuessing: ['NUMBER', 'GUESSING'],
  rockPaperScissors: ['ROCK PAPER', 'SCISSORS'],
  snakeWaterGun: ['SNAKE WATER', 'GUN'],
  wordScramble: ['WORD', 'SCRAMBLE'],
};

export function GameLaunchTransition() {
  const navigate = useNavigate();
  const { launchTransition, clearLaunchTransition } = useArcade();

  const [stage, setStage] = useState('appear');
  // Enter stages: 'appear' (0-0.5s) -> 'power' (0.5-1.5s) -> 'title' (1.5-2.5s) -> 'charge' (2.5-3.5s) -> 'zoom' (3.5-4.5s) -> 'reveal' (4.5-5.0s)
  // Exit stages: 'exit_zoom' (0-0.8s) -> 'exit_powerdown' (0.8-1.4s) -> 'exit_fade' (1.4-1.8s)

  // Keep latest callbacks in refs so route navigation never re-triggers the effect
  const navigateRef = useRef(navigate);
  const clearRef = useRef(clearLaunchTransition);
  const completedLaunchIdRef = useRef(null);
  const activeTransitionRef = useRef(null);

  navigateRef.current = navigate;
  clearRef.current = clearLaunchTransition;
  activeTransitionRef.current = launchTransition;

  const particles = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => {
        const angle = (i / 16) * Math.PI * 2;
        const radius = 175 + (i % 3) * 35;
        return {
          id: i,
          startX: Math.cos(angle) * radius,
          startY: Math.sin(angle) * radius,
          size: i % 2 === 0 ? 6 : 4,
        };
      }),
    []
  );

  const launchId = launchTransition?.launchId ?? null;

  useEffect(() => {
    const current = activeTransitionRef.current;
    if (!current || launchId === null) return undefined;

    const { mode, gameId } = current;
    const game = GAME_BY_ID[gameId];
    const timers = [];

    const finishOnce = () => {
      if (completedLaunchIdRef.current === launchId) return;
      completedLaunchIdRef.current = launchId;
      clearRef.current();
    };

    if (mode === 'enter' && game) {
      // 0.0 - 0.5s: Background darkens & console appears
      setStage('appear');
      timers.push(
        setTimeout(() => {
          retroAudio.consoleAppear();
        }, 16)
      );

      // 0.5 - 1.5s: Console powers on, LED turns on, screen flickers
      timers.push(
        setTimeout(() => {
          setStage('power');
          retroAudio.powerOn();
          retroAudio.startupHum();
        }, 500)
      );

      // 1.5 - 2.5s: Selected game title appears on display
      timers.push(
        setTimeout(() => {
          setStage('title');
          retroAudio.titleBeep();
        }, 1500)
      );

      // 2.5 - 3.5s: Display glows, particles converge, zoom begins
      timers.push(
        setTimeout(() => {
          setStage('charge');
          retroAudio.zoomWhoosh();
        }, 2500)
      );

      // 3.5 - 4.5s: Camera zooms into the console display
      timers.push(
        setTimeout(() => {
          setStage('zoom');
        }, 3500)
      );

      // Mount actual game route beneath the zooming screen at 4.2s
      timers.push(
        setTimeout(() => {
          navigateRef.current(game.route);
        }, 4200)
      );

      // 4.5 - 5.0s: Actual game interface revealed
      timers.push(
        setTimeout(() => {
          setStage('reveal');
          retroAudio.gameReveal();
        }, 4500)
      );

      timers.push(setTimeout(finishOnce, 5000));
    } else if (mode === 'exit') {
      // Reverse exit animation
      setStage('exit_zoom');
      timers.push(
        setTimeout(() => {
          retroAudio.zoomOutWhoosh();
        }, 16)
      );

      timers.push(
        setTimeout(() => {
          navigateRef.current('/games');
          setStage('exit_powerdown');
          retroAudio.powerDown();
        }, 780)
      );

      timers.push(
        setTimeout(() => {
          setStage('exit_fade');
        }, 1350)
      );

      timers.push(setTimeout(finishOnce, 1750));
    }

    return () => {
      timers.forEach((id) => clearTimeout(id));
    };
  }, [launchId]);

  if (!launchTransition) return null;

  const game = GAME_BY_ID[launchTransition.gameId] || GAME_BY_ID.numberGuessing;
  const titleLines = TWO_LINE_TITLES[game.id] || [game.title.toUpperCase()];

  const isPowerOn =
    stage === 'power' ||
    stage === 'title' ||
    stage === 'charge' ||
    stage === 'zoom' ||
    stage === 'reveal' ||
    stage === 'exit_zoom';

  const showTitle =
    stage === 'title' ||
    stage === 'charge' ||
    stage === 'zoom' ||
    stage === 'reveal' ||
    stage === 'exit_zoom';

  const isCharging = stage === 'charge' || stage === 'zoom';
  const isZooming = stage === 'zoom' || stage === 'reveal';

  // Scale targets centered on the screen (transform-origin: 50% 50%)
  let consoleScale = 1;
  let consoleOpacity = 1;
  if (stage === 'appear') {
    consoleScale = 0.94;
  } else if (stage === 'charge') {
    consoleScale = 1.28;
  } else if (stage === 'zoom' || stage === 'reveal') {
    consoleScale = 5.8;
  } else if (stage === 'exit_zoom') {
    consoleScale = 1;
  } else if (stage === 'exit_fade') {
    consoleScale = 0.85;
    consoleOpacity = 0;
  }

  return (
    <AnimatePresence>
      <motion.div
        key={launchTransition.launchId}
        initial={{ opacity: 0 }}
        animate={{ opacity: stage === 'reveal' ? 0 : 1 }}
        transition={{ duration: stage === 'reveal' ? 0.45 : 0.35 }}
        className="fixed inset-0 z-[90] flex items-center justify-center overflow-hidden select-none"
        role="status"
        aria-live="polite"
        aria-label={`Launching ${game.title}`}
      >
        {/* Darkened & blurred website backdrop + vignette */}
        <div
          className="absolute inset-0 bg-[#05070D]/90 backdrop-blur-md transition-opacity duration-500"
          style={{
            boxShadow: 'inset 0 0 140px rgba(0, 0, 0, 0.95)',
          }}
        />

        {/* Converging Pixel Particles during 2.5-3.5s */}
        {(stage === 'charge' || stage === 'zoom') && (
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
            {particles.map((p) => (
              <motion.span
                key={p.id}
                initial={{ x: p.startX, y: p.startY, opacity: 0.9, scale: 1 }}
                animate={{ x: 0, y: 0, opacity: 0, scale: 0.3 }}
                transition={{ duration: 0.9, ease: 'easeIn', delay: (p.id % 4) * 0.06 }}
                className="absolute"
                style={{
                  width: `${p.size}px`,
                  height: `${p.size}px`,
                  backgroundColor: p.id % 2 === 0 ? game.accent : '#A855F7',
                  boxShadow: `0 0 12px ${game.accent}`,
                }}
              />
            ))}
          </div>
        )}

        {/* PIXELATED RETRO GAMING CONSOLE (Screen positioned at exact 50% 50% center) */}
        <motion.div
          initial={
            launchTransition.mode === 'exit'
              ? { scale: 5.5, opacity: 1 }
              : { scale: 0.72, opacity: 0, y: 24 }
          }
          animate={{
            scale: consoleScale,
            opacity: consoleOpacity,
            y: 0,
            x: stage === 'power' ? [0, -2, 2, -1, 1, 0] : 0,
          }}
          transition={{
            scale: {
              duration:
                stage === 'zoom'
                  ? 0.95
                  : stage === 'charge'
                  ? 0.95
                  : stage === 'exit_zoom'
                  ? 0.75
                  : 0.45,
              ease: stage === 'zoom' ? [0.6, 0.04, 0.2, 1] : 'easeOut',
            },
            opacity: { duration: 0.35 },
            x: { duration: 0.45 },
          }}
          style={{ transformOrigin: '50% 50%' }}
          className="relative w-[92vw] max-w-[680px] aspect-[16/9]"
        >
          {/* Outer Console Shell */}
          <div
            className="w-full h-full bg-gradient-to-b from-[#161B2B] via-[#0E121D] to-[#080A12] border-2 border-[#00F5FF]/70 p-3 sm:p-5 flex items-center justify-between gap-2 sm:gap-4 relative"
            style={{
              clipPath:
                'polygon(14px 0, calc(100% - 14px) 0, 100% 14px, 100% calc(100% - 14px), calc(100% - 14px) 100%, 14px 100%, 0 calc(100% - 14px), 0 14px)',
              boxShadow:
                '0 0 38px rgba(0, 245, 255, 0.25), 0 0 70px rgba(168, 85, 247, 0.2), inset 0 1px 0 rgba(255,255,255,0.12)',
            }}
          >
            {/* Inner Purple Neon Trim */}
            <div className="absolute inset-2 border border-[#A855F7]/35 pointer-events-none" />

            {/* Top Reflection Highlight */}
            <div className="absolute top-0 inset-x-10 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent pointer-events-none" />

            {/* LEFT CONTROLS: Pixelated D-Pad & Speaker */}
            <div className="w-14 sm:w-24 shrink-0 flex flex-col items-center justify-center gap-4 sm:gap-6">
              {/* Power Indicator LED */}
              <div className="flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 transition-all duration-300"
                  style={{
                    backgroundColor: isPowerOn ? '#39FF14' : '#334155',
                    boxShadow: isPowerOn ? '0 0 12px #39FF14' : 'none',
                  }}
                />
                <span className="font-mono-retro text-[8px] sm:text-[9px] text-slate-400 hidden sm:inline">
                  PWR
                </span>
              </div>

              {/* Pixel D-Pad SVG */}
              <svg
                viewBox="0 0 24 24"
                shapeRendering="crispEdges"
                className="w-11 h-11 sm:w-16 sm:h-16 drop-shadow-[0_4px_8px_rgba(0,0,0,0.8)]"
                aria-hidden="true"
              >
                <rect x="8" y="2" width="8" height="20" fill="#1E293B" />
                <rect x="2" y="8" width="20" height="8" fill="#1E293B" />
                <rect x="9" y="3" width="6" height="18" fill="#080A12" />
                <rect x="3" y="9" width="18" height="6" fill="#080A12" />
                <rect x="10" y="10" width="4" height="4" fill="#00F5FF" opacity="0.5" />
              </svg>

              {/* Speaker Slots */}
              <div className="hidden sm:flex gap-1">
                <span className="w-1 h-4 bg-slate-700" />
                <span className="w-1 h-4 bg-slate-700" />
                <span className="w-1 h-4 bg-slate-700" />
              </div>
            </div>

            {/* CENTER CRT DISPLAY (Exact 50% 50% center of console) */}
            <div
              className="flex-1 h-full max-h-[84%] rounded-md border-2 bg-[#04060B] relative overflow-hidden flex flex-col items-center justify-center p-3 sm:p-5 transition-all duration-300"
              style={{
                borderColor: isPowerOn ? game.accent : '#1E293B',
                boxShadow: isZooming
                  ? `0 0 55px ${game.accent}, inset 0 0 40px ${game.accent}60`
                  : isCharging
                  ? `0 0 36px ${game.accent}90, inset 0 0 28px ${game.accent}40`
                  : isPowerOn
                  ? `0 0 18px ${game.accent}45, inset 0 0 18px ${game.accent}20`
                  : 'inset 0 0 20px rgba(0,0,0,0.9)',
              }}
            >
              {/* CRT Scanlines inside console screen */}
              <div className="absolute inset-0 crt-scanlines opacity-40 pointer-events-none" />

              {/* Scanning Light Bar */}
              {isPowerOn && (
                <motion.div
                  animate={{ y: ['-100%', '220%'] }}
                  transition={{ duration: 1.6, repeat: Infinity, ease: 'linear' }}
                  className="absolute inset-x-0 h-10 bg-gradient-to-b from-transparent via-white/10 to-transparent pointer-events-none"
                />
              )}

              {/* Power-On Flicker */}
              {stage === 'power' && (
                <motion.div
                  animate={{ opacity: [0.1, 0.85, 0.25, 0.95, 0.4] }}
                  transition={{ duration: 0.7 }}
                  className="font-mono-retro text-[10px] sm:text-xs tracking-widest"
                  style={{ color: game.accent }}
                >
                  INITIALIZING DISPLAY...
                </motion.div>
              )}

              {/* Power-Down State on Exit */}
              {stage === 'exit_powerdown' && (
                <motion.div
                  initial={{ scaleY: 1, opacity: 1 }}
                  animate={{ scaleY: 0.04, opacity: 0 }}
                  transition={{ duration: 0.45 }}
                  className="w-full h-full flex items-center justify-center"
                  style={{ backgroundColor: `${game.accent}25` }}
                >
                  <span className="font-mono-retro text-[10px] text-slate-300">POWERING DOWN...</span>
                </motion.div>
              )}

              {/* Illuminated Game Title Reveal */}
              {showTitle && (
                <motion.div
                  initial={
                    launchTransition.mode === 'exit'
                      ? { opacity: 1, scale: 1 }
                      : { opacity: 0, scale: 0.86 }
                  }
                  animate={{
                    opacity: isZooming ? 0.25 : 1,
                    scale: isCharging ? 1.06 : 1,
                  }}
                  transition={{ duration: 0.3 }}
                  className="relative z-10 text-center space-y-1.5 sm:space-y-2"
                >
                  <p className="font-mono-retro text-[8px] sm:text-[10px] tracking-[0.25em] text-slate-400">
                    CARTRIDGE LOADED
                  </p>
                  <h2
                    className="font-pixel text-sm sm:text-xl md:text-2xl leading-[1.45] glitch-text"
                    style={{
                      color: game.accent,
                      textShadow: `0 0 18px ${game.accent}, 0 0 36px ${game.accent}60`,
                    }}
                  >
                    {titleLines.map((line, idx) => (
                      <span key={idx} className="block">
                        {line}
                      </span>
                    ))}
                  </h2>
                </motion.div>
              )}
            </div>

            {/* RIGHT CONTROLS: Action Buttons */}
            <div className="w-14 sm:w-24 shrink-0 flex flex-col items-center justify-center gap-3 sm:gap-5">
              <div className="grid grid-cols-2 gap-1.5 sm:gap-2.5">
                <span className="w-4 h-4 sm:w-6 sm:h-6 bg-[#FF2E93] border border-white/30 shadow-[0_0_10px_rgba(255,46,147,0.5)]" />
                <span className="w-4 h-4 sm:w-6 sm:h-6 bg-[#00F5FF] border border-white/30 shadow-[0_0_10px_rgba(0,245,255,0.5)]" />
                <span className="w-4 h-4 sm:w-6 sm:h-6 bg-[#A855F7] border border-white/30 shadow-[0_0_10px_rgba(168,85,247,0.5)]" />
                <span className="w-4 h-4 sm:w-6 sm:h-6 bg-[#39FF14] border border-white/30 shadow-[0_0_10px_rgba(57,255,20,0.5)]" />
              </div>

              <div className="hidden sm:flex flex-col gap-1.5 items-center">
                <span className="w-8 h-1.5 bg-slate-700" />
                <span className="font-mono-retro text-[8px] text-slate-500">START</span>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
