import Phaser from 'phaser';
import { ChunkScene } from './scenes/ChunkScene';

export class Game extends Phaser.Game {
  constructor(config: Phaser.Types.Core.GameConfig) {
    super(config);
    this.scene.add('ChunkScene', ChunkScene);
  }

  start(): void {
    this.scene.start('ChunkScene');
  }
}
