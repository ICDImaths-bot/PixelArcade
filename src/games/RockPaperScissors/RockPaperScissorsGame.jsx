import { GameShell } from '../../components/GameShell';
import { DuelArena } from '../../components/DuelArena';
import { pickRpsCpuChoice, resolveRpsRound, RPS_CHOICES } from './logic';

export function RockPaperScissorsGame() {
  return (
    <GameShell gameId="rockPaperScissors">
      <DuelArena
        gameId="rockPaperScissors"
        accent="#FF2E93"
        choices={RPS_CHOICES}
        pickCpuChoice={pickRpsCpuChoice}
        resolveRound={resolveRpsRound}
        rulesSummary="ROCK > SCISSORS > PAPER"
      />
    </GameShell>
  );
}
