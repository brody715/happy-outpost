import Phaser from 'phaser';
import { Outpost } from '../entities/Outpost';
import { Player } from '../entities/Player';
import { Enemy } from '../entities/Enemy';
import { Projectile } from '../entities/Projectile';
import { Turret } from '../entities/Turret';
import { Pet } from '../entities/Pet';
import { WaveSystem } from '../systems/WaveSystem';
import { RespawnSystem } from '../systems/RespawnSystem';
import { OutpostSystem } from '../systems/OutpostSystem';
import { UpgradeSystem } from '../systems/UpgradeSystem';
import { EnemyFactory } from '../entities/EnemyFactory';
import { EnemyType } from '../shared/types';
import { WaveState, OutpostState, ChunkStatus, ProjectileData } from '../shared/types';
import { Hud } from '../ui/Hud';
import { MobileControls } from '../ui/MobileControls';
import { bgmSystem } from '../audio/BgmSystem';
import { COLORS, CHUNK_WIDTH, CHUNK_HEIGHT, ENEMY_DAMAGE_ON_TOUCH } from '../shared/constants';
import { createClientInputMsg, createPlaceTurretMsg } from '../net/messages';
import { NetSystem, getNetSystem } from '../net/NetSystem';
import * as sfx from '../audio/sfx';

export class ChunkScene extends Phaser.Scene {
  // Game state
  private localPlayerId: string = '';
  private isHost: boolean = false;
  private chunkStatus: ChunkStatus = ChunkStatus.Running;
  private tick: number = 0;

  // Entities
  private outpost: Outpost | null = null;
  private players: Map<string, Player> = new Map();
  private enemies: Map<string, Enemy> = new Map();
  private projectiles: Map<string, Projectile> = new Map();
  private turrets: Map<string, Turret> = new Map();
  private pets: Map<string, Pet> = new Map();

  // Systems
  private waveSystem: WaveSystem | null = null;
  private respawnSystem: RespawnSystem | null = null;
  private outpostSystem: OutpostSystem | null = null;
  private upgradeSystem: UpgradeSystem | null = null;

  // Networking
  private net: NetSystem | null = null;

  // Input
  private inputKeys: Map<string, boolean> = new Map();
  private inputSeq: number = 0;

  // UI
  private hud: Hud | null = null;
  private mobileControls: MobileControls | null = null;
  private mobileInput: { moveX: number; moveY: number } = { moveX: 0, moveY: 0 };

  // Timers
  private snapshotTimer: number = 0;
  private snapshotInterval: number = 66; // ~15 snapshots per second

  constructor() {
    super('ChunkScene');
  }

  create(data?: { playerId?: string; isHost?: boolean; wsUrl?: string }): void {
    // Initialize game state
    this.localPlayerId = data?.playerId || `player_${Math.random().toString(36).substr(2, 9)}`;
    // Single-player: auto-host if no server URL provided
    this.isHost = data?.isHost || !data?.wsUrl;

    // Create graphics layer for background
    const bg = this.add.graphics();
    bg.fillStyle(COLORS.background, 1);
    bg.fillRect(0, 0, CHUNK_WIDTH, CHUNK_HEIGHT);
    bg.setDepth(-1);

    // Initialize systems
    this.initSystems();

    // Initialize networking
    this.initNetworking(data?.wsUrl);

    // Create entities
    this.createEntities();

    // Setup input
    this.setupInput();

    // Setup UI
    this.createUI();

    // Setup audio
    this.setupAudio();

    // Start wave if host
    if (this.isHost) {
      this.waveSystem?.startWave();
    }
  }

  private initSystems(): void {
    this.waveSystem = new WaveSystem();
    this.respawnSystem = new RespawnSystem();
    this.outpostSystem = new OutpostSystem();
    this.upgradeSystem = new UpgradeSystem();

    // Set callbacks
    this.waveSystem.setCallbacks(
      (id, x, y, hp, speed) => this.spawnEnemy(id, x, y, hp, speed),
      (data) => this.spawnEnemy(data.id, data.x, data.y, data.hp, data.speed, data.type),
      () => this.onWaveComplete(),
      () => this.onChunkClear()
    );
  }

  private initNetworking(wsUrl?: string): void {
    this.net = getNetSystem();

    if (wsUrl) {
      // Create new net system with URL
      this.net = new NetSystem(this.localPlayerId, wsUrl);
    }

    this.net.on('onMessage', (msg) => this.handleNetworkMessage(msg));
  }

