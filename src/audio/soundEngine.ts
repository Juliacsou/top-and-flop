const MUTE_STORAGE_KEY = 'top_and_flop_muted';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private muted: boolean;
  private unlocked = false;

  constructor() {
    this.muted = localStorage.getItem(MUTE_STORAGE_KEY) === 'true';
    this.bindMobileUnlockListeners();
  }

  private bindMobileUnlockListeners() {
    if (typeof window === 'undefined') return;
    const handleGesture = () => {
      this.unlock();
      if (this.ctx && this.ctx.state === 'running') {
        window.removeEventListener('touchstart', handleGesture, true);
        window.removeEventListener('pointerdown', handleGesture, true);
        window.removeEventListener('click', handleGesture, true);
      }
    };
    window.addEventListener('touchstart', handleGesture, { capture: true, passive: true });
    window.addEventListener('pointerdown', handleGesture, { capture: true, passive: true });
    window.addEventListener('click', handleGesture, { capture: true, passive: true });
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;

    // Permite áudio no iOS Safari mesmo com chave lateral silenciosa (iOS 16.4+)
    const nav = navigator as Navigator & { audioSession?: { type: string } };
    if (nav.audioSession && nav.audioSession.type !== 'playback') {
      try {
        nav.audioSession.type = 'playback';
      } catch {
        // ignore unsupported browsers
      }
    }

    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        const comp = this.ctx.createDynamicsCompressor();
        comp.threshold.value = -16;
        comp.knee.value = 18;
        comp.ratio.value = 4;
        comp.attack.value = 0.005;
        comp.release.value = 0.15;

        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.9;
        this.masterGain.connect(comp);
        comp.connect(this.ctx.destination);
      }
    }

    return this.ctx;
  }

  // Deve ser chamado de forma síncrona dentro de toques/cliques no celular
  unlock() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    if (!this.unlocked) {
      try {
        const buffer = ctx.createBuffer(1, 1, 22050);
        const src = ctx.createBufferSource();
        src.buffer = buffer;
        src.connect(ctx.destination);
        src.start(0);
        this.unlocked = true;
      } catch {
        // ignore unlock errors
      }
    }
  }

  private getContext(): AudioContext | null {
    if (this.muted) return null;
    const ctx = this.ensureContext();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  isMuted(): boolean {
    return this.muted;
  }

  toggleMute(): boolean {
    this.muted = !this.muted;
    localStorage.setItem(MUTE_STORAGE_KEY, String(this.muted));
    if (!this.muted) {
      this.unlock();
    }
    return this.muted;
  }

  private playSynthNote(opts: {
    freq: number;
    endFreq?: number;
    duration: number;
    delay?: number;
    type?: OscillatorType;
    volume?: number;
    cutoff?: number;
    vibratoHz?: number;
    vibratoDepth?: number;
  }) {
    const ctx = this.getContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime + (opts.delay ?? 0);
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = opts.type ?? 'triangle';
    osc.frequency.setValueAtTime(opts.freq, now);
    if (opts.endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(20, opts.endFreq),
        now + opts.duration
      );
    }

    if (opts.vibratoHz && opts.vibratoDepth) {
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = opts.vibratoHz;
      lfoGain.gain.value = opts.vibratoDepth;
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      lfo.start(now);
      lfo.stop(now + opts.duration + 0.03);
    }

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(opts.cutoff ?? 3600, now);
    filter.frequency.exponentialRampToValueAtTime(
      Math.max(300, (opts.cutoff ?? 3600) * 0.45),
      now + opts.duration
    );

    const vol = opts.volume ?? 0.16;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + opts.duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + opts.duration + 0.03);
  }

  private playNoisePerc(duration: number, highpassHz: number, volume = 0.08, delay = 0) {
    const ctx = this.getContext();
    if (!ctx || !this.masterGain) return;

    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = highpassHz;
    filter.Q.value = 1.6;

    const gain = ctx.createGain();
    const now = ctx.currentTime + delay;
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(now);
  }

  playRouletteTick() {
    this.playSynthNote({ freq: 680, endFreq: 420, duration: 0.045, type: 'sine', volume: 0.12, cutoff: 2600 });
    this.playNoisePerc(0.025, 2400, 0.05);
  }

  playLockIn() {
    this.playSynthNote({ freq: 523.25, duration: 0.16, type: 'triangle', volume: 0.16, cutoff: 3200 });
    this.playSynthNote({ freq: 659.25, duration: 0.18, delay: 0.05, type: 'triangle', volume: 0.15, cutoff: 3400 });
    this.playSynthNote({ freq: 783.99, duration: 0.24, delay: 0.1, type: 'sine', volume: 0.18, cutoff: 4200 });
  }

  playPrepBeep(step: 3 | 2 | 1) {
    const freqs: Record<3 | 2 | 1, number> = { 3: 440, 2: 493.88, 1: 587.33 };
    const f = freqs[step];
    this.playSynthNote({ freq: f, duration: 0.16, type: 'sine', volume: 0.18, cutoff: 3000 });
    this.playSynthNote({ freq: f * 2, duration: 0.1, type: 'triangle', volume: 0.06, cutoff: 4000 });
  }

  playStartBurst() {
    this.playSynthNote({ freq: 140, endFreq: 55, duration: 0.16, type: 'sine', volume: 0.26, cutoff: 600 });
    this.playSynthNote({ freq: 523.25, duration: 0.2, type: 'triangle', volume: 0.18, cutoff: 3800 });
    this.playSynthNote({ freq: 783.99, duration: 0.26, delay: 0.04, type: 'triangle', volume: 0.18, cutoff: 4400 });
    this.playSynthNote({ freq: 1046.5, duration: 0.34, delay: 0.08, type: 'sine', volume: 0.16, cutoff: 5200 });
    this.playNoisePerc(0.08, 3200, 0.09);
  }

  playTimerTick(urgent = false) {
    if (urgent) {
      this.playSynthNote({ freq: 130, endFreq: 52, duration: 0.11, type: 'sine', volume: 0.24, cutoff: 480 });
      this.playSynthNote({ freq: 880, duration: 0.1, type: 'triangle', volume: 0.14, cutoff: 3600 });
      this.playNoisePerc(0.03, 3500, 0.07);
    } else {
      this.playSynthNote({ freq: 620, endFreq: 480, duration: 0.045, type: 'sine', volume: 0.07, cutoff: 2000 });
      this.playNoisePerc(0.02, 2800, 0.03);
    }
  }

  playBuzzer() {
    const chord = [174.61, 220, 261.63];
    chord.forEach((f) => {
      this.playSynthNote({
        freq: f,
        endFreq: f * 0.92,
        duration: 0.55,
        type: 'sawtooth',
        volume: 0.11,
        cutoff: 1200,
      });
    });
    this.playSynthNote({ freq: 92, endFreq: 65, duration: 0.45, type: 'triangle', volume: 0.24, cutoff: 450 });
    this.playNoisePerc(0.14, 1500, 0.08);
  }

  playTopChime() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((f, idx) => {
      this.playSynthNote({
        freq: f,
        duration: 0.26,
        delay: idx * 0.045,
        type: 'sine',
        volume: 0.15,
        cutoff: 5500,
      });
    });
  }

  playFlopSlide() {
    this.playSynthNote({ freq: 311.13, endFreq: 293.66, duration: 0.18, delay: 0, type: 'sawtooth', volume: 0.12, cutoff: 1400 });
    this.playSynthNote({ freq: 293.66, endFreq: 277.18, duration: 0.18, delay: 0.17, type: 'sawtooth', volume: 0.12, cutoff: 1300 });
    this.playSynthNote({
      freq: 261.63,
      endFreq: 196,
      duration: 0.46,
      delay: 0.34,
      type: 'sawtooth',
      volume: 0.15,
      cutoff: 1100,
      vibratoHz: 6.5,
      vibratoDepth: 8,
    });
  }

  playPodiumFanfare() {
    this.playSynthNote({ freq: 130.81, duration: 0.65, delay: 0, type: 'triangle', volume: 0.22, cutoff: 700 });
    const melody = [
      { f: 523.25, d: 0.16, t: 0 },
      { f: 659.25, d: 0.16, t: 0.12 },
      { f: 783.99, d: 0.16, t: 0.24 },
      { f: 1046.5, d: 0.55, t: 0.36 },
      { f: 783.99, d: 0.45, t: 0.36 },
      { f: 659.25, d: 0.45, t: 0.36 },
    ];
    melody.forEach((n) => {
      this.playSynthNote({
        freq: n.f,
        duration: n.d,
        delay: n.t,
        type: 'triangle',
        volume: 0.16,
        cutoff: 4500,
      });
    });
  }
}

export const soundEngine = new SoundEngine();
