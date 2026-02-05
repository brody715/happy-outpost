import Phaser from 'phaser';
import { Enemy } from './Enemy';
import {
  ENEMY_SMALL_SIZE, ENEMY_SMALL_HP, ENEMY_SMALL_SPEED,
  ENEMY_MEDIUM_SIZE, ENEMY_MEDIUM_HP, ENEMY_MEDIUM_SPEED,
  ENEMY_LARGE_SIZE, ENEMY_LARGE_HP, ENEMY_LARGE_SPEED,
  ENEMY_BOSS_SIZE, ENEMY_BOSS_HP, ENEMY_BOSS_SPEED
} from '../shared/constants';
import { EnemyType } from '../shared/types';

export class EnemyFactory {
  static createSmall(scene: Phaser.Scene, id: string, x: number, y: number): Enemy {
    return new Enemy(scene, id, x, y, ENEMY_SMALL_HP, ENEMY_SMALL_SPEED, EnemyType.Small, ENEMY_SMALL_SIZE);
  }

  static createMedium(scene: Phaser.Scene, id: string, x: number, y: number): Enemy {
    return new Enemy(scene, id, x, y, ENEMY_MEDIUM_HP, ENEMY_MEDIUM_SPEED, EnemyType.Medium, ENEMY_MEDIUM_SIZE);
  }

  static createLarge(scene: Phaser.Scene, id: string, x: number, y: number): Enemy {
    return new Enemy(scene, id, x, y, ENEMY_LARGE_HP, ENEMY_LARGE_SPEED, EnemyType.Large, ENEMY_LARGE_SIZE);
  }

  static createBoss(scene: Phaser.Scene, id: string, x: number, y: number): Enemy {
    return new Enemy(scene, id, x, y, ENEMY_BOSS_HP, ENEMY_BOSS_SPEED, EnemyType.Boss, ENEMY_BOSS_SIZE);
  }

  static create(
    scene: Phaser.Scene,
    id: string,
    x: number,
    y: number,
    type: EnemyType
  ): Enemy {
    switch (type) {
      case EnemyType.Small: return this.createSmall(scene, id, x, y);
      case EnemyType.Medium: return this.createMedium(scene, id, x, y);
      case EnemyType.Large: return this.createLarge(scene, id, x, y);
      case EnemyType.Boss: return this.createBoss(scene, id, x, y);
      default: return this.createMedium(scene, id, x, y);
    }
  }
}