  private createEntities(): void {
    // Create outpost
    this.outpost = new Outpost(this);

    // Create local player
    const localPlayer = new Player(this, this.localPlayerId, this.isHost, 400, 400);
    this.players.set(this.localPlayerId, localPlayer);

    // Create pet for local player
    const pet = new Pet(this, `pet_${this.localPlayerId}`, this.localPlayerId, 420, 400);
    this.pets.set(pet.petId, pet);
  }

  private setupInput(): void {
    // Keyboard
    this.input.keyboard?.on('keydown-W', () => this.inputKeys.set('up', true));
    this.input.keyboard?.on('keydown-S', () => this.inputKeys.set('down', true));
    this.input.keyboard?.on('keydown-A', () => this.inputKeys.set('left', true));
    this.input.keyboard?.on('keydown-D', () => this.inputKeys.set('right', true));
    this.input.keyboard?.on('keydown-UP', () => this.inputKeys.set('up', true));
    this.input.keyboard?.on('keydown-DOWN', () => this.inputKeys.set('down', true));
    this.input.keyboard?.on('keydown-LEFT', () => this.inputKeys.set('left', true));
    this.input.keyboard?.on('keydown-RIGHT', () => this.inputKeys.set('right', true));

    this.input.keyboard?.on('keyup-W', () => this.inputKeys.set('up', false));
    this.input.keyboard?.on('keyup-S', () => this.inputKeys.set('down', false));
    this.input.keyboard?.on('keyup-A', () => this.inputKeys.set('left', false));
    this.input.keyboard?.on('keyup-D', () => this.inputKeys.set('right', false));
    this.input.keyboard?.on('keyup-UP', () => this.inputKeys.set('up', false));
    this.input.keyboard?.on('keyup-DOWN', () => this.inputKeys.set('down', false));
    this.input.keyboard?.on('keyup-LEFT', () => this.inputKeys.set('left', false));
    this.input.keyboard?.on('keyup-RIGHT', () => this.inputKeys.set('right', false));

    // Mouse click for turret placement
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.handleTurretPlacement(pointer.x, pointer.y);
    });
  }

  private createUI(): void {
    this.hud = new Hud(this);
    this.hud.create();

    // Mobile controls (hidden by default)
    this.mobileControls = new MobileControls(this);
    this.mobileControls.events.on('move', (data: { x: number; y: number }) => {
      this.mobileInput.moveX = data.x;
      this.mobileInput.moveY = data.y;
    });
    this.mobileControls.events.on('fire', () => {
      // Trigger immediate fire from mobile
      this.triggerMobileFire();
    });
  }

  private triggerMobileFire(): void {
    const localPlayer = this.players.get(this.localPlayerId);
    if (!localPlayer || !localPlayer.isAlive) return;

    const enemiesForShooting = Array.from(this.enemies.values()).map(e => ({
      id: e.enemyId,
      x: e.getPosition()?.x || 0,
      y: e.getPosition()?.y || 0,
      hp: e.hp
    }));

    localPlayer.tryAutoFire(Date.now(), enemiesForShooting, (proj) => {
      this.spawnProjectile(proj);
    });
  }

  private setupAudio(): void {
    // Initialize audio on first interaction
    this.input.keyboard?.once('keydown', () => {
      sfx.initAudio();
      bgmSystem.init();
      bgmSystem.start();
    });
    this.input.once('pointerdown', () => {
      sfx.initAudio();
      bgmSystem.init();
      bgmSystem.start();
    });
  }

  update(time: number, delta: number): void {
    if (!this.outpost) return;

    const dtMs = delta;
    const nowMs = time;

    // Process network messages
    this.processNetworkMessages();

    // Host-only: update game state
    if (this.isHost) {
      this.updateAsHost(dtMs, nowMs);
    }

    // All: update local player and entities
    this.updateLocalPlayer(dtMs, nowMs);
    this.updateEnemies(dtMs);
    this.updateProjectiles(dtMs, nowMs);
    this.checkCollisions();
    this.updateUI();

    // Send input to host (if not host)
    if (!this.isHost && this.net?.isConnected()) {
      this.sendInput();
    }

    this.tick++;
  }

  private updateAsHost(dtMs: number, nowMs: number): void {
    if (!this.waveSystem || !this.respawnSystem || !this.outpostSystem || !this.outpost) return;

    // Update wave system
    const waveState = this.waveSystem.update(dtMs);

    // Check outpost activation after wave 3
    if (this.outpostSystem.shouldActivateOutpost(waveState.waveIndex, waveState.waveState)) {
      if (this.outpost.state !== OutpostState.Activated) {
        this.outpost.activate();
        sfx.playOutpostActivate();
      }
    }

    // Update turrets
    const enemiesForTurret = Array.from(this.enemies.values()).map(e => ({
      id: e.enemyId,
      x: e.getPosition()?.x || 0,
      y: e.getPosition()?.y || 0,
      hp: e.hp
    }));

    this.outpostSystem.updateTurrets(nowMs, enemiesForTurret, (proj) => {
      this.spawnProjectile(proj);
    });

    // Update respawn system
    this.respawnSystem.update(
      dtMs,
      Array.from(this.players.values()),
      this.outpost,
      (enemy) => this.despawnEnemy(enemy.enemyId),
      () => this.resetChunk()
    );

    // Broadcast state
    this.snapshotTimer += dtMs;
    if (this.snapshotTimer >= this.snapshotInterval) {
      this.snapshotTimer = 0;
      this.broadcastState();
    }
  }

  private updateLocalPlayer(dtMs: number, nowMs: number): void {
    const localPlayer = this.players.get(this.localPlayerId);
    if (!localPlayer) return;

    // Handle keyboard movement
    const keyMoveX = (this.inputKeys.get('right') ? 1 : 0) - (this.inputKeys.get('left') ? 1 : 0);
    const keyMoveY = (this.inputKeys.get('down') ? 1 : 0) - (this.inputKeys.get('up') ? 1 : 0);

    // Combine keyboard + mobile input
    const moveX = keyMoveX || this.mobileInput.moveX;
    const moveY = keyMoveY || this.mobileInput.moveY;

    const input = { moveX, moveY };

    localPlayer.updateInput(dtMs, input, nowMs);

    // Auto-fire at enemies
    const enemiesForShooting = Array.from(this.enemies.values()).map(e => ({
      id: e.enemyId,
      x: e.getPosition()?.x || 0,
      y: e.getPosition()?.y || 0,
      hp: e.hp
    }));

    localPlayer.tryAutoFire(nowMs, enemiesForShooting, (proj) => {
      this.spawnProjectile(proj);
    });

    // Update pet
    const pet = this.pets.get(`pet_${this.localPlayerId}`);
    if (pet) {
      pet.follow(localPlayer, dtMs);
      pet.tryFire(nowMs, Array.from(this.enemies.values()), (proj) => {
        this.spawnProjectile(proj);
      });
    }
  }

  private updateEnemies(dtMs: number): void {
    const players = Array.from(this.players.values());
    for (const enemy of this.enemies.values()) {
      enemy.update(dtMs, players);
    }
  }

  private updateProjectiles(dtMs: number, nowMs: number): void {
    const toRemove: string[] = [];

    for (const projectile of this.projectiles.values()) {
      const result = projectile.update(dtMs, nowMs);
      if (!result) {
        toRemove.push(projectile.id);
      }
    }

    for (const id of toRemove) {
      const proj = this.projectiles.get(id);
      if (proj) {
        proj.destroy();
        this.projectiles.delete(id);
      }
    }

    // Debug: Log projectile count
    // console.log(`Projectiles: ${this.projectiles.size}, Removed: ${toRemove.length}`);
  }

  private checkCollisions(): void {
    const projectilesToRemove: string[] = [];
    const enemiesToRemove: string[] = [];

    for (const projectile of this.projectiles.values()) {
      // Skip if projectile already marked for removal
      if (projectilesToRemove.includes(projectile.id)) continue;

      // Check enemy collisions - use larger collision distance
      for (const enemy of this.enemies.values()) {
        const pos = enemy.getPosition();
        if (!pos) continue;

        // Enemy radius + projectile radius + margin
        const enemyRadius = enemy.size / 2;
        const collisionDist = enemyRadius + 20;

        const dx = projectile.x - pos.x;
        const dy = projectile.y - pos.y;
        const distSq = dx * dx + dy * dy;

        if (distSq < collisionDist * collisionDist) {
          enemy.takeDamage(projectile.damage);
          projectilesToRemove.push(projectile.id);
          sfx.playEnemyHit();

          if (enemy.hp <= 0) {
            enemiesToRemove.push(enemy.enemyId);
            const xpValue = enemy.getXpValue();
            if (projectile.ownerType === 'pet' && this.upgradeSystem) {
              this.upgradeSystem.awardPetXp(projectile.ownerId, xpValue);
            } else if (projectile.ownerType === 'player' && this.upgradeSystem) {
              this.upgradeSystem.awardPlayerXp(projectile.ownerId, xpValue);
            }
            this.waveSystem?.enemyKilled(enemy.enemyType);
            sfx.playEnemyDie();
          }
          break;
        }
      }
    }

    // Remove hit projectiles
    for (const id of projectilesToRemove) {
      const proj = this.projectiles.get(id);
      if (proj) {
        proj.destroy();
        this.projectiles.delete(id);
      }
    }

    // Remove dead enemies
    for (const id of enemiesToRemove) {
      this.despawnEnemy(id);
    }

    // Check player-enemy collisions
    for (const player of this.players.values()) {
      if (!player.isAlive) continue;

      const playerPos = player.getPosition();
      if (!playerPos) continue;

      for (const enemy of this.enemies.values()) {
        const enemyPos = enemy.getPosition();
        if (!enemyPos) continue;

        const dx = playerPos.x - enemyPos.x;
        const dy = playerPos.y - enemyPos.y;
        const distSq = dx * dx + dy * dy;

        if (distSq < 32 * 32) {
          player.takeDamage(ENEMY_DAMAGE_ON_TOUCH);
          sfx.playPlayerHit();

          if (!player.isAlive) {
            player.die();
            sfx.playPlayerDie();
          }
        }
      }
    }
  }

  private spawnEnemy(id: string, x: number, y: number, _hp: number, _speed: number, type?: EnemyType): void {
    if (this.enemies.has(id)) return;
    const enemy = EnemyFactory.create(this, id, x, y, type || EnemyType.Medium);
    this.enemies.set(id, enemy);
  }

  private despawnEnemy(id: string): void {
    const enemy = this.enemies.get(id);
    if (enemy) {
      enemy.destroy();
      this.enemies.delete(id);
    }
  }

  private spawnProjectile(data: ProjectileData): void {
    if (this.projectiles.has(data.id)) return;

    const projectile = new Projectile(this, data);
    this.projectiles.set(data.id, projectile);

    if (data.ownerType === 'player') {
      sfx.playShoot();
    } else if (data.ownerType === 'pet') {
      sfx.playPetAttack();
    }
  }

  private handleTurretPlacement(x: number, y: number): void {
    if (!this.outpost || !this.outpostSystem) return;

    if (!this.outpostSystem.canPlaceTurret(this.outpost)) {
      return;
    }

    if (!this.outpost.contains(new Phaser.Math.Vector2(x, y))) {
      return;
    }

    const turretId = `turret_${Date.now()}_${Math.random()}`;
    const turret = this.outpostSystem.placeTurret(this, turretId, x, y, this.outpost);

    if (turret) {
      this.turrets.set(turretId, turret);
      sfx.playTurretPlace();

      // Send to host
      if (!this.isHost && this.net?.isConnected()) {
        this.net.send(createPlaceTurretMsg(this.localPlayerId, x, y));
      }
    }
  }

  private onWaveComplete(): void {
    sfx.playWaveComplete();

    // Auto-start next wave after delay
    setTimeout(() => {
      this.waveSystem?.startWave();
    }, 2000);
  }

  private onChunkClear(): void {
    this.chunkStatus = ChunkStatus.Cleared;
    sfx.playChunkClear();
  }

  private resetChunk(): void {
    // Clear enemies
    for (const enemy of this.enemies.values()) {
      enemy.destroy();
    }
    this.enemies.clear();

    // Clear projectiles
    for (const projectile of this.projectiles.values()) {
      projectile.destroy();
    }
    this.projectiles.clear();

    // Reset turrets
    this.outpostSystem?.clearAll();
    this.turrets.clear();

    // Reset players
    for (const player of this.players.values()) {
      player.respawn(this.outpost!.respawnPoint);
    }

    // Reset systems
    this.waveSystem?.reset();
    this.respawnSystem?.reset();
    this.upgradeSystem?.reset();
    this.outpost?.reset();

    // Restart waves
    this.waveSystem?.startWave();
    this.chunkStatus = ChunkStatus.Running;
  }

  private sendInput(): void {
    const input = {
      moveX: (this.inputKeys.get('right') ? 1 : 0) - (this.inputKeys.get('left') ? 1 : 0),
      moveY: (this.inputKeys.get('down') ? 1 : 0) - (this.inputKeys.get('up') ? 1 : 0)
    };

    if (input.moveX !== 0 || input.moveY !== 0) {
      const msg = createClientInputMsg(this.localPlayerId, this.inputSeq++, input.moveX, input.moveY);
      this.net?.send(msg);
    }
  }

  private processNetworkMessages(): void {
    if (!this.net) return;

    const messages = this.net.pollMessages();
    for (const msg of messages) {
      this.handleNetworkMessage(msg);
    }
  }

  private handleNetworkMessage(msg: any): void {
    switch (msg.type) {
      case 'state_snapshot':
        this.applyStateSnapshot(msg);
        break;
      case 'spawn_enemy':
        this.spawnEnemy(msg.enemyId, msg.x, msg.y, 30, 80);
        break;
      case 'despawn_enemy':
        this.despawnEnemy(msg.enemyId);
        break;
      case 'wave_update':
        // Update wave display
        break;
      case 'outpost_update':
        if (this.outpost && msg.state === 'Activated') {
          this.outpost.activate();
        }
        break;
      case 'chunk_reset':
        this.resetChunk();
        break;
    }
  }

  private applyStateSnapshot(snapshot: any): void {
    // Update players
    for (const playerState of snapshot.players) {
      const player = this.players.get(playerState.id);
      if (player) {
        player.updateFromState(playerState);
      }
    }

    // Update enemies
    for (const enemyState of snapshot.enemies) {
      let enemy = this.enemies.get(enemyState.id);
      if (!enemy) {
        enemy = new Enemy(this, enemyState.id, enemyState.x, enemyState.y, enemyState.hp, 80);
        this.enemies.set(enemyState.id, enemy);
      } else {
        enemy.setPosition(enemyState.x, enemyState.y);
        enemy.hp = enemyState.hp;
      }
    }

    // Update projectiles
    // For MVP, projectiles can be client-predicted
  }

  private broadcastState(): void {
    if (!this.net) return;

    const players = Array.from(this.players.values()).map(p => ({
      id: p.playerId,
      x: p.getPosition()?.x || 0,
      y: p.getPosition()?.y || 0,
      hp: p.hp,
      maxHp: p.maxHp,
      isAlive: p.isAlive,
      respawnRemainingMs: p.respawnRemainingMs
    }));

    const enemies = Array.from(this.enemies.values()).map(e => ({
      id: e.enemyId,
      x: e.getPosition()?.x || 0,
      y: e.getPosition()?.y || 0,
      hp: e.hp,
      type: e.enemyType
    }));

    const projectiles = Array.from(this.projectiles.values()).map(p => ({
      id: p.id,
      x: p.x,
      y: p.y,
      vx: p.vx,
      vy: p.vy,
      ownerType: p.ownerType,
      ownerId: p.ownerId
    }));

    // Include XP data
    const playerXp: Record<string, number> = {};
    const playerLevels: Record<string, number> = {};
    const petXp: Record<string, number> = {};
    const petLevels: Record<string, number> = {};

    for (const player of players) {
      playerXp[player.id] = this.upgradeSystem?.getPlayerXp(player.id) || 0;
      playerLevels[player.id] = this.upgradeSystem?.getPlayerLevel(player.id) || 1;
    }

    for (const pet of this.pets.values()) {
      petXp[pet.petId] = this.upgradeSystem?.getPetXp(pet.petId) || 0;
      petLevels[pet.petId] = this.upgradeSystem?.getPetLevel(pet.petId) || 1;
    }

    this.net.broadcastState({
      type: 'state_snapshot',
      tick: this.tick,
      players,
      enemies,
      projectiles,
      xpData: {
        playerXp,
        playerLevels,
        petXp,
        petLevels
      }
    });
  }

  private updateUI(): void {
    const localPlayer = this.players.get(this.localPlayerId);

    this.hud?.update({
      waveIndex: this.waveSystem?.waveIndex || 1,
      waveState: this.waveSystem?.waveState || WaveState.Idle,
      enemiesRemaining: this.waveSystem?.enemiesRemaining || 0,
      turretCount: this.outpostSystem?.getTurretCount() || 0,
      maxTurrets: 2,
      chunkStatus: this.chunkStatus,
      playerHp: localPlayer?.hp || 0,
      playerMaxHp: localPlayer?.maxHp || 100,
      isPlayerAlive: localPlayer?.isAlive || false,
      respawnTimeRemaining: localPlayer?.respawnRemainingMs || 0
    });
  }

  shutdown(): void {
    // Cleanup
    this.outpost?.destroy();
    this.players.forEach(p => p.destroy());
    this.enemies.forEach(e => e.destroy());
    this.projectiles.forEach(p => p.destroy());
    this.turrets.forEach(t => t.destroy());
    this.pets.forEach(p => p.destroy());
    this.mobileControls?.destroy();

    this.net?.disconnect();
  }
}
