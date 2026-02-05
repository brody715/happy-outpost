import { Outpost } from '../entities/Outpost';
import { Turret } from '../entities/Turret';
import { OutpostState, WaveState } from '../shared/types';
import { MAX_TURRETS } from '../shared/constants';
import Phaser from 'phaser';

export class OutpostSystem {
  maxTurrets: number;
  turrets: Map<string, Turret>;

  constructor() {
    this.maxTurrets = MAX_TURRETS;
    this.turrets = new Map();
  }

  canPlaceTurret(outpost: Outpost): boolean {
    return (
      outpost.state === OutpostState.Activated &&
      this.turrets.size < this.maxTurrets
    );
  }

  placeTurret(
    scene: Phaser.Scene,
    turretId: string,
    x: number,
    y: number,
    outpost: Outpost
  ): Turret | null {
    if (!this.canPlaceTurret(outpost)) {
      return null;
    }

    const pos = new Phaser.Math.Vector2(x, y);
    if (!outpost.contains(pos)) {
      return null;
    }

    const turret = new Turret(scene, turretId, x, y);
    this.turrets.set(turretId, turret);
    return turret;
  }

  removeTurret(turretId: string): void {
    const turret = this.turrets.get(turretId);
    if (turret) {
      turret.destroy();
      this.turrets.delete(turretId);
  }
  }

  updateTurrets(
    nowMs: number,
    enemies: { id: string; x: number; y: number; hp: number }[],
    projectileCallback: (proj: { id: string; x: number; y: number; vx: number; vy: number; ownerType: 'player' | 'turret' | 'pet'; ownerId: string; damage: number; lifeMs: number }) => void
  ): void {
    for (const turret of this.turrets.values()) {
      turret.tryFire(nowMs, enemies.map(e => ({
        ...e,
        getPosition: () => new Phaser.Math.Vector2(e.x, e.y),
        takeDamage: (d: number) => { e.hp -= d; return d; },
        die: () => {}
      }) as any), projectileCallback as any);
    }
  }

  clearAll(): void {
    for (const turret of this.turrets.values()) {
      turret.destroy();
    }
    this.turrets.clear();
  }

  getTurretCount(): number {
    return this.turrets.size;
  }

  // Wave 3 triggers outpost activation
  shouldActivateOutpost(currentWave: number, currentWaveState: WaveState): boolean {
    return currentWave === 3 && currentWaveState === WaveState.Cleared;
  }
}
