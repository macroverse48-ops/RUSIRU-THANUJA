// Always-on delicate Web Audio API sound engine for Kity Creation.
// Prepares audio cleanly on load and starts producing effects automatically
// after the browser unlocks audio on the visitor's first gesture.

class PastelSoundEngine {
  private ctx: AudioContext | null = null;
  private unlocked = false;
  private lastPopAt = 0;
  private lastClickAt = 0;
  private initialized = false;

  public init(): void {
    if (this.initialized || typeof window === 'undefined') {
      return;
    }
    this.initialized = true;

    const unlockAudio = () => {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) {
        return;
      }
      if (!this.ctx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume().then(() => {
          if (this.ctx && this.ctx.state === 'running') {
            this.unlocked = true;
          }
        });
      } else if (this.ctx.state === 'running') {
        this.unlocked = true;
      }
    };

    window.addEventListener('pointerdown', unlockAudio, { capture: true, passive: true });
    window.addEventListener('touchstart', unlockAudio, { capture: true, passive: true });
    window.addEventListener('keydown', unlockAudio, { capture: true, passive: true });
  }

  private ensureRunningContext(): AudioContext | null {
    if (typeof window === 'undefined') {
      return null;
    }
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) {
      return null;
    }
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().then(() => {
        if (this.ctx && this.ctx.state === 'running') {
          this.unlocked = true;
        }
      });
    }
    if (this.ctx.state === 'running') {
      this.unlocked = true;
      return this.ctx;
    }
    return null;
  }

  public isAudioUnlocked(): boolean {
    return this.unlocked && this.ctx?.state === 'running';
  }

  public playBubblePop(sizePx = 56): void {
    const nowMs = performance.now();
    if (nowMs - this.lastPopAt < 75) {
      return;
    }
    const ctx = this.ensureRunningContext();
    if (!ctx) {
      return;
    }
    this.lastPopAt = nowMs;

    const t = ctx.currentTime;
    // Larger bubbles pop slightly deeper; smaller bubbles pop brighter
    const clampedSize = Math.max(28, Math.min(96, sizePx));
    const baseFreq = 520 + (96 - clampedSize) * 4.5;

    const osc = ctx.createOscillator();
    const harmonic = ctx.createOscillator();
    const gain = ctx.createGain();
    const harmonicGain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq * 0.62, t);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.48, t + 0.065);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.9, t + 0.11);

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.13, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.12);

    harmonic.type = 'triangle';
    harmonic.frequency.setValueAtTime(baseFreq * 1.5, t);
    harmonic.frequency.exponentialRampToValueAtTime(baseFreq * 2.2, t + 0.075);

    harmonicGain.gain.setValueAtTime(0.001, t);
    harmonicGain.gain.linearRampToValueAtTime(0.035, t + 0.01);
    harmonicGain.gain.exponentialRampToValueAtTime(0.0008, t + 0.085);

    osc.connect(gain);
    harmonic.connect(harmonicGain);
    gain.connect(ctx.destination);
    harmonicGain.connect(ctx.destination);

    osc.start(t);
    harmonic.start(t);
    osc.stop(t + 0.13);
    harmonic.stop(t + 0.09);
  }

  public playGentleClick(): void {
    const nowMs = performance.now();
    if (nowMs - this.lastClickAt < 70) {
      return;
    }
    const ctx = this.ensureRunningContext();
    if (!ctx) {
      return;
    }
    this.lastClickAt = nowMs;

    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(680, t);
    osc.frequency.exponentialRampToValueAtTime(880, t + 0.045);

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.055, t + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.065);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.07);
  }

  public playSparkleTransition(): void {
    const nowMs = performance.now();
    if (nowMs - this.lastClickAt < 80) {
      return;
    }
    const ctx = this.ensureRunningContext();
    if (!ctx) {
      return;
    }
    this.lastClickAt = nowMs;

    const notes = [659.25, 880]; // E5 -> A5 gentle airy chime
    notes.forEach((freq, idx) => {
      const start = ctx.currentTime + idx * 0.045;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.055, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.16);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.17);
    });
  }
}

export const soundEngine = new PastelSoundEngine();
