import { ArrowRight, Play, Trophy } from 'lucide-react';
import { useArcade } from '../context/ArcadeContext';
import { getBestScoreLabel } from '../utils/storage';
import { retroAudio } from '../utils/sound';
import { GamePixelIcon } from './PixelArt';

export function GameCard({ game, index = 0 }) {
  const { activePlayer, launchGame } = useArcade();
  const stats = activePlayer.games[game.id];
  const bestLabel = getBestScoreLabel(game.id, stats);

  const handleLaunch = () => {
    launchGame(game.id);
  };

  return (
    <article
      onClick={handleLaunch}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleLaunch();
        }
      }}
      className={`card-3d arcade-glass rounded-xl border border-white/12 p-5 sm:p-6 flex flex-col justify-between relative overflow-hidden group cursor-pointer ${game.glowClass}`}
      style={{
        animationDelay: `${index * 60}ms`,
      }}
      onMouseEnter={() => retroAudio.hover()}
      aria-label={`Play ${game.title}`}
    >
      {/* Animated Top Neon Border */}
      <div
        className="absolute top-0 inset-x-0 h-[3px] opacity-80 group-hover:opacity-100 transition-opacity"
        style={{
          backgroundColor: game.accent,
          boxShadow: `0 0 14px ${game.accent}`,
        }}
      />

      <div>
        <div className="flex items-start justify-between gap-3">
          <div
            className="p-2.5 rounded-xl border bg-[#080A12]/90 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3"
            style={{ borderColor: `${game.accent}45` }}
          >
            <GamePixelIcon gameId={game.id} className="w-11 h-11" />
          </div>

          <span
            className={`text-[10px] font-mono-retro px-2.5 py-1 rounded-full border ${game.badgeClass}`}
          >
            {game.difficulty}
          </span>
        </div>

        <h3
          className="font-pixel text-xs sm:text-sm mt-5 leading-relaxed"
          style={{ color: game.accent }}
        >
          {game.title.toUpperCase()}
        </h3>

        <p className="text-sm text-slate-300 mt-2.5 leading-relaxed">{game.description}</p>

        {/* Additional info revealed cleanly on hover */}
        <p className="text-[11px] font-mono-retro text-slate-400 mt-2.5 opacity-75 group-hover:opacity-100 transition-opacity">
          ▸ {game.controlsHint}
        </p>
      </div>

      <div className="mt-5 pt-4 border-t border-white/10">
        <div className="flex items-center justify-between text-xs font-mono-retro text-slate-400 mb-4">
          <span className="inline-flex items-center gap-1.5">
            <Trophy className="w-3.5 h-3.5" style={{ color: game.accent }} />
            BEST: <strong className="text-[#F1F5F9]">{bestLabel}</strong>
          </span>
          <span>{stats?.played || 0} PLAYED</span>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleLaunch();
          }}
          className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border font-pixel text-[10px] transition-all ${game.buttonClass}`}
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          PLAY NOW
          <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
        </button>
      </div>
    </article>
  );
}
