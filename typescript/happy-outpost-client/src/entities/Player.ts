import Phaser from 'phaser';
import { COLORS, PLAYER_HP, PLAYER_MAX_HP, PLAYER_MOVE_SPEED, PLAYER_FIRE_COOLDOWN_MS, PLAYER_PROJECTILE_SPEED, PLAYER_PROJECTILE_DAMAGE } from '../shared/constants';
import { ProjectileData } from '../shared/types';

export class Player {
  playerId: string;
  isHost: boolean;
  hp: number;
  maxHp: number;
  isAlive: boolean;
  moveSpeed: number;
  fireCooldownMs: number;
  lastFireAtMs: number;
  respawnRemainingMs: number;

  // Graphics
  private sprite: Phaser.GameObjects.Container | null = null;
  private bodyGraphics: Phaser.GameObjects.Graphics | null = null;
  private hpBarBg: Phaser.GameObjects.Graphics | null = null;
  private hpBarFill: Phaser.GameObjects.Graphics | null = null;

  constructor(
    scene: Phaser.Scene,
    playerId: string,
    isHost: boolean,
    x: number,
    y: number
  ) {
    this.playerId = playerId;
    this.isHost = isHost;
    this.hp = PLAYER_HP;
    this.maxHp = PLAYER_MAX_HP;
    this.isAlive = true;
    this.moveSpeed = PLAYER_MOVE_SPEED;
    this.fireCooldownMs = PLAYER_FIRE_COOLDOWN_MS;
    this.lastFireAtMs = 0;
    this.respawnRemainingMs = 0;

    this.createGraphics(scene, x, y);
  }

  private createGraphics(scene: Phaser.Scene, x: number, y: number): void {
    this.sprite = scene.add.container(x, y);
    this.sprite.setDepth(100);

    // Body
    this.bodyGraphics = scene.add.graphics();
    this.bodyGraphics.fillStyle(COLORS.player, 1);
    this.bodyGraphics.fillRect(-16, -16, 32, 32);
    this.bodyGraphics.lineStyle(2, COLORS.playerDark, 1);
    this.bodyGraphics.strokeRect(-16, -16, 32, 32);
    this.sprite.add(this.bodyGraphics);

    // HP bar background
    this.hpBarBg = scene.add.graphics();
    this.hpBarBg.fillStyle(COLORS.hpBarBg, 1);
    this.hpBarBg.fillRect(-20, -28, 40, 6);
    this.sprite.add(this.hpBarBg);

    // HP bar fill
    this.hpBarFill = scene.add.graphics();
    this.updateHpBar();
    this.sprite.add(this.hpBarFill);

    // Host indicator
    if (this.isHost) {
      const hostIndicator = scene.add.graphics();
      hostIndicator.fillStyle(0xffd700, 1); // gold crown/star
      hostIndicator.fillCircle(12, -12, 4);
      this.sprite.add(hostIndicator);
    }
  }

  private updateHpBar(): void {
    if (!this.hpBarFill) return;
    this.hpBarFill.clear();
    const barWidth = 36 * (this.hp / this.maxHp);
    this.hpBarFill.fillStyle(COLORS.hpBar, 1);
    this.hpBarFill.fillRect(-18, -26, barWidth, 3);
  }

  takeDamage(amount: number): number {
    if (!this.isAlive) return 0;

    this.hp = Math.max(0, this.hp - amount);
    this.updateHpBar();

    if (this.hp <= 0) {
      this.die();
    }

    return amount;
  }

  die(): void {
    if (!this.isAlive) return;

    this.isAlive = false;
    this.respawnRemainingMs = 5000; // 5 seconds

    if (this.sprite) {
      this.sprite.setAlpha(0.3);
    }
  }

  respawn(at: Phaser.Math.Vector2): void {
    this.isAlive = true;
    this.hp = this.maxHp;
    this.respawnRemainingMs = 0;

    if (this.sprite) {
      this.sprite.setPosition(at.x, at.y);
      this.sprite.setAlpha(1);
    }

    this.updateHpBar();
  }

  updateInput(
    dtMs: number,
    input: { moveX: number; moveY: number },
    _nowMs: number
  ): Phaser.Math.Vector2 | null {
    if (!this.isAlive || !this.sprite) {
      console.log('Player not alive or no sprite');
      return null;
    }

    // Normalize diagonal movement
    let dx = input.moveX;
    let dy = input.moveY;

    if (dx !== 0 && dy !== 0) {
      const len = Math.sqrt(dx * dx + dy * dy);
      dx /= len;
      dy /= len;
    }

    const oldX = this.sprite.x;
    const oldY = this.sprite.y;

    // Move
    const newX = this.sprite.x + dx * this.moveSpeed * (dtMs / 1000);
    const newY = this.sprite.y + dy * this.moveSpeed * (dtMs / 1000);

    // Clamp to bounds
    this.sprite.x = Math.max(16, Math.min(784, newX));
    this.sprite.y = Math.max(16, Math.min(584, newY));

    if (dx !== 0 && this.sprite.x === oldX) {
      console.log('X stuck!', { oldX, newX, dx, moveSpeed: this.moveSpeed, dtMs });
    }
    if (dy !== 0 && this.sprite.y === oldY) {
      console.log('Y stuck!', { oldY, newY, dy });
    }

    return new Phaser.Math.Vector2(this.sprite.x, this.sprite.y);
  }

  tryAutoFire(
    nowMs: number,
    enemies: { id: string; x: number; y: number; hp: number }[],
    projectileCallback: (proj: ProjectileData) => void
  ): boolean {
    if (!this.isAlive || nowMs - this.lastFireAtMs < this.fireCooldownMs) {
      return false;
    }

    // Find closest enemy
    if (!this.sprite || enemies.length === 0) return false;

    let closestDist = Infinity;
    let closestEnemy: { id: string; x: number; y: number; hp: number } | null = null;

    for (const enemy of enemies) {
      const dist = Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, enemy.x, enemy.y);
      if (dist < closestDist) {
        closestDist = dist;
        closestEnemy = enemy;
      }
    }

    if (closestEnemy && closestDist < 300) { // Fire range
      this.lastFireAtMs = nowMs;

      const angle = Phaser.Math.Angle.Between(
        this.sprite.x,
        this.sprite.y,
        closestEnemy!.x,
        closestEnemy!.y
      );

      projectileCallback({
        id: `proj_${nowMs}_${Math.random()}`,
        x: this.sprite.x,
        y: this.sprite.y,
        vx: Math.cos(angle) * PLAYER_PROJECTILE_SPEED,
        vy: Math.sin(angle) * PLAYER_PROJECTILE_SPEED,
        ownerType: 'player',
        ownerId: this.playerId,
        damage: PLAYER_PROJECTILE_DAMAGE,
        lifeMs: 2000
      });

      return true;
    }

    return false;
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

  updateFromState(state: { x: number; y: number; hp: number; isAlive: boolean; respawnRemainingMs: number }): void {
    this.hp = state.hp;
    this.isAlive = state.isAlive;
    this.respawnRemainingMs = state.respawnRemainingMs;
    this.updateHpBar();

    if (this.sprite) {
      this.sprite.setPosition(state.x, state.y);
      this.sprite.setAlpha(state.isAlive ? 1 : 0.3);
    }
  }

  destroy(): void {
    this.sprite?.destroy();
  }
}
