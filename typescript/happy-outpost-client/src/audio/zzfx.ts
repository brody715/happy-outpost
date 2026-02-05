/**
 * ZzFX - Zuper Zmall Zound Zynth - Micro Edition
 * MIT License - Copyright 2019 Frank Force
 */

let audioContext: AudioContext | null = null;

export function initAudio(): void {
  if (!audioContext) {
    audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
}

export function zzfx(
  volume: number = 0.3,
  randomness: number = 0.05,
  frequency: number = 220,
  attack: number = 0,
  sustain: number = 0,
  release: number = 0.1,
  shape: number = 0,
  shapeCurve: number = 1,
  slide: number = 0,
  deltaSlide: number = 0,
  pitchJump: number = 0,
  repeatTime: number = 0,
  noise: number = 0,
  modulation: number = 0,
  bitCrush: number = 0,
  delay: number = 0,
  sustainVolume: number = 1,
  decay: number = 0,
  tremolo: number = 0
): void {
  if (!audioContext) {
    initAudio();
    if (!audioContext) return;
  }

  const sampleRate = audioContext!.sampleRate;
  const length = sampleRate * (attack + sustain + release + decay + delay);
  const buffer = audioContext!.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);

  let t = 0;
  let t2 = 0;
  let slide2 = slide;
  let frequency2 = frequency;

  for (let i = 0; i < length; i++) {
    t = i / sampleRate;
    t2 = t + (repeatTime > 0 ? (1 - Math.floor(t / repeatTime) % 2) * pitchJump + (Math.floor(t / repeatTime) % 2) * pitchJump * (1 + 100 * randomness) : 0);

    frequency2 += slide2 * sampleRate / (sampleRate + t2);
    slide2 += deltaSlide * sampleRate / (sampleRate + t2);

    const phase = (Math.PI * 2 * frequency2 * t2) % (Math.PI * 2);
    let sample = 0;

    switch (shape % 4) {
      case 0: sample = Math.sin(phase); break;
      case 1: sample = ((phase % (Math.PI * 2)) / (Math.PI) - 0.5) * 2; break;
      case 2: sample = ((phase % (Math.PI * 2)) / (Math.PI) - 0.5) * 2 * (t2 % 0.05 < 0.025 ? 1 : -1); break;
      case 3: sample = ((phase % (Math.PI * 2)) / (Math.PI * 2) - 0.5) * 2; break;
    }

    sample = Math.pow(Math.abs(sample), shapeCurve);
    sample = sample * (1 - noise) + (Math.random() * 2 - 1) * noise;
    sample = sample * (1 - modulation) + (Math.sin(phase * 10) * modulation);

    const envelope = Math.min(1, t / (attack + 0.001));
    const sustainLevel = 1 - (t - attack) / (sustain + decay + 0.001);
    const sustainEnv = Math.max(0, sustainLevel * sustainVolume);
    const releaseEnv = t > attack + sustain + decay ? Math.max(0, 1 - (t - attack - sustain - decay) / release) : 1;
    const tremoloEnv = 1 - tremolo * (Math.sin(t * 10) * 0.5 + 0.5);

    sample *= envelope * sustainEnv * releaseEnv * tremoloEnv * volume;

    if (bitCrush > 0) {
      sample = Math.round(sample * Math.pow(2, bitCrush)) / Math.pow(2, bitCrush);
    }

    if (delay > 0 && i > sampleRate * delay) {
      sample += data[i - Math.floor(sampleRate * delay)] * 0.3;
    }

    data[i] = sample;
  }

  const source = audioContext!.createBufferSource();
  source.buffer = buffer;
  source.connect(audioContext!.destination);
  source.start();
}

// Convenience wrapper for simple sounds
export function zzfxPlay(
  frequency: number,
  volume: number = 0.3,
  attack: number = 0.01,
  sustain: number = 0.05,
  release: number = 0.1,
  shape: number = 0
): void {
  zzfx(volume, 0.05, frequency, attack, sustain, release, shape);
}
