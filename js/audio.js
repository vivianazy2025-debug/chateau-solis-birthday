// =============================================================================
// Procedural Web Audio Engine — iOS Safari & WeChat Safe
// Authentic "Happy Birthday to You (祝你生日快乐)" in 3 Luxury Arrangements:
//   1) 'villa'   : 生日快乐 · 钢琴海浪版 (Warm Grand Piano + Soft Ocean Waves)
//   2) 'seashow' : 生日快乐 · 星光八音盒 (Crystalline Celesta Music Box + Shimmer Pad)
//   3) 'night'   : 生日快乐 · 爵士夜宴版 (Velvet Sunset Jazz Rhodes + Warm Bass)
// + Crisp Interaction SFX (Click, Morph, Photo Zoom, Gift Unbox, Car Park, Finale)
// =============================================================================

// Authentic "Happy Birthday to You" in G Major (100% accurate melody + 3/4 waltz rhythm + chords)
// Each event: { f: melodyHz (0 = rest), d: duration in beats, c?: harmony chord Hz[] }
const HAPPY_BIRTHDAY_SCORE = [
  // Phrase 1: "祝你生日快乐" (5 5 6 5 1 7)
  { f: 293.66, d: 0.72 },
  { f: 293.66, d: 0.28 },
  { f: 329.63, d: 1.00, c: [196.00, 246.94, 293.66] },       // G
  { f: 293.66, d: 1.00 },
  { f: 392.00, d: 1.00 },
  { f: 369.99, d: 2.00, c: [146.83, 220.00, 261.63] },       // D7

  // Phrase 2: "祝你生日快乐" (5 5 6 5 2 1)
  { f: 293.66, d: 0.72 },
  { f: 293.66, d: 0.28 },
  { f: 329.63, d: 1.00, c: [146.83, 220.00, 261.63] },       // D7
  { f: 293.66, d: 1.00 },
  { f: 440.00, d: 1.00 },
  { f: 392.00, d: 2.00, c: [196.00, 246.94, 293.66] },       // G

  // Phrase 3: "祝宝哥生日快乐" (5 5 5' 3 1 7 6)
  { f: 293.66, d: 0.72 },
  { f: 293.66, d: 0.28 },
  { f: 587.33, d: 1.00, c: [196.00, 246.94, 392.00] },       // G
  { f: 493.88, d: 1.00 },
  { f: 392.00, d: 1.00, c: [130.81, 196.00, 261.63, 329.63] }, // C
  { f: 369.99, d: 1.00 },
  { f: 329.63, d: 1.80, c: [130.81, 220.00, 261.63] },       // Am7/C

  // Phrase 4: "祝你生日快乐" (4' 4' 3 1 2 1)
  { f: 523.25, d: 0.72 },
  { f: 523.25, d: 0.28 },
  { f: 493.88, d: 1.00, c: [146.83, 196.00, 246.94] },       // G/D
  { f: 392.00, d: 1.00 },
  { f: 440.00, d: 1.00, c: [146.83, 185.00, 220.00, 261.63] }, // D7
  { f: 392.00, d: 2.60, c: [98.00, 196.00, 246.94, 293.66] },  // Gmaj
  { f: 0,      d: 1.10 }                                       // Gentle breath before loop
];

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.oceanGain = null;
    this.muted = false;
    this.unlocked = false;
    this.scene = 'villa'; // 'villa' (Piano) | 'seashow' (Music Box) | 'night' (Jazz Lounge)
    this.noteTimeout = null;
    this.noteIdx = 0;
    this.oceanNode = null;
    this.onStateChange = null;
  }

  ensureContext() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.88;
      this.master.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.34;
      this.musicGain.connect(this.master);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.55;
      this.sfxGain.connect(this.master);

      this._startOceanBed();
      this._scheduleNextNote(120);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this.unlocked && this.ctx) {
      // iOS Safari silent buffer unlock trick
      try {
        const buf = this.ctx.createBuffer(1, 1, 22050);
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        src.connect(this.ctx.destination);
        src.start(0);
        this.unlocked = true;
      } catch (_) {}
    }
    if (this.onStateChange) this.onStateChange(this.getState());
    return true;
  }

  getState() {
    return { muted: this.muted, scene: this.scene, unlocked: this.unlocked };
  }

  setMuted(m) {
    this.muted = !!m;
    if (this.master && this.ctx) {
      const now = this.ctx.currentTime;
      this.master.gain.cancelScheduledValues(now);
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.88, now, 0.08);
    }
    if (this.onStateChange) this.onStateChange(this.getState());
  }

  toggleMute() {
    this.ensureContext();
    this.setMuted(!this.muted);
    if (!this.muted) this.playClick();
    return this.muted;
  }

  setScene(sceneName) {
    if (!['villa', 'seashow', 'night'].includes(sceneName)) return;
    if (this.scene === sceneName) return;
    this.scene = sceneName;
    if (this.oceanGain && this.ctx) {
      const target = sceneName === 'seashow' ? 0.075 : sceneName === 'night' ? 0.045 : 0.065;
      this.oceanGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.5);
    }
    if (this.onStateChange) this.onStateChange(this.getState());
  }

  cycleScene() {
    this.ensureContext();
    const order = ['villa', 'seashow', 'night'];
    const next = order[(order.indexOf(this.scene) + 1) % order.length];
    this.setScene(next);
    this.playClick();
    return next;
  }

  _startOceanBed() {
    if (!this.ctx) return;
    const len = this.ctx.sampleRate * 4;
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.0;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 320;
    filter.Q.value = 0.7;

    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 0.14;
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 120;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();

    this.oceanGain = this.ctx.createGain();
    this.oceanGain.gain.value = 0.065;
    noise.connect(filter);
    filter.connect(this.oceanGain);
    this.oceanGain.connect(this.musicGain);
    noise.start();
    this.oceanNode = noise;
  }

  _playTone(freq, startOffset, dur, type, vol, dest, detune = 0, attack = 0.022) {
    if (!this.ctx || !dest || freq <= 0) return;
    const now = this.ctx.currentTime + startOffset;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (detune) osc.detune.setValueAtTime(detune, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + Math.min(attack, dur * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + dur + 0.05);
  }

  _playPianoNote(freq, durSec, vol = 0.24) {
    // Rich warm grand-piano envelope: fundamental sine + soft 2nd harmonic triangle + subtle hammer shimmer
    this._playTone(freq, 0, durSec * 1.45, 'sine', vol, this.musicGain, 0, 0.012);
    this._playTone(freq * 2, 0, durSec * 0.85, 'triangle', vol * 0.24, this.musicGain, 1.5, 0.008);
    this._playTone(freq * 3, 0, durSec * 0.32, 'sine', vol * 0.06, this.musicGain, -1.5, 0.006);
  }

  _playMusicBoxNote(freq, durSec, vol = 0.20) {
    // Sparkling Swiss crystal music-box / celesta timbre (an octave up with crystalline bell overtone)
    const f = freq * 2;
    this._playTone(f, 0, durSec * 1.5, 'sine', vol, this.musicGain, 0, 0.005);
    this._playTone(f * 2, 0, durSec * 0.65, 'sine', vol * 0.22, this.musicGain, 4, 0.004);
    this._playTone(f * 0.5, 0.01, durSec * 1.6, 'sine', vol * 0.26, this.musicGain, -2, 0.03);
  }

  _playJazzNote(freq, durSec, vol = 0.22) {
    // Warm velvet Rhodes electric piano tone
    this._playTone(freq, 0, durSec * 1.4, 'triangle', vol * 0.72, this.musicGain, -2, 0.018);
    this._playTone(freq, 0, durSec * 1.5, 'sine', vol * 0.65, this.musicGain, 2, 0.018);
    this._playTone(freq * 2, 0, durSec * 0.4, 'sine', vol * 0.14, this.musicGain, 0, 0.008);
  }

  _scheduleNextNote(delayMs) {
    if (this.noteTimeout) clearTimeout(this.noteTimeout);
    this.noteTimeout = setTimeout(() => {
      const beatSec = this.scene === 'seashow' ? 0.54 : this.scene === 'night' ? 0.60 : 0.56;
      const ev = HAPPY_BIRTHDAY_SCORE[this.noteIdx % HAPPY_BIRTHDAY_SCORE.length];
      const durSec = ev.d * beatSec;

      if (this.ctx && this.ctx.state === 'running' && !this.muted) {
        if (ev.f > 0) {
          if (this.scene === 'seashow') {
            this._playMusicBoxNote(ev.f, durSec, 0.20);
          } else if (this.scene === 'night') {
            this._playJazzNote(ev.f, durSec, 0.22);
          } else {
            this._playPianoNote(ev.f, durSec, 0.24);
          }
        }
        if (ev.c && ev.c.length) {
          ev.c.forEach((cf, idx) => {
            const delay = idx * (this.scene === 'villa' ? 0.045 : 0.025);
            const chordVol = this.scene === 'seashow' ? 0.065 : this.scene === 'night' ? 0.085 : 0.08;
            this._playTone(cf, delay, beatSec * 2.6, 'sine', chordVol, this.musicGain, idx * 2 - 2, 0.04);
          });
        }
      }

      this.noteIdx = (this.noteIdx + 1) % HAPPY_BIRTHDAY_SCORE.length;
      this._scheduleNextNote(Math.round(durSec * 1000));
    }, delayMs);
  }

  // --- Sound Effects ---
  playClick() {
    if (!this.ensureContext() || this.muted) return;
    this._playTone(880, 0, 0.08, 'sine', 0.16, this.sfxGain);
    this._playTone(1320, 0.015, 0.09, 'triangle', 0.08, this.sfxGain);
  }

  playMorph(toText) {
    if (!this.ensureContext() || this.muted) return;
    const notes = toText
      ? [523.25, 659.25, 783.99, 1046.5, 1318.5]
      : [1046.5, 783.99, 659.25, 523.25];
    notes.forEach((f, i) => {
      this._playTone(f, i * 0.055, 0.65, 'sine', 0.14, this.sfxGain, i * 3);
    });
  }

  playPhotoZoom(open) {
    if (!this.ensureContext() || this.muted) return;
    if (open) {
      this._playTone(659.25, 0, 0.35, 'sine', 0.15, this.sfxGain);
      this._playTone(987.77, 0.06, 0.45, 'sine', 0.16, this.sfxGain);
      this._playTone(1318.5, 0.12, 0.55, 'triangle', 0.08, this.sfxGain);
    } else {
      this._playTone(783.99, 0, 0.22, 'sine', 0.12, this.sfxGain);
      this._playTone(523.25, 0.06, 0.3, 'sine', 0.12, this.sfxGain);
    }
  }

  playGiftOpen() {
    if (!this.ensureContext() || this.muted) return;
    const arp = [392.00, 493.88, 587.33, 783.99, 987.77, 1174.66];
    arp.forEach((f, i) => {
      this._playTone(f, i * 0.045, 0.72, 'sine', 0.15, this.sfxGain);
      this._playTone(f * 2, i * 0.045 + 0.01, 0.3, 'triangle', 0.04, this.sfxGain);
    });
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filt = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(58, now + 0.12);
    osc.frequency.exponentialRampToValueAtTime(118, now + 0.36);
    osc.frequency.exponentialRampToValueAtTime(64, now + 0.85);
    filt.type = 'lowpass';
    filt.frequency.value = 260;
    g.gain.setValueAtTime(0.001, now + 0.12);
    g.gain.linearRampToValueAtTime(0.14, now + 0.25);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.92);
    osc.connect(filt); filt.connect(g); g.connect(this.sfxGain);
    osc.start(now + 0.12); osc.stop(now + 0.95);
  }

  playCarPark() {
    if (!this.ensureContext() || this.muted) return;
    this._playTone(587.33, 0, 0.25, 'sine', 0.14, this.sfxGain);
    this._playTone(440.00, 0.07, 0.32, 'sine', 0.14, this.sfxGain);
    this._playTone(523.25, 0.15, 0.45, 'triangle', 0.10, this.sfxGain);
  }

  playAllOpenedFinale() {
    if (!this.ensureContext() || this.muted) return;
    const chord = [196.00, 246.94, 293.66, 392.00, 493.88, 587.33, 783.99, 987.77];
    chord.forEach((f, i) => {
      this._playTone(f, i * 0.07, 1.8, 'sine', 0.15, this.sfxGain);
      this._playTone(f * 1.5, i * 0.07 + 0.03, 0.9, 'triangle', 0.05, this.sfxGain);
    });
  }
}
