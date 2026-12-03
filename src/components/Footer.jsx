import { Link } from 'react-router-dom';
import { ArrowUp } from 'lucide-react';
import { PixelLogoMark } from './PixelArt';
import { GAMES_META } from '../utils/gamesMeta';
import { useArcade } from '../context/ArcadeContext';
import { retroAudio } from '../utils/sound';
import { useReducedMotion } from '../hooks/useReducedMotion';

export function Footer() {
  const { launchGame } = useArcade();
  const reducedMotion = useReducedMotion();

  const scrollToTop = () => {
    retroAudio.click();
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  return (
    <footer className="relative z-10 border-t border-white/10 bg-[#080A12]/95 mt-16 overflow-hidden">
      <div className="absolute inset-0 footer-pixel-pattern opacity-45 pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
          <div>
            <div className="flex items-center gap-2.5">
              <PixelLogoMark className="w-7 h-7" />
              <span className="font-pixel text-xs text-[#F1F5F9]">PIXEL PLAY</span>
            </div>
            <p className="text-sm text-slate-400 mt-3 max-w-xs leading-relaxed">
              Your arcade. Your rules. Your next high score. Four classic mini-games in a neon
              8-bit universe.
            </p>
          </div>

          <div>
            <h3 className="font-pixel text-[10px] text-[#00F5FF] mb-3">CABINET TITLES</h3>
            <ul className="space-y-2 text-sm">
              {GAMES_META.map((game) => (
                <li key={game.id}>
                  <button
                    type="button"
                    onClick={() => launchGame(game.id)}
                    className="text-slate-400 hover:text-white transition-colors inline-flex items-center gap-2"
                  >
                    <span
                      className="w-2 h-2 inline-block"
                      style={{ backgroundColor: game.accent }}
                    />
                    {game.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-pixel text-[10px] text-[#A855F7] mb-3">ARCADE NAVIGATION</h3>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>
                <Link to="/" onClick={() => retroAudio.click()} className="hover:text-white">
                  Home Dashboard
                </Link>
              </li>
              <li>
                <Link to="/games" onClick={() => retroAudio.click()} className="hover:text-white">
                  All Games
                </Link>
              </li>
              <li>
                <Link
                  to="/leaderboard"
                  onClick={() => retroAudio.click()}
                  className="hover:text-white"
                >
                  Local Leaderboard & Badges
                </Link>
              </li>
              <li>
                <Link to="/about" onClick={() => retroAudio.click()} className="hover:text-white">
                  About & Controls
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div className="flex flex-col sm:flex-row items-center gap-1.5 sm:gap-3 text-center sm:text-left">
            <span className="text-slate-500 font-mono-retro">
              © 2026 PIXEL ARCADE · ALL RECORDS STORED LOCALLY
            </span>
            <span className="hidden sm:inline text-slate-700" aria-hidden="true">
              ·
            </span>
            <span className="text-[#9E9BB8]/80 hover:text-[#E2E0F5] transition-colors duration-200 tracking-wide whitespace-normal">
              Created by Anubhav Choudhary
            </span>
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#00F5FF]/40 bg-[#101525] text-[#00F5FF] hover:bg-[#00F5FF]/15 transition font-mono-retro"
          >
            <ArrowUp className="w-3.5 h-3.5" />
            BACK TO TOP
          </button>
        </div>
      </div>
    </footer>
  );
}
