export const RPS_CHOICES = [
  { id: 'rock', label: 'Rock', hotkey: '1', altHotkey: 'r' },
  { id: 'paper', label: 'Paper', hotkey: '2', altHotkey: 'p' },
  { id: 'scissors', label: 'Scissors', hotkey: '3', altHotkey: 's' },
];

const BEATS = {
  rock: 'scissors',
  paper: 'rock',
  scissors: 'paper',
};

const PHRASES = {
  'rock-scissors': 'ROCK CRUSHES SCISSORS',
  'paper-rock': 'PAPER COVERS ROCK',
  'scissors-paper': 'SCISSORS CUT PAPER',
};

export function pickRpsCpuChoice() {
  return RPS_CHOICES[Math.floor(Math.random() * RPS_CHOICES.length)].id;
}

export function resolveRpsRound(player, cpu) {
  if (player === cpu) {
    return {
      outcome: 'draw',
      headline: `BOTH LOCKED ${player.toUpperCase()}`,
    };
  }
  if (BEATS[player] === cpu) {
    return {
      outcome: 'win',
      headline: PHRASES[`${player}-${cpu}`] || 'VICTORY',
    };
  }
  return {
    outcome: 'loss',
    headline: PHRASES[`${cpu}-${player}`] || 'CPU TAKES THE ROUND',
  };
}
