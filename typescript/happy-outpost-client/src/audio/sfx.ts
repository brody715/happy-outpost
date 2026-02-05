import { zzfx, initAudio } from './zzfx';

// Re-export initAudio for convenience
export { initAudio };

// Initialize audio on first user interaction
let audioInitialized = false;

function ensureAudioInit(): void {
  if (!audioInitialized) {
    initAudio();
    audioInitialized = true;
  }
}

// Game Sound Effects

export function playShoot(): void {
  ensureAudioInit();
  // Sharp, quick pew - high pitch sine wave
  zzfx(0.3, 0.05, 800, 0.01, 0.02, 0.1, 0, 0, -100);
}

export function playEnemyHit(): void {
  ensureAudioInit();
  // Crunchy hit sound
  zzfx(0.2, 0.1, 150, 0, 0.02, 0.05, 2, 0, 0, 0, 0, 0, 0, 0.3);
}

export function playEnemyDie(): void {
  ensureAudioInit();
  // Low thud
  zzfx(0.4, 0.05, 80, 0.01, 0.1, 0.2, 2, 1, 0, 0, 0, 0, 0, 0.2);
}

export function playPlayerHit(): void {
  ensureAudioInit();
  // Pain grunt equivalent
  zzfx(0.3, 0.05, 200, 0, 0.03, 0.08, 3, 0, 0, 0, 0, 0, 0, 0.4);
}

export function playPlayerDie(): void {
  ensureAudioInit();
  // Dramatic death
  zzfx(0.5, 0.05, 100, 0.02, 0.2, 0.4, 0, 2, -50, 0, 0, 0, 0.1, 0.3);
}

export function playRespawn(): void {
  ensureAudioInit();
  // Ascending magical sound
  zzfx(0.3, 0, 300, 0.05, 0.1, 0.3, 0, 0, 50, 0, 0, 0.1, 0, 0);
}

export function playTurretPlace(): void {
  ensureAudioInit();
  // Mechanical placement sound
  zzfx(0.4, 0.02, 400, 0.01, 0.05, 0.1, 1, 0, 0, 0, 0, 0, 0, 0);
}

export function playWaveComplete(): void {
  ensureAudioInit();
  // Triumphant ascending notes
  zzfx(0.3, 0, 523, 0.05, 0.05, 0.1, 0, 0, 80, 0, 0, 0, 0, 0);
}

export function playOutpostActivate(): void {
  ensureAudioInit();
  // Power up sound
  zzfx(0.4, 0, 440, 0.02, 0.1, 0.3, 0, 0, 30, 0, 0, 0.2, 0, 0);
}

export function playChunkClear(): void {
  ensureAudioInit();
  // Victory fanfare
  zzfx(0.4, 0, 523, 0.05, 0.1, 0.2, 0, 0, 50, 0, 0, 0, 0, 0);
  setTimeout(() => zzfx(0.35, 0, 659, 0.05, 0.1, 0.2, 0, 0, 50, 0, 0, 0, 0, 0), 150);
  setTimeout(() => zzfx(0.35, 0, 784, 0.05, 0.15, 0.3, 0, 0, 50, 0, 0, 0, 0, 0), 300);
}

export function playPetAttack(): void {
  ensureAudioInit();
  // Quick friendly pew
  zzfx(0.2, 0.05, 600, 0.01, 0.01, 0.05, 0, 0, -50);
}

// For testing - play all sounds
export function testAllSounds(): void {
  setTimeout(() => playShoot(), 0);
  setTimeout(() => playEnemyHit(), 500);
  setTimeout(() => playEnemyDie(), 1000);
  setTimeout(() => playPlayerHit(), 1500);
  setTimeout(() => playPlayerDie(), 2000);
  setTimeout(() => playRespawn(), 2500);
  setTimeout(() => playTurretPlace(), 3000);
  setTimeout(() => playWaveComplete(), 3500);
  setTimeout(() => playOutpostActivate(), 4000);
  setTimeout(() => playChunkClear(), 4500);
}
