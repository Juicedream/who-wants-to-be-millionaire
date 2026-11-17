// Synthesized Studio Sound Effects for "Who Wants to Be a Millionaire"
// Uses Web Audio API so all dramatic sounds work out of the box without external MP3 failures.

class SoundManager {
  private ctx: AudioContext | null = null;
  public muted: boolean = false;

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined' || this.muted) return null;
    if (!this.ctx) {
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

  private playTone(
    freq: number,
    type: OscillatorType,
    startTime: number,
    duration: number,
    gainVal: number = 0.2,
    detune: number = 0
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    if (detune) osc.detune.setValueAtTime(detune, startTime);

    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.linearRampToValueAtTime(gainVal, startTime + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  /** Played when typing/speaking contestant number digits */
  public playKeyBeep(digitIndex: number = 0) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.playTone(520 + (digitIndex % 5) * 60, 'sine', now, 0.12, 0.15);
  }

  /** Played when a new question appears ("Let's play!") */
  public playQuestionReveal(level: number = 1) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const base = 130.81 * Math.pow(1.05, level - 1); // C3 shifting up slightly per level
    // Deep dramatic chord + metallic shimmer
    this.playTone(base, 'sawtooth', now, 1.4, 0.12);
    this.playTone(base * 1.5, 'triangle', now + 0.05, 1.3, 0.12);
    this.playTone(base * 2, 'sine', now + 0.1, 1.2, 0.15);
    this.playTone(base * 2.5, 'sine', now + 0.2, 1.1, 0.1);
  }

  /** Played when host says "Computer, lock option A/B/C/D" (Yellow highlight) */
  public playLockOption() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Iconic two-hit suspense lock sound
    this.playTone(196.0, 'sawtooth', now, 0.35, 0.18); // G3
    this.playTone(392.0, 'triangle', now, 0.35, 0.15); // G4
    this.playTone(233.08, 'sawtooth', now + 0.12, 0.65, 0.2); // Bb3
    this.playTone(466.16, 'sine', now + 0.12, 0.65, 0.22); // Bb4
  }

  /** Played when host says "Final Answer" before revealing right/wrong */
  public playFinalAnswerSuspense() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Heartbeat thump + tension drone
    this.playTone(75, 'sine', now, 0.25, 0.35);
    this.playTone(68, 'sine', now + 0.28, 0.35, 0.3);
    this.playTone(220, 'sawtooth', now + 0.05, 0.9, 0.12);
    this.playTone(233.08, 'sawtooth', now + 0.15, 0.85, 0.12); // Minor second tension
  }

  /** Played when the verified answer is CORRECT! */
  public playCorrectAnswer(level: number = 1) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const shift = Math.pow(1.04, level - 1);
    const notes = [261.63, 329.63, 392.0, 523.25]; // C major arpeggio into triumphant chord
    notes.forEach((n, idx) => {
      this.playTone(n * shift, 'triangle', now + idx * 0.09, 0.55, 0.2);
      this.playTone(n * shift * 0.5, 'sawtooth', now + idx * 0.09, 0.55, 0.1);
    });
    // Final bright hold
    this.playTone(523.25 * shift, 'sawtooth', now + 0.36, 1.1, 0.18);
    this.playTone(659.25 * shift, 'triangle', now + 0.36, 1.1, 0.18);
    this.playTone(783.99 * shift, 'sine', now + 0.36, 1.2, 0.2);
  }

  /** Played when the verified answer is WRONG! (Classic Millionaire dramatic minor crash) */
  public playWrongAnswer() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Dissonant descending brassy crash
    this.playTone(185.0, 'sawtooth', now, 0.6, 0.25); // F#3
    this.playTone(174.61, 'sawtooth', now, 0.6, 0.25, 15); // F3 dissonance
    this.playTone(130.81, 'sawtooth', now + 0.35, 1.4, 0.28); // C3
    this.playTone(123.47, 'sawtooth', now + 0.35, 1.4, 0.25); // B2
    this.playTone(92.5, 'triangle', now + 0.35, 1.5, 0.3); // F#2
  }

  /** Played when 50:50, Phone a Friend, or Audience Vote is triggered */
  public playLifelineActivate() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const freqs = [330, 440, 554.37, 659.25, 880];
    freqs.forEach((f, i) => {
      this.playTone(f, 'sine', now + i * 0.06, 0.35, 0.18);
    });
  }

  /** Played every second during Phone a Friend or Audience Vote countdown */
  public playTimerTick(isUrgent: boolean = false) {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.playTone(isUrgent ? 880 : 600, 'sine', now, 0.07, isUrgent ? 0.18 : 0.1);
  }

  /** Played when contestant walks away with their winnings */
  public playWalkAway() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const chord = [261.63, 329.63, 392.0, 493.88, 523.25];
    chord.forEach((f, i) => {
      this.playTone(f, 'triangle', now + i * 0.08, 1.0, 0.16);
    });
  }

  /** Grand Jackpot 10,000 Naira Winner Celebration Fanfare! */
  public playJackpotWinner() {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const melody = [
      { f: 261.63, t: 0, d: 0.22 },
      { f: 329.63, t: 0.18, d: 0.22 },
      { f: 392.0, t: 0.36, d: 0.22 },
      { f: 523.25, t: 0.54, d: 0.45 },
      { f: 440.0, t: 0.95, d: 0.22 },
      { f: 523.25, t: 1.15, d: 0.22 },
      { f: 659.25, t: 1.35, d: 0.45 },
      { f: 587.33, t: 1.75, d: 0.2 },
      { f: 659.25, t: 1.95, d: 0.2 },
      { f: 783.99, t: 2.15, d: 0.5 },
      { f: 1046.5, t: 2.55, d: 1.8 },
    ];
    melody.forEach((note) => {
      this.playTone(note.f, 'sawtooth', now + note.t, note.d, 0.2);
      this.playTone(note.f * 0.5, 'triangle', now + note.t, note.d, 0.18);
      this.playTone(note.f * 1.25, 'sine', now + note.t, note.d, 0.12);
    });
  }
}

export const soundFX = new SoundManager();
