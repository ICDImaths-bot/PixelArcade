import { GameShell } from '../../components/GameShell';
import { DuelArena } from '../../components/DuelArena';
import { pickSwgCpuChoice, resolveSwgRound, SWG_CHOICES } from './logic';

export function SnakeWaterGunGame() {
  return (
    <GameShell gameId="snakeWaterGun">
      <DuelArena
        gameId="snakeWaterGun"
        accent="#A855F7"
        choices={SWG_CHOICES}
        pickCpuChoice={pickSwgCpuChoice}
        resolveRound={resolveSwgRound}
        rulesSummary="SNAKE > WATER > GUN"
      />
    </GameShell>
  );
}
