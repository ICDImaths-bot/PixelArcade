import { WORD_BANK } from './words.js';

export const DIFFICULTY_CONFIG = {
  easy: {
    id: 'easy',
    label: 'EASY',
    lengthDesc: '4–5 Letters',
    basePoints: 100,
    hintPenalty: 25,
    maxAttempts: 4,
    accent: '#39FF14',
  },
  medium: {
    id: 'medium',
    label: 'MEDIUM',
    lengthDesc: '6–7 Letters',
    basePoints: 150,
    hintPenalty: 35,
    maxAttempts: 4,
    accent: '#00F5FF',
  },
  hard: {
    id: 'hard',
    label: 'HARD',
    lengthDesc: '8–10 Letters',
    basePoints: 220,
    hintPenalty: 50,
    maxAttempts: 4,
    accent: '#A855F7',
  },
};

export function scrambleWord(word, previousScrambled = '') {
  const upper = String(word).toUpperCase();
  const letters = upper.split('');
  if (letters.length <= 1) return upper;

  for (let attempt = 0; attempt < 25; attempt++) {
    const copy = [...letters];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    const candidate = copy.join('');
    if (candidate !== upper && candidate !== previousScrambled) {
      return candidate;
    }
  }

  // Fallback rotation guaranteed different from original
  const rotated = upper.slice(1) + upper[0];
  return rotated === upper ? upper.split('').reverse().join('') : rotated;
}

export function getCleanPool(difficulty) {
  const raw = WORD_BANK[difficulty] || WORD_BANK.easy;
  const seen = new Set();
  return raw.filter((item) => {
    const w = String(item.word).toUpperCase().trim();
    if (seen.has(w)) return false;
    if (difficulty === 'easy' && (w.length < 4 || w.length > 5)) return false;
    if (difficulty === 'medium' && (w.length < 6 || w.length > 7)) return false;
    if (difficulty === 'hard' && (w.length < 8 || w.length > 10)) return false;
    seen.add(w);
    return true;
  });
}

export function pickNextWord(difficulty, recentWords = []) {
  const pool = getCleanPool(difficulty);
  const recentSet = new Set(recentWords.map((w) => w.toUpperCase()));
  const available = pool.filter((item) => !recentSet.has(item.word.toUpperCase()));
  const source = available.length > 0 ? available : pool;
  const chosen = source[Math.floor(Math.random() * source.length)];
  return {
    word: chosen.word.toUpperCase(),
    hints: chosen.hints,
    scrambled: scrambleWord(chosen.word),
    poolExhausted: available.length === 0,
  };
}

export function validateScrambleAnswer(guess, targetWord) {
  const clean = String(guess || '')
    .trim()
    .toUpperCase();
  return clean.length > 0 && clean === String(targetWord).toUpperCase();
}

export function calculatePointsForRound(difficulty, hintsRevealed, streakAfterWin) {
  const cfg = DIFFICULTY_CONFIG[difficulty] || DIFFICULTY_CONFIG.easy;
  const raw = cfg.basePoints - hintsRevealed * cfg.hintPenalty + Math.min(streakAfterWin - 1, 5) * 15;
  return Math.max(25, raw);
}
