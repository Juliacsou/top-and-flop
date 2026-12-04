const MUTE_STORAGE_KEY = 'top_and_flop_muted';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean;

  constructor() {
    this.muted = localStorage.getItem(MUTE_STORAGE_KEY) === 'true';
  }

  private getContext(): AudioContext | null {
    if (this.muted) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  isMuted(): boolean {
    return this.muted;
  }

  toggleMute(): boolean {
    this.muted = !this.muted;
    localStorage.setItem(MUTE_STORAGE_KEY, String(this.muted));
    return this.muted;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'triangle',
    volume = 0.14,
    delay = 0,
    endFreq?: number
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playRouletteTick() {
    this.playTone(540, 0.045, 'square', 0.06, 0, 320);
  }

  playLockIn() {
    this.playTone(523.25, 0.09, 'triangle', 0.16, 0);
    this.playTone(783.99, 0.14, 'triangle', 0.18, 0.08);
  }

  playTimerTick(urgent = false) {
    if (urgent) {
      this.playTone(880, 0.09, 'sawtooth', 0.14, 0, 660);
    } else {
      this.playTone(440, 0.05, 'sine', 0.08, 0);
    }
  }

  playBuzzer() {
    this.playTone(195, 0.48, 'sawtooth', 0.18, 0, 145);
    this.playTone(150, 0.48, 'square', 0.12, 0.03, 110);
  }

  playTopChime() {
    this.playTone(523.25, 0.1, 'triangle', 0.15, 0);
    this.playTone(659.25, 0.1, 'triangle', 0.15, 0.07);
    this.playTone(1046.5, 0.22, 'triangle', 0.18, 0.14);
  }

  playFlopSlide() {
    this.playTone(330, 0.18, 'sawtooth', 0.12, 0, 290);
    this.playTone(280, 0.28, 'sawtooth', 0.14, 0.16, 155);
  }

  playPodiumFanfare() {
    const notes = [
      { f: 523.25, d: 0.11, t: 0 },
      { f: 659.25, d: 0.11, t: 0.11 },
      { f: 783.99, d: 0.11, t: 0.22 },
      { f: 1046.5, d: 0.35, t: 0.33 },
    ];
    notes.forEach((n) => this.playTone(n.f, n.d, 'triangle', 0.16, n.t));
  }
}

export const soundEngine = new SoundEngine();
