import Phaser from 'phaser';
import { COLORS, OUTPOST_CENTER_X, OUTPOST_CENTER_Y, OUTPOST_RADIUS } from '../shared/constants';
import { OutpostState } from '../shared/types';

export class Outpost {
  state: OutpostState;
  center: Phaser.Math.Vector2;
  radius: number;
  respawnPoint: Phaser.Math.Vector2;
  private graphics: Phaser.GameObjects.Graphics | null = null;
  private radiusGraphics: Phaser.GameObjects.Graphics | null = null;

  constructor(scene: Phaser.Scene) {
    this.state = OutpostState.Locked;
    this.center = new Phaser.Math.Vector2(OUTPOST_CENTER_X, OUTPOST_CENTER_Y);
    this.radius = OUTPOST_RADIUS;
    this.respawnPoint = new Phaser.Math.Vector2(OUTPOST_CENTER_X, OUTPOST_CENTER_Y);
    this.createGraphics(scene);
  }

  private createGraphics(scene: Phaser.Scene): void {
    // Radius indicator (semi-transparent)
    this.radiusGraphics = scene.add.graphics();
    this.radiusGraphics.fillStyle(COLORS.outpostRadius, 0.3);
    this.radiusGraphics.fillCircle(this.center.x, this.center.y, this.radius);
    this.radiusGraphics.setDepth(0);

    // Center marker
    this.graphics = scene.add.graphics();
    this.updateGraphics();
    this.graphics.setDepth(10);
  }

  private updateGraphics(): void {
    if (!this.graphics) return;

    this.graphics.clear();

    if (this.state === OutpostState.Activated) {
      // Gold filled circle when activated
      this.graphics.fillStyle(COLORS.outpost, 1);
      this.graphics.fillCircle(this.center.x, this.center.y, 20);
      this.graphics.lineStyle(3, COLORS.outpost, 1);
      this.graphics.strokeCircle(this.center.x, this.center.y, 20);
    } else {
      // Gray outline when locked
      this.graphics.lineStyle(2, 0x666666, 0.5);
      this.graphics.strokeCircle(this.center.x, this.center.y, 15);
    }
  }

  activate(): void {
    if (this.state !== OutpostState.Activated) {
      this.state = OutpostState.Activated;
      this.updateGraphics();
    }
  }

  contains(point: Phaser.Math.Vector2): boolean {
    return this.center.distance(point) <= this.radius;
  }

  reset(): void {
    this.state = OutpostState.Locked;
    this.updateGraphics();
  }

  destroy(): void {
    this.graphics?.destroy();
    this.radiusGraphics?.destroy();
  }
}
