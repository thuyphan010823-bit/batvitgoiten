class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private swimTimer: number | null = null;
  private activeNodes: AudioNode[] = [];
  private noiseBuffer: AudioBuffer | null = null;
  private isSwimmingAudio = false;

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (!enabled) {
      this.stopSwimMusic();
    }
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      if (!this.noiseBuffer) {
        const len = Math.floor(this.ctx.sampleRate * 0.4);
        const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) {
          data[i] = Math.random() * 2 - 1;
        }
        this.noiseBuffer = buf;
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private track(node: AudioNode, disconnectAfterMs = 1500): void {
    this.activeNodes.push(node);
    window.setTimeout(() => {
      const idx = this.activeNodes.indexOf(node);
      if (idx >= 0) this.activeNodes.splice(idx, 1);
      try {
        node.disconnect();
      } catch {
        // already disconnected
      }
    }, disconnectAfterMs);
  }

  /** Crisp hi-hat / percussion tick */
  private playPercTick(ctx: AudioContext, time: number, accent = false): void {
    if (!this.noiseBuffer) return;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(accent ? 5200 : 7200, time);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(accent ? 0.11 : 0.055, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + (accent ? 0.065 : 0.032));
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(time);
    src.stop(time + 0.08);
  }

  /** Punchy snare / drumroll hit for building suspense */
  private playSnare(ctx: AudioContext, time: number, volume = 0.1): void {
    if (this.noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1900, time);
      filter.Q.setValueAtTime(0.9, time);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(volume, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.09);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(time);
      src.stop(time + 0.1);
    }

    const body = ctx.createOscillator();
    const bgain = ctx.createGain();
    body.type = 'triangle';
    body.frequency.setValueAtTime(210, time);
    body.frequency.exponentialRampToValueAtTime(110, time + 0.07);
    bgain.gain.setValueAtTime(volume * 0.7, time);
    bgain.gain.exponentialRampToValueAtTime(0.001, time + 0.08);
    body.connect(bgain);
    bgain.connect(ctx.destination);
    body.start(time);
    body.stop(time + 0.09);
  }

  /** Deep warm bass / timpani thump */
  private playBass(ctx: AudioContext, time: number, freq: number, dur = 0.16, vol = 0.16): void {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, time);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, time);
    filter.frequency.exponentialRampToValueAtTime(160, time + dur);
    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(vol, time + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(time);
    osc.stop(time + dur + 0.02);
  }

  /** Plucky energetic synth lead note */
  private playLead(ctx: AudioContext, time: number, freq: number, dur = 0.13, vol = 0.1): void {
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, time);
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, time);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2800, time);
    filter.frequency.exponentialRampToValueAtTime(900, time + dur);

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(vol, time + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

    osc.connect(filter);
    overtone.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(time);
    overtone.start(time);
    osc.stop(time + dur + 0.02);
    overtone.stop(time + dur + 0.02);
    this.track(gain, Math.ceil((dur + 0.25) * 1000));
  }

  /** Friendly pop click for buttons and selecting answers */
  playClick(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(840, now + 0.055);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.085);
  }

  /** Cartoon duck quack using filtered sawtooth + pitch curve */
  playQuack(pitchMultiplier = 1): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    const base = 420 * pitchMultiplier;
    osc.frequency.setValueAtTime(base * 1.15, now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.58, now + 0.048);
    osc.frequency.exponentialRampToValueAtTime(base * 0.72, now + 0.19);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1180 * pitchMultiplier, now);
    filter.frequency.exponentialRampToValueAtTime(680 * pitchMultiplier, now + 0.19);
    filter.Q.setValueAtTime(3.1, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.18, now + 0.024);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.21);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.22);
  }

  /** Water plop splash sound */
  playSplash(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(240 + Math.random() * 110, now);
    osc.frequency.exponentialRampToValueAtTime(690 + Math.random() * 160, now + 0.085);
    gain.gain.setValueAtTime(0.075, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  /**
   * Thrilling accelerating TV-game-show chase soundtrack synchronized to totalMs!
   * Builds from bouncy groove -> ascending key-change chase -> rapid snare-roll climax!
   */
  startSwimMusic(durationMs = 3600): void {
    this.stopSwimMusic();
    if (!this.enabled) return;
    const ctx = this.getContext();
    if (!ctx) return;

    this.isSwimmingAudio = true;

    // Energetic opening double quack + start whistle-pop
    this.playQuack(1.05);
    window.setTimeout(() => {
      if (this.isSwimmingAudio) this.playQuack(1.28);
    }, 150);

    // Classic playful-suspense chase motif (C major -> C# -> D -> Eb rising tension!)
    const motif = [
      261.63, 329.63, 392.0, 466.16, // C7 energetic rise
      349.23, 392.0, 440.0, 523.25,  // F -> C tension bounce
    ];
    const bassLine = [130.81, 130.81, 164.81, 174.61, 196.0, 174.61, 164.81, 146.83];

    const startWall = performance.now();
    let step = 0;

    const scheduleNext = () => {
      if (!this.isSwimmingAudio || !this.enabled) return;
      const elapsed = performance.now() - startWall;
      const progress = Math.min(1, elapsed / Math.max(1200, durationMs));
      const c = this.getContext();
      if (!c) return;
      const now = c.currentTime;

      if (progress < 0.72) {
        // Accelerating game-show groove with rising half-step pitch tension!
        const semitoneLift = Math.floor(progress * 5.2); // climbs 0 -> +1 -> +2 -> +3 semitones!
        const mult = Math.pow(2, semitoneLift / 12);
        const leadFreq = motif[step % motif.length] * mult * (step % 16 >= 8 ? 1.122 : 1);
        const bassFreq = bassLine[step % bassLine.length] * mult;

        // Punchy alternating bass & hi-hat groove
        if (step % 2 === 0) {
          this.playBass(c, now, bassFreq, 0.14, 0.14 + progress * 0.05);
          this.playPercTick(c, now, true);
        } else {
          this.playPercTick(c, now, false);
        }

        // Bouncy synth lead driving forward momentum
        this.playLead(c, now, leadFreq * 2, 0.11, 0.085 + progress * 0.035);

        // Exciting splashes & periodic duck quacks
        if (step % 4 === 3) {
          this.playSplash();
        }
        if (step === 6 || step === 13) {
          this.playQuack(1.0 + progress * 0.35);
        }

        // Dynamically accelerate beat interval from 170ms -> 98ms!
        const nextDelay = Math.max(92, Math.round(170 - progress * 78));
        step += 1;
        this.swimTimer = window.setTimeout(scheduleNext, nextDelay);
      } else {
        // Final suspense climax: rapid snare roll + climbing electric arpeggio!
        const climaxT = (progress - 0.72) / 0.28; // 0..1
        const rollVol = 0.08 + climaxT * 0.11;
        this.playSnare(c, now, rollVol);

        const climbFreq = 440 * Math.pow(2, (climaxT * 18) / 12);
        this.playLead(c, now, climbFreq, 0.09, 0.08 + climaxT * 0.05);

        if (step % 3 === 0) {
          this.playBass(c, now, 196 * Math.pow(2, (climaxT * 5) / 12), 0.1, 0.14);
        }

        // Rapid accelerating drumroll 88ms -> 52ms
        const nextDelay = Math.max(48, Math.round(88 - climaxT * 38));
        step += 1;
        this.swimTimer = window.setTimeout(scheduleNext, nextDelay);
      }
    };

    scheduleNext();
  }

  stopSwimMusic(): void {
    this.isSwimmingAudio = false;
    if (this.swimTimer !== null) {
      window.clearTimeout(this.swimTimer);
      this.swimTimer = null;
    }
  }

  /** Dramatic rising suspense flourish (kept for standalone trigger if needed) */
  playSuspense(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [440, 493.88, 554.37, 659.25, 783.99, 987.77];
    notes.forEach((freq, i) => {
      this.playLead(ctx, now + i * 0.065, freq, 0.11, 0.095);
      this.playSnare(ctx, now + i * 0.065, 0.06 + i * 0.01);
    });
  }

  /** Explosive joyful game-show fanfare when the lucky duck leaps out! */
  playVictoryFanfare(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Punchy brassy ta-da intro + big major chord bloom
    const stabs = [
      { f: 523.25, t: 0, d: 0.13 },
      { f: 659.25, t: 0.09, d: 0.13 },
      { f: 783.99, t: 0.18, d: 0.14 },
    ];
    stabs.forEach(({ f, t, d }) => {
      this.playLead(ctx, now + t, f, d, 0.13);
      this.playBass(ctx, now + t, f / 4, d + 0.04, 0.15);
    });

    // Big sparkling final C major chord + bell shimmer
    const chord = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    chord.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = now + 0.3 + idx * 0.025;
      osc.type = idx < 3 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(idx < 3 ? 0.12 : 0.09, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.72);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.75);
    });

    // Subtle celebratory cymbal shimmer
    this.playPercTick(ctx, now + 0.3, true);
    this.playBass(ctx, now + 0.3, 130.81, 0.45, 0.2);

    window.setTimeout(() => this.playQuack(1.22), 340);
  }

  /** Thrilling quiz-show correct chime + lively applause burst! */
  playCorrect(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98];
    notes.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = now + idx * 0.068;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.13, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.45);
    });

    this.playBass(ctx, now + 0.24, 261.63, 0.35, 0.14);

    // Lively applause burst
    if (this.noiseBuffer) {
      for (let i = 0; i < 12; i++) {
        const src = ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1050 + Math.random() * 850, now);
        filter.Q.setValueAtTime(1.1, now);
        const gain = ctx.createGain();
        const t = now + 0.16 + i * 0.075 + Math.random() * 0.028;
        gain.gain.setValueAtTime(0.095, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.065);
        src.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        src.start(t);
        src.stop(t + 0.07);
      }
    }
  }

  /** Warm, playful gentle encouraging sound for wrong answer */
  playWrong(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [
      { f: 415.3, t: 0, d: 0.22 },
      { f: 349.23, t: 0.21, d: 0.36 },
    ];
    notes.forEach(({ f, t, d }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + t);
      osc.frequency.exponentialRampToValueAtTime(f * 0.92, now + t + d);
      gain.gain.setValueAtTime(0.001, now + t);
      gain.gain.linearRampToValueAtTime(0.12, now + t + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.001, now + t + d);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + t);
      osc.stop(now + t + d + 0.03);
    });
  }

  /** Grand joyful finale melody when all students have participated */
  playAllDone(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 659.25, 880, 1046.5, 1318.5];
    notes.forEach((f, idx) => {
      this.playLead(ctx, now + idx * 0.11, f, 0.26, 0.12);
    });
    this.playBass(ctx, now, 130.81, 0.35, 0.16);
    this.playBass(ctx, now + 0.44, 174.61, 0.3, 0.16);
    this.playBass(ctx, now + 0.66, 261.63, 0.55, 0.2);
    window.setTimeout(() => this.playQuack(1.18), 550);
  }
}

export const soundEngine = new SoundEngine();
