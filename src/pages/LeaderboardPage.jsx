import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, Crown, Flame, Gamepad2, Play, Trophy, User } from 'lucide-react';
import { useArcade } from '../context/ArcadeContext';
import { ACHIEVEMENTS, getBestScoreLabel } from '../utils/storage';
import { GAMES_META } from '../utils/gamesMeta';
import { retroAudio } from '../utils/sound';
import { ScoreCounter } from '../components/ScoreCounter';

export function LeaderboardPage() {
  const { activeNickname, activePlayer, recordedPlayers, setProfileModalOpen } = useArcade();
  const [tab, setTab] = useState('overall');

  const winRate =
    activePlayer.totalGames > 0
      ? Math.round((activePlayer.totalWins / activePlayer.totalGames) * 100)
      : 0;
  const unlockedSet = new Set(activePlayer.achievements.map((a) => a.id));

  const sortedForTab = [...recordedPlayers].sort((a, b) => {
    if (tab === 'overall') return b.arcadeScore - a.arcadeScore;
    const ga = a.games[tab];
    const gb = b.games[tab];
    if ((gb?.wins || 0) !== (ga?.wins || 0)) return (gb?.wins || 0) - (ga?.wins || 0);
    if (tab === 'numberGuessing') {
      const ba = ga?.bestAttempts ?? 999;
      const bb = gb?.bestAttempts ?? 999;
      return ba - bb;
    }
    if (tab === 'wordScramble') {
      return (gb?.bestScore || 0) - (ga?.bestScore || 0);
    }
    return (gb?.played || 0) - (ga?.played || 0);
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-mono-retro text-xs text-[#FF2E93] tracking-widest">
            LOCAL CABINET TELEMETRY
          </p>
          <h1 className="font-pixel text-xl sm:text-2xl text-[#F1F5F9] mt-2">
            LEADERBOARD & STATS
          </h1>
          <p className="text-sm text-slate-400 mt-2">
            Rankings are built strictly from real games played in this browser. No synthetic bots.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            retroAudio.click();
            setProfileModalOpen(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#00F5FF]/50 bg-[#00F5FF]/10 text-xs font-mono-retro text-[#00F5FF] hover:bg-[#00F5FF]/20 transition self-start"
        >
          <User className="w-4 h-4" />
          SWITCH / EDIT TAG ({activeNickname})
        </button>
      </div>

      {/* Active Player Overview */}
      <section className="arcade-glass rounded-xl border border-[#00F5FF]/35 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <h2 className="font-pixel text-xs text-[#00F5FF]">
            ACTIVE PLAYER SUMMARY · {activeNickname}
          </h2>
          <span className="font-mono-retro text-xs text-[#39FF14]">
            SCORE: <ScoreCounter value={activePlayer.arcadeScore} /> PTS
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-[#080A12]/80 border border-white/10 rounded-lg p-4">
            <p className="text-xs font-mono-retro text-slate-400 flex items-center gap-1.5">
              <Gamepad2 className="w-4 h-4 text-[#00F5FF]" /> TOTAL PLAYED
            </p>
            <p className="font-pixel text-lg text-white mt-2">
              <ScoreCounter value={activePlayer.totalGames} />
            </p>
          </div>
          <div className="bg-[#080A12]/80 border border-white/10 rounded-lg p-4">
            <p className="text-xs font-mono-retro text-slate-400 flex items-center gap-1.5">
              <Trophy className="w-4 h-4 text-[#39FF14]" /> VICTORIES
            </p>
            <p className="font-pixel text-lg text-[#39FF14] mt-2">
              <ScoreCounter value={activePlayer.totalWins} />
            </p>
          </div>
          <div className="bg-[#080A12]/80 border border-white/10 rounded-lg p-4">
            <p className="text-xs font-mono-retro text-slate-400 flex items-center gap-1.5">
              <Award className="w-4 h-4 text-[#FF2E93]" /> WIN PERCENTAGE
            </p>
            <p className="font-pixel text-lg text-[#FF2E93] mt-2">{winRate}%</p>
          </div>
          <div className="bg-[#080A12]/80 border border-white/10 rounded-lg p-4">
            <p className="text-xs font-mono-retro text-slate-400 flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-[#A855F7]" /> BEST STREAK
            </p>
            <p className="font-pixel text-lg text-[#A855F7] mt-2">
              <ScoreCounter value={activePlayer.bestWinStreak} />
            </p>
          </div>
        </div>

        {/* Per-game breakdown */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-5">
          {GAMES_META.map((game) => {
            const gStats = activePlayer.games[game.id];
            return (
              <div
                key={game.id}
                className="bg-[#080A12]/70 border rounded-lg p-3.5"
                style={{ borderColor: `${game.accent}40` }}
              >
                <p className="font-pixel text-[10px]" style={{ color: game.accent }}>
                  {game.shortTitle}
                </p>
                <div className="mt-2.5 space-y-1 text-xs font-mono-retro text-slate-300">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Played</span>
                    <span>{gStats?.played || 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Wins</span>
                    <span className="text-[#39FF14]">{gStats?.wins || 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Best</span>
                    <span style={{ color: game.accent }}>
                      {getBestScoreLabel(game.id, gStats)}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Local Leaderboard Table */}
      <section className="arcade-glass rounded-xl border border-white/15 p-5 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-2.5">
            <Crown className="w-5 h-5 text-[#A855F7]" />
            <h2 className="font-pixel text-xs sm:text-sm text-[#F1F5F9]">
              LOCAL CABINET RANKINGS
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                retroAudio.click();
                setTab('overall');
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono-retro border transition ${
                tab === 'overall'
                  ? 'border-[#00F5FF] bg-[#00F5FF]/15 text-[#00F5FF]'
                  : 'border-white/10 bg-[#080A12] text-slate-400 hover:text-white'
              }`}
            >
              OVERALL
            </button>
            {GAMES_META.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => {
                  retroAudio.click();
                  setTab(g.id);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono-retro border transition ${
                  tab === g.id
                    ? 'bg-[#101525] text-white'
                    : 'border-white/10 bg-[#080A12] text-slate-400 hover:text-white'
                }`}
                style={
                  tab === g.id
                    ? { borderColor: g.accent, color: g.accent }
                    : undefined
                }
              >
                {g.shortTitle}
              </button>
            ))}
          </div>
        </div>

        {sortedForTab.length === 0 ? (
          <div className="rounded-xl border border-dashed border-white/15 bg-[#080A12]/60 py-12 px-6 text-center">
            <Trophy className="w-10 h-10 text-slate-500 mx-auto mb-3" />
            <h3 className="font-pixel text-xs text-slate-200">NO ARCADE RECORDS YET</h3>
            <p className="text-sm text-slate-400 mt-2 max-w-md mx-auto">
              Complete any match in Number Guessing, Rock Paper Scissors, Snake Water Gun, or Word
              Scramble to claim the #1 local cabinet rank.
            </p>
            <Link
              to="/games"
              onClick={() => retroAudio.click()}
              className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg font-pixel text-[10px] bg-[#00F5FF] text-[#080A12] hover:bg-[#66f9ff] transition"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              PLAY FIRST GAME
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10 text-[11px] font-mono-retro text-slate-400">
                  <th className="py-3 px-3">RANK</th>
                  <th className="py-3 px-3">PLAYER</th>
                  <th className="py-3 px-3">PLAYED</th>
                  <th className="py-3 px-3">WINS</th>
                  <th className="py-3 px-3">WIN %</th>
                  <th className="py-3 px-3">
                    {tab === 'overall' ? 'ARCADE PTS' : 'BEST RECORD'}
                  </th>
                  <th className="py-3 px-3">BADGES</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-sm font-mono-retro">
                {sortedForTab.map((player, idx) => {
                  const isCurrent = player.nickname === activeNickname;
                  const pGames =
                    tab === 'overall' ? player.totalGames : player.games[tab]?.played || 0;
                  const pWins =
                    tab === 'overall' ? player.totalWins : player.games[tab]?.wins || 0;
                  const pWinRate = pGames > 0 ? Math.round((pWins / pGames) * 100) : 0;

                  return (
                    <tr
                      key={player.nickname}
                      className={isCurrent ? 'bg-[#00F5FF]/8' : 'hover:bg-white/[0.02]'}
                    >
                      <td className="py-3 px-3 font-pixel text-xs text-[#00F5FF]">#{idx + 1}</td>
                      <td className="py-3 px-3">
                        <span className="text-white font-semibold">{player.nickname}</span>
                        {isCurrent && (
                          <span className="ml-2 text-[10px] px-1.5 py-0.5 rounded bg-[#00F5FF]/20 text-[#00F5FF]">
                            YOU
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-slate-300">{pGames}</td>
                      <td className="py-3 px-3 text-[#39FF14]">{pWins}</td>
                      <td className="py-3 px-3 text-[#FF2E93]">{pWinRate}%</td>
                      <td className="py-3 px-3 text-slate-100">
                        {tab === 'overall'
                          ? `${player.arcadeScore} PTS`
                          : getBestScoreLabel(tab, player.games[tab])}
                      </td>
                      <td className="py-3 px-3 text-[#A855F7]">
                        {player.achievements.length}/{ACHIEVEMENTS.length}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Achievement Badges Grid */}
      <section className="arcade-glass rounded-xl border border-white/15 p-5 sm:p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-pixel text-xs sm:text-sm text-[#F1F5F9]">
            ACHIEVEMENT BADGES ({activePlayer.achievements.length}/{ACHIEVEMENTS.length})
          </h2>
          <span className="text-xs font-mono-retro text-slate-400">PLAYER: {activeNickname}</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {ACHIEVEMENTS.map((badge) => {
            const unlocked = unlockedSet.has(badge.id);
            return (
              <div
                key={badge.id}
                className={`rounded-xl border p-4 transition ${
                  unlocked ? 'bg-[#101525]' : 'bg-[#080A12]/55 opacity-55'
                }`}
                style={{
                  borderColor: unlocked ? `${badge.accent}70` : 'rgba(255,255,255,0.08)',
                  boxShadow: unlocked ? `0 0 18px ${badge.accent}18` : 'none',
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="font-pixel text-[10px]"
                    style={{ color: unlocked ? badge.accent : '#94A3B8' }}
                  >
                    {badge.title}
                  </span>
                  <span
                    className="text-[10px] font-mono-retro px-2 py-0.5 rounded"
                    style={{
                      backgroundColor: unlocked ? `${badge.accent}20` : 'rgba(255,255,255,0.05)',
                      color: unlocked ? badge.accent : '#64748B',
                    }}
                  >
                    {unlocked ? 'UNLOCKED' : 'LOCKED'}
                  </span>
                </div>
                <p className="text-xs text-slate-300 mt-2 leading-relaxed">{badge.description}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
