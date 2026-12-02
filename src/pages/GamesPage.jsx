import { useState } from 'react';
import { Gamepad2, Shuffle } from 'lucide-react';
import { GAMES_META } from '../utils/gamesMeta';
import { GameCard } from '../components/GameCard';
import { useArcade } from '../context/ArcadeContext';
import { retroAudio } from '../utils/sound';

const FILTERS = [
  { id: 'all', label: 'ALL CABINETS (4)' },
  { id: 'duel', label: 'CPU DUELS' },
  { id: 'puzzle', label: 'LOGIC & WORDS' },
];

export function GamesPage() {
  const [filter, setFilter] = useState('all');
  const { launchGame } = useArcade();

  const filteredGames = GAMES_META.filter((g) => {
    if (filter === 'duel') return g.id === 'rockPaperScissors' || g.id === 'snakeWaterGun';
    if (filter === 'puzzle') return g.id === 'numberGuessing' || g.id === 'wordScramble';
    return true;
  });

  const handleRandomPlay = () => {
    const pick = GAMES_META[Math.floor(Math.random() * GAMES_META.length)];
    launchGame(pick.id);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-mono-retro text-[#00F5FF] mb-2">
            <Gamepad2 className="w-4 h-4" />
            <span>ARCADE FLOOR</span>
          </div>
          <h1 className="font-pixel text-xl sm:text-2xl text-[#F1F5F9]">CHOOSE YOUR GAME</h1>
          <p className="text-sm text-slate-400 mt-2 max-w-xl">
            Every cabinet tracks wins, streaks, and personal bests directly under your player tag.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => {
                retroAudio.click();
                setFilter(f.id);
              }}
              className={`px-3 py-2 rounded-lg text-xs font-mono-retro border transition ${
                filter === f.id
                  ? 'border-[#00F5FF] bg-[#00F5FF]/15 text-[#00F5FF]'
                  : 'border-white/15 bg-[#101525] text-slate-300 hover:border-white/35'
              }`}
            >
              {f.label}
            </button>
          ))}

          <button
            type="button"
            onClick={handleRandomPlay}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-mono-retro border border-[#FF2E93]/60 bg-[#FF2E93]/15 text-[#FF2E93] hover:bg-[#FF2E93] hover:text-[#080A12] transition"
          >
            <Shuffle className="w-3.5 h-3.5" />
            SURPRISE ME
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {filteredGames.map((game, index) => (
          <GameCard key={game.id} game={game} index={index} />
        ))}
      </div>
    </div>
  );
}
