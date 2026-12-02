import { useEffect, useState } from 'react';
import { ArrowLeft, HelpCircle, Trophy } from 'lucide-react';
import { GAME_BY_ID } from '../utils/gamesMeta';
import { useArcade } from '../context/ArcadeContext';
import { getBestScoreLabel } from '../utils/storage';
import { retroAudio } from '../utils/sound';
import { ArcadeLoader } from './ArcadeLoader';
import { GamePixelIcon } from './PixelArt';
import { useReducedMotion } from '../hooks/useReducedMotion';

export function GameShell({ gameId, children }) {
  const game = GAME_BY_ID[gameId];
  const {
    activePlayer,
    activeNickname,
    setProfileModalOpen,
    exitGameToArcade,
    skipNextGameLoader,
    setSkipNextGameLoader,
  } = useArcade();
  const reducedMotion = useReducedMotion();

  const [loading, setLoading] = useState(() => !reducedMotion && !skipNextGameLoader);
  const [showRules, setShowRules] = useState(false);

  useEffect(() => {
    if (skipNextGameLoader) {
      setLoading(false);
      setSkipNextGameLoader(false);
      return undefined;
    }
    if (reducedMotion) {
      setLoading(false);
      return undefined;
    }
    setLoading(true);
    const timer = setTimeout(() => setLoading(false), 320);
    return () => clearTimeout(timer);
  }, [gameId, reducedMotion, skipNextGameLoader, setSkipNextGameLoader]);

  const gameStats = activePlayer.games[gameId];
  const bestLabel = getBestScoreLabel(gameId, gameStats);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
      {/* Top Breadcrumb + Cabinet Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <button
          type="button"
          onClick={() => exitGameToArcade(gameId)}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg border border-[#FF2E93]/45 bg-[#101525] text-xs font-mono-retro text-[#FF2E93] hover:bg-[#FF2E93] hover:text-[#080A12] transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          EXIT TO ARCADE
        </button>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              retroAudio.click();
              setProfileModalOpen(true);
            }}
            className="px-3 py-1.5 rounded-lg border border-white/15 bg-[#101525] text-xs font-mono-retro text-slate-300 hover:border-white/35"
          >
            PLAYER: <span style={{ color: game.accent }}>{activeNickname}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              retroAudio.click();
              setShowRules((r) => !r);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-mono-retro transition"
            style={{
              borderColor: `${game.accent}60`,
              color: game.accent,
              backgroundColor: `${game.accent}12`,
            }}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            {showRules ? 'HIDE RULES' : 'RULES'}
          </button>
        </div>
      </div>

      {/* Cabinet Banner */}
      <div
        className="arcade-glass rounded-xl border p-4 sm:p-5 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        style={{
          borderColor: `${game.accent}55`,
          boxShadow: `0 0 28px ${game.accent}18`,
        }}
      >
        <div className="flex items-center gap-4">
          <div
            className="p-2.5 rounded-xl border bg-[#080A12]/80 shrink-0"
            style={{ borderColor: `${game.accent}50` }}
          >
            <GamePixelIcon gameId={gameId} className="w-10 h-10" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-pixel text-sm sm:text-base" style={{ color: game.accent }}>
                {game.title.toUpperCase()}
              </h1>
              <span
                className="text-[10px] font-mono-retro px-2 py-0.5 rounded border"
                style={{
                  borderColor: `${game.accent}50`,
                  color: game.accent,
                  backgroundColor: `${game.accent}12`,
                }}
              >
                {game.difficulty}
              </span>
            </div>
            <p className="text-sm text-slate-300 mt-1">{game.tagline}</p>
          </div>
        </div>

        <div className="flex items-center gap-4 sm:text-right border-t sm:border-t-0 pt-3 sm:pt-0 border-white/10">
          <div>
            <p className="text-[11px] font-mono-retro text-slate-400">PLAYED / WINS</p>
            <p className="font-pixel text-xs text-white mt-1">
              {gameStats?.played || 0} / {gameStats?.wins || 0}
            </p>
          </div>
          <div className="pl-4 border-l border-white/10">
            <p className="text-[11px] font-mono-retro text-slate-400 inline-flex items-center gap-1">
              <Trophy className="w-3 h-3" style={{ color: game.accent }} />
              BEST
            </p>
            <p className="font-pixel text-xs mt-1" style={{ color: game.accent }}>
              {bestLabel}
            </p>
          </div>
        </div>
      </div>

      {/* Collapsible Rules Panel */}
      {showRules && (
        <div
          className="arcade-glass rounded-xl border p-4 mb-6"
          style={{ borderColor: `${game.accent}45` }}
        >
          <p className="font-pixel text-[10px] mb-2.5" style={{ color: game.accent }}>
            HOW TO PLAY · {game.controlsHint.toUpperCase()}
          </p>
          <ul className="space-y-1.5 text-sm text-slate-300">
            {game.rules.map((rule, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span style={{ color: game.accent }}>▸</span>
                <span>{rule}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Main Game Stage */}
      {loading ? (
        <div
          className="arcade-glass rounded-xl border min-h-[380px] flex items-center justify-center"
          style={{ borderColor: `${game.accent}40` }}
        >
          <ArcadeLoader accent={game.accent} label={`BOOTING ${game.shortTitle}...`} />
        </div>
      ) : (
        children
      )}
    </div>
  );
}
