import { WaveState, WaveConfig, EnemyType } from '../shared/types';
import { WAVE_CONFIGS } from '../shared/constants';

export interface WaveComposition {
  small: number;
  medium: number;
  large: number;
  boss: number;
}

export interface EnemySpawnData {
  id: string;
  x: number;
  y: number;
  hp: number;
  speed: number;
  type: EnemyType;
}

// Wave compositions for each wave
const WAVE_COMPOSITIONS: WaveComposition[] = [
  { small: 10, medium: 0, large: 0, boss: 0 },      // Wave 1
  { small: 15, medium: 0, large: 0, boss: 0 },      // Wave 2
  { small: 12, medium: 3, large: 0, boss: 0 },      // Wave 3
  { small: 8, medium: 8, large: 2, boss: 0 },        // Wave 4
  { small: 5, medium: 5, large: 3, boss: 1 },       // Wave 5 (Boss!)
];

export class WaveSystem {
  waveIndex: number;
  waveState: WaveState;
  enemiesRemaining: number;
  waveConfigs: WaveConfig[];

  // Internal state
  private spawnTimer: number = 0;
  private totalEnemiesToSpawn: number = 0;
  private spawnInterval: number = 0;
  private currentSpawnInterval: number = 0;
  private enemiesRemainingByType: WaveComposition = { small: 0, medium: 0, large: 0, boss: 0 };
  private currentSpawnQueue: EnemyType[] = [];
  private useMixedComposition: boolean = false;

  // Callbacks
  private onSpawnEnemy: ((id: string, x: number, y: number, hp: number, speed: number) => void) | null = null;
  private onSpawnEnemyWithType: ((data: EnemySpawnData) => void) | null = null;
  private onWaveComplete: (() => void) | null = null;
  private onChunkClear: (() => void) | null = null;

  constructor() {
    this.waveIndex = 1;
    this.waveState = WaveState.Idle;
    this.enemiesRemaining = 0;
    this.waveConfigs = WAVE_CONFIGS;
  }

  setCallbacks(
    onSpawnEnemy: (id: string, x: number, y: number, hp: number, speed: number) => void,
    onSpawnEnemyWithType: (data: EnemySpawnData) => void,
    onWaveComplete: () => void,
    onChunkClear: () => void
  ): void {
    this.onSpawnEnemy = onSpawnEnemy;
    this.onSpawnEnemyWithType = onSpawnEnemyWithType;
    this.onWaveComplete = onWaveComplete;
    this.onChunkClear = onChunkClear;
  }

  startWave(): void {
    if (this.waveState !== WaveState.Idle && this.waveState !== WaveState.Cleared) return;

    const config = this.waveConfigs[this.waveIndex - 1];
    const composition = WAVE_COMPOSITIONS[this.waveIndex - 1];

    // Build spawn queue from composition
    this.currentSpawnQueue = [];
    this.enemiesRemainingByType = { small: 0, medium: 0, large: 0, boss: 0 };

    // Add small enemies to queue
    for (let i = 0; i < composition.small; i++) {
      this.currentSpawnQueue.push(EnemyType.Small);
      this.enemiesRemainingByType.small++;
    }
    // Add medium enemies to queue
    for (let i = 0; i < composition.medium; i++) {
      this.currentSpawnQueue.push(EnemyType.Medium);
      this.enemiesRemainingByType.medium++;
    }
    // Add large enemies to queue
    for (let i = 0; i < composition.large; i++) {
      this.currentSpawnQueue.push(EnemyType.Large);
      this.enemiesRemainingByType.large++;
    }
    // Add boss enemies to queue
    for (let i = 0; i < composition.boss; i++) {
      this.currentSpawnQueue.push(EnemyType.Boss);
      this.enemiesRemainingByType.boss++;
    }

    // Shuffle spawn queue for variety
    for (let i = this.currentSpawnQueue.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.currentSpawnQueue[i], this.currentSpawnQueue[j]] = [this.currentSpawnQueue[j], this.currentSpawnQueue[i]];
    }

