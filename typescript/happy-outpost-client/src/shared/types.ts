// Enums
export enum OutpostState {
  Locked = 'Locked',
  Activated = 'Activated'
}

export enum WaveState {
  Idle = 'Idle',
  Spawning = 'Spawning',
  InProgress = 'InProgress',
  Cleared = 'Cleared'
}

export enum ChunkStatus {
  Running = 'Running',
  Cleared = 'Cleared',
  Failed = 'Failed'
}

// Message Types
export interface ClientInputMsg {
  type: 'client_input';
  playerId: string;
  seq: number;
  moveX: number;
  moveY: number;
}

export interface PlaceTurretMsg {
  type: 'place_turret';
  playerId: string;
  x: number;
  y: number;
}

export interface StateSnapshotMsg {
  type: 'state_snapshot';
  tick: number;
  players: PlayerState[];
  enemies: EnemyState[];
  projectiles: ProjectileState[];
}

export interface SpawnEnemyMsg {
  type: 'spawn_enemy';
  enemyId: string;
  x: number;
  y: number;
}

export interface DespawnEnemyMsg {
  type: 'despawn_enemy';
  enemyId: string;
}

export interface WaveUpdateMsg {
  type: 'wave_update';
  waveIndex: number;
  waveState: WaveState;
  enemiesRemaining: number;
}

export interface OutpostUpdateMsg {
  type: 'outpost_update';
  state: OutpostState;
}

export interface PlayerHpMsg {
  type: 'player_hp';
  playerId: string;
  hp: number;
  maxHp: number;
}

export interface PlayerDeathMsg {
  type: 'player_death';
  playerId: string;
}

export interface PlayerRespawnMsg {
  type: 'player_respawn';
  playerId: string;
  x: number;
  y: number;
}

export interface ChunkResetMsg {
  type: 'chunk_reset';
}

export type NetMsg =
  | ClientInputMsg
  | PlaceTurretMsg
  | StateSnapshotMsg
  | SpawnEnemyMsg
  | DespawnEnemyMsg
  | WaveUpdateMsg
  | OutpostUpdateMsg
  | PlayerHpMsg
  | PlayerDeathMsg
  | PlayerRespawnMsg
  | ChunkResetMsg;

// State Serialization Types
export interface PlayerState {
  id: string;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  isAlive: boolean;
  respawnRemainingMs: number;
}

export interface EnemyState {
  id: string;
  x: number;
  y: number;
  hp: number;
}

export interface ProjectileState {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  ownerType: 'player' | 'turret' | 'pet';
  ownerId: string;
}

// Wave Configuration
export interface WaveConfig {
  wave: number;
  enemyCount: number;
  spawnIntervalMs: number;
  enemyHp: number;
  enemySpeed: number;
}

// Projectile for runtime use
export interface ProjectileData {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  ownerType: 'player' | 'turret' | 'pet';
  ownerId: string;
  damage: number;
  lifeMs: number;
}
