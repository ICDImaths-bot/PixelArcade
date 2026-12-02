import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  createEmptyPlayer,
  evaluateAchievements,
  loadArcadeState,
  sanitizeNickname,
  saveArcadeState,
} from '../utils/storage';
import { GAME_BY_ID } from '../utils/gamesMeta';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { retroAudio } from '../utils/sound';

const ArcadeContext = createContext(null);
const SESSION_ENTERED_KEY = 'pixel_arcade_entered_v1';

export function ArcadeProvider({ children }) {
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();
  const [hasEnteredArcade, setHasEnteredArcade] = useState(() => {
    try {
      return sessionStorage.getItem(SESSION_ENTERED_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [launchTransition, setLaunchTransition] = useState(null);
  const [skipNextGameLoader, setSkipNextGameLoader] = useState(false);
  const isLaunchingRef = useRef(false);
  const launchCounterRef = useRef(0);
  const [state, setState] = useState(() => {
    const loaded = loadArcadeState();
    retroAudio.setEnabled(loaded.soundEnabled);
    // BGM never autoplays on initial load; user must explicitly toggle or interact
    return loaded;
  });

  const [toasts, setToasts] = useState([]);
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  useEffect(() => {
    saveArcadeState(state);
  }, [state]);

  useEffect(() => {
    retroAudio.setEnabled(state.soundEnabled);
  }, [state.soundEnabled]);

  useEffect(() => {
    return () => {
      retroAudio.stopBgm();
    };
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    ({ title, message, accent = '#00F5FF', type = 'info', duration = 3600 }) => {
      const id = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, message, accent, type }]);
      setTimeout(() => {
        dismissToast(id);
      }, duration);
    },
    [dismissToast]
  );

  const toggleSound = useCallback(() => {
    setState((prev) => {
      const nextEnabled = !prev.soundEnabled;
      retroAudio.setEnabled(nextEnabled);
      if (nextEnabled) {
        retroAudio.click();
      }
      return { ...prev, soundEnabled: nextEnabled };
    });
  }, []);

  const toggleBgm = useCallback(() => {
    setState((prev) => {
      const nextBgm = !prev.bgmEnabled;
      if (nextBgm) {
        retroAudio.startBgm();
      } else {
        retroAudio.stopBgm();
      }
      return { ...prev, bgmEnabled: nextBgm };
    });
  }, []);

  // If user saved BGM preference ON, unlock & start BGM only after their first gesture
  useEffect(() => {
    if (!state.bgmEnabled) {
      retroAudio.stopBgm();
      return undefined;
    }

    const handleFirstGesture = () => {
      if (state.bgmEnabled && !retroAudio.isBgmPlaying()) {
        retroAudio.startBgm();
      }
    };

    window.addEventListener('pointerdown', handleFirstGesture, { once: true });
    window.addEventListener('keydown', handleFirstGesture, { once: true });
    return () => {
      window.removeEventListener('pointerdown', handleFirstGesture);
      window.removeEventListener('keydown', handleFirstGesture);
    };
  }, [state.bgmEnabled]);

  const setNickname = useCallback(
    (rawName) => {
      const clean = sanitizeNickname(rawName);
      setState((prev) => ({
        ...prev,
        activeNickname: clean,
      }));
      retroAudio.click();
      pushToast({
        title: 'PLAYER ACTIVE',
        message: `Welcome to the cabinet, ${clean}!`,
        accent: '#00F5FF',
      });
      return clean;
    },
    [pushToast]
  );

  const resetPlayerData = useCallback(
    (nicknameToDelete = null) => {
      setState((prev) => {
        if (!nicknameToDelete) {
          return {
            ...prev,
            players: {},
          };
        }
        const nextPlayers = { ...prev.players };
        delete nextPlayers[nicknameToDelete];
        return {
          ...prev,
          players: nextPlayers,
        };
      });
      retroAudio.click();
      pushToast({
        title: 'RECORDS CLEARED',
        message: nicknameToDelete
          ? `Removed local records for ${nicknameToDelete}.`
          : 'All local cabinet records reset.',
        accent: '#FF2E93',
      });
    },
    [pushToast]
  );

  const recordGameResult = useCallback(
    ({
      gameId,
      outcome, // 'win' | 'loss' | 'draw'
      attempts = null,
      challengeMode = false,
      bo5MatchWin = false,
      bo5Sweep = false,
      bonusPoints = 0,
      scrambleScore = 0,
      hintsUsed = 0,
    }) => {
      let newlyUnlockedBadges = [];

      setState((prev) => {
        const nick = prev.activeNickname;
        const existing = prev.players[nick]
          ? structuredClone(prev.players[nick])
          : createEmptyPlayer(nick);

        existing.lastPlayedAt = Date.now();
        existing.totalGames += 1;

        if (outcome === 'win') {
          existing.totalWins += 1;
          existing.currentWinStreak += 1;
          existing.bestWinStreak = Math.max(existing.bestWinStreak, existing.currentWinStreak);
          existing.arcadeScore += 100 + bonusPoints;
        } else if (outcome === 'loss') {
          existing.totalLosses += 1;
          existing.currentWinStreak = 0;
          existing.arcadeScore += 15;
        } else {
          existing.totalDraws += 1;
          existing.arcadeScore += 35;
        }

        const g = existing.games[gameId];
        if (g) {
          g.played += 1;
          if (outcome === 'win') g.wins += 1;
          else if (outcome === 'loss') g.losses += 1;
          else if (typeof g.draws === 'number') g.draws += 1;

          if (gameId === 'numberGuessing' && outcome === 'win') {
            if (attempts !== null && (g.bestAttempts === null || attempts < g.bestAttempts)) {
              g.bestAttempts = attempts;
            }
            if (challengeMode) g.challengeWins += 1;
          }

          if (
            (gameId === 'rockPaperScissors' || gameId === 'snakeWaterGun') &&
            outcome === 'win'
          ) {
            if (bo5MatchWin) g.bo5Wins += 1;
            if (bo5Sweep) g.bo5Sweeps += 1;
          }

          if (gameId === 'wordScramble') {
            g.hintsUsed = (g.hintsUsed || 0) + hintsUsed;
            if (outcome === 'win') {
              g.currentStreak += 1;
              g.bestStreak = Math.max(g.bestStreak, g.currentStreak);
              if (scrambleScore > g.bestScore) {
                g.bestScore = scrambleScore;
              }
            } else if (outcome === 'loss') {
              g.currentStreak = 0;
            }
          }
        }

        newlyUnlockedBadges = evaluateAchievements(existing);

        return {
          ...prev,
          players: {
            ...prev.players,
            [nick]: existing,
          },
        };
      });

      if (newlyUnlockedBadges.length > 0) {
        setTimeout(() => {
          retroAudio.achievement();
          newlyUnlockedBadges.forEach((badge) => {
            pushToast({
              title: `BADGE UNLOCKED: ${badge.title.toUpperCase()}`,
              message: badge.description,
              accent: badge.accent,
              type: 'achievement',
              duration: 4800,
            });
          });
        }, 250);
      }
    },
    [pushToast]
  );

  const activePlayer = useMemo(() => {
    return state.players[state.activeNickname] || createEmptyPlayer(state.activeNickname);
  }, [state.players, state.activeNickname]);

  const recordedPlayers = useMemo(() => {
    return Object.values(state.players)
      .filter((p) => p && p.totalGames > 0)
      .sort((a, b) => {
        if (b.arcadeScore !== a.arcadeScore) return b.arcadeScore - a.arcadeScore;
        if (b.totalWins !== a.totalWins) return b.totalWins - a.totalWins;
        return b.lastPlayedAt - a.lastPlayedAt;
      });
  }, [state.players]);

  const enterArcade = useCallback(() => {
    try {
      sessionStorage.setItem(SESSION_ENTERED_KEY, '1');
    } catch {
      // Ignore storage errors
    }
    setHasEnteredArcade(true);
  }, []);

  const exitArcade = useCallback(() => {
    try {
      sessionStorage.removeItem(SESSION_ENTERED_KEY);
    } catch {
      // Ignore storage errors
    }
    isLaunchingRef.current = false;
    setLaunchTransition(null);
    setHasEnteredArcade(false);
  }, []);

  const launchGame = useCallback(
    (gameId) => {
      if (isLaunchingRef.current) return; // Prevent simultaneous launch animations
      const game = GAME_BY_ID[gameId];
      if (!game) return;

      if (reducedMotion) {
        retroAudio.gameStart();
        setSkipNextGameLoader(true);
        navigate(game.route);
        return;
      }

      isLaunchingRef.current = true;
      launchCounterRef.current += 1;
      setSkipNextGameLoader(true);
      setLaunchTransition({
        mode: 'enter',
        gameId,
        launchId: launchCounterRef.current,
      });
    },
    [navigate, reducedMotion]
  );

  const exitGameToArcade = useCallback(
    (gameId) => {
      if (isLaunchingRef.current) return;
      if (reducedMotion) {
        retroAudio.click();
        navigate('/games');
        return;
      }

      isLaunchingRef.current = true;
      launchCounterRef.current += 1;
      setLaunchTransition({
        mode: 'exit',
        gameId,
        launchId: launchCounterRef.current,
      });
    },
    [navigate, reducedMotion]
  );

  const clearLaunchTransition = useCallback(() => {
    isLaunchingRef.current = false;
    setLaunchTransition(null);
  }, []);

  const value = {
    hasEnteredArcade,
    enterArcade,
    exitArcade,
    launchTransition,
    launchGame,
    exitGameToArcade,
    clearLaunchTransition,
    skipNextGameLoader,
    setSkipNextGameLoader,
    activeNickname: state.activeNickname,
    soundEnabled: state.soundEnabled,
    bgmEnabled: state.bgmEnabled,
    activePlayer,
    recordedPlayers,
    allPlayerNames: Object.keys(state.players),
    toasts,
    profileModalOpen,
    setProfileModalOpen,
    toggleSound,
    toggleBgm,
    setNickname,
    recordGameResult,
    resetPlayerData,
    pushToast,
    dismissToast,
  };

  return <ArcadeContext.Provider value={value}>{children}</ArcadeContext.Provider>;
}

export function useArcade() {
  const ctx = useContext(ArcadeContext);
  if (!ctx) throw new Error('useArcade must be used within ArcadeProvider');
  return ctx;
}
