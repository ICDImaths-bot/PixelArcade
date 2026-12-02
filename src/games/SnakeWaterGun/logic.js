export const SWG_CHOICES = [
  { id: 'snake', label: 'Snake', hotkey: '1', altHotkey: 's' },
  { id: 'water', label: 'Water', hotkey: '2', altHotkey: 'w' },
  { id: 'gun', label: 'Gun', hotkey: '3', altHotkey: 'g' },
];

const BEATS = {
  snake: 'water',
  water: 'gun',
  gun: 'snake',
};

const PHRASES = {
  'snake-water': 'SNAKE DRINKS WATER',
  'water-gun': 'WATER DOUSES GUN',
  'gun-snake': 'GUN SHOOTS SNAKE',
};

export function pickSwgCpuChoice() {
  return SWG_CHOICES[Math.floor(Math.random() * SWG_CHOICES.length)].id;
}

export function resolveSwgRound(player, cpu) {
  if (player === cpu) {
    return {
      outcome: 'draw',
      headline: `BOTH PICKED ${player.toUpperCase()}`,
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
