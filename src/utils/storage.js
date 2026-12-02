const STORAGE_KEY = 'pixel_play_arcade_v1';

export const ACHIEVEMENTS = [
  {
    id: 'first_victory',
    title: 'First Victory',
    description: 'Win your first game in any PIXEL PLAY cabinet.',
    accent: '#00F5FF',
    icon: 'trophy',
  },
  {
    id: 'arcade_addict',
    title: 'Arcade Addict',
    description: 'Complete 10 or more total games across the arcade.',
    accent: '#FF2E93',
    icon: 'zap',
  },
  {
    id: 'perfect_five',
    title: 'Perfect Five',
    description: 'Sweep a Best-of-5 match 3–0 OR reach a 5-win streak.',
    accent: '#A855F7',
    icon: 'flame',
  },
  {
    id: 'word_master',
    title: 'Word Master',
    description: 'Unscramble a word in Word Scramble.',
    accent: '#39FF14',
    icon: 'grid',
  },
  {
    id: 'sharp_guesser',
    title: 'Sharp Guesser',
    description: 'Crack the secret number (1–100) in 5 attempts or fewer.',
    accent: '#00F5FF',
    icon: 'target',
  },
  {
    id: 'cabinet_master',
    title: 'Cabinet Master',
    description: 'Win at least once in all four PIXEL PLAY games.',
    accent: '#FF2E93',
    icon: 'crown',
  },
];

export function createEmptyPlayer(nickname) {
  const now = Date.now();
  return {
    nickname,
    createdAt: now,
    lastPlayedAt: now,
    totalGames: 0,
    totalWins: 0,
    totalLosses: 0,
    totalDraws: 0,
    currentWinStreak: 0,
    bestWinStreak: 0,
    arcadeScore: 0,
    achievements: [],
    games: {
      numberGuessing: {
        played: 0,
        wins: 0,
        losses: 0,
        bestAttempts: null,
        challengeWins: 0,
      },
      rockPaperScissors: {
        played: 0,
        wins: 0,
        losses: 0,
        draws: 0,
        bo5Wins: 0,
        bo5Sweeps: 0,
      },
      snakeWaterGun: {
        played: 0,
        wins: 0,
        losses: 0,
        draws: 0,
        bo5Wins: 0,
        bo5Sweeps: 0,
      },
      wordScramble: {
        played: 0,
        wins: 0,
        losses: 0,
        bestScore: 0,
        currentStreak: 0,
        bestStreak: 0,
        hintsUsed: 0,
      },
    },
  };
}

export function getDefaultState() {
  return {
    activeNickname: 'PLAYER_1',
    soundEnabled: false, // SFX OFF by default
    bgmEnabled: false, // Background music OFF by default
    players: {},
  };
}

export function sanitizeNickname(raw) {
  const cleaned = String(raw || '')
    .trim()
    .replace(/\s+/g, '_')
    .replace(/[^a-zA-Z0-9_-]/g, '')
    .slice(0, 16)
    .toUpperCase();
  return cleaned || 'PLAYER_1';
}

function normalizePlayer(p) {
  const base = createEmptyPlayer(p?.nickname || 'PLAYER_1');
  const merged = {
    ...base,
    ...p,
    achievements: Array.isArray(p?.achievements) ? p.achievements : [],
    games: {
      numberGuessing: { ...base.games.numberGuessing, ...(p?.games?.numberGuessing || {}) },
      rockPaperScissors: {
        ...base.games.rockPaperScissors,
        ...(p?.games?.rockPaperScissors || {}),
      },
      snakeWaterGun: { ...base.games.snakeWaterGun, ...(p?.games?.snakeWaterGun || {}) },
      wordScramble: { ...base.games.wordScramble, ...(p?.games?.wordScramble || {}) },
    },
  };
  return merged;
}

export function loadArcadeState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return getDefaultState();

    const normalizedPlayers = {};
    if (parsed.players && typeof parsed.players === 'object') {
      for (const [k, v] of Object.entries(parsed.players)) {
        if (v && typeof v === 'object') {
          normalizedPlayers[k] = normalizePlayer(v);
        }
      }
    }

    return {
      activeNickname: sanitizeNickname(parsed.activeNickname || 'PLAYER_1'),
      soundEnabled: Boolean(parsed.soundEnabled),
      bgmEnabled: Boolean(parsed.bgmEnabled),
      players: normalizedPlayers,
    };
  } catch {
    return getDefaultState();
  }
}

export function saveArcadeState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function evaluateAchievements(player) {
  const unlockedIds = new Set(player.achievements.map((a) => a.id));
  const newlyUnlocked = [];
  const now = Date.now();

  const tryUnlock = (id, condition) => {
    if (!unlockedIds.has(id) && condition) {
      unlockedIds.add(id);
      const entry = { id, unlockedAt: now };
      player.achievements.push(entry);
      const meta = ACHIEVEMENTS.find((a) => a.id === id);
      if (meta) newlyUnlocked.push(meta);
    }
  };

  tryUnlock('first_victory', player.totalWins >= 1);
  tryUnlock('arcade_addict', player.totalGames >= 10);
  tryUnlock(
    'perfect_five',
    player.bestWinStreak >= 5 ||
      player.games.rockPaperScissors.bo5Sweeps >= 1 ||
      player.games.snakeWaterGun.bo5Sweeps >= 1
  );
  tryUnlock('word_master', player.games.wordScramble.wins >= 1);
  tryUnlock(
    'sharp_guesser',
    player.games.numberGuessing.bestAttempts !== null &&
      player.games.numberGuessing.bestAttempts <= 5
  );
  tryUnlock(
    'cabinet_master',
    player.games.numberGuessing.wins >= 1 &&
      player.games.rockPaperScissors.wins >= 1 &&
      player.games.snakeWaterGun.wins >= 1 &&
      player.games.wordScramble.wins >= 1
  );

  return newlyUnlocked;
}

export function getBestScoreLabel(gameId, gameStats) {
  if (!gameStats || gameStats.played === 0) return '—';
  switch (gameId) {
    case 'numberGuessing':
      return gameStats.bestAttempts !== null ? `${gameStats.bestAttempts} tries` : `${gameStats.wins}W`;
    case 'rockPaperScissors':
    case 'snakeWaterGun':
      return `${gameStats.wins}W · ${gameStats.bo5Wins || 0} Bo5`;
    case 'wordScramble':
      return gameStats.bestScore > 0 ? `${gameStats.bestScore} PTS` : `${gameStats.wins}W`;
    default:
      return '—';
  }
}
