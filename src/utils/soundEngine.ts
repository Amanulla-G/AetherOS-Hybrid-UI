// Clean Web Audio synthesizer for ambient Flow Audio tracks and tactile DTMF dial tones.
// Audio context is initialized lazily only after explicit user interaction.

class SoundEngine {
  private ctx: AudioContext | null = null;
  private ambientInterval: number | null = null;
  private isPlayingAmbient = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public playTone(freq: number, duration = 0.09, volume = 0.05) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);

    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration + 0.02);
  }

  public playDialKey(key: string) {
    const dtmfMap: Record<string, [number, number]> = {
      '1': [697, 1209],
      '2': [697, 1336],
      '3': [697, 1477],
      '4': [770, 1209],
      '5': [770, 1336],
      '6': [770, 1477],
      '7': [852, 1209],
      '8': [852, 1336],
      '9': [852, 1477],
      '*': [941, 1209],
      '0': [941, 1336],
      '#': [941, 1477],
    };
    const pair = dtmfMap[key];
    if (!pair) return;
    this.playTone(pair[0], 0.1, 0.035);
    this.playTone(pair[1], 0.1, 0.035);
  }

  public startAmbientChord(chord: number[], volumeRatio = 0.7) {
    this.stopAmbient();
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.isPlayingAmbient = true;

    let step = 0;
    const triggerNote = () => {
      if (!this.isPlayingAmbient) return;
      const noteFreq = chord[step % chord.length];
      step += 1;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(noteFreq, ctx.currentTime);

      const peak = Math.max(0.005, 0.045 * volumeRatio);
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(peak, ctx.currentTime + 0.35);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 2.1);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 2.2);
    };

    triggerNote();
    this.ambientInterval = window.setInterval(triggerNote, 1100);
  }

  public stopAmbient() {
    this.isPlayingAmbient = false;
    if (this.ambientInterval !== null) {
      window.clearInterval(this.ambientInterval);
      this.ambientInterval = null;
    }
  }
}

export const soundEngine = new SoundEngine();
