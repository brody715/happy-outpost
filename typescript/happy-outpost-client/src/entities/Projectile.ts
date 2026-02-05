import Phaser from 'phaser';
import { COLORS } from '../shared/constants';
import { ProjectileData } from '../shared/types';

export class Projectile {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  ownerType: 'player' | 'turret' | 'pet';
  ownerId: string;
  damage: number;
  lifeMs: number;
  createdAt: number;

  // Graphics
  private sprite: Phaser.GameObjects.Graphics | null = null;

  constructor(scene: Phaser.Scene, data: ProjectileData) {
    this.id = data.id;
    this.x = data.x;
    this.y = data.y;
    this.vx = data.vx;
    this.vy = data.vy;
    this.ownerType = data.ownerType;
    this.ownerId = data.ownerId;
    this.damage = data.damage;
    this.lifeMs = data.lifeMs;
    this.createdAt = performance.now();

    this.createGraphics(scene, data.x, data.y);
  }

  private createGraphics(scene: Phaser.Scene, x: number, y: number): void {
    this.sprite = scene.add.graphics();
    this.sprite.setPosition(x, y);
    this.updateGraphics();
    this.sprite.setDepth(60);
  }

  private updateGraphics(): void {
    if (!this.sprite) return;

    this.sprite.clear();

    let color: number;
    let size: number;

    switch (this.ownerType) {
      case 'player':
        color = COLORS.bulletPlayer;
        size = 6;
        break;
      case 'turret':
        color = COLORS.bulletTurret;
        size = 8;
        break;
      case 'pet':
        color = COLORS.bulletPet;
        size = 5;
        break;
      default:
        color = 0xffff00;
        size = 6;
    }

    this.sprite.fillStyle(color, 1);
    this.sprite.fillCircle(0, 0, size);
  }

  update(dtMs: number, nowMs: number): { x: number; y: number } | null {
    if (!this.sprite) return null;

    // Check lifetime
    const age = nowMs - this.createdAt;
    if (age > this.lifeMs) {
      this.destroy();
      return null;
    }

    // Move
    this.x += this.vx * (dtMs / 1000);
    this.y += this.vy * (dtMs / 1000);
    this.sprite.setPosition(this.x, this.y);

    // Check bounds
    if (this.x < -50 || this.x > 850 || this.y < -50 || this.y > 650) {
      this.destroy();
      return null;
    }

    return { x: this.x, y: this.y };
  }

  destroy(): void {
    this.sprite?.destroy();
  }
}
