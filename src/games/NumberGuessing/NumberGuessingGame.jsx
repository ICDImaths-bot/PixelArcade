import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDown, ArrowUp, CheckCircle2, Flame, RotateCcw, Sparkles, XCircle } from 'lucide-react';
import { GameShell } from '../../components/GameShell';
import { ScoreCounter } from '../../components/ScoreCounter';
import { useArcade } from '../../context/ArcadeContext';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { retroAudio } from '../../utils/sound';
import {
  CHALLENGE_MAX_ATTEMPTS,
  evaluateGuess,
  generateTargetNumber,
  MAX_NUMBER,
  MIN_NUMBER,
} from './logic';

export function NumberGuessingGame() {
  const { activePlayer, recordGameResult, pushToast } = useArcade();
  const reducedMotion = useReducedMotion();
  const inputRef = useRef(null);

  const [challengeMode, setChallengeMode] = useState(false);
  const [target, setTarget] = useState(() => generateTargetNumber());
  const [inputValue, setInputValue] = useState('');
  const [guesses, setGuesses] = useState([]);
  const [feedback, setFeedback] = useState({
    status: 'idle',
    message: 'READY TO DECRYPT',
    heat: 'AWAITING INPUT',
  });
  const [gameState, setGameState] = useState('playing'); // 'playing' | 'won' | 'lost'
  const [errorMsg, setErrorMsg] = useState('');

  const stats = activePlayer.games.numberGuessing;

  useEffect(() => {
    inputRef.current?.focus();
  }, [gameState, challengeMode]);

  // Compute narrowed search range from previous guesses
  let lowBound = MIN_NUMBER;
  let highBound = MAX_NUMBER;
  for (const g of guesses) {
    if (g.status === 'too_low' && g.value >= lowBound) lowBound = Math.min(MAX_NUMBER, g.value + 1);
    if (g.status === 'too_high' && g.value <= highBound) highBound = Math.max(MIN_NUMBER, g.value - 1);
  }

  const startNewGame = (nextChallengeMode = challengeMode) => {
    retroAudio.click();
    setChallengeMode(nextChallengeMode);
    setTarget(generateTargetNumber());
    setInputValue('');
    setGuesses([]);
    setFeedback({
      status: 'idle',
      message: nextChallengeMode ? 'CHALLENGE: 7 ATTEMPTS MAX' : 'READY TO DECRYPT',
      heat: 'AWAITING INPUT',
    });
    setGameState('playing');
    setErrorMsg('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (gameState !== 'playing') return;

    const result = evaluateGuess(inputValue, target);
    if (!result.valid) {
      retroAudio.error();
      setErrorMsg(result.error);
      return;
    }

    if (guesses.some((g) => g.value === result.value)) {
      retroAudio.error();
      setErrorMsg(`ALREADY TESTED ${result.value}. TRY ANOTHER NUMBER.`);
      return;
    }

    setErrorMsg('');
    const nextGuesses = [{ value: result.value, status: result.status, heat: result.heat }, ...guesses];
    const attemptsUsed = nextGuesses.length;
    setGuesses(nextGuesses);
    setInputValue('');

    if (result.status === 'correct') {
      retroAudio.win();
      setFeedback({
        status: 'correct',
        message: 'CORRECT!',
        heat: `CRACKED IN ${attemptsUsed} ${attemptsUsed === 1 ? 'TRY' : 'TRIES'}`,
      });
      setGameState('won');
      const bonus = (challengeMode ? 60 : 0) + Math.max(0, (10 - attemptsUsed) * 15);
      recordGameResult({
        gameId: 'numberGuessing',
        outcome: 'win',
        attempts: attemptsUsed,
        challengeMode,
        bonusPoints: bonus,
      });
      if (stats.bestAttempts === null || attemptsUsed < stats.bestAttempts) {
        pushToast({
          title: 'NEW PERSONAL BEST!',
          message: `Solved Number Guessing in ${attemptsUsed} attempts!`,
          accent: '#00F5FF',
        });
      }
      return;
    }

    if (challengeMode && attemptsUsed >= CHALLENGE_MAX_ATTEMPTS) {
      retroAudio.lose();
      setFeedback({
        status: 'lost',
        message: `LOCKOUT! CODE WAS ${target}`,
        heat: '0 ATTEMPTS REMAINING',
      });
      setGameState('lost');
      recordGameResult({
        gameId: 'numberGuessing',
        outcome: 'loss',
        attempts: attemptsUsed,
        challengeMode: true,
      });
      return;
    }

    if (result.status === 'too_high') retroAudio.tooHigh();
    else retroAudio.tooLow();

    setFeedback({
      status: result.status,
      message: result.message,
      heat: result.heat,
    });
  };

  const attemptsRemaining = challengeMode
    ? Math.max(0, CHALLENGE_MAX_ATTEMPTS - guesses.length)
    : null;

  return (
    <GameShell gameId="numberGuessing">
      <div className="space-y-6">
        {/* Mode Switcher + Digital Scoreboard */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-5 arcade-glass rounded-xl border border-[#00F5FF]/35 p-4 flex flex-col justify-between">
            <p className="font-pixel text-[10px] text-[#00F5FF]">SELECT MODE</p>
            <div className="grid grid-cols-2 gap-2.5 mt-3">
              <button
                type="button"
                onClick={() => startNewGame(false)}
                className={`px-3 py-2.5 rounded-lg border text-xs font-mono-retro transition ${
                  !challengeMode
                    ? 'border-[#00F5FF] bg-[#00F5FF]/20 text-[#00F5FF] shadow-[0_0_14px_rgba(0,245,255,0.25)]'
                    : 'border-white/15 bg-[#080A12] text-slate-300 hover:border-white/35'
                }`}
              >
                CLASSIC (∞)
              </button>
              <button
                type="button"
                onClick={() => startNewGame(true)}
                className={`px-3 py-2.5 rounded-lg border text-xs font-mono-retro inline-flex items-center justify-center gap-1.5 transition ${
                  challengeMode
                    ? 'border-[#FF2E93] bg-[#FF2E93]/20 text-[#FF2E93] shadow-[0_0_14px_rgba(255,46,147,0.25)]'
                    : 'border-white/15 bg-[#080A12] text-slate-300 hover:border-white/35'
                }`}
              >
                <Flame className="w-3.5 h-3.5" />
                7-TRY CHALLENGE
              </button>
            </div>
          </div>

          {/* Retro Digital Scoreboard */}
          <div className="lg:col-span-7 arcade-glass rounded-xl border border-[#00F5FF]/35 p-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-[#080A12]/85 border border-white/10 rounded-lg p-3">
              <p className="text-[10px] font-mono-retro text-slate-400">ATTEMPTS</p>
              <p className="font-pixel text-base text-[#00F5FF] mt-1.5">
                <ScoreCounter value={guesses.length} />
              </p>
            </div>
            <div className="bg-[#080A12]/85 border border-white/10 rounded-lg p-3">
              <p className="text-[10px] font-mono-retro text-slate-400">REMAINING</p>
              <p
                className={`font-pixel text-base mt-1.5 ${
                  attemptsRemaining !== null && attemptsRemaining <= 2
                    ? 'text-[#FF2E93]'
                    : 'text-[#F1F5F9]'
                }`}
              >
                {attemptsRemaining === null ? '∞' : attemptsRemaining}
              </p>
            </div>
            <div className="bg-[#080A12]/85 border border-white/10 rounded-lg p-3">
              <p className="text-[10px] font-mono-retro text-slate-400">WINDOW</p>
              <p className="font-pixel text-xs sm:text-sm text-[#39FF14] mt-2">
                {lowBound}–{highBound}
              </p>
            </div>
            <div className="bg-[#080A12]/85 border border-white/10 rounded-lg p-3">
              <p className="text-[10px] font-mono-retro text-slate-400">BEST SCORE</p>
              <p className="font-pixel text-sm text-[#00F5FF] mt-2">
                {stats.bestAttempts !== null ? `${stats.bestAttempts}` : '—'}
              </p>
            </div>
          </div>
        </div>

        {/* Main Terminal Console */}
        <div className="arcade-glass rounded-xl border border-[#00F5FF]/45 p-6 sm:p-8 relative overflow-hidden">
          {/* Victory celebration particles */}
          {gameState === 'won' && !reducedMotion && (
            <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
              {Array.from({ length: 14 }, (_, i) => (
                <motion.span
                  key={i}
                  initial={{ y: '60%', x: `${8 + i * 7}%`, opacity: 1, scale: 1 }}
                  animate={{
                    y: `${-15 - (i % 4) * 15}%`,
                    x: `${5 + i * 7 + (i % 2 === 0 ? 4 : -4)}%`,
                    opacity: 0,
                    scale: 1.6,
                  }}
                  transition={{ duration: 1.1, delay: (i % 5) * 0.08 }}
                  className="absolute w-2.5 h-2.5"
                  style={{
                    backgroundColor: i % 2 === 0 ? '#00F5FF' : '#39FF14',
                    boxShadow: '0 0 10px currentColor',
                  }}
                />
              ))}
            </div>
          )}

          {/* Animated Hint Banner */}
          <AnimatePresence mode="wait">
            <motion.div
              key={`${feedback.status}-${guesses.length}`}
              initial={reducedMotion ? false : { opacity: 0, scale: 0.96, y: -6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              className={`rounded-xl border p-5 text-center mb-6 ${
                feedback.status === 'correct'
                  ? 'border-[#39FF14]/70 bg-[#39FF14]/12'
                  : feedback.status === 'lost'
                  ? 'border-[#FF2E93]/70 bg-[#FF2E93]/12'
                  : feedback.status === 'too_high'
                  ? 'border-amber-400/60 bg-amber-400/10'
                  : feedback.status === 'too_low'
                  ? 'border-[#00F5FF]/60 bg-[#00F5FF]/10'
                  : 'border-white/15 bg-[#080A12]/70'
              }`}
            >
              <div className="flex items-center justify-center gap-2.5">
                {feedback.status === 'too_high' && <ArrowDown className="w-5 h-5 text-amber-400" />}
                {feedback.status === 'too_low' && <ArrowUp className="w-5 h-5 text-[#00F5FF]" />}
                {feedback.status === 'correct' && (
                  <CheckCircle2 className="w-6 h-6 text-[#39FF14] animate-bounce-pixel" />
                )}
                {feedback.status === 'lost' && <XCircle className="w-6 h-6 text-[#FF2E93]" />}
                {feedback.status === 'idle' && <Sparkles className="w-5 h-5 text-[#00F5FF]" />}
                <p
                  className={`font-pixel text-sm sm:text-lg ${
                    feedback.status === 'correct'
                      ? 'text-[#39FF14]'
                      : feedback.status === 'lost'
                      ? 'text-[#FF2E93]'
                      : feedback.status === 'too_high'
                      ? 'text-amber-300'
                      : 'text-[#00F5FF]'
                  }`}
                >
                  {feedback.message}
                </p>
              </div>
              <p className="font-mono-retro text-xs text-slate-300 mt-2">{feedback.heat}</p>
            </motion.div>
          </AnimatePresence>

          {/* Input Form or End State */}
          {gameState === 'playing' ? (
            <form onSubmit={handleSubmit} className="max-w-md mx-auto">
              <label htmlFor="guess-input" className="sr-only">
                Enter your guess between 1 and 100
              </label>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  ref={inputRef}
                  id="guess-input"
                  type="number"
                  min={MIN_NUMBER}
                  max={MAX_NUMBER}
                  inputMode="numeric"
                  value={inputValue}
                  onChange={(e) => {
                    setInputValue(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                  placeholder={`${lowBound} - ${highBound}`}
                  className="flex-1 bg-[#080A12] border-2 border-[#00F5FF]/60 rounded-xl px-4 py-3.5 text-center font-pixel text-lg text-[#00F5FF] placeholder:text-slate-600 focus:outline-none focus:border-[#00F5FF] focus:shadow-[0_0_24px_rgba(0,245,255,0.35)] transition"
                />
                <button
                  type="submit"
                  className="px-6 py-3.5 rounded-xl font-pixel text-xs bg-[#00F5FF] text-[#080A12] hover:bg-[#66f9ff] shadow-[0_0_20px_rgba(0,245,255,0.45)] transition"
                >
                  GUESS
                </button>
              </div>

              {errorMsg && (
                <p className="text-center font-mono-retro text-xs text-[#FF2E93] mt-3">
                  {errorMsg}
                </p>
              )}

              <div className="mt-4 flex justify-center">
                <button
                  type="button"
                  onClick={() => startNewGame(challengeMode)}
                  className="inline-flex items-center gap-1.5 text-xs font-mono-retro text-slate-400 hover:text-[#00F5FF] transition"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  RESTART ROUND
                </button>
              </div>
            </form>
          ) : (
            <div className="text-center">
              <button
                type="button"
                onClick={() => startNewGame(challengeMode)}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-pixel text-xs bg-[#00F5FF] text-[#080A12] hover:bg-[#66f9ff] shadow-[0_0_24px_rgba(0,245,255,0.45)] transition"
              >
                <RotateCcw className="w-4 h-4" />
                PLAY AGAIN
              </button>
            </div>
          )}

          {/* Guess History Telemetry */}
          {guesses.length > 0 && (
            <div className="mt-8 pt-6 border-t border-white/10">
              <p className="font-pixel text-[10px] text-slate-400 mb-3">
                GUESS LOG ({guesses.length})
              </p>
              <div className="flex flex-wrap gap-2">
                {guesses.map((g, idx) => (
                  <span
                    key={`${g.value}-${idx}`}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border font-mono-retro text-xs ${
                      g.status === 'correct'
                        ? 'border-[#39FF14]/70 bg-[#39FF14]/15 text-[#39FF14]'
                        : g.status === 'too_high'
                        ? 'border-amber-400/50 bg-amber-400/10 text-amber-300'
                        : 'border-[#00F5FF]/50 bg-[#00F5FF]/10 text-[#00F5FF]'
                    }`}
                  >
                    <strong>{g.value}</strong>
                    {g.status === 'too_high' && '↓ HIGH'}
                    {g.status === 'too_low' && '↑ LOW'}
                    {g.status === 'correct' && '✓ HIT'}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </GameShell>
  );
}