    this.totalEnemiesToSpawn = this.currentSpawnQueue.length;
    this.spawnInterval = config.spawnIntervalMs;
    this.currentSpawnInterval = 0;
    this.spawnTimer = 0;
    this.waveState = WaveState.Spawning;
    this.useMixedComposition = composition.small > 0 || composition.medium > 0 || composition.large > 0 || composition.boss > 0;
  }

  update(dtMs: number): { waveIndex: number; waveState: WaveState; enemiesRemaining: number } {
    if (this.waveState === WaveState.Spawning) {
      this.spawnTimer += dtMs;
      const totalToSpawn = this.useMixedComposition
        ? this.currentSpawnQueue.length
        : this.totalEnemiesToSpawn;

      if (this.spawnTimer >= this.currentSpawnInterval && totalToSpawn > 0) {
        this.spawnTimer = 0;
        this.currentSpawnInterval = this.spawnInterval;
        this.spawnEnemy();
      }
    }

    const totalRemaining = this.useMixedComposition
      ? this.enemiesRemainingByType.small + this.enemiesRemainingByType.medium + this.enemiesRemainingByType.large + this.enemiesRemainingByType.boss
      : this.enemiesRemaining;

    return {
      waveIndex: this.waveIndex,
      waveState: this.waveState,
      enemiesRemaining: totalRemaining
    };
  }

  private spawnEnemy(): void {
    if (this.useMixedComposition) {
      if (!this.onSpawnEnemyWithType || this.currentSpawnQueue.length === 0) return;

      // Get next enemy type from queue
      const enemyType = this.currentSpawnQueue.shift()!;

      // Determine position at edge
      const side = Math.floor(Math.random() * 4);
      let x: number, y: number;
      const margin = 30;

      switch (side) {
        case 0: // Top
          x = Math.random() * 800;
          y = margin;
          break;
        case 1: // Right
          x = 800 - margin;
          y = Math.random() * 600;
          break;
        case 2: // Bottom
          x = Math.random() * 800;
          y = 600 - margin;
          break;
        default: // Left
          x = margin;
          y = Math.random() * 600;
          break;
      }

      // Get stats based on type
      const { hp, speed } = this.getEnemyStats(enemyType);

      this.onSpawnEnemyWithType({
        id: `enemy_${Date.now()}_${Math.random()}`,
        x,
        y,
        hp,
        speed,
        type: enemyType
      });

      // Check if spawning complete
      if (this.currentSpawnQueue.length === 0) {
        this.waveState = WaveState.InProgress;
      }
    } else {
      if (!this.onSpawnEnemy || this.totalEnemiesToSpawn <= 0) return;

      // Determine position at edge
      const side = Math.floor(Math.random() * 4);
      let x: number, y: number;
      const margin = 30;

      switch (side) {
        case 0: // Top
          x = Math.random() * 800;
          y = margin;
          break;
        case 1: // Right
          x = 800 - margin;
          y = Math.random() * 600;
          break;
        case 2: // Bottom
          x = Math.random() * 800;
          y = 600 - margin;
          break;
        default: // Left
          x = margin;
          y = Math.random() * 600;
          break;
      }

      const config = this.waveConfigs[this.waveIndex - 1];
      const enemyId = `enemy_${Date.now()}_${Math.random()}`;
      this.onSpawnEnemy(enemyId, x, y, config.enemyHp, config.enemySpeed);
      this.totalEnemiesToSpawn--;
      this.enemiesRemaining++;

      // Check if spawning complete
      if (this.totalEnemiesToSpawn <= 0) {
        this.waveState = WaveState.InProgress;
      }
    }
  }

  private getEnemyStats(type: EnemyType): { hp: number; speed: number } {
    const config = this.waveConfigs[this.waveIndex - 1];
    const baseMultiplier = 1 + (this.waveIndex - 1) * 0.1;

    switch (type) {
      case EnemyType.Small:
        return { hp: 20 * baseMultiplier, speed: 80 };
      case EnemyType.Medium:
        return { hp: 50 * baseMultiplier, speed: 60 };
      case EnemyType.Large:
        return { hp: 120 * baseMultiplier, speed: 40 };
      case EnemyType.Boss:
        return { hp: 500 * baseMultiplier, speed: 30 };
      default:
        return { hp: config.enemyHp, speed: config.enemySpeed };
    }
  }

  enemyKilled(type?: EnemyType): boolean {
    if (this.useMixedComposition && type) {
      switch (type) {
        case EnemyType.Small:
          this.enemiesRemainingByType.small = Math.max(0, this.enemiesRemainingByType.small - 1);
          break;
        case EnemyType.Medium:
          this.enemiesRemainingByType.medium = Math.max(0, this.enemiesRemainingByType.medium - 1);
          break;
        case EnemyType.Large:
          this.enemiesRemainingByType.large = Math.max(0, this.enemiesRemainingByType.large - 1);
          break;
        case EnemyType.Boss:
          this.enemiesRemainingByType.boss = Math.max(0, this.enemiesRemainingByType.boss - 1);
          break;
      }
    } else {
      this.enemiesRemaining = Math.max(0, this.enemiesRemaining - 1);
    }

    const totalRemaining = this.useMixedComposition
      ? this.enemiesRemainingByType.small + this.enemiesRemainingByType.medium + this.enemiesRemainingByType.large + this.enemiesRemainingByType.boss
      : this.enemiesRemaining;

    if (totalRemaining === 0 && this.waveState === WaveState.InProgress) {
      this.waveState = WaveState.Cleared;
      this.onWaveComplete?.();

      // Check for chunk clear (Wave 5 completed)
      if (this.waveIndex >= 5) {
        this.onChunkClear?.();
      } else {
        // Prepare next wave
        this.waveIndex++;
      }

      return true;
    }

    return false;
  }

  getConfig(): WaveConfig | null {
    return this.waveConfigs[this.waveIndex - 1] || null;
  }

  isWaveActive(): boolean {
    return this.waveState === WaveState.Spawning || this.waveState === WaveState.InProgress;
  }

  canStartNextWave(): boolean {
    return this.waveState === WaveState.Cleared && this.waveIndex < 5;
  }

  reset(): void {
    this.waveIndex = 1;
    this.waveState = WaveState.Idle;
    this.enemiesRemaining = 0;
    this.totalEnemiesToSpawn = 0;
    this.enemiesRemainingByType = { small: 0, medium: 0, large: 0, boss: 0 };
    this.currentSpawnQueue = [];
    this.useMixedComposition = false;
  }
}
