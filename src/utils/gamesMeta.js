export const GAMES_META = [
  {
    id: 'numberGuessing',
    slug: 'number-guessing',
    route: '/games/number-guessing',
    title: 'Number Guessing',
    shortTitle: 'NUM GUESS',
    tagline: 'Crack the 1–100 cyber vault code.',
    description:
      'Decode the hidden target between 1 and 100 using hot/cold feedback. Switch to Challenge Mode for a 7-attempt limit.',
    difficulty: 'Easy / Medium',
    accent: '#00F5FF',
    accentName: 'cyan',
    badgeClass: 'text-[#00F5FF] border-[#00F5FF]/40 bg-[#00F5FF]/10',
    glowClass: 'hover:border-[#00F5FF]/80 hover:shadow-[0_0_28px_rgba(0,245,255,0.22)]',
    buttonClass:
      'bg-[#00F5FF]/15 text-[#00F5FF] border-[#00F5FF]/60 hover:bg-[#00F5FF] hover:text-[#080A12] hover:shadow-[0_0_20px_rgba(0,245,255,0.5)]',
    controlsHint: 'Number input + Enter key',
    rules: [
      'System picks a secret integer from 1 to 100.',
      'Receive instant TOO HIGH or TOO LOW telemetry after each guess.',
      'Challenge Mode caps your run at 7 attempts for bonus arcade points.',
    ],
  },
  {
    id: 'rockPaperScissors',
    slug: 'rock-paper-scissors',
    route: '/games/rock-paper-scissors',
    title: 'Rock Paper Scissors',
    shortTitle: 'R · P · S',
    tagline: 'Classic duel vs the Neon CPU.',
    description:
      'Face off against the arcade AI in rapid rounds or intense Best-of-5 matches with live countdown reveals.',
    difficulty: 'Arcade Classic',
    accent: '#FF2E93',
    accentName: 'pink',
    badgeClass: 'text-[#FF2E93] border-[#FF2E93]/40 bg-[#FF2E93]/10',
    glowClass: 'hover:border-[#FF2E93]/80 hover:shadow-[0_0_28px_rgba(255,46,147,0.22)]',
    buttonClass:
      'bg-[#FF2E93]/15 text-[#FF2E93] border-[#FF2E93]/60 hover:bg-[#FF2E93] hover:text-[#080A12] hover:shadow-[0_0_20px_rgba(255,46,147,0.5)]',
    controlsHint: 'Click or keys 1, 2, 3',
    rules: [
      'Rock crushes Scissors, Scissors cut Paper, Paper covers Rock.',
      'Play Free Mode for endless rounds or Best-of-5 (first to 3 wins).',
      'Watch the countdown lock-in before the CPU reveals its move.',
    ],
  },
  {
    id: 'snakeWaterGun',
    slug: 'snake-water-gun',
    route: '/games/snake-water-gun',
    title: 'Snake Water Gun',
    shortTitle: 'S · W · G',
    tagline: 'The iconic Indian tactical showdown.',
    description:
      'Outsmart the CPU in the beloved Snake-Water-Gun triangle duel with animated battle outcomes and Best-of-5 mode.',
    difficulty: 'Arcade Tactical',
    accent: '#A855F7',
    accentName: 'purple',
    badgeClass: 'text-[#A855F7] border-[#A855F7]/40 bg-[#A855F7]/10',
    glowClass: 'hover:border-[#A855F7]/80 hover:shadow-[0_0_28px_rgba(168,85,247,0.22)]',
    buttonClass:
      'bg-[#A855F7]/15 text-[#A855F7] border-[#A855F7]/60 hover:bg-[#A855F7] hover:text-[#080A12] hover:shadow-[0_0_20px_rgba(168,85,247,0.5)]',
    controlsHint: 'Click or keys S, W, G',
    rules: [
      'Snake drinks Water (Snake wins).',
      'Water douses Gun (Water wins).',
      'Gun shoots Snake (Gun wins).',
    ],
  },
  {
    id: 'wordScramble',
    slug: 'word-scramble',
    route: '/games/word-scramble',
    title: 'Word Scramble',
    shortTitle: 'SCRAMBLE',
    tagline: 'Unscramble your mind.',
    description:
      'Decode jumbled neon letter tiles across Easy, Medium, and Hard tiers with progressive two-stage hints and streak multipliers.',
    difficulty: 'Easy · Med · Hard',
    accent: '#39FF14',
    accentName: 'green',
    badgeClass: 'text-[#39FF14] border-[#39FF14]/40 bg-[#39FF14]/10',
    glowClass: 'hover:border-[#39FF14]/80 hover:shadow-[0_0_28px_rgba(57,255,20,0.22)]',
    buttonClass:
      'bg-[#39FF14]/15 text-[#39FF14] border-[#39FF14]/60 hover:bg-[#39FF14] hover:text-[#080A12] hover:shadow-[0_0_20px_rgba(57,255,20,0.5)]',
    controlsHint: 'Type answer + Enter / Hint',
    rules: [
      'Choose Easy (4–5), Medium (6–7), or Hard (8–10) letter words.',
      'Reveal up to 2 progressive hints per word (reduces points awarded).',
      'Use Shuffle to re-jiggle tiles or Skip to jump to a fresh word.',
    ],
  },
];

export const GAME_BY_ID = Object.fromEntries(GAMES_META.map((g) => [g.id, g]));
