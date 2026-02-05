import Phaser from 'phaser';

export class MobileControls extends Phaser.GameObjects.Container {
  private joystick: Phaser.GameObjects.Graphics | null = null;
  private stick: Phaser.GameObjects.Graphics | null = null;
  private fireButton: Phaser.GameObjects.Graphics | null = null;
  private toggleButton: Phaser.GameObjects.Graphics | null = null;

  private isVisible: boolean = false;
  private isDragging: boolean = false;
  private joystickRadius: number = 50;
  private maxStickDistance: number = 40;

  public readonly events: Phaser.Events.EventEmitter;

  constructor(scene: Phaser.Scene) {
    super(scene, 0, 0);

    this.events = new Phaser.Events.EventEmitter();
    this.joystickRadius = 50 * Math.min(scene.scale.width / 800, scene.scale.height / 600);

    this.createJoystick(scene);
    this.createFireButton(scene);
    this.createToggleButton(scene);

    this.hide();
    scene.add.existing(this);
  }

  private createJoystick(scene: Phaser.Scene): void {
    const baseX = this.joystickRadius + 20;
    const baseY = scene.scale.height - this.joystickRadius - 20;

    // Base circle
    this.joystick = scene.add.graphics();
    this.joystick.fillStyle(0xffffff, 0.3);
    this.joystick.fillCircle(0, 0, this.joystickRadius);
    this.add(this.joystick);

    // Stick
    this.stick = scene.add.graphics();
    this.stick.fillStyle(0xffffff, 0.8);
    this.stick.fillCircle(0, 0, this.joystickRadius * 0.4);
    this.add(this.stick);

    this.setPosition(baseX, baseY);

    // Joystick touch area
    const joyArea = scene.add.circle(0, 0, this.joystickRadius, 0x000000, 0);
    joyArea.setInteractive();
    this.add(joyArea);

    joyArea.on('pointerdown', (pointer: Phaser.Input.Pointer) => this.onJoystickDown(pointer));
    joyArea.on('pointerup', () => this.onJoystickUp());
    joyArea.on('pointermove', (pointer: Phaser.Input.Pointer) => this.onJoystickMove(pointer));
  }

  private createFireButton(scene: Phaser.Scene): void {
    const buttonRadius = 35;
    const buttonX = scene.scale.width - buttonRadius - 30;
    const buttonY = scene.scale.height - buttonRadius - 30;

    this.fireButton = scene.add.graphics();
    this.fireButton.fillStyle(0xff6b6b, 0.7);
    this.fireButton.fillCircle(0, 0, buttonRadius);
    this.add(this.fireButton);

    const buttonArea = scene.add.circle(0, 0, buttonRadius, 0x000000, 0);
    buttonArea.setInteractive();
    this.add(buttonArea);

    buttonArea.on('pointerdown', () => {
      this.fireButton?.clear();
      this.fireButton?.fillStyle(0xff6b6b, 1);
      this.fireButton?.fillCircle(0, 0, 35);
      this.events.emit('fire');
    });

    buttonArea.on('pointerup', () => {
      this.fireButton?.clear();
      this.fireButton?.fillStyle(0xff6b6b, 0.7);
      this.fireButton?.fillCircle(0, 0, 35);
    });

    this.setPosition(buttonX, buttonY);
  }

  private createToggleButton(scene: Phaser.Scene): void {
    this.toggleButton = scene.add.graphics();
    this.toggleButton.fillStyle(0x333333, 0.9);
    this.toggleButton.fillCircle(20, 20, 20);
    this.toggleButton.fillStyle(0xffffff, 1);
    this.toggleButton.fillTriangle(15, 12, 15, 28, 28, 20);
    this.add(this.toggleButton);

    const toggleArea = scene.add.circle(20, 20, 20, 0x000000, 0);
    toggleArea.setInteractive();
    this.add(toggleArea);

    toggleArea.on('pointertap', () => this.toggle());

    this.setPosition(scene.scale.width - 40, 40);
  }

  private onJoystickDown(pointer: Phaser.Input.Pointer): void {
    this.isDragging = true;
    this.updateJoystick(pointer);
  }

  private onJoystickUp(): void {
    this.isDragging = false;
    if (this.stick) {
      this.scene.tweens.add({
        targets: this.stick,
        x: 0,
        y: 0,
        duration: 100,
        ease: 'Back.easeOut'
      });
    }
    this.events.emit('move', { x: 0, y: 0 });
  }

  private onJoystickMove(pointer: Phaser.Input.Pointer): void {
    if (!this.isDragging) return;
    this.updateJoystick(pointer);
  }

  private updateJoystick(pointer: Phaser.Input.Pointer): void {
    if (!this.stick || !this.joystick) return;

    const dx = pointer.worldX - this.x;
    const dy = pointer.worldY - this.y;
    const distance = Math.min(Math.sqrt(dx * dx + dy * dy), this.maxStickDistance);
    const angle = Math.atan2(dy, dx);

    const stickX = Math.cos(angle) * distance;
    const stickY = Math.sin(angle) * distance;

    this.stick.setPosition(stickX, stickY);

    // Normalize to -1 to 1
    const normalizedX = (stickX / this.maxStickDistance);
    const normalizedY = (stickY / this.maxStickDistance);

    this.events.emit('move', { x: normalizedX, y: normalizedY });
  }

  toggle(): void {
    if (this.isVisible) {
      this.hide();
    } else {
      this.show();
    }
  }

  hide(): void {
    this.isVisible = false;
    this.setVisible(false);
    this.setDepth(-100);
  }

  show(): void {
    this.isVisible = true;
    this.setVisible(true);
    this.setDepth(100);
  }

  destroy(): void {
    this.events.destroy();
    super.destroy();
  }
}
