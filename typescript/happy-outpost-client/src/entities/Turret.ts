import Phaser from 'phaser';
import { COLORS, TURRET_HP, TURRET_FIRE_COOLDOWN_MS, TURRET_DAMAGE, TURRET_RANGE, TURRET_PROJECTILE_SPEED } from '../shared/constants';
import { Enemy } from './Enemy';
import { ProjectileData } from '../shared/types';

export class Turret {
  turretId: string;
  hp: number;
  maxHp: number;
  fireCooldownMs: number;
  lastFireAtMs: number;
  damage: number;
  range: number;

  // Graphics
  private sprite: Phaser.GameObjects.Container | null = null;
  private baseGraphics: Phaser.GameObjects.Graphics | null = null;
  private cannonGraphics: Phaser.GameObjects.Graphics | null = null;
  private hpBarBg: Phaser.GameObjects.Graphics | null = null;
  private hpBarFill: Phaser.GameObjects.Graphics | null = null;

  constructor(scene: Phaser.Scene, turretId: string, x: number, y: number) {
    this.turretId = turretId;
    this.hp = TURRET_HP;
    this.maxHp = TURRET_HP;
    this.fireCooldownMs = TURRET_FIRE_COOLDOWN_MS;
    this.lastFireAtMs = 0;
    this.damage = TURRET_DAMAGE;
    this.range = TURRET_RANGE;

    this.createGraphics(scene, x, y);
  }

  private createGraphics(scene: Phaser.Scene, x: number, y: number): void {
    this.sprite = scene.add.container(x, y);
    this.sprite.setDepth(40);

    // Base
    this.baseGraphics = scene.add.graphics();
    this.baseGraphics.fillStyle(COLORS.turret, 1);
    this.baseGraphics.fillRect(-18, -18, 36, 36);
    this.baseGraphics.lineStyle(2, COLORS.turretDark, 1);
    this.baseGraphics.strokeRect(-18, -18, 36, 36);
    this.sprite.add(this.baseGraphics);

    // Cannon (points up initially)
    this.cannonGraphics = scene.add.graphics();
    this.cannonGraphics.fillStyle(COLORS.turretCannon, 1);
    this.cannonGraphics.fillRect(-6, -28, 12, 20);
    this.sprite.add(this.cannonGraphics);

    // HP bar
    this.hpBarBg = scene.add.graphics();
    this.hpBarBg.fillStyle(COLORS.hpBarBg, 1);
    this.hpBarBg.fillRect(-18, -30, 36, 4);
    this.sprite.add(this.hpBarBg);

    this.hpBarFill = scene.add.graphics();
    this.updateHpBar();
    this.sprite.add(this.hpBarFill);
  }

  private updateHpBar(): void {
    if (!this.hpBarFill) return;
    this.hpBarFill.clear();
    const barWidth = 32 * (this.hp / this.maxHp);
    this.hpBarFill.fillStyle(COLORS.hpBar, 1);
    this.hpBarFill.fillRect(-16, -29, barWidth, 2);
  }

  tryFire(nowMs: number, enemies: Enemy[], projectileCallback: (proj: ProjectileData) => void): boolean {
    if (!this.sprite || nowMs - this.lastFireAtMs < this.fireCooldownMs) {
      return false;
    }

    // Find closest enemy in range
    let closestDist = Infinity;
    let closestEnemy: Enemy | null = null;

    for (const enemy of enemies) {
      const pos = enemy.getPosition();
      if (pos) {
        const dist = Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, pos.x, pos.y);
        if (dist < this.range && dist < closestDist) {
          closestDist = dist;
          closestEnemy = enemy;
        }
      }
    }

    if (closestEnemy) {
      this.lastFireAtMs = nowMs;

      const pos = closestEnemy.getPosition()!;
      const angle = Phaser.Math.Angle.Between(this.sprite.x, this.sprite.y, pos.x, pos.y);

      // Rotate cannon to face target
      this.cannonGraphics!.setRotation(angle + Math.PI / 2);

      projectileCallback({
        id: `turret_${nowMs}_${Math.random()}`,
        x: this.sprite.x + Math.cos(angle) * 25,
        y: this.sprite.y + Math.sin(angle) * 25,
        vx: Math.cos(angle) * TURRET_PROJECTILE_SPEED,
        vy: Math.sin(angle) * TURRET_PROJECTILE_SPEED,
        ownerType: 'turret',
        ownerId: this.turretId,
        damage: this.damage,
        lifeMs: 2000
      });

      return true;
    }

    return false;
  }

  takeDamage(amount: number): number {
    if (this.hp <= 0) return 0;

    this.hp = Math.max(0, this.hp - amount);
    this.updateHpBar();

    if (this.hp <= 0) {
      this.destroy();
    }

    return amount;
  }

  destroy(): void {
    this.sprite?.destroy();
  }

  getPosition(): Phaser.Math.Vector2 | null {
    if (!this.sprite) return null;
    return new Phaser.Math.Vector2(this.sprite.x, this.sprite.y);
  }
}
