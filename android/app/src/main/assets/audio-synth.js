/**
 * 100% original studio-owned WebAudio Acoustic-Folk / Tribal-Western Trail Groove & Natural SFX engine.
 * - Galloping Frame-Drum / Tom-Tom percussion, organic shaker, plucked charango/guitar arpeggios,
 *   breathy wooden pan-flute lead melody, and thunderous Tribal War-Drums during Boss Hunts!
 * - Zero external audio files — passes YouTube Playables CSP & Content ID automatically.
 */
(function (global) {
  'use strict';

  // 32-step Warm Acoustic Upright Bassline (A minor -> G -> F -> E/D Dorian frontier progression)
  const TRAIL_BASS = [
    110.0, 0, 0, 110.0, 130.81, 0, 164.81, 0,
    98.0, 0, 0, 98.0, 123.47, 0, 146.83, 0,
    87.31, 0, 0, 87.31, 110.0, 0, 130.81, 0,
    98.0, 0, 110.0, 0, 130.81, 0, 146.83, 0,
  ];

  // 32-step Plucked Charango / Western Acoustic Guitar Arpeggio
  const PLUCK_ARP = [
    220.0, 329.63, 440.0, 329.63, 261.63, 329.63, 440.0, 392.0,
    196.0, 293.66, 392.0, 293.66, 246.94, 293.66, 392.0, 329.63,
    174.61, 261.63, 349.23, 261.63, 220.0, 261.63, 349.23, 329.63,
    196.0, 246.94, 293.66, 329.63, 392.0, 329.63, 293.66, 246.94,
  ];

  // 64-step Breathy Andean Pan-Flute / Frontier Trail Melody (Hz; 0 = open sky rest)
  const FLUTE_MELODY = [
    440.0, 0, 0, 523.25, 587.33, 0, 659.25, 0,
    587.33, 0, 523.25, 0, 440.0, 0, 0, 0,
    392.0, 0, 0, 440.0, 523.25, 0, 587.33, 0,
    523.25, 440.0, 392.0, 0, 329.63, 0, 0, 0,
    523.25, 0, 0, 587.33, 659.25, 0, 783.99, 0,
    659.25, 0, 587.33, 0, 523.25, 0, 440.0, 0,
    587.33, 0, 523.25, 440.0, 392.0, 0, 440.0, 0,
    440.0, 0, 0, 0, 0, 0, 0, 0,
  ];

  // Intense 16-step Tribal War-Drum & Low Strings Boss Hunt Ostinato
  const BOSS_BASS = [
    110.0, 110.0, 164.81, 110.0, 116.54, 110.0, 146.83, 130.81,
    110.0, 164.81, 110.0, 130.81, 146.83, 116.54, 110.0, 98.0,
  ];

  class ProceduralAudio {
    constructor() {
      this.ctx = null;
      this._noiseBuf = null;
      this.muted = false;
      this.feverTier = 0;
      this._lastPlayed = {};
      this.bgmActive = false;
      this.turboBgm = false;
      this.bossBgm = false;
      this._bgmStep = 0;
      this._nextNoteTime = 0;
      this._bgmTimer = null;
    }

    unlock() {
      if (this.muted) return;
      if (!this.ctx) {
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && !this._noiseBuf) {
        const len = Math.max(1, Math.floor(this.ctx.sampleRate * 0.25));
        const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) {
          data[i] = Math.random() * 2 - 1;
        }
        this._noiseBuf = buf;
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    }

    setMuted(muted) {
      this.muted = Boolean(muted);
      if (this.ctx) {
        if (this.muted) this.ctx.suspend().catch(() => {});
        else this.ctx.resume().catch(() => {});
      }
    }

    setFeverTier(tier) {
      this.feverTier = Math.max(0, Math.min(3, tier | 0));
    }

    startBgm() {
      this.unlock();
      this.bgmActive = true;
      if (this.ctx) {
        this._nextNoteTime = this.ctx.currentTime + 0.04;
      }
      if (!this._bgmTimer) {
        this._bgmTimer = global.setInterval(() => this._tickBgm(), 55);
      }
    }

    stopBgm() {
      this.bgmActive = false;
      this.turboBgm = false;
      this.bossBgm = false;
    }

    setTurboBgm(isTurbo) {
      this.turboBgm = Boolean(isTurbo);
    }

    setBossBgm(isBoss) {
      this.bossBgm = Boolean(isBoss);
    }

    _tickBgm() {
      if (this.muted || !this.bgmActive || !this.ctx || this.ctx.state !== 'running') {
        return;
      }

      const now = this.ctx.currentTime;
      if (this._nextNoteTime < now - 0.14) {
        this._nextNoteTime = now + 0.03;
      }

      // 122 BPM Trail Gallop (0.123s) -> 134 BPM Boss War-Drums / Wild Stampede (0.112s)
      const stepDur = (this.turboBgm || this.bossBgm) ? 0.112 : 0.123;
      while (this._nextNoteTime < now + 0.16) {
        const idx64 = this._bgmStep % 64;
        const idx32 = this._bgmStep % 32;
        const idx16 = this._bgmStep % 16;
        const t = this._nextNoteTime;

        // 1. Galloping Frame-Drum / War-Tom Rhythm (DUM - ta-ka DUM - ta-ka!)
        if (this.bossBgm) {
          if (idx16 % 2 === 0 || idx16 === 3 || idx16 === 11) {
            this._tomAt(t, idx16 % 4 === 0 ? 112 : 148, 48, idx16 % 4 === 0 ? 0.14 : 0.095);
          }
        } else {
          if (idx16 === 0 || idx16 === 8) {
            this._tomAt(t, 118, 52, 0.13);
          } else if (idx16 === 3 || idx16 === 4 || idx16 === 11 || idx16 === 12) {
            this._tomAt(t, 152, 72, 0.075);
          }
        }

        // 2. Crisp Organic Gourd Shaker / Rim-Tap
        const isAccent = (idx16 % 4) === 2;
        this._noiseAt(t, isAccent ? 0.045 : 0.022, 'bandpass', 3400, 1.8, isAccent ? 0.036 : 0.016);
        if (idx16 === 4 || idx16 === 12) {
          // Woody rim knock
          this._toneAt(t, 'triangle', 480, 260, 0.032, 0.055);
        }

        // 3. Warm Upright / Tribal Bassline
        if (this.bossBgm) {
          const bf = BOSS_BASS[idx16];
          this._filteredToneAt(t, 'sawtooth', bf, bf, stepDur * 0.85, 860, 210, 2.8, 0.085);
        } else {
          const bass = TRAIL_BASS[idx32];
          if (bass > 0) {
            this._filteredToneAt(t, 'triangle', bass, bass, stepDur * 1.4, 520, 190, 1.2, 0.095);
          }
        }

        // 4. Plucked Acoustic Charango / Frontier Guitar Strums
        const pluck = PLUCK_ARP[idx32];
        if (pluck > 0 && (idx16 % 2 === 0 || this.turboBgm)) {
          this._filteredToneAt(t, 'triangle', pluck, pluck * 0.998, stepDur * 0.88, 1450, 380, 1.3, 0.038);
        }

        // 5. Breathy Wooden Andean Pan-Flute Lead Melody
        const flute = FLUTE_MELODY[idx64];
        if (flute > 0) {
          const lift = this.turboBgm ? 1.122 : 1.0;
          this._toneAt(t, 'sine', flute * lift, flute * lift * 1.004, stepDur * 1.75, 0.046);
          this._filteredToneAt(t, 'triangle', flute * lift, flute * lift, stepDur * 1.45, 920, 620, 1.0, 0.022);
          // Soft wooden breath puff on note onset!
          this._noiseAt(t, 0.032, 'bandpass', 2100, 2.4, 0.016);
        }

        this._nextNoteTime += stepDur;
        this._bgmStep++;
      }
    }

    play(cue) {
      if (this.muted) return;
      this.unlock();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const minGap = cue === 'slot_tick' ? 0.025 : (cue === 'hawk_cry' ? 0.25 : 0.04);
      const last = this._lastPlayed[cue] || 0;
      if (now - last < minGap) return;
      this._lastPlayed[cue] = now;

      const jitter = 0.95 + Math.random() * 0.10 + this.feverTier * 0.02;

      if (cue === 'tap') {
        this._tone('triangle', 580 * jitter, 380 * jitter, 0.06, 0.13);
      } else if (cue === 'flap') {
        // Natural hoof-spring & air jump whoosh
        this._tomAt(now, 145 * jitter, 72, 0.11);
        this._noiseAt(now, 0.09, 'bandpass', 950, 1.1, 0.07);
      } else if (cue === 'coin') {
        // Crisp scarce gold piece clink!
        this._toneAt(now, 'sine', 1318.5, 1318.5, 0.06, 0.13);
        this._toneAt(now + 0.055, 'sine', 1760.0, 1975.5, 0.13, 0.12);
      } else if (cue === 'throw_weapon') {
        // Bowstring twang + spear/hatchet air whistle!
        this._toneAt(now, 'triangle', 320 * jitter, 140, 0.07, 0.14);
        this._noiseAt(now, 0.11, 'bandpass', 1750 * jitter, 1.5, 0.12);
      } else if (cue === 'weapon_hit') {
        // Solid wood splinter / hide thud!
        this._tomAt(now, 170, 58, 0.18);
        this._noiseAt(now, 0.12, 'bandpass', 1200, 1.0, 0.14);
      } else if (cue === 'hawk_cry') {
        // Piercing descending mountain hawk screech!
        this._filteredToneAt(now, 'sawtooth', 2350, 1280, 0.26, 3200, 1400, 3.0, 0.11);
        this._toneAt(now + 0.02, 'sine', 2300, 1250, 0.24, 0.09);
      } else if (cue === 'rock_rumble') {
        this._tomAt(now, 88, 38, 0.18);
        this._noiseAt(now, 0.22, 'lowpass', 340, 0.9, 0.14);
      } else if (cue === 'nearmiss') {
        this._noiseAt(now, 0.09, 'bandpass', 2200, 1.4, 0.09);
        this._tone('sine', 523.25 * jitter, 880 * jitter, 0.12, 0.11);
      } else if (cue === 'breakout') {
        // Wooden corral gate smash + war-horn call!
        this._tomAt(now, 130, 44, 0.22);
        this._noiseAt(now, 0.20, 'bandpass', 850, 0.9, 0.17);
        this._filteredToneAt(now + 0.05, 'triangle', 220, 329.63, 0.28, 1200, 600, 1.2, 0.14);
      } else if (cue === 'slide') {
        this._noiseAt(now, 0.12, 'bandpass', 620, 1.0, 0.11);
      } else if (cue === 'second_wind' || cue === 'defib_charge') {
        // Warm golden wind-spirit swell!
        this._noiseAt(now, 0.36, 'bandpass', 900, 1.2, 0.12);
        this._toneAt(now, 'sine', 329.63, 659.25, 0.36, 0.13);
      } else if (cue === 'defib_boom') {
        // Earth-tremor shockwave + triumphant wooden horn chord!
        this._tomAt(now, 120, 38, 0.26);
        this._noiseAt(now, 0.26, 'lowpass', 650, 0.9, 0.16);
        [220.0, 329.63, 440.0, 659.25].forEach((f) => {
          this._filteredToneAt(now + 0.04, 'triangle', f, f * 1.003, 0.48, 1400, 600, 1.2, 0.10);
        });
      } else if (cue === 'boss_siren') {
        // Deep tribal war-horn call!
        this._filteredToneAt(now, 'sawtooth', 146.83, 220.0, 0.32, 900, 500, 1.8, 0.16);
        this._filteredToneAt(now + 0.34, 'sawtooth', 146.83, 233.08, 0.38, 950, 500, 1.8, 0.17);
      } else if (cue === 'boss_shot') {
        this._tomAt(now, 140, 52, 0.16);
        this._noiseAt(now, 0.14, 'bandpass', 980, 1.1, 0.11);
      } else if (cue === 'boss_hit') {
        this._tomAt(now, 150, 46, 0.24);
        this._toneAt(now, 'triangle', 520, 210, 0.14, 0.16);
        this._noiseAt(now, 0.15, 'bandpass', 1400, 1.2, 0.14);
      } else if (cue === 'boss_explode') {
        [0, 0.12, 0.24].forEach((d) => {
          this._tomAt(now + d, 118, 36, 0.24);
          this._noiseAt(now + d, 0.28, 'lowpass', 620, 0.9, 0.18);
        });
        [220.0, 293.66, 329.63, 440.0, 659.25].forEach((f) => {
          this._filteredToneAt(now + 0.28, 'triangle', f, f * 1.003, 0.56, 1600, 700, 1.2, 0.10);
        });
      } else if (cue === 'slot_tick') {
        this._toneAt(now, 'triangle', 680, 460, 0.025, 0.10);
      } else if (cue === 'slot_win' || cue === 'mission_complete') {
        [440.0, 523.25, 659.25, 880.0].forEach((f, i) => {
          this._toneAt(now + i * 0.065, 'triangle', f, f * 1.004, 0.17, 0.14);
        });
      } else if (cue === 'impact') {
        this._tomAt(now, 125, 38, 0.24);
        this._noiseAt(now, 0.18, 'lowpass', 580, 1.0, 0.16);
      } else if (cue === 'rainbow') {
        // Wild Stampede thunder!
        this._tomAt(now, 130, 42, 0.24);
        this._filteredToneAt(now, 'triangle', 220, 440, 0.42, 1600, 700, 1.4, 0.16);
      } else if (cue === 'fanfare' || cue === 'gacha_epic') {
        [440.0, 523.25, 659.25, 880.0, 1046.5].forEach((f, i) => {
          this._toneAt(now + i * 0.07, 'triangle', f, f * 1.005, 0.19, 0.14);
        });
      } else if (cue === 'gacha_common') {
        this._tone('triangle', 523.25, 783.99, 0.20, 0.14);
      }
    }

    _tomAt(start, f0, f1, gainPeak) {
      try {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(Math.max(30, f0), start);
        osc.frequency.exponentialRampToValueAtTime(Math.max(28, f1), start + 0.11);

        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(gainPeak, start + 0.006);
        gain.gain.exponentialRampToValueAtTime(0.0008, start + 0.13);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(start);
        osc.stop(start + 0.15);
      } catch {}
    }

    _noiseAt(start, dur, filterType, freq, q, gainPeak) {
      if (!this._noiseBuf) return;
      try {
        const src = this.ctx.createBufferSource();
        src.buffer = this._noiseBuf;
        const filter = this.ctx.createBiquadFilter();
        filter.type = filterType;
        filter.frequency.setValueAtTime(Math.max(40, freq), start);
        filter.Q.setValueAtTime(Math.max(0.5, q), start);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(gainPeak, start + 0.006);
        gain.gain.exponentialRampToValueAtTime(0.0008, start + dur);

        src.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);
        src.start(start);
        src.stop(start + dur + 0.02);
      } catch {}
    }

    _filteredToneAt(start, oscType, f0, f1, dur, cutoff0, cutoff1, q, gainPeak) {
      try {
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();

        osc.type = oscType;
        osc.frequency.setValueAtTime(Math.max(30, f0), start);
        osc.frequency.exponentialRampToValueAtTime(Math.max(30, f1), start + dur);

        filter.type = 'lowpass';
        filter.Q.setValueAtTime(Math.max(0.5, q), start);
        filter.frequency.setValueAtTime(Math.max(60, cutoff0), start);
        filter.frequency.exponentialRampToValueAtTime(Math.max(60, cutoff1), start + dur);

        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(gainPeak, start + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0008, start + dur);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(start);
        osc.stop(start + dur + 0.02);
      } catch {}
    }

    _tone(type, f0, f1, dur, gainPeak) {
      this._toneAt(this.ctx.currentTime, type, f0, f1, dur, gainPeak);
    }

    _toneAt(start, type, f0, f1, dur, gainPeak) {
      try {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(Math.max(30, f0), start);
        osc.frequency.exponentialRampToValueAtTime(Math.max(30, f1), start + dur);

        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(gainPeak, start + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0008, start + dur);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(start);
        osc.stop(start + dur + 0.02);
      } catch {}
    }
  }

  global.HappyLlamaAudio = new ProceduralAudio();
})(window);
