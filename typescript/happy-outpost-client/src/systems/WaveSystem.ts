import { WaveState, WaveConfig } from '../shared/types';
import { WAVE_CONFIGS } from '../shared/constants';

export class WaveSystem {
  waveIndex: number;
  waveState: WaveState;
  enemiesRemaining: number;
  waveConfigs: WaveConfig[];

  // Internal state
  private spawnTimer: number = 0;
  private enemiesToSpawn: number = 0;
  private spawnInterval: number = 0;
  private currentSpawnInterval: number = 0;
  private enemyHp: number = 0;
  private enemySpeed: number = 0;

  // Callbacks
  private onSpawnEnemy: ((id: string, x: number, y: number, hp: number, speed: number) => void) | null = null;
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
    onWaveComplete: () => void,
    onChunkClear: () => void
  ): void {
    this.onSpawnEnemy = onSpawnEnemy;
    this.onWaveComplete = onWaveComplete;
    this.onChunkClear = onChunkClear;
  }

  startWave(): void {
    if (this.waveState !== WaveState.Idle) return;

    const config = this.waveConfigs[this.waveIndex - 1];
    this.enemiesToSpawn = config.enemyCount;
    this.spawnInterval = config.spawnIntervalMs;
    this.currentSpawnInterval = 0;
    this.enemyHp = config.enemyHp;
    this.enemySpeed = config.enemySpeed;
    this.spawnTimer = 0;
    this.waveState = WaveState.Spawning;
  }

  update(dtMs: number): { waveIndex: number; waveState: WaveState; enemiesRemaining: number } {
    if (this.waveState === WaveState.Spawning) {
      this.spawnTimer += dtMs;

      if (this.spawnTimer >= this.currentSpawnInterval && this.enemiesToSpawn > 0) {
        this.spawnTimer = 0;
        this.currentSpawnInterval = this.spawnInterval;
        this.spawnEnemy();
      }
    }

    return {
      waveIndex: this.waveIndex,
      waveState: this.waveState,
      enemiesRemaining: this.enemiesRemaining
    };
  }

  private spawnEnemy(): void {
    if (!this.onSpawnEnemy || this.enemiesToSpawn <= 0) return;

    // Spawn at random edge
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

    const enemyId = `enemy_${Date.now()}_${Math.random()}`;
    this.onSpawnEnemy(enemyId, x, y, this.enemyHp, this.enemySpeed);
    this.enemiesToSpawn--;
    this.enemiesRemaining++;

    // Check if spawning complete
    if (this.enemiesToSpawn <= 0) {
      this.waveState = WaveState.InProgress;
    }
  }

  enemyKilled(): boolean {
    this.enemiesRemaining = Math.max(0, this.enemiesRemaining - 1);

    if (this.enemiesRemaining === 0 && this.waveState === WaveState.InProgress) {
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
    this.enemiesToSpawn = 0;
  }
}
