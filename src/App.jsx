import { useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ArcadeProvider, useArcade } from './context/ArcadeContext';
import { FloatingParticles } from './components/FloatingParticles';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ToastContainer } from './components/ToastContainer';
import { PlayerModal } from './components/PlayerModal';
import { PageTransition } from './components/PageTransition';
import { ArcadeEntrance } from './components/ArcadeEntrance';
import { GameLaunchTransition } from './components/GameLaunchTransition';
import { HomePage } from './pages/HomePage';
import { GamesPage } from './pages/GamesPage';
import { LeaderboardPage } from './pages/LeaderboardPage';
import { AboutPage } from './pages/AboutPage';
import { NumberGuessingGame } from './games/NumberGuessing/NumberGuessingGame';
import { RockPaperScissorsGame } from './games/RockPaperScissors/RockPaperScissorsGame';
import { SnakeWaterGunGame } from './games/SnakeWaterGun/SnakeWaterGunGame';
import { WordScrambleGame } from './games/WordScramble/WordScrambleGame';
import { retroAudio } from './utils/sound';

function AnimatedRoutes() {
  const location = useLocation();

  useEffect(() => {
    retroAudio.transition();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [location.pathname]);

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route
          path="/"
          element={
            <PageTransition>
              <HomePage />
            </PageTransition>
          }
        />
        <Route
          path="/games"
          element={
            <PageTransition>
              <GamesPage />
            </PageTransition>
          }
        />
        <Route
          path="/games/number-guessing"
          element={
            <PageTransition>
              <NumberGuessingGame />
            </PageTransition>
          }
        />
        <Route
          path="/games/rock-paper-scissors"
          element={
            <PageTransition>
              <RockPaperScissorsGame />
            </PageTransition>
          }
        />
        <Route
          path="/games/snake-water-gun"
          element={
            <PageTransition>
              <SnakeWaterGunGame />
            </PageTransition>
          }
        />
        <Route
          path="/games/word-scramble"
          element={
            <PageTransition>
              <WordScrambleGame />
            </PageTransition>
          }
        />
        <Route
          path="/leaderboard"
          element={
            <PageTransition>
              <LeaderboardPage />
            </PageTransition>
          }
        />
        <Route
          path="/about"
          element={
            <PageTransition>
              <AboutPage />
            </PageTransition>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  );
}

function ArcadeShell() {
  const { hasEnteredArcade } = useArcade();

  if (!hasEnteredArcade) {
    return <ArcadeEntrance />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#080A12] text-[#F1F5F9] relative">
      <FloatingParticles />
      <Navbar />
      <main className="flex-1 relative z-10">
        <AnimatedRoutes />
      </main>
      <Footer />
      <PlayerModal />
      <ToastContainer />
      <GameLaunchTransition />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ArcadeProvider>
        <ArcadeShell />
      </ArcadeProvider>
    </BrowserRouter>
  );
}
