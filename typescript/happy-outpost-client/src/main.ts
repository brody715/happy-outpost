import Phaser from 'phaser';
import { ChunkScene } from './scenes/ChunkScene';

window.addEventListener('load', () => {
  console.log('Initializing Happy Outpost...');

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    width: 800,
    height: 600,
    parent: 'game-container',
    backgroundColor: '#2d2d44',
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      min: { width: 320, height: 480 },
      max: { width: 1920, height: 1080 }
    },
    physics: {
      default: 'arcade',
      arcade: {
        debug: false
      }
    },
    scene: [ChunkScene]
  };

  const game = new Phaser.Game(config);
  console.log('Phaser game created:', game);
});
