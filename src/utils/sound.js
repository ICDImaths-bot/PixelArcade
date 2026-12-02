// Pure Web Audio API 8-bit retro arcade SFX + original chiptune BGM sequencer

const BGM_LEAD_NOTES = [
  523.25, 0, 659.25, 783.99, 659.25, 0, 587.33, 523.25,
  440.0, 0, 523.25, 659.25, 587.33, 0, 493.88, 392.0,
];

const BGM_BASS_NOTES = [
  130.81, 130.81, 196.0, 130.81, 164.81, 164.81, 196.0, 164.81,
  110.0, 110.0, 164.81, 110.0, 146.83, 146.83, 196.0, 146.83,
];

class RetroAudioEngine {
  constructor() {
    this.ctx = null;
    this.enabled = false;
    this.bgmTimer = null;
    this.bgmStep = 0;
  }

  setEnabled(value) {
    this.enabled = Boolean(value);
    if (this.enabled) {
      this.ensureContext();
    }
  }

  ensureContext() {
    if (typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  playTone(freq, duration = 0.08, type = 'square', volume = 0.06, delay = 0, endFreq = null) {
    if (!this.enabled || !freq) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    this._scheduleOsc(ctx, freq, duration, type, volume, delay, endFreq);
  }

  _scheduleOsc(ctx, freq, duration, type, volume, delay = 0, endFreq = null) {
    if (!ctx || !freq) return;
    try {
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
      }

      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + duration + 0.015);
    } catch {
      // Ignore audio scheduling failures gracefully
    }
  }

  isBgmPlaying() {
    return this.bgmTimer !== null;
  }

  startBgm() {
    if (this.bgmTimer !== null) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.bgmStep = 0;
    this.bgmTimer = setInterval(() => {
      const activeCtx = this.ensureContext();
      if (!activeCtx) return;

      const idx = this.bgmStep % BGM_LEAD_NOTES.length;
      const lead = BGM_LEAD_NOTES[idx];
      const bass = BGM_BASS_NOTES[idx];

      if (lead > 0) {
        this._scheduleOsc(activeCtx, lead, 0.14, 'square', 0.018);
      }
      if (bass > 0) {
        this._scheduleOsc(activeCtx, bass, 0.17, 'triangle', 0.028);
      }

      this.bgmStep += 1;
    }, 200);
  }

  stopBgm() {
    if (this.bgmTimer !== null) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  boot() {
    const seq = [261.63, 329.63, 392.0, 523.25, 783.99];
    seq.forEach((f, i) => this.playTone(f, 0.08, 'square', 0.045, i * 0.06));
  }

  enterConfirm() {
    this.playTone(523.25, 0.07, 'square', 0.055, 0);
    this.playTone(783.99, 0.14, 'square', 0.06, 0.07, 1046.5);
  }

  powerOn() {
    this.playTone(110, 0.35, 'sawtooth', 0.045, 0, 440);
    this.playTone(220, 0.28, 'triangle', 0.04, 0.15, 660);
  }

  loadingTick() {
    this.playTone(720, 0.035, 'square', 0.03);
  }

  moduleBeep(index = 0) {
    const freqs = [440, 523.25, 659.25, 783.99];
    this.playTone(freqs[index % freqs.length], 0.07, 'square', 0.045);
  }

  systemReady() {
    const chord = [523.25, 659.25, 783.99, 1046.5];
    chord.forEach((f, i) => this.playTone(f, 0.14, 'square', 0.05, i * 0.06));
  }

  ambientPing() {
    this.playTone(880, 0.16, 'sine', 0.02, 0, 1320);
  }

  consoleAppear() {
    this.playTone(330, 0.08, 'triangle', 0.045, 0, 660);
  }

  startupHum() {
    this.playTone(110, 0.55, 'triangle', 0.03, 0, 146.83);
  }

  titleBeep() {
    this.playTone(784, 0.06, 'square', 0.045, 0);
    this.playTone(1046.5, 0.08, 'square', 0.045, 0.08);
  }

  zoomWhoosh() {
    this.playTone(180, 1.15, 'sawtooth', 0.032, 0, 920);
    this.playTone(260, 1.15, 'triangle', 0.04, 0.05, 1180);
  }

  gameReveal() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, i) => this.playTone(f, 0.14, 'square', 0.05, i * 0.055));
  }

  zoomOutWhoosh() {
    this.playTone(820, 0.65, 'triangle', 0.038, 0, 180);
  }

  powerDown() {
    this.playTone(320, 0.28, 'sawtooth', 0.04, 0, 75);
  }

  transition() {
    this.playTone(420, 0.045, 'triangle', 0.03, 0, 680);
  }

  gameStart() {
    this.playTone(440, 0.06, 'square', 0.05, 0);
    this.playTone(659.25, 0.1, 'square', 0.05, 0.07);
  }

  click() {
    this.playTone(620, 0.045, 'square', 0.05, 0, 880);
  }

  hover() {
    this.playTone(940, 0.018, 'triangle', 0.02);
  }

  keypress() {
    this.playTone(480, 0.03, 'square', 0.035);
  }

  countdown() {
    this.playTone(523.25, 0.08, 'square', 0.05);
  }

  reveal() {
    this.playTone(783.99, 0.11, 'square', 0.055, 0, 1046.5);
  }

  tooHigh() {
    this.playTone(740, 0.1, 'square', 0.05, 0, 420);
  }

  tooLow() {
    this.playTone(320, 0.1, 'square', 0.05, 0, 560);
  }

  draw() {
    this.playTone(440, 0.08, 'triangle', 0.05, 0);
    this.playTone(440, 0.12, 'triangle', 0.04, 0.1);
  }

  error() {
    this.playTone(170, 0.14, 'sawtooth', 0.055, 0, 110);
  }

  win() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      this.playTone(freq, idx === notes.length - 1 ? 0.22 : 0.09, 'square', 0.055, idx * 0.085);
    });
  }

  lose() {
    const notes = [392.0, 329.63, 261.63];
    notes.forEach((freq, idx) => {
      this.playTone(freq, idx === notes.length - 1 ? 0.26 : 0.12, 'sawtooth', 0.045, idx * 0.12);
    });
  }

  achievement() {
    const notes = [587.33, 739.99, 880, 1174.66, 1479.98];
    notes.forEach((freq, idx) => {
      this.playTone(freq, 0.11, 'square', 0.05, idx * 0.065);
    });
  }
}

export const retroAudio = new RetroAudioEngine();
