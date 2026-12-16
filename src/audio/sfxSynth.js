/**
 * Procedural Web Audio Synthesizer for Project Saltfall
 * Zero external audio samples — 100% real-time waveform, noise & convolution synthesis.
 */

const MUTE_KEY = 'tiny3d_mute_v1';

class SfxSynth {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.reverb = null;
    this.noiseBuffer = null;
    this.rainNode = null;
    this.muted = false;
    try {
      this.muted = localStorage.getItem(MUTE_KEY) === '1';
    } catch (_) {}
    this.initialized = false;
  }

  init() {
    if (this.initialized) {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      return;
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();

    // Master Limiter/Compressor prevents distortion during massive chain reactions
    const compressor = this.ctx.createDynamicsCompressor();
    compressor.threshold.value = -10;
    compressor.knee.value = 18;
    compressor.ratio.value = 6;
    compressor.attack.value = 0.004;
    compressor.release.value = 0.18;

    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.72;
    this.master.connect(compressor);
    compressor.connect(this.ctx.destination);

    // Pre-generate 2 seconds of white/pink-tinted noise buffer
    const sampleRate = this.ctx.sampleRate;
    const len = sampleRate * 2;
    this.noiseBuffer = this.ctx.createBuffer(2, len, sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = this.noiseBuffer.getChannelData(ch);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.950 * b2 + white * 0.048;
        data[i] = (b0 + b1 + b2 + white * 0.18) * 0.55;
      }
    }

    // Procedural Port Echo Reverb (1.6s decaying stereo impulse)
    this.reverb = this.ctx.createConvolver();
    const irLen = Math.floor(sampleRate * 1.6);
    const ir = this.ctx.createBuffer(2, irLen, sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch);
      for (let i = 0; i < irLen; i++) {
        const env = Math.pow(1 - i / irLen, 2.8);
        d[i] = (Math.random() * 2 - 1) * env * 0.45;
      }
    }
    this.reverb.buffer = ir;
    const revGain = this.ctx.createGain();
    revGain.gain.value = 0.24;
    this.reverb.connect(revGain);
    revGain.connect(this.master);

    this.startStormAmbience();
    this.initialized = true;
  }

  startStormAmbience() {
    if (!this.ctx || this.rainNode) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1150;
    filter.Q.value = 0.55;

    const lowShelf = this.ctx.createBiquadFilter();
    lowShelf.type = 'lowshelf';
    lowShelf.frequency.value = 260;
    lowShelf.gain.value = 5;

    const gain = this.ctx.createGain();
    gain.gain.value = 0.085;

    // Gentle storm wind LFO modulating rain sheen
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.frequency.value = 0.14;
    lfoGain.gain.value = 380;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();

    src.connect(filter);
    filter.connect(lowShelf);
    lowShelf.connect(gain);
    gain.connect(this.master);
    src.start();
    this.rainNode = src;
  }

  playCoilgunShot(pan = 0) {
    if (!this.initialized || this.muted) return;
    const t = this.ctx.currentTime;
    const panner = this.ctx.createStereoPanner();
    panner.pan.value = Math.max(-0.8, Math.min(0.8, pan));
    panner.connect(this.master);

    // 1. Punchy sub transient
    const osc = this.ctx.createOscillator();
    const oscGain = this.ctx.createGain();
    const pitchJitter = 0.94 + Math.random() * 0.12;
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(220 * pitchJitter, t);
    osc.frequency.exponentialRampToValueAtTime(48, t + 0.065);
    oscGain.gain.setValueAtTime(0.24, t);
    oscGain.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
    osc.connect(oscGain);
    oscGain.connect(panner);
    osc.start(t);
    osc.stop(t + 0.075);

    // 2. Electromagnetic coilgun snap
    const fm = this.ctx.createOscillator();
    const fmGain = this.ctx.createGain();
    fm.type = 'sawtooth';
    fm.frequency.setValueAtTime(1950 * pitchJitter, t);
    fm.frequency.exponentialRampToValueAtTime(420, t + 0.04);
    fmGain.gain.setValueAtTime(0.08, t);
    fmGain.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
    fm.connect(fmGain);
    fmGain.connect(panner);
    fm.connect(this.reverb);
    fm.start(t);
    fm.stop(t + 0.05);
  }

  playHitTick(isKill = false) {
    if (!this.initialized || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = isKill ? 'square' : 'sine';
    osc.frequency.setValueAtTime(isKill ? 580 : 1200, t);
    osc.frequency.exponentialRampToValueAtTime(isKill ? 140 : 650, t + (isKill ? 0.08 : 0.028));
    gain.gain.setValueAtTime(isKill ? 0.14 : 0.05, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + (isKill ? 0.085 : 0.03));
    osc.connect(gain);
    gain.connect(this.master);
    if (isKill) gain.connect(this.reverb);
    osc.start(t);
    osc.stop(t + 0.09);
  }

  playDash() {
    if (!this.initialized || this.muted) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 1.8;
    filter.frequency.setValueAtTime(420, t);
    filter.frequency.exponentialRampToValueAtTime(2600, t + 0.09);
    filter.frequency.exponentialRampToValueAtTime(320, t + 0.24);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.01, t);
    gain.gain.linearRampToValueAtTime(0.32, t + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    gain.connect(this.reverb);
    src.start(t);
    src.stop(t + 0.26);
  }

  playShardPickup(combo = 1) {
    if (!this.initialized || this.muted) return;
    const t = this.ctx.currentTime;
    const notes = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
    const freq = notes[Math.min(notes.length - 1, Math.floor(combo / 3))] * (0.98 + Math.random() * 0.04);

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.25, t + 0.09);
    gain.gain.setValueAtTime(0.08, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.12);
  }

  playBeaconToss() {
    if (!this.initialized || this.muted) return;
    const t = this.ctx.currentTime;
    const tones = [680, 920, 1360];
    tones.forEach((f, idx) => {
      const start = t + idx * 0.085;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, start);
      gain.gain.setValueAtTime(0.14, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.07);
      osc.connect(gain);
      gain.connect(this.master);
      gain.connect(this.reverb);
      osc.start(start);
      osc.stop(start + 0.075);
    });
  }

  playOrbitalLance() {
    if (!this.initialized || this.muted) return;
    const t = this.ctx.currentTime;

    // 1. Massive 36Hz Sub-Bass Drop
    const sub = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(145, t);
    sub.frequency.exponentialRampToValueAtTime(34, t + 0.22);
    sub.frequency.exponentialRampToValueAtTime(28, t + 1.15);
    subGain.gain.setValueAtTime(0.85, t);
    subGain.gain.exponentialRampToValueAtTime(0.001, t + 1.2);
    sub.connect(subGain);
    subGain.connect(this.master);
    sub.start(t);
    sub.stop(t + 1.22);

    // 2. Ion Plasma Beam Roar
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2200, t);
    bp.frequency.exponentialRampToValueAtTime(360, t + 1.1);
    bp.Q.value = 1.1;

    const nGain = this.ctx.createGain();
    nGain.gain.setValueAtTime(0.55, t);
    nGain.gain.exponentialRampToValueAtTime(0.001, t + 1.15);

    src.connect(bp);
    bp.connect(nGain);
    nGain.connect(this.master);
    nGain.connect(this.reverb);
    src.start(t);
    src.stop(t + 1.18);

    // 3. Harmonic Tear
    const saw = this.ctx.createOscillator();
    const sawGain = this.ctx.createGain();
    saw.type = 'sawtooth';
    saw.frequency.setValueAtTime(180, t);
    saw.frequency.exponentialRampToValueAtTime(48, t + 0.8);
    sawGain.gain.setValueAtTime(0.22, t);
    sawGain.gain.exponentialRampToValueAtTime(0.001, t + 0.85);
    saw.connect(sawGain);
    sawGain.connect(this.reverb);
    saw.start(t);
    saw.stop(t + 0.88);
  }

  playSingularityOpen() {
    if (!this.initialized || this.muted) return;
    const t = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(95, t);
    osc.frequency.linearRampToValueAtTime(52, t + 1.8);

    lfo.frequency.value = 11;
    lfoGain.gain.value = 28;
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    gain.gain.setValueAtTime(0.01, t);
    gain.gain.linearRampToValueAtTime(0.45, t + 0.25);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 2.2);

    osc.connect(gain);
    gain.connect(this.master);
    gain.connect(this.reverb);
    lfo.start(t);
    osc.start(t);
    lfo.stop(t + 2.22);
    osc.stop(t + 2.22);
  }

  playGravitonExplosion(intensity = 1) {
    if (!this.initialized || this.muted) return;
    const t = this.ctx.currentTime;
    const vol = Math.min(1.0, 0.48 * intensity);

    const sub = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(115, t);
    sub.frequency.exponentialRampToValueAtTime(32, t + 0.35);
    subGain.gain.setValueAtTime(vol, t);
    subGain.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
    sub.connect(subGain);
    subGain.connect(this.master);
    sub.start(t);
    sub.stop(t + 0.48);

    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1800, t);
    lp.frequency.exponentialRampToValueAtTime(180, t + 0.42);
    const nGain = this.ctx.createGain();
    nGain.gain.setValueAtTime(vol * 0.85, t);
    nGain.gain.exponentialRampToValueAtTime(0.001, t + 0.44);

    src.connect(lp);
    lp.connect(nGain);
    nGain.connect(this.master);
    nGain.connect(this.reverb);
    src.start(t);
    src.stop(t + 0.46);
  }

  playBossHorn() {
    if (!this.initialized || this.muted) return;
    const t = this.ctx.currentTime;
    const freqs = [73.42, 110.0, 74.5];
    freqs.forEach((f) => {
      const osc = this.ctx.createOscillator();
      const lp = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.linearRampToValueAtTime(f * 0.94, t + 1.5);
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(380, t);
      lp.frequency.linearRampToValueAtTime(880, t + 0.4);
      lp.frequency.linearRampToValueAtTime(240, t + 1.5);
      gain.gain.setValueAtTime(0.01, t);
      gain.gain.linearRampToValueAtTime(0.24, t + 0.25);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 1.55);

      osc.connect(lp);
      lp.connect(gain);
      gain.connect(this.master);
      gain.connect(this.reverb);
      osc.start(t);
      osc.stop(t + 1.6);
    });
  }

  playDamageTaken() {
    if (!this.initialized || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(190, t);
    osc.frequency.exponentialRampToValueAtTime(55, t + 0.14);
    gain.gain.setValueAtTime(0.32, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.18);
  }

  playLevelUp() {
    if (!this.initialized || this.muted) return;
    const t = this.ctx.currentTime;
    const chord = [440, 554.37, 659.25, 880];
    chord.forEach((f, i) => {
      const start = t + i * 0.065;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, start);
      gain.gain.setValueAtTime(0.18, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.4);
      osc.connect(gain);
      gain.connect(this.master);
      gain.connect(this.reverb);
      osc.start(start);
      osc.stop(start + 0.42);
    });
  }

  playZap() {
    if (!this.initialized || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(1400 + Math.random() * 500, t);
    osc.frequency.exponentialRampToValueAtTime(220, t + 0.065);
    gain.gain.setValueAtTime(0.11, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.075);
  }

  playSawHit() {
    if (!this.initialized || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(340 + Math.random() * 90, t);
    osc.frequency.linearRampToValueAtTime(180, t + 0.05);
    gain.gain.setValueAtTime(0.075, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.055);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.06);
  }

  playComicNext(isDanger = false) {
    if (!this.initialized || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = isDanger ? 'sawtooth' : 'triangle';
    osc.frequency.setValueAtTime(isDanger ? 220 : 520, t);
    osc.frequency.exponentialRampToValueAtTime(isDanger ? 90 : 780, t + 0.11);
    gain.gain.setValueAtTime(0.18, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
    osc.connect(gain);
    gain.connect(this.master);
    gain.connect(this.reverb);
    osc.start(t);
    osc.stop(t + 0.13);
    if (isDanger) this.playRedAlert();
  }

  playTypeTick() {
    if (!this.initialized || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(860 + Math.random() * 240, t);
    gain.gain.setValueAtTime(0.032, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.022);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.025);
  }

  playRadioChirp() {
    if (!this.initialized || this.muted) return;
    const t = this.ctx.currentTime;
    [1380, 1860].forEach((freq, i) => {
      const start = t + i * 0.055;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.085, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.045);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(start);
      osc.stop(start + 0.05);
    });
  }

  playRedAlert() {
    if (!this.initialized || this.muted) return;
    const t = this.ctx.currentTime;
    for (let i = 0; i < 2; i++) {
      const start = t + i * 0.48;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(440, start);
      osc.frequency.linearRampToValueAtTime(660, start + 0.2);
      osc.frequency.linearRampToValueAtTime(420, start + 0.42);
      gain.gain.setValueAtTime(0.18, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.44);
      osc.connect(gain);
      gain.connect(this.master);
      gain.connect(this.reverb);
      osc.start(start);
      osc.stop(start + 0.45);
    }
  }

  playSkillBook() {
    if (!this.initialized || this.muted) return;
    const t = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, idx) => {
      const start = t + idx * 0.055;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, start);
      gain.gain.setValueAtTime(0.18, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.35);
      osc.connect(gain);
      gain.connect(this.master);
      gain.connect(this.reverb);
      osc.start(start);
      osc.stop(start + 0.36);
    });
  }

  playShopBuy() {
    if (!this.initialized || this.muted) return;
    const t = this.ctx.currentTime;
    [587.33, 880].forEach((f, i) => {
      const start = t + i * 0.05;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, start);
      gain.gain.setValueAtTime(0.16, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.16);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(start);
      osc.stop(start + 0.18);
    });
  }

  playMergeStar() {
    if (!this.initialized || this.muted) return;
    const t = this.ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
      const start = t + i * 0.045;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, start);
      gain.gain.setValueAtTime(0.2, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.4);
      osc.connect(gain);
      gain.connect(this.master);
      gain.connect(this.reverb);
      osc.start(start);
      osc.stop(start + 0.42);
    });
  }

  playMissileLaunch() {
    if (!this.initialized || this.muted) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(900, t);
    bp.frequency.exponentialRampToValueAtTime(2400, t + 0.15);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.12, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
    src.connect(bp);
    bp.connect(gain);
    gain.connect(this.master);
    src.start(t);
    src.stop(t + 0.2);
  }

  playSniperShot() {
    if (!this.initialized || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(2800, t);
    osc.frequency.exponentialRampToValueAtTime(160, t + 0.12);
    gain.gain.setValueAtTime(0.24, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
    osc.connect(gain);
    gain.connect(this.master);
    gain.connect(this.reverb);
    osc.start(t);
    osc.stop(t + 0.15);
  }

  playDropPodSlam() {
    if (!this.initialized || this.muted) return;
    const t = this.ctx.currentTime;
    const sub = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(170, t);
    sub.frequency.exponentialRampToValueAtTime(30, t + 0.42);
    gain.gain.setValueAtTime(0.9, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.65);
    sub.connect(gain);
    gain.connect(this.master);
    sub.start(t);
    sub.stop(t + 0.68);
  }

  playBossCannon() {
    if (!this.initialized || this.muted) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140, t);
    osc.frequency.linearRampToValueAtTime(75, t + 0.9);
    gain.gain.setValueAtTime(0.35, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.95);
    osc.connect(gain);
    gain.connect(this.master);
    gain.connect(this.reverb);
    osc.start(t);
    osc.stop(t + 1.0);
  }

  isMuted() {
    return this.muted;
  }

  toggleMute() {
    this.muted = !this.muted;
    try {
      localStorage.setItem(MUTE_KEY, this.muted ? '1' : '0');
    } catch (_) {}
    if (this.master && this.ctx) {
      this.master.gain.setValueAtTime(this.muted ? 0 : 0.72, this.ctx.currentTime);
    }
    return this.muted;
  }

  playHeartbeat() {
    if (!this.initialized || this.muted) return;
    const t = this.ctx.currentTime;
    [0, 0.18].forEach((offset, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(idx === 0 ? 72 : 60, t + offset);
      osc.frequency.exponentialRampToValueAtTime(34, t + offset + 0.12);
      gain.gain.setValueAtTime(0.28, t + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, t + offset + 0.13);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(t + offset);
      osc.stop(t + offset + 0.14);
    });
  }
}

export const sfx = new SfxSynth();
