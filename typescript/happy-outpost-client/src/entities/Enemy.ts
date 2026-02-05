import Phaser from 'phaser';
import {
  ENEMY_COLORS,
  ENEMY_MEDIUM_SIZE,
  XP_DROP_SMALL,
  XP_DROP_MEDIUM,
  XP_DROP_LARGE,
  XP_DROP_BOSS
} from '../shared/constants';
import { EnemyType } from '../shared/types';
import { Player } from './Player';

export class Enemy {
  enemyId: string;
  hp: number;
  damageOnTouch: number;
  moveSpeed: number;
  targetPlayerId: string | null;
  enemyType: EnemyType;
  size: number;
  killerId?: string; // Track who killed this enemy for XP

  // Graphics
  private sprite: Phaser.GameObjects.Graphics | null = null;

  constructor(
    scene: Phaser.Scene,
    enemyId: string,
    x: number,
    y: number,
    hp: number,
    speed: number,
    type: EnemyType = EnemyType.Medium,
    size: number = ENEMY_MEDIUM_SIZE
  ) {
    this.enemyId = enemyId;
    this.hp = hp;
    this.damageOnTouch = 10;
    this.moveSpeed = speed;
    this.targetPlayerId = null;
    this.enemyType = type;
    this.size = size;

    this.createGraphics(scene, x, y);
  }

  private createGraphics(scene: Phaser.Scene, x: number, y: number): void {
    this.sprite = scene.add.graphics();
    this.sprite.setPosition(x, y);
    this.sprite.setDepth(50);
    this.updateGraphics();
  }

  private updateGraphics(): void {
    if (!this.sprite) return;

    this.sprite.clear();

    const color = this.getColorByType();
    const halfSize = this.size / 2;

    // Body
    this.sprite.fillStyle(color, 1);
    this.sprite.fillRect(-halfSize, -halfSize, this.size, this.size);
    this.sprite.lineStyle(2, 0x000000, 0.5);
    this.sprite.strokeRect(-halfSize, -halfSize, this.size, this.size);

    // Boss crown
    if (this.enemyType === EnemyType.Boss) {
      this.sprite.fillStyle(0xffd700, 1); // Gold crown
      this.sprite.fillTriangle(0, -halfSize - 8, -6, -halfSize, 6, -halfSize);
      this.sprite.fillRect(-8, -halfSize - 4, 16, 4);
    }
  }

  private getColorByType(): number {
    switch (this.enemyType) {
      case EnemyType.Small: return ENEMY_COLORS.small;
      case EnemyType.Large: return ENEMY_COLORS.large;
      case EnemyType.Boss: return ENEMY_COLORS.boss;
      default: return ENEMY_COLORS.medium;
    }
  }

  getXpValue(): number {
    switch (this.enemyType) {
      case EnemyType.Small: return XP_DROP_SMALL;
      case EnemyType.Large: return XP_DROP_LARGE;
      case EnemyType.Boss: return XP_DROP_BOSS;
      default: return XP_DROP_MEDIUM;
    }
  }

  setTarget(player: Player | null): void {
    if (player) {
      this.targetPlayerId = player.playerId;
    } else {
      this.targetPlayerId = null;
    }
  }

  takeDamage(amount: number): number {
    this.hp = Math.max(0, this.hp - amount);

    if (this.hp <= 0) {
      this.destroy();
    }

    return amount;
  }

  die(): void {
    this.destroy();
  }

  update(dtMs: number, players: Player[]): Phaser.Math.Vector2 | null {
    if (!this.sprite) return null;

    // Find alive target
    if (this.targetPlayerId) {
      const target = players.find(p => p.playerId === this.targetPlayerId && p.isAlive);
      if (target) {
        const pos = target.getPosition();
        if (pos) {
          // Move towards target
          const angle = Phaser.Math.Angle.Between(this.sprite.x, this.sprite.y, pos.x, pos.y);
          const newX = this.sprite.x + Math.cos(angle) * this.moveSpeed * (dtMs / 1000);
          const newY = this.sprite.y + Math.sin(angle) * this.moveSpeed * (dtMs / 1000);
          this.sprite.setPosition(newX, newY);
          return new Phaser.Math.Vector2(newX, newY);
        }
      } else {
        // Target dead, find new one
        this.targetPlayerId = null;
      }
    }

    // Find closest alive player
    let closestDist = Infinity;
    let closestPlayer: Player | null = null;

    for (const player of players) {
      if (!player.isAlive) continue;
      const pos = player.getPosition();
      if (pos) {
        const dist = Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, pos.x, pos.y);
        if (dist < closestDist) {
          closestDist = dist;
          closestPlayer = player;
        }
      }
    }

    if (closestPlayer) {
      this.targetPlayerId = closestPlayer.playerId;
      const pos = closestPlayer.getPosition();
      if (pos) {
        const angle = Phaser.Math.Angle.Between(this.sprite.x, this.sprite.y, pos.x, pos.y);
        const newX = this.sprite.x + Math.cos(angle) * this.moveSpeed * (dtMs / 1000);
        const newY = this.sprite.y + Math.sin(angle) * this.moveSpeed * (dtMs / 1000);
        this.sprite.setPosition(newX, newY);
        return new Phaser.Math.Vector2(newX, newY);
      }
    }

    return null;
  }

  getPosition(): Phaser.Math.Vector2 | null {
    if (!this.sprite) return null;
    return new Phaser.Math.Vector2(this.sprite.x, this.sprite.y);
  }

  setPosition(x: number, y: number): void {
    if (this.sprite) {
      this.sprite.setPosition(x, y);
    }
  }

  destroy(): void {
    this.sprite?.destroy();
  }
}
