import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Flame,
  Lightbulb,
  RotateCcw,
  Shuffle,
  SkipForward,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { GameShell } from '../../components/GameShell';
import { PixelExplosion } from '../../components/PixelExplosion';
import { ScoreCounter } from '../../components/ScoreCounter';
import { useArcade } from '../../context/ArcadeContext';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { retroAudio } from '../../utils/sound';
import {
  calculatePointsForRound,
  DIFFICULTY_CONFIG,
  pickNextWord,
  scrambleWord,
  validateScrambleAnswer,
} from './logic';

export function WordScrambleGame() {
  const { activePlayer, recordGameResult, pushToast } = useArcade();
  const reducedMotion = useReducedMotion();
  const inputRef = useRef(null);

  const [difficulty, setDifficulty] = useState('easy');
  const [recentWords, setRecentWords] = useState([]);
  const [round, setRound] = useState(() => pickNextWord('easy', []));
  const [scrambledTiles, setScrambledTiles] = useState(() => round.scrambled);
  const [guess, setGuess] = useState('');
  const [hintsRevealed, setHintsRevealed] = useState(0);
  const [attemptsLeft, setAttemptsLeft] = useState(DIFFICULTY_CONFIG.easy.maxAttempts);
  const [sessionScore, setSessionScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [status, setStatus] = useState('playing'); // 'playing' | 'won' | 'lost'
  const [errorMsg, setErrorMsg] = useState('');
  const [shakeTrigger, setShakeTrigger] = useState(false);
  const [lastPoints, setLastPoints] = useState(0);

  const cfg = DIFFICULTY_CONFIG[difficulty];
  const stats = activePlayer.games.wordScramble;

  useEffect(() => {
    if (status === 'playing') {
      inputRef.current?.focus();
    }
  }, [status, round.word]);

  const loadWord = (nextDiff, prevRecent = recentWords) => {
    const next = pickNextWord(nextDiff, prevRecent);
    const updatedRecent = next.poolExhausted ? [next.word] : [...prevRecent, next.word];
    setRecentWords(updatedRecent);
    setRound(next);
    setScrambledTiles(next.scrambled);
    setGuess('');
    setHintsRevealed(0);
    setAttemptsLeft(DIFFICULTY_CONFIG[nextDiff].maxAttempts);
    setStatus('playing');
    setErrorMsg('');
    setLastPoints(0);
  };

  const handleDifficultyChange = (nextDiff) => {
    if (nextDiff === difficulty) return;
    retroAudio.click();
    setDifficulty(nextDiff);
    loadWord(nextDiff, []);
  };

  const handleShuffle = () => {
    if (status !== 'playing') return;
    retroAudio.keypress();
    setScrambledTiles((prev) => scrambleWord(round.word, prev));
  };

  const handleGetHint = () => {
    if (status !== 'playing' || hintsRevealed >= 2) return;
    retroAudio.click();
    setHintsRevealed((h) => Math.min(2, h + 1));
  };

  const handleSkip = () => {
    if (status !== 'playing') return;
    retroAudio.click();
    setStreak(0);
    loadWord(difficulty, [...recentWords, round.word]);
  };

  const handleResetSession = () => {
    retroAudio.click();
    setSessionScore(0);
    setStreak(0);
    loadWord(difficulty, []);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (status !== 'playing') return;

    if (!guess.trim()) {
      retroAudio.error();
      setErrorMsg('TYPE YOUR UNSCRAMBLED ANSWER FIRST.');
      setShakeTrigger(true);
      setTimeout(() => setShakeTrigger(false), 420);
      return;
    }

    if (validateScrambleAnswer(guess, round.word)) {
      retroAudio.win();
      const nextStreak = streak + 1;
      const earned = calculatePointsForRound(difficulty, hintsRevealed, nextStreak);
      const nextScore = sessionScore + earned;
      setSessionScore(nextScore);
      setStreak(nextStreak);
      setLastPoints(earned);
      setStatus('won');
      setErrorMsg('');

      recordGameResult({
        gameId: 'wordScramble',
        outcome: 'win',
        bonusPoints: earned,
        scrambleScore: nextScore,
        hintsUsed: hintsRevealed,
      });

      if (nextScore > (stats?.bestScore || 0)) {
        pushToast({
          title: 'NEW SCRAMBLE HIGH SCORE!',
          message: `Session score reached ${nextScore} PTS!`,
          accent: '#39FF14',
        });
      }
      return;
    }

    // Incorrect answer
    retroAudio.error();
    const nextAttempts = attemptsLeft - 1;
    setAttemptsLeft(nextAttempts);
    setShakeTrigger(true);
    setTimeout(() => setShakeTrigger(false), 420);

    if (nextAttempts <= 0) {
      retroAudio.lose();
      setStreak(0);
      setStatus('lost');
      setErrorMsg(`OUT OF ATTEMPTS! THE WORD WAS ${round.word}.`);
      recordGameResult({
        gameId: 'wordScramble',
        outcome: 'loss',
        hintsUsed: hintsRevealed,
      });
    } else {
      setErrorMsg(`INCORRECT! ${nextAttempts} ${nextAttempts === 1 ? 'ATTEMPT' : 'ATTEMPTS'} LEFT.`);
    }
  };

  const potentialPoints = Math.max(25, cfg.basePoints - hintsRevealed * cfg.hintPenalty);

  return (
    <GameShell gameId="wordScramble">
      <div className="space-y-6">
        {/* Difficulty Selector + Scoreboard */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-6 arcade-glass rounded-xl border border-[#39FF14]/40 p-4">
            <div className="flex items-center justify-between mb-3">
              <p className="font-pixel text-[10px] text-[#39FF14]">DIFFICULTY TIER</p>
              <span className="text-[11px] font-mono-retro text-slate-400">
                {cfg.lengthDesc} · +{potentialPoints} PTS
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {Object.values(DIFFICULTY_CONFIG).map((d) => {
                const active = difficulty === d.id;
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => handleDifficultyChange(d.id)}
                    className={`px-3 py-2.5 rounded-lg border text-xs font-mono-retro transition ${
                      active
                        ? 'text-[#080A12] font-bold'
                        : 'border-white/15 bg-[#080A12] text-slate-300 hover:border-white/35'
                    }`}
                    style={
                      active
                        ? {
                            backgroundColor: d.accent,
                            borderColor: d.accent,
                            boxShadow: `0 0 16px ${d.accent}45`,
                          }
                        : undefined
                    }
                  >
                    {d.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-6 arcade-glass rounded-xl border border-[#00F5FF]/40 p-4 grid grid-cols-3 gap-3">
            <div className="bg-[#080A12]/85 border border-white/10 rounded-lg p-3 text-center">
              <p className="text-[10px] font-mono-retro text-slate-400">SCORE</p>
              <p className="font-pixel text-base text-[#39FF14] mt-1.5">
                <ScoreCounter value={sessionScore} />
              </p>
            </div>
            <div className="bg-[#080A12]/85 border border-white/10 rounded-lg p-3 text-center">
              <p className="text-[10px] font-mono-retro text-slate-400 inline-flex items-center gap-1">
                <Flame className="w-3 h-3 text-[#00F5FF]" /> STREAK
              </p>
              <p className="font-pixel text-base text-[#00F5FF] mt-1.5">{streak}</p>
            </div>
            <div className="bg-[#080A12]/85 border border-white/10 rounded-lg p-3 text-center">
              <p className="text-[10px] font-mono-retro text-slate-400">ATTEMPTS</p>
              <p
                className={`font-pixel text-base mt-1.5 ${
                  attemptsLeft <= 1 ? 'text-[#FF2E93]' : 'text-[#F1F5F9]'
                }`}
              >
                {attemptsLeft}/{cfg.maxAttempts}
              </p>
            </div>
          </div>
        </div>

        {/* Main Scramble Stage */}
        <div className="arcade-glass rounded-xl border border-[#39FF14]/45 p-6 sm:p-8 relative overflow-hidden">
          <PixelExplosion active={status === 'won'} colors={['#39FF14', '#00F5FF', '#F1F5F9']} />

          <div className="text-center mb-6">
            <p className="font-mono-retro text-xs text-[#00F5FF] tracking-widest">
              UNSCRAMBLE YOUR MIND · {cfg.label} ({round.word.length} LETTERS)
            </p>
          </div>

          {/* Animated Scrambled Letter Tiles */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 mb-7">
            {(status === 'won' || status === 'lost' ? round.word : scrambledTiles)
              .split('')
              .map((char, idx) => (
                <motion.div
                  key={`${round.word}-${idx}-${char}-${status}`}
                  layout={!reducedMotion}
                  initial={reducedMotion ? false : { scale: 0.78, opacity: 0, y: -8 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  transition={{ duration: 0.22, delay: idx * 0.03 }}
                  className={`w-11 h-12 sm:w-14 sm:h-16 rounded-xl border-2 flex items-center justify-center font-pixel text-lg sm:text-2xl select-none ${
                    status === 'won'
                      ? 'border-[#39FF14] bg-[#39FF14]/20 text-[#39FF14] shadow-[0_0_20px_rgba(57,255,20,0.4)]'
                      : status === 'lost'
                      ? 'border-[#FF2E93] bg-[#FF2E93]/15 text-[#FF2E93]'
                      : 'border-[#00F5FF]/70 bg-[#080A12] text-[#F1F5F9] shadow-[0_0_14px_rgba(0,245,255,0.22)]'
                  }`}
                >
                  {char}
                </motion.div>
              ))}
          </div>

          {/* Progressive Hints Panel */}
          <AnimatePresence>
            {hintsRevealed > 0 && (
              <motion.div
                initial={reducedMotion ? false : { opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="max-w-xl mx-auto mb-6 space-y-2"
              >
                {round.hints.slice(0, hintsRevealed).map((hintText, idx) => (
                  <div
                    key={idx}
                    className="rounded-lg border border-[#00F5FF]/40 bg-[#00F5FF]/10 px-4 py-2.5 flex items-start gap-2.5 text-sm text-slate-200"
                  >
                    <Lightbulb className="w-4 h-4 text-[#00F5FF] shrink-0 mt-0.5" />
                    <div>
                      <span className="font-pixel text-[9px] text-[#00F5FF] mr-2">
                        HINT {idx + 1}:
                      </span>
                      <span>{hintText}</span>
                    </div>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Answer Form OR Round Result */}
          {status === 'playing' ? (
            <form
              onSubmit={handleSubmit}
              className={`max-w-lg mx-auto ${shakeTrigger ? 'animate-shake-row' : ''}`}
            >
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  ref={inputRef}
                  type="text"
                  value={guess}
                  onChange={(e) => {
                    setGuess(e.target.value.toUpperCase());
                    if (errorMsg) setErrorMsg('');
                  }}
                  placeholder="TYPE UNSCRAMBLED WORD..."
                  aria-label="Enter unscrambled word"
                  className="flex-1 bg-[#080A12] border-2 border-[#39FF14]/60 rounded-xl px-4 py-3 text-center font-pixel text-xs sm:text-sm text-[#39FF14] placeholder:text-slate-600 uppercase tracking-widest focus:outline-none focus:border-[#39FF14] focus:shadow-[0_0_20px_rgba(57,255,20,0.3)]"
                />
                <button
                  type="submit"
                  className="px-6 py-3 rounded-xl font-pixel text-xs bg-[#39FF14] text-[#080A12] hover:bg-[#6eff55] shadow-[0_0_20px_rgba(57,255,20,0.45)] transition"
                >
                  SUBMIT
                </button>
              </div>

              {errorMsg && (
                <p className="text-center font-mono-retro text-xs text-[#FF2E93] mt-3">
                  {errorMsg}
                </p>
              )}

              {/* Action Controls */}
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={handleGetHint}
                  disabled={hintsRevealed >= 2}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#00F5FF]/50 bg-[#00F5FF]/12 text-[#00F5FF] hover:bg-[#00F5FF]/25 text-xs font-mono-retro disabled:opacity-40 transition"
                >
                  <Lightbulb className="w-3.5 h-3.5" />
                  GET HINT ({hintsRevealed}/2)
                </button>

                <button
                  type="button"
                  onClick={handleShuffle}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-white/15 bg-[#080A12] text-slate-200 hover:border-[#39FF14]/60 hover:text-[#39FF14] text-xs font-mono-retro transition"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  SHUFFLE
                </button>

                <button
                  type="button"
                  onClick={handleSkip}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-white/15 bg-[#080A12] text-slate-300 hover:border-amber-400/60 hover:text-amber-300 text-xs font-mono-retro transition"
                >
                  <SkipForward className="w-3.5 h-3.5" />
                  SKIP
                </button>

                <button
                  type="button"
                  onClick={handleResetSession}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-white/15 bg-[#080A12] text-slate-400 hover:border-[#FF2E93]/60 hover:text-[#FF2E93] text-xs font-mono-retro transition"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  RESET
                </button>
              </div>
            </form>
          ) : (
            <motion.div
              initial={reducedMotion ? false : { opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className={`max-w-md mx-auto rounded-xl border p-5 text-center ${
                status === 'won'
                  ? 'border-[#39FF14]/70 bg-[#39FF14]/12'
                  : 'border-[#FF2E93]/70 bg-[#FF2E93]/12'
              }`}
            >
              <div className="flex items-center justify-center gap-2">
                {status === 'won' ? (
                  <CheckCircle2 className="w-5 h-5 text-[#39FF14]" />
                ) : (
                  <XCircle className="w-5 h-5 text-[#FF2E93]" />
                )}
                <p
                  className={`font-pixel text-xs sm:text-sm ${
                    status === 'won' ? 'text-[#39FF14]' : 'text-[#FF2E93]'
                  }`}
                >
                  {status === 'won' ? `CORRECT! +${lastPoints} PTS` : `ANSWER: ${round.word}`}
                </p>
              </div>
              <p className="text-xs font-mono-retro text-slate-300 mt-2">
                {status === 'won' ? (
                  <span className="inline-flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-[#00F5FF]" /> Streak: {streak}
                  </span>
                ) : (
                  'Try the next scrambled word!'
                )}
              </p>

              <div className="mt-4 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    retroAudio.click();
                    loadWord(difficulty, [...recentWords, round.word]);
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg font-pixel text-[10px] bg-[#39FF14] text-[#080A12] hover:bg-[#6eff55] shadow-[0_0_18px_rgba(57,255,20,0.45)] transition"
                >
                  NEXT WORD
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleResetSession}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-white/15 bg-[#080A12] text-xs font-mono-retro text-slate-300 hover:text-white transition"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  RESET
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </GameShell>
  );
}
