import { NetMsg, ClientInputMsg, PlaceTurretMsg, StateSnapshotMsg, SpawnEnemyMsg, DespawnEnemyMsg, WaveUpdateMsg, OutpostUpdateMsg, PlayerHpMsg, PlayerDeathMsg, PlayerRespawnMsg, ChunkResetMsg } from '../shared/types';

// Message type guards
export function isClientInputMsg(msg: NetMsg): msg is ClientInputMsg {
  return msg.type === 'client_input';
}

export function isPlaceTurretMsg(msg: NetMsg): msg is PlaceTurretMsg {
  return msg.type === 'place_turret';
}

export function isStateSnapshotMsg(msg: NetMsg): msg is StateSnapshotMsg {
  return msg.type === 'state_snapshot';
}

export function isSpawnEnemyMsg(msg: NetMsg): msg is SpawnEnemyMsg {
  return msg.type === 'spawn_enemy';
}

export function isDespawnEnemyMsg(msg: NetMsg): msg is DespawnEnemyMsg {
  return msg.type === 'despawn_enemy';
}

export function isWaveUpdateMsg(msg: NetMsg): msg is WaveUpdateMsg {
  return msg.type === 'wave_update';
}

export function isOutpostUpdateMsg(msg: NetMsg): msg is OutpostUpdateMsg {
  return msg.type === 'outpost_update';
}

export function isPlayerHpMsg(msg: NetMsg): msg is PlayerHpMsg {
  return msg.type === 'player_hp';
}

export function isPlayerDeathMsg(msg: NetMsg): msg is PlayerDeathMsg {
  return msg.type === 'player_death';
}

export function isPlayerRespawnMsg(msg: NetMsg): msg is PlayerRespawnMsg {
  return msg.type === 'player_respawn';
}

export function isChunkResetMsg(msg: NetMsg): msg is ChunkResetMsg {
  return msg.type === 'chunk_reset';
}

// Message creators
export function createClientInputMsg(playerId: string, seq: number, moveX: number, moveY: number): ClientInputMsg {
  return {
    type: 'client_input',
    playerId,
    seq,
    moveX,
    moveY
  };
}

export function createPlaceTurretMsg(playerId: string, x: number, y: number): PlaceTurretMsg {
  return {
    type: 'place_turret',
    playerId,
    x,
    y
  };
}

export function createStateSnapshotMsg(
  tick: number,
  players: { id: string; x: number; y: number; hp: number; maxHp: number; isAlive: boolean; respawnRemainingMs: number }[],
  enemies: { id: string; x: number; y: number; hp: number }[],
  projectiles: { id: string; x: number; y: number; vx: number; vy: number; ownerType: 'player' | 'turret' | 'pet'; ownerId: string }[]
): StateSnapshotMsg {
  return {
    type: 'state_snapshot',
    tick,
    players,
    enemies,
    projectiles
  };
}

export function createSpawnEnemyMsg(enemyId: string, x: number, y: number): SpawnEnemyMsg {
  return {
    type: 'spawn_enemy',
    enemyId,
    x,
    y
  };
}

export function createDespawnEnemyMsg(enemyId: string): DespawnEnemyMsg {
  return {
    type: 'despawn_enemy',
    enemyId
  };
}

export function createWaveUpdateMsg(waveIndex: number, waveState: string, enemiesRemaining: number): WaveUpdateMsg {
  return {
    type: 'wave_update',
    waveIndex,
    waveState: waveState as any,
    enemiesRemaining
  };
}

export function createOutpostUpdateMsg(state: string): OutpostUpdateMsg {
  return {
    type: 'outpost_update',
    state: state as any
  };
}

export function createPlayerHpMsg(playerId: string, hp: number, maxHp: number): PlayerHpMsg {
  return {
    type: 'player_hp',
    playerId,
    hp,
    maxHp
  };
}

export function createPlayerDeathMsg(playerId: string): PlayerDeathMsg {
  return {
    type: 'player_death',
    playerId
  };
}

export function createPlayerRespawnMsg(playerId: string, x: number, y: number): PlayerRespawnMsg {
  return {
    type: 'player_respawn',
    playerId,
    x,
    y
  };
}

export function createChunkResetMsg(): ChunkResetMsg {
  return {
    type: 'chunk_reset'
  };
}
