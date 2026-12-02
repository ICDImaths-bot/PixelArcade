import { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { LogOut, Menu, Music, Trophy, User, Volume2, VolumeX, X } from 'lucide-react';
import { useArcade } from '../context/ArcadeContext';
import { PixelLogoMark } from './PixelArt';
import { retroAudio } from '../utils/sound';

const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/games', label: 'Games' },
  { to: '/leaderboard', label: 'Leaderboard' },
  { to: '/about', label: 'About' },
];

export function Navbar() {
  const navigate = useNavigate();
  const {
    activeNickname,
    activePlayer,
    soundEnabled,
    bgmEnabled,
    toggleSound,
    toggleBgm,
    setProfileModalOpen,
    exitArcade,
  } = useArcade();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleExitArcade = () => {
    retroAudio.click();
    setMobileOpen(false);
    navigate('/');
    exitArcade();
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#080A12]/85 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Brand Logo */}
        <Link
          to="/"
          onClick={() => retroAudio.click()}
          className="flex items-center gap-2.5 group shrink-0"
        >
          <PixelLogoMark className="w-8 h-8 transition-transform group-hover:scale-105" />
          <div className="flex flex-col">
            <span className="font-pixel text-xs sm:text-sm text-[#F1F5F9] group-hover:text-[#00F5FF] transition-colors">
              PIXEL PLAY
            </span>
            <span className="text-[10px] font-mono-retro text-[#00F5FF]/75 tracking-widest hidden sm:block">
              ARCADE OS v2.0
            </span>
          </div>
        </Link>

        {/* Desktop Links */}
        <nav className="hidden md:flex items-center gap-1" aria-label="Primary Navigation">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => retroAudio.click()}
              className={({ isActive }) =>
                `px-3.5 py-2 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? 'text-[#00F5FF] bg-[#00F5FF]/10 border border-[#00F5FF]/40 shadow-[0_0_12px_rgba(0,245,255,0.18)]'
                    : 'text-slate-300 hover:text-white hover:bg-white/5 border border-transparent'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Controls: BGM + SFX + Player Profile */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleBgm}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-mono-retro transition-all ${
              bgmEnabled
                ? 'border-[#A855F7]/70 bg-[#A855F7]/15 text-[#A855F7] shadow-[0_0_12px_rgba(168,85,247,0.25)]'
                : 'border-white/15 bg-[#101525] text-slate-400 hover:text-white hover:border-white/30'
            }`}
            aria-label={bgmEnabled ? 'Mute background music' : 'Play 8-bit background music'}
            title={bgmEnabled ? '8-Bit BGM: ON' : '8-Bit BGM: OFF'}
          >
            <Music className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">{bgmEnabled ? 'BGM ON' : 'BGM OFF'}</span>
          </button>

          <button
            type="button"
            onClick={toggleSound}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-mono-retro transition-all ${
              soundEnabled
                ? 'border-[#39FF14]/60 bg-[#39FF14]/10 text-[#39FF14] shadow-[0_0_12px_rgba(57,255,20,0.2)]'
                : 'border-white/15 bg-[#101525] text-slate-400 hover:text-white hover:border-white/30'
            }`}
            aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            title={soundEnabled ? 'Sound FX: ON' : 'Sound FX: OFF'}
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{soundEnabled ? 'SFX ON' : 'SFX OFF'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              retroAudio.click();
              setProfileModalOpen(true);
            }}
            className="inline-flex items-center gap-2 px-2.5 sm:px-3 py-1.5 rounded-lg border border-[#A855F7]/50 bg-[#101525] hover:border-[#00F5FF] hover:shadow-[0_0_14px_rgba(0,245,255,0.25)] transition-all"
            aria-label="Open player profile"
          >
            <User className="w-4 h-4 text-[#00F5FF]" />
            <span className="font-mono-retro text-xs text-[#F1F5F9] max-w-[88px] truncate">
              {activeNickname}
            </span>
            <span className="hidden sm:inline-flex items-center gap-1 pl-1.5 border-l border-white/15 text-[11px] font-mono-retro text-[#39FF14]">
              <Trophy className="w-3 h-3" />
              {activePlayer.totalWins}
            </span>
          </button>

          <button
            type="button"
            onClick={handleExitArcade}
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#FF2E93]/45 bg-[#FF2E93]/10 text-[#FF2E93] hover:bg-[#FF2E93] hover:text-[#080A12] text-xs font-mono-retro transition-all"
            title="Return to PIXEL ARCADE entrance screen"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">EXIT ARCADE</span>
          </button>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => {
              retroAudio.click();
              setMobileOpen((v) => !v);
            }}
            className="md:hidden p-2 rounded-lg border border-white/15 bg-[#101525] text-slate-300 hover:text-white"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="md:hidden border-t border-white/10 bg-[#080A12]/95 px-4 py-3 space-y-1.5">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => {
                retroAudio.click();
                setMobileOpen(false);
              }}
              className={({ isActive }) =>
                `block px-3.5 py-2.5 rounded-lg text-sm font-medium transition ${
                  isActive
                    ? 'text-[#00F5FF] bg-[#00F5FF]/10 border border-[#00F5FF]/40'
                    : 'text-slate-300 hover:bg-white/5'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
          <button
            type="button"
            onClick={handleExitArcade}
            className="w-full text-left px-3.5 py-2.5 rounded-lg text-sm font-mono-retro text-[#FF2E93] hover:bg-[#FF2E93]/10 flex items-center gap-2"
          >
            <LogOut className="w-4 h-4" />
            EXIT ARCADE
          </button>
        </div>
      )}
    </header>
  );
}
