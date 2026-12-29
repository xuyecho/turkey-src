// audio.js — all sounds are synthesized with WebAudio: no audio files, no network.
// A cheerful plucky loop plays while running; effects mark jumps, pickups,
// hits, knife throws, the farmer spotting you, and the escape fanfare.
export class SoundBank {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.musicTimer = null;
    this.musicStep = 0;
    this.noiseBuf = null;
  }

  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return true;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.5;
      this.master.connect(this.ctx.destination);
      const len = this.ctx.sampleRate;
      this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      return true;
    } catch (_e) {
      return false;
    }
  }

  setMuted(m) {
    this.muted = m;
    if (this.master) this.master.gain.value = m ? 0 : 0.5;
  }

  _tone(freq, dur, type, vol, when = 0, slideTo = 0) {
    if (!this.ctx || !this.master) return;
    try {
      const t0 = this.ctx.currentTime + when;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      if (slideTo > 0) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(vol, t0 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      osc.connect(g);
      g.connect(this.master);
      osc.start(t0);
      osc.stop(t0 + dur + 0.05);
    } catch (_e) {}
  }

  _noise(dur, vol, filterFreq, when = 0, sweepTo = 0) {
    if (!this.ctx || !this.master || !this.noiseBuf) return;
    try {
      const t0 = this.ctx.currentTime + when;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      src.loop = true;
      const filt = this.ctx.createBiquadFilter();
      filt.type = 'bandpass';
      filt.frequency.setValueAtTime(filterFreq, t0);
      if (sweepTo > 0) filt.frequency.exponentialRampToValueAtTime(sweepTo, t0 + dur);
      filt.Q.value = 1.2;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(vol, t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      src.connect(filt);
      filt.connect(g);
      g.connect(this.master);
      src.start(t0);
      src.stop(t0 + dur + 0.05);
    } catch (_e) {}
  }

  click() {
    this._tone(660, 0.07, 'triangle', 0.25);
  }
  jump() {
    this._tone(280, 0.16, 'sine', 0.3, 0, 720);
  }
  pickup() {
    this._tone(880, 0.08, 'sine', 0.28);
    this._tone(1318, 0.12, 'sine', 0.24, 0.07);
  }
  dodge() {
    this._tone(520, 0.09, 'triangle', 0.18, 0, 780);
  }
  hit() {
    this._noise(0.18, 0.5, 300);
    this._tone(140, 0.22, 'sine', 0.5, 0, 60);
  }
  whoosh() {
    this._noise(0.28, 0.3, 2400, 0, 500);
  }
  gobble() {
    // Tom's signature gobble: three quick descending clucks.
    this._tone(620, 0.09, 'square', 0.16, 0, 420);
    this._tone(520, 0.09, 'square', 0.16, 0.1, 360);
    this._tone(430, 0.14, 'square', 0.16, 0.2, 300);
  }
  spotted() {
    this._tone(220, 0.18, 'sawtooth', 0.22, 0, 233);
    this._tone(233, 0.25, 'sawtooth', 0.22, 0.16, 220);
  }
  hide() {
    this._noise(0.3, 0.18, 900, 0, 300);
  }
  fanfare() {
    const notes = [523, 659, 784, 1046, 784, 1046];
    notes.forEach((n, i) => this._tone(n, 0.22, 'triangle', 0.3, i * 0.13));
  }
  caughtSting() {
    const notes = [392, 370, 349, 311];
    notes.forEach((n, i) => this._tone(n, 0.3, 'sawtooth', 0.2, i * 0.16));
  }

  // A light banjo-ish pluck loop in C major pentatonic over a soft bass.
  startMusic() {
    if (!this.ctx || this.musicTimer) return;
    const melody = [523, 659, 784, 880, 784, 659, 587, 659, 523, 0, 659, 784, 880, 1046, 880, 784];
    const bass = [131, 131, 175, 196, 175, 131, 196, 175];
    this.musicStep = 0;
    this.musicTimer = window.setInterval(() => {
      if (this.muted || !this.ctx) return;
      const i = this.musicStep % melody.length;
      const m = melody[i];
      if (m) this._tone(m, 0.22, 'triangle', 0.07);
      if (this.musicStep % 2 === 0) this._tone(bass[((this.musicStep / 2) | 0) % bass.length], 0.4, 'sine', 0.1);
      this.musicStep++;
    }, 240);
  }

  stopMusic() {
    if (this.musicTimer) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}
