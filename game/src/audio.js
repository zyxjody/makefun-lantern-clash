// Lantern Clash — all sound is synthesized with WebAudio, no audio files.
// Short, named cues: a thump for a light hit, a crack for a heavy one, a
// metallic tick for a block, a sweep for a jump, a whoosh for a special,
// a low boom for a KO and a small pentatonic jingle for a round start.

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.unlocked = false;
  }

  unlock() {
    if (this.unlocked) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.32;
      this.master.connect(this.ctx.destination);
      this.unlocked = true;
    } catch {
      this.ctx = null;
    }
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.master) this.master.gain.value = muted ? 0 : 0.32;
  }

  tone(freq, dur, type, vol, slideTo) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  noise(dur, vol, filterFreq) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    src.start(t0);
  }

  lightHit() { this.noise(0.09, 0.5, 2400); this.tone(170, 0.09, 'sine', 0.5, 70); }
  heavyHit() { this.noise(0.16, 0.7, 1400); this.tone(110, 0.18, 'sine', 0.7, 45); this.tone(62, 0.2, 'triangle', 0.4, 40); }
  block() { this.tone(1250, 0.07, 'square', 0.16, 900); this.noise(0.05, 0.2, 5200); }
  whiff() { this.noise(0.08, 0.16, 3200); }
  jump() { this.tone(280, 0.14, 'sine', 0.18, 620); }
  special() { this.noise(0.28, 0.4, 900); this.tone(420, 0.26, 'sawtooth', 0.1, 1400); }
  roundStart() {
    [523, 659, 784, 1047].forEach((f, i) => {
      setTimeout(() => this.tone(f, 0.16, 'triangle', 0.3), i * 90);
    });
  }
  ko() {
    this.noise(0.5, 0.8, 700);
    this.tone(70, 0.5, 'sine', 0.8, 30);
    this.tone(1047, 0.3, 'triangle', 0.2, 523);
  }
  win() {
    [523, 659, 784, 1047, 1319].forEach((f, i) => {
      setTimeout(() => this.tone(f, 0.22, 'triangle', 0.28), i * 110);
    });
  }
}
