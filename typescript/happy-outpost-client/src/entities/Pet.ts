import Phaser from 'phaser';
import { COLORS, PET_FIRE_COOLDOWN_MS, PET_DAMAGE, PET_RANGE, PET_PROJECTILE_SPEED, PET_FOLLOW_DISTANCE } from '../shared/constants';
import { Player } from './Player';
import { Enemy } from './Enemy';
import { ProjectileData } from '../shared/types';

export class Pet {
  petId: string;
  ownerPlayerId: string;
  followDistance: number;
  fireCooldownMs: number;
  damage: number;
  range: number;
  lastFireAtMs: number;

  // Graphics
  private sprite: Phaser.GameObjects.Graphics | null = null;

  constructor(scene: Phaser.Scene, petId: string, ownerPlayerId: string, ownerX: number, ownerY: number) {
    this.petId = petId;
    this.ownerPlayerId = ownerPlayerId;
    this.followDistance = PET_FOLLOW_DISTANCE;
    this.fireCooldownMs = PET_FIRE_COOLDOWN_MS;
    this.damage = PET_DAMAGE;
    this.range = PET_RANGE;
    this.lastFireAtMs = 0;

    this.createGraphics(scene, ownerX, ownerY);
  }

  private createGraphics(scene: Phaser.Scene, x: number, y: number): void {
    this.sprite = scene.add.graphics();
    this.sprite.setPosition(x, y);
    this.sprite.setDepth(60);

    // Small blue square
    this.sprite.fillStyle(COLORS.pet, 1);
    this.sprite.fillRect(-10, -10, 20, 20);
    this.sprite.lineStyle(2, COLORS.petDark, 1);
    this.sprite.strokeRect(-10, -10, 20, 20);
  }

  follow(owner: Player, dtMs: number): void {
    if (!this.sprite || !owner.isAlive) return;

    const ownerPos = owner.getPosition();
    if (!ownerPos) return;

    // Calculate target position (behind the player based on movement)
    const targetX = ownerPos.x;
    const targetY = ownerPos.y;

    // Move towards follow position
    const dx = targetX - this.sprite.x;
    const dy = targetY - this.sprite.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist > this.followDistance) {
      const moveDist = 200 * (dtMs / 1000); // Pet move speed
      const moveX = this.sprite.x + (dx / dist) * moveDist;
      const moveY = this.sprite.y + (dy / dist) * moveDist;
      this.sprite.setPosition(moveX, moveY);
    }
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

      projectileCallback({
        id: `pet_${nowMs}_${Math.random()}`,
        x: this.sprite.x,
        y: this.sprite.y,
        vx: Math.cos(angle) * PET_PROJECTILE_SPEED,
        vy: Math.sin(angle) * PET_PROJECTILE_SPEED,
        ownerType: 'pet',
        ownerId: this.petId,
        damage: this.damage,
        lifeMs: 1500
      });

      return true;
    }

    return false;
  }

  getPosition(): Phaser.Math.Vector2 | null {
    if (!this.sprite) return null;
    return new Phaser.Math.Vector2(this.sprite.x, this.sprite.y);
  }

  destroy(): void {
    this.sprite?.destroy();
  }
}
