import Phaser from 'phaser';
import { COLORS } from '../shared/constants';
import { Player } from './Player';

export class Enemy {
  enemyId: string;
  hp: number;
  damageOnTouch: number;
  moveSpeed: number;
  targetPlayerId: string | null;

  // Graphics
  private sprite: Phaser.GameObjects.Graphics | null = null;

  constructor(scene: Phaser.Scene, enemyId: string, x: number, y: number, hp: number, speed: number) {
    this.enemyId = enemyId;
    this.hp = hp;
    this.damageOnTouch = 10;
    this.moveSpeed = speed;
    this.targetPlayerId = null;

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
    // Red rectangle body
    this.sprite.fillStyle(COLORS.enemy, 1);
    this.sprite.fillRect(-14, -14, 28, 28);
    this.sprite.lineStyle(2, COLORS.enemyDark, 1);
    this.sprite.strokeRect(-14, -14, 28, 28);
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
