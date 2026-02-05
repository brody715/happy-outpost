// Game Constants

// Wave Configuration (5 waves as per MVP)
export const WAVE_CONFIGS = [
  { wave: 1, enemyCount: 8, spawnIntervalMs: 500, enemyHp: 30, enemySpeed: 80 },
  { wave: 2, enemyCount: 12, spawnIntervalMs: 450, enemyHp: 40, enemySpeed: 90 },
  { wave: 3, enemyCount: 16, spawnIntervalMs: 400, enemyHp: 50, enemySpeed: 100 }, // activates Outpost after clear
  { wave: 4, enemyCount: 22, spawnIntervalMs: 320, enemyHp: 60, enemySpeed: 110 },
  { wave: 5, enemyCount: 35, spawnIntervalMs: 220, enemyHp: 80, enemySpeed: 120 }  // final wave
];

// Player Constants
export const PLAYER_HP = 100;
export const PLAYER_MAX_HP = 100;
export const PLAYER_MOVE_SPEED = 200;
export const PLAYER_FIRE_COOLDOWN_MS = 300;
export const PLAYER_PROJECTILE_SPEED = 400;
export const PLAYER_PROJECTILE_DAMAGE = 15;

// Enemy Constants
export const ENEMY_DAMAGE_ON_TOUCH = 10;
export const ENEMY_ATTACK_COOLDOWN_MS = 1000;

// Enemy Types
export const ENEMY_SMALL_SIZE = 16;
export const ENEMY_SMALL_HP = 20;
export const ENEMY_SMALL_SPEED = 120;
export const ENEMY_SMALL_XP = 10;

export const ENEMY_MEDIUM_SIZE = 24;
export const ENEMY_MEDIUM_HP = 40;
export const ENEMY_MEDIUM_SPEED = 90;
export const ENEMY_MEDIUM_XP = 20;

export const ENEMY_LARGE_SIZE = 36;
export const ENEMY_LARGE_HP = 100;
export const ENEMY_LARGE_SPEED = 60;
export const ENEMY_LARGE_XP = 40;

export const ENEMY_BOSS_SIZE = 48;
export const ENEMY_BOSS_HP = 500;
export const ENEMY_BOSS_SPEED = 40;
export const ENEMY_BOSS_XP = 200;

// Enemy Colors
export const ENEMY_COLORS = {
  small: 0xfb923c,      // orange
  medium: 0xf87171,     // red
  large: 0x991b1b,     // dark red
  boss: 0xff0000        // bright red
};

// XP Constants
export const PLAYER_XP_PER_LEVEL = 100;
export const PET_XP_PER_LEVEL = 80;
export const XP_DROP_SMALL = 10;
export const XP_DROP_MEDIUM = 20;
export const XP_DROP_LARGE = 40;
export const XP_DROP_BOSS = 200;

// Level Multipliers
export const PLAYER_DAMAGE_PER_LEVEL = 0.10;
export const PLAYER_FIRE_RATE_PER_LEVEL = 0.08;
export const PLAYER_SPEED_PER_LEVEL = 0.05;
export const PET_DAMAGE_PER_LEVEL = 0.12;
export const PET_FIRE_RATE_PER_LEVEL = 0.10;

// Turret Constants
export const TURRET_HP = 150;
export const TURRET_FIRE_COOLDOWN_MS = 500;
export const TURRET_DAMAGE = 20;
export const TURRET_RANGE = 200;
export const TURRET_PROJECTILE_SPEED = 350;
export const MAX_TURRETS = 2;
export const TURRET_COST = 1; // shared across team

// Pet Constants
export const PET_FIRE_COOLDOWN_MS = 400;
export const PET_DAMAGE = 12;
export const PET_RANGE = 180;
export const PET_PROJECTILE_SPEED = 380;
export const PET_FOLLOW_DISTANCE = 50;

// Respawn System
export const RESPAWN_DELAY_MS = 5000;

// Outpost Constants
export const OUTPOST_RADIUS = 150;
export const OUTPOST_CENTER_X = 400;
export const OUTPOST_CENTER_Y = 300;

// Projectile
export const PROJECTILE_LIFE_MS = 2000;

// Chunk
export const CHUNK_WIDTH = 800;
export const CHUNK_HEIGHT = 600;
export const ENEMY_SPAWN_MARGIN = 50;

// Colors (for Phaser graphics)
export const COLORS = {
  player: 0x4ade80,      // green
  playerDark: 0x166534,  // dark green
  enemy: 0xf87171,       // red
  enemyDark: 0x991b1b,   // dark red
  turret: 0x9ca3af,      // gray
  turretDark: 0x4b5563,  // dark gray
  turretCannon: 0x374151,// darker gray
  pet: 0x60a5fa,        // blue
  petDark: 0x1e40af,     // dark blue
  outpost: 0xfbbf24,     // gold/yellow
  outpostRadius: 0xfbbf2433, // transparent gold
  bulletPlayer: 0xfef08a,    // yellow
  bulletTurret: 0xfb923c,    // orange
  bulletPet: 0x22d3ee,       // cyan
  background: 0x2d2d44,      // dark purple-gray
  text: 0xffffff,
  hpBar: 0x22c55e,
  hpBarBg: 0x374151
};
