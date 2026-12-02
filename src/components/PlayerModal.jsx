import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Award, Flame, Gamepad2, RotateCcw, Trophy, User, X } from 'lucide-react';
import { useArcade } from '../context/ArcadeContext';
import { ACHIEVEMENTS, sanitizeNickname } from '../utils/storage';
import { retroAudio } from '../utils/sound';

export function PlayerModal() {
  const {
    profileModalOpen,
    setProfileModalOpen,
    activeNickname,
    activePlayer,
    allPlayerNames,
    setNickname,
    resetPlayerData,
  } = useArcade();

  const [draftName, setDraftName] = useState(activeNickname);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    setDraftName(activeNickname);
    setConfirmReset(false);
  }, [activeNickname, profileModalOpen]);

  const winRate =
    activePlayer.totalGames > 0
      ? Math.round((activePlayer.totalWins / activePlayer.totalGames) * 100)
      : 0;

  const unlockedSet = new Set(activePlayer.achievements.map((a) => a.id));

  const handleSubmit = (e) => {
    e.preventDefault();
    setNickname(draftName);
    setProfileModalOpen(false);
  };

  return (
    <AnimatePresence>
      {profileModalOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
          onClick={() => setProfileModalOpen(false)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 14 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl arcade-glass border border-[#00F5FF]/40 rounded-xl p-5 sm:p-6 shadow-[0_0_40px_rgba(0,245,255,0.18)] max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-[#00F5FF]/15 border border-[#00F5FF]/50 flex items-center justify-center text-[#00F5FF]">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-pixel text-xs sm:text-sm text-[#00F5FF]">PLAYER PROFILE</h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Stats and badges persist locally in this browser.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  retroAudio.click();
                  setProfileModalOpen(false);
                }}
                className="p-1.5 rounded-lg border border-white/10 text-slate-400 hover:text-white hover:border-white/30"
                aria-label="Close profile modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Nickname Form */}
            <form onSubmit={handleSubmit} className="mt-5">
              <label
                htmlFor="arcade-nickname-input"
                className="block font-pixel text-[10px] text-slate-300 mb-2"
              >
                ARCADE TAG (MAX 16 CHARS)
              </label>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  id="arcade-nickname-input"
                  type="text"
                  maxLength={16}
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  placeholder="PLAYER_1"
                  className="flex-1 bg-[#080A12] border border-[#00F5FF]/40 rounded-lg px-3.5 py-2.5 font-mono-retro text-sm text-[#F1F5F9] uppercase focus:outline-none focus:border-[#00F5FF] focus:shadow-[0_0_14px_rgba(0,245,255,0.28)]"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-lg font-pixel text-[10px] bg-[#00F5FF] text-[#080A12] hover:bg-[#5ff9ff] transition shadow-[0_0_16px_rgba(0,245,255,0.35)]"
                >
                  SAVE TAG
                </button>
              </div>
              <p className="text-[11px] text-slate-400 mt-1.5 font-mono-retro">
                Preview: {sanitizeNickname(draftName)}
              </p>
            </form>

            {/* Quick Switch Existing Local Profiles */}
            {allPlayerNames.length > 0 && (
              <div className="mt-4">
                <p className="text-xs text-slate-400 mb-2">Saved local players:</p>
                <div className="flex flex-wrap gap-2">
                  {allPlayerNames.map((name) => (
                    <button
                      key={name}
                      type="button"
                      onClick={() => {
                        setNickname(name);
                        setDraftName(name);
                      }}
                      className={`px-2.5 py-1 rounded text-xs font-mono-retro border transition ${
                        name === activeNickname
                          ? 'border-[#00F5FF] bg-[#00F5FF]/20 text-[#00F5FF]'
                          : 'border-white/15 bg-[#080A12]/70 text-slate-300 hover:border-white/35'
                      }`}
                    >
                      {name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Player Telemetry Summary */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5">
              <div className="bg-[#080A12]/80 border border-white/10 rounded-lg p-3">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                  <Gamepad2 className="w-3.5 h-3.5 text-[#00F5FF]" />
                  <span>Played</span>
                </div>
                <p className="font-pixel text-sm text-white mt-1.5">{activePlayer.totalGames}</p>
              </div>
              <div className="bg-[#080A12]/80 border border-white/10 rounded-lg p-3">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                  <Trophy className="w-3.5 h-3.5 text-[#39FF14]" />
                  <span>Victories</span>
                </div>
                <p className="font-pixel text-sm text-[#39FF14] mt-1.5">{activePlayer.totalWins}</p>
              </div>
              <div className="bg-[#080A12]/80 border border-white/10 rounded-lg p-3">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                  <Award className="w-3.5 h-3.5 text-[#FF2E93]" />
                  <span>Win Rate</span>
                </div>
                <p className="font-pixel text-sm text-[#FF2E93] mt-1.5">{winRate}%</p>
              </div>
              <div className="bg-[#080A12]/80 border border-white/10 rounded-lg p-3">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                  <Flame className="w-3.5 h-3.5 text-[#A855F7]" />
                  <span>Best Streak</span>
                </div>
                <p className="font-pixel text-sm text-[#A855F7] mt-1.5">
                  {activePlayer.bestWinStreak}
                </p>
              </div>
            </div>

            {/* Achievements Showcase */}
            <div className="mt-6">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-pixel text-[10px] text-slate-200">
                  ACHIEVEMENTS ({activePlayer.achievements.length}/{ACHIEVEMENTS.length})
                </h3>
                <span className="font-mono-retro text-xs text-[#00F5FF]">
                  {activePlayer.arcadeScore} PTS
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {ACHIEVEMENTS.map((badge) => {
                  const unlocked = unlockedSet.has(badge.id);
                  return (
                    <div
                      key={badge.id}
                      className={`rounded-lg border p-3 transition ${
                        unlocked ? 'bg-[#101525]' : 'bg-[#080A12]/50 opacity-50'
                      }`}
                      style={{
                        borderColor: unlocked ? `${badge.accent}65` : 'rgba(255,255,255,0.08)',
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="font-pixel text-[9px]"
                          style={{ color: unlocked ? badge.accent : '#94A3B8' }}
                        >
                          {badge.title}
                        </span>
                        <span
                          className="text-[10px] font-mono-retro px-1.5 py-0.5 rounded"
                          style={{
                            backgroundColor: unlocked ? `${badge.accent}20` : 'rgba(255,255,255,0.05)',
                            color: unlocked ? badge.accent : '#64748B',
                          }}
                        >
                          {unlocked ? 'UNLOCKED' : 'LOCKED'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-1.5 leading-snug">
                        {badge.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Reset Data */}
            {activePlayer.totalGames > 0 && (
              <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between">
                <span className="text-xs text-slate-400">Reset stats for {activeNickname}?</span>
                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => {
                      retroAudio.click();
                      setConfirmReset(true);
                    }}
                    className="inline-flex items-center gap-1.5 text-xs text-rose-400 hover:text-rose-300"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset Profile
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        resetPlayerData(activeNickname);
                        setConfirmReset(false);
                      }}
                      className="px-2.5 py-1 rounded bg-rose-500/20 border border-rose-500/60 text-rose-300 text-xs hover:bg-rose-500/30"
                    >
                      Confirm Clear
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="px-2 py-1 text-xs text-slate-400 hover:text-white"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
