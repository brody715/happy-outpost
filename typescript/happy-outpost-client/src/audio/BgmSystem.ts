import { zzfx, initAudio } from './zzfx';

interface BgmState {
  enabled: boolean;
  volume: number;
  isPlaying: boolean;
}

class BgmSystem {
  private state: BgmState = {
    enabled: true,
    volume: 0.3,
    isPlaying: false
  };

  private intervalId: number | null = null;
  private beatCount: number = 0;

  init(): void {
    initAudio();
  }

  start(): void {
    if (this.state.isPlaying || !this.state.enabled) return;

    this.state.isPlaying = true;
    this.beatCount = 0;

    // Bass pattern every beat
    this.intervalId = window.setInterval(() => {
      this.playBass(this.beatCount);
      this.playMelody(this.beatCount);
      this.beatCount++;
    }, 500); // 120 BPM = 500ms per beat
  }

  stop(): void {
    if (this.intervalId !== null) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.state.isPlaying = false;
  }

  private playBass(beat: number): void {
    // Bass note on beats 0, 2
    if (beat % 4 === 0 || beat % 4 === 2) {
      const bassFreq = beat % 4 === 0 ? 65 : 82;
      zzfx(
        0.2 * this.state.volume,
        0.02,
        bassFreq,
        0.05,
        0.15,
        0.2,
        3, // square wave
        0,
        0,
        0,
        0,
        0,
        0.1
      );
    }
  }

  private playMelody(beat: number): void {
    // Simple melody pattern
    const melodyPattern = [0, 0, 220, 0, 262, 0, 220, 0];
    const note = melodyPattern[beat % 8];

    if (note > 0) {
      zzfx(
        0.05 * this.state.volume,
        0.02,
        note,
        0.01,
        0.05,
        0.1,
        0,
        0,
        0,
        0,
        0,
        0,
        0
      );
    }
  }

  setVolume(volume: number): void {
    this.state.volume = Math.max(0, Math.min(1, volume));
  }

  toggle(): boolean {
    this.state.enabled = !this.state.enabled;
    if (!this.state.enabled) {
      this.stop();
    } else {
      this.start();
    }
    return this.state.enabled;
  }

  isEnabled(): boolean {
    return this.state.enabled;
  }
}

export const bgmSystem = new BgmSystem();
