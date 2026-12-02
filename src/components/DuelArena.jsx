import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Flame, RotateCcw, Swords, Trophy } from 'lucide-react';
import { ChoicePixelIcon } from './PixelArt';
import { PixelExplosion } from './PixelExplosion';
import { ScoreCounter } from './ScoreCounter';
import { useArcade } from '../context/ArcadeContext';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { retroAudio } from '../utils/sound';

export function DuelArena({
  gameId,
  accent,
  choices,
  pickCpuChoice,
  resolveRound,
  rulesSummary,
}) {
  const { recordGameResult, pushToast } = useArcade();
  const reducedMotion = useReducedMotion();

  const [mode, setMode] = useState('free'); // 'free' | 'bo5'
  const [phase, setPhase] = useState('idle'); // 'idle' | 'countdown' | 'revealed' | 'series_over'
  const [countdownText, setCountdownText] = useState('');
  const [playerChoice, setPlayerChoice] = useState(null);
  const [cpuChoice, setCpuChoice] = useState(null);
  const [roundOutcome, setRoundOutcome] = useState(null); // { outcome, headline }
  const [scores, setScores] = useState({ player: 0, cpu: 0, draws: 0 });
  const [streak, setStreak] = useState(0);

  const timersRef = useRef([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => () => clearTimers(), [clearTimers]);

  const resetMatch = useCallback(
    (nextMode = mode) => {
      clearTimers();
      retroAudio.click();
      setMode(nextMode);
      setPhase('idle');
      setCountdownText('');
      setPlayerChoice(null);
      setCpuChoice(null);
      setRoundOutcome(null);
      setScores({ player: 0, cpu: 0, draws: 0 });
      setStreak(0);
    },
    [clearTimers, mode]
  );

  const finalizeRound = useCallback(
    (pChoice, cChoice) => {
      const result = resolveRound(pChoice, cChoice);
      setCpuChoice(cChoice);
      setRoundOutcome(result);

      if (result.outcome === 'win') retroAudio.win();
      else if (result.outcome === 'loss') retroAudio.lose();
      else retroAudio.draw();

      const nextScores = {
        player: scores.player + (result.outcome === 'win' ? 1 : 0),
        cpu: scores.cpu + (result.outcome === 'loss' ? 1 : 0),
        draws: scores.draws + (result.outcome === 'draw' ? 1 : 0),
      };
      setScores(nextScores);

      const nextStreak =
        result.outcome === 'win' ? streak + 1 : result.outcome === 'loss' ? 0 : streak;
      setStreak(nextStreak);

      if (mode === 'free') {
        setPhase('revealed');
        recordGameResult({
          gameId,
          outcome: result.outcome,
          bonusPoints: nextStreak >= 3 ? 25 : 0,
        });
      } else {
        // Best of 5 (first to 3 wins)
        const playerWonSeries = nextScores.player >= 3;
        const cpuWonSeries = nextScores.cpu >= 3;

        if (playerWonSeries || cpuWonSeries) {
          setPhase('series_over');
          const sweep = playerWonSeries && nextScores.cpu === 0;
          recordGameResult({
            gameId,
            outcome: playerWonSeries ? 'win' : 'loss',
            bo5MatchWin: playerWonSeries,
            bo5Sweep: sweep,
            bonusPoints: playerWonSeries ? (sweep ? 120 : 75) : 0,
          });
          if (playerWonSeries) {
            pushToast({
              title: sweep ? '3–0 PERFECT SWEEP!' : 'BEST OF 5 CHAMPION!',
              message: `You defeated the CPU ${nextScores.player}–${nextScores.cpu}.`,
              accent,
            });
          }
        } else {
          setPhase('revealed');
        }
      }
    },
    [accent, gameId, mode, pushToast, recordGameResult, resolveRound, scores, streak]
  );

  const handleSelect = useCallback(
    (choiceId) => {
      if (phase === 'countdown' || phase === 'series_over') return;

      clearTimers();
      retroAudio.click();
      setPlayerChoice(choiceId);
      setCpuChoice(null);
      setRoundOutcome(null);

      const cpuPick = pickCpuChoice();

      if (reducedMotion) {
        finalizeRound(choiceId, cpuPick);
        return;
      }

      setPhase('countdown');
      const steps = ['3', '2', '1'];
      setCountdownText(steps[0]);
      retroAudio.countdown();

      const t1 = setTimeout(() => {
        setCountdownText(steps[1]);
        retroAudio.countdown();
      }, 210);

      const t2 = setTimeout(() => {
        setCountdownText(steps[2]);
        retroAudio.countdown();
      }, 420);

      const t3 = setTimeout(() => {
        retroAudio.reveal();
        finalizeRound(choiceId, cpuPick);
      }, 640);

      timersRef.current = [t1, t2, t3];
    },
    [clearTimers, finalizeRound, phase, pickCpuChoice, reducedMotion]
  );

  // Hotkeys support
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      const key = e.key.toLowerCase();
      const matched = choices.find((c) => c.hotkey === key || c.altHotkey === key);
      if (matched) {
        e.preventDefault();
        handleSelect(matched.id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [choices, handleSelect]);

  const seriesWinner =
    phase === 'series_over' ? (scores.player >= 3 ? 'player' : 'cpu') : null;

  return (
    <div className="space-y-6">
      {/* Mode + Scoreboard */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div
          className="lg:col-span-5 arcade-glass rounded-xl border p-4 flex flex-col justify-between"
          style={{ borderColor: `${accent}45` }}
        >
          <div className="flex items-center justify-between">
            <p className="font-pixel text-[10px]" style={{ color: accent }}>
              MATCH FORMAT
            </p>
            <span className="text-[11px] font-mono-retro text-slate-400">{rulesSummary}</span>
          </div>
          <div className="grid grid-cols-2 gap-2.5 mt-3">
            <button
              type="button"
              onClick={() => resetMatch('free')}
              className={`px-3 py-2.5 rounded-lg border text-xs font-mono-retro transition ${
                mode === 'free' ? 'text-[#080A12] font-semibold' : 'border-white/15 bg-[#080A12] text-slate-300 hover:border-white/35'
              }`}
              style={
                mode === 'free'
                  ? { backgroundColor: accent, borderColor: accent, boxShadow: `0 0 16px ${accent}50` }
                  : undefined
              }
            >
              FREE PLAY
            </button>
            <button
              type="button"
              onClick={() => resetMatch('bo5')}
              className={`px-3 py-2.5 rounded-lg border text-xs font-mono-retro inline-flex items-center justify-center gap-1.5 transition ${
                mode === 'bo5' ? 'text-[#080A12] font-semibold' : 'border-white/15 bg-[#080A12] text-slate-300 hover:border-white/35'
              }`}
              style={
                mode === 'bo5'
                  ? { backgroundColor: accent, borderColor: accent, boxShadow: `0 0 16px ${accent}50` }
                  : undefined
              }
            >
              <Trophy className="w-3.5 h-3.5" />
              BEST OF 5
            </button>
          </div>
        </div>

        {/* Scoreboard */}
        <div
          className="lg:col-span-7 arcade-glass rounded-xl border p-4 grid grid-cols-4 gap-3"
          style={{ borderColor: `${accent}45` }}
        >
          <div className="bg-[#080A12]/85 border border-white/10 rounded-lg p-3 text-center">
            <p className="text-[10px] font-mono-retro text-slate-400">YOU</p>
            <p className="font-pixel text-base text-[#39FF14] mt-1.5">
              <ScoreCounter value={scores.player} />
              {mode === 'bo5' && <span className="text-[10px] text-slate-500">/3</span>}
            </p>
          </div>
          <div className="bg-[#080A12]/85 border border-white/10 rounded-lg p-3 text-center">
            <p className="text-[10px] font-mono-retro text-slate-400">CPU</p>
            <p className="font-pixel text-base text-[#FF2E93] mt-1.5">
              <ScoreCounter value={scores.cpu} />
              {mode === 'bo5' && <span className="text-[10px] text-slate-500">/3</span>}
            </p>
          </div>
          <div className="bg-[#080A12]/85 border border-white/10 rounded-lg p-3 text-center">
            <p className="text-[10px] font-mono-retro text-slate-400">DRAWS</p>
            <p className="font-pixel text-base text-slate-200 mt-1.5">
              <ScoreCounter value={scores.draws} />
            </p>
          </div>
          <div className="bg-[#080A12]/85 border border-white/10 rounded-lg p-3 text-center">
            <p className="text-[10px] font-mono-retro text-slate-400 inline-flex items-center gap-1">
              <Flame className="w-3 h-3" style={{ color: accent }} /> STREAK
            </p>
            <p className="font-pixel text-base mt-1.5" style={{ color: accent }}>
              {streak}
            </p>
          </div>
        </div>
      </div>

      {/* Versus Arena */}
      <div
        className="arcade-glass rounded-xl border p-6 sm:p-8 relative overflow-hidden"
        style={{ borderColor: `${accent}50` }}
      >
        <PixelExplosion active={seriesWinner === 'player'} colors={[accent, '#39FF14', '#00F5FF']} />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
          {/* Player Slot */}
          <div className="bg-[#080A12]/80 border border-white/10 rounded-xl p-5 text-center">
            <p className="font-pixel text-[10px] text-slate-400 mb-3">PLAYER</p>
            <div className="h-20 flex items-center justify-center">
              {playerChoice ? (
                <motion.div
                  key={playerChoice}
                  initial={reducedMotion ? false : { scale: 0.75, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="flex flex-col items-center"
                >
                  <ChoicePixelIcon choice={playerChoice} className="w-14 h-14" />
                  <span className="font-mono-retro text-xs uppercase text-white mt-2">
                    {playerChoice}
                  </span>
                </motion.div>
              ) : (
                <span className="font-mono-retro text-xs text-slate-500">PICK A MOVE</span>
              )}
            </div>
          </div>

          {/* Center VS / Countdown / Result */}
          <div className="text-center py-2">
            <AnimatePresence mode="wait">
              {phase === 'countdown' ? (
                <motion.div
                  key={`cd-${countdownText}`}
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1.15, opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0 }}
                  transition={{ duration: 0.16 }}
                  className="font-pixel text-3xl"
                  style={{ color: accent, textShadow: `0 0 20px ${accent}` }}
                >
                  {countdownText}
                </motion.div>
              ) : roundOutcome ? (
                <motion.div
                  key={`res-${roundOutcome.outcome}-${scores.player}-${scores.cpu}-${scores.draws}`}
                  initial={reducedMotion ? false : { scale: 0.88, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="space-y-2"
                >
                  <p
                    className={`font-pixel text-base sm:text-lg ${
                      roundOutcome.outcome === 'win'
                        ? 'text-[#39FF14]'
                        : roundOutcome.outcome === 'loss'
                        ? 'text-[#FF2E93]'
                        : 'text-amber-300'
                    }`}
                  >
                    {seriesWinner === 'player'
                      ? 'SERIES VICTORY!'
                      : seriesWinner === 'cpu'
                      ? 'SERIES DEFEAT'
                      : roundOutcome.outcome === 'win'
                      ? 'YOU WIN!'
                      : roundOutcome.outcome === 'loss'
                      ? 'CPU WINS!'
                      : 'DRAW!'}
                  </p>
                  <p className="font-mono-retro text-xs text-slate-300">{roundOutcome.headline}</p>
                </motion.div>
              ) : (
                <div className="flex flex-col items-center gap-2 text-slate-400">
                  <Swords className="w-7 h-7" style={{ color: accent }} />
                  <span className="font-pixel text-[10px]">READY TO DUEL</span>
                </div>
              )}
            </AnimatePresence>
          </div>

          {/* CPU Slot */}
          <div className="bg-[#080A12]/80 border border-white/10 rounded-xl p-5 text-center">
            <p className="font-pixel text-[10px] text-slate-400 mb-3">CPU</p>
            <div className="h-20 flex items-center justify-center">
              {phase === 'countdown' ? (
                <div className="flex flex-col items-center">
                  <ChoicePixelIcon choice="unknown" className="w-12 h-12 animate-pulse" />
                  <span className="font-mono-retro text-xs text-slate-400 mt-2">THINKING...</span>
                </div>
              ) : cpuChoice ? (
                <motion.div
                  key={cpuChoice}
                  initial={reducedMotion ? false : { scale: 0.75, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="flex flex-col items-center"
                >
                  <ChoicePixelIcon choice={cpuChoice} className="w-14 h-14" />
                  <span className="font-mono-retro text-xs uppercase text-white mt-2">
                    {cpuChoice}
                  </span>
                </motion.div>
              ) : (
                <span className="font-mono-retro text-xs text-slate-500">WAITING...</span>
              )}
            </div>
          </div>
        </div>

        {/* Selection Buttons or Series Over Reset */}
        {phase === 'series_over' ? (
          <div className="mt-8 text-center">
            <button
              type="button"
              onClick={() => resetMatch(mode)}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-pixel text-xs text-[#080A12] transition"
              style={{
                backgroundColor: accent,
                boxShadow: `0 0 24px ${accent}60`,
              }}
            >
              <RotateCcw className="w-4 h-4" />
              PLAY NEW SERIES
            </button>
          </div>
        ) : (
          <div className="mt-8">
            <p className="text-center font-pixel text-[10px] text-slate-400 mb-4">
              CHOOSE YOUR MOVE
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl mx-auto">
              {choices.map((c) => {
                const isSelected = playerChoice === c.id;
                return (
                  <motion.button
                    key={c.id}
                    type="button"
                    disabled={phase === 'countdown'}
                    whileHover={reducedMotion ? undefined : { y: -4, scale: 1.02 }}
                    whileTap={reducedMotion ? undefined : { scale: 0.97 }}
                    onClick={() => handleSelect(c.id)}
                    className="rounded-xl border bg-[#080A12]/90 p-5 flex flex-col items-center gap-2.5 transition disabled:opacity-50"
                    style={{
                      borderColor: isSelected ? accent : 'rgba(255,255,255,0.14)',
                      boxShadow: isSelected ? `0 0 22px ${accent}35` : 'none',
                    }}
                  >
                    <ChoicePixelIcon choice={c.id} className="w-12 h-12" />
                    <span className="font-pixel text-[11px] text-white uppercase">{c.label}</span>
                    <span className="text-[11px] font-mono-retro text-slate-400">
                      Key: {c.hotkey.toUpperCase()} / {c.altHotkey.toUpperCase()}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </div>
        )}

        {/* Reset Score Button */}
        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={() => resetMatch(mode)}
            className="inline-flex items-center gap-1.5 text-xs font-mono-retro text-slate-400 hover:text-white transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            RESET SCOREBOARD
          </button>
        </div>
      </div>
    </div>
  );
}
