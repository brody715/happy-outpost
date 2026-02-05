import { RESPAWN_DELAY_MS } from '../shared/constants';
import { Player } from '../entities/Player';
import { Outpost } from '../entities/Outpost';
import { Enemy } from '../entities/Enemy';

export class RespawnSystem {
  respawnDelayMs: number;
  alivePlayerCount: number;

  constructor() {
    this.respawnDelayMs = RESPAWN_DELAY_MS;
    this.alivePlayerCount = 0;
  }

  update(
    dtMs: number,
    players: Player[],
    outpost: Outpost,
    _enemyDestroyCallback: (enemy: Enemy) => void,
    resetCallback: () => void
  ): { aliveCount: number; anyPlayerDead: boolean } {
    let anyPlayerDead = false;

    for (const player of players) {
      if (!player.isAlive) {
        anyPlayerDead = true;
        player.respawnRemainingMs = Math.max(0, player.respawnRemainingMs - dtMs);

        if (player.respawnRemainingMs <= 0) {
          // Respawn at outpost
          player.respawn(outpost.respawnPoint);
        }
      }
    }

    // Count alive players
    this.alivePlayerCount = players.filter(p => p.isAlive).length;

    // Check for total wipeout
    if (this.alivePlayerCount === 0 && players.length > 0) {
      // All players dead - reset chunk
      resetCallback();
    }

    return {
      aliveCount: this.alivePlayerCount,
      anyPlayerDead
    };
  }

  reset(): void {
    this.alivePlayerCount = 0;
  }
}
