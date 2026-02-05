import Phaser from 'phaser';
import { ChunkStatus, WaveState } from '../shared/types';

export class Hud {
  private scene: Phaser.Scene;

  // UI Elements
  private waveLabel: Phaser.GameObjects.Text | null = null;
  private statusLabel: Phaser.GameObjects.Text | null = null;
  private turretCountLabel: Phaser.GameObjects.Text | null = null;
  private respawnTimerLabel: Phaser.GameObjects.Text | null = null;
  private hpLabel: Phaser.GameObjects.Text | null = null;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  create(): void {
    // Wave label
    this.waveLabel = this.scene.add.text(20, 20, 'Wave: 1', {
      fontSize: '24px',
      color: '#ffffff',
      fontFamily: 'Arial',
      stroke: '#000000',
      strokeThickness: 2
    });
    this.waveLabel.setDepth(200);

    // Status label
    this.statusLabel = this.scene.add.text(400, 30, 'Status: Running', {
      fontSize: '18px',
      color: '#cccccc',
      fontFamily: 'Arial'
    });
    this.statusLabel.setOrigin(0.5);
    this.statusLabel.setDepth(200);

    // Turret count label
    this.turretCountLabel = this.scene.add.text(20, 50, 'Turrets: 0/2', {
      fontSize: '16px',
      color: '#aaaaaa',
      fontFamily: 'Arial'
    });
    this.turretCountLabel.setDepth(200);

    // HP label
    this.hpLabel = this.scene.add.text(20, 80, 'HP: 100/100', {
      fontSize: '16px',
      color: '#4ade80',
      fontFamily: 'Arial'
    });
    this.hpLabel.setDepth(200);

    // Respawn timer (hidden by default)
    this.respawnTimerLabel = this.scene.add.text(400, 300, 'Respawning in 5...', {
      fontSize: '32px',
      color: '#fbbf24',
      fontFamily: 'Arial',
      stroke: '#000000',
      strokeThickness: 4
    });
    this.respawnTimerLabel.setOrigin(0.5);
    this.respawnTimerLabel.setDepth(300);
    this.respawnTimerLabel.setVisible(false);

    // Instructions
    const instructions = this.scene.add.text(400, 570, 'WASD/Arrows: Move | Click: Place Turret (after Wave 3)', {
      fontSize: '14px',
      color: '#888888',
      fontFamily: 'Arial'
    });
    instructions.setOrigin(0.5);
    instructions.setDepth(200);

    // Host indicator
    if (this.scene.scene.key === 'ChunkScene') {
      const isHostText = this.scene.add.text(780, 20, 'HOST', {
        fontSize: '12px',
        color: '#fbbf24',
        fontFamily: 'Arial'
      });
      isHostText.setOrigin(1, 0);
      isHostText.setDepth(200);
    }
  }

  update(params: {
    waveIndex: number;
    waveState: WaveState;
    enemiesRemaining: number;
    turretCount: number;
    maxTurrets: number;
    chunkStatus: ChunkStatus;
    playerHp: number;
    playerMaxHp: number;
    isPlayerAlive: boolean;
    respawnTimeRemaining: number;
  }): void {
    // Wave
    this.waveLabel?.setText(`Wave: ${params.waveIndex} (${params.enemiesRemaining})`);

    // Status
    this.statusLabel?.setText(`Status: ${params.chunkStatus}`);

    if (params.chunkStatus === ChunkStatus.Cleared) {
      this.statusLabel?.setColor('#4ade80'); // Green
    } else if (params.chunkStatus === ChunkStatus.Failed) {
      this.statusLabel?.setColor('#f87171'); // Red
    } else {
      this.statusLabel?.setColor('#cccccc'); // Gray
    }

    // Turrets
    this.turretCountLabel?.setText(`Turrets: ${params.turretCount}/${params.maxTurrets}`);

    // HP
    const hpPercent = (params.playerHp / params.playerMaxHp);
    let hpColor = '#4ade80'; // Green
    if (hpPercent < 0.3) hpColor = '#f87171'; // Red
    else if (hpPercent < 0.6) hpColor = '#fbbf24'; // Yellow

    this.hpLabel?.setText(`HP: ${Math.ceil(params.playerHp)}/${params.playerMaxHp}`);
    this.hpLabel?.setColor(hpColor);

    // Respawn timer
    if (!params.isPlayerAlive && params.respawnTimeRemaining > 0) {
      this.respawnTimerLabel?.setText(`Respawning in ${Math.ceil(params.respawnTimeRemaining / 1000)}...`);
      this.respawnTimerLabel?.setVisible(true);
    } else {
      this.respawnTimerLabel?.setVisible(false);
    }
  }

  showVictory(): void {
    const victory = this.scene.add.text(400, 250, 'CHUNK CLEARED!', {
      fontSize: '48px',
      color: '#4ade80',
      fontFamily: 'Arial',
      stroke: '#000000',
      strokeThickness: 6
    });
    victory.setOrigin(0.5);
    victory.setDepth(400);

    // Animate
    this.scene.tweens.add({
      targets: victory,
      y: 230,
      duration: 1000,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });
  }

  showGameOver(): void {
    const gameOver = this.scene.add.text(400, 250, 'ALL PLAYERS DEAD', {
      fontSize: '48px',
      fontFamily: 'Arial',
      stroke: '#000000',
      strokeThickness: 6
    });
    gameOver.setOrigin(0.5);
    gameOver.setDepth(400);
  }

  destroy(): void {
    this.waveLabel?.destroy();
    this.statusLabel?.destroy();
    this.turretCountLabel?.destroy();
    this.respawnTimerLabel?.destroy();
    this.hpLabel?.destroy();
  }
}
