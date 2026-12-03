/**
 * Cozy Reading Ambience Generator using Web Audio API.
 * Synthesizes realistic, gentle ambient sounds (Rain, Crackling Fireplace, Cozy Library Drone, Page Turn Chime)
 * entirely in-browser with zero external audio assets or network latency.
 */

class SoundscapeManager {
  private ctx: AudioContext | null = null;
  private currentTrack: string | null = null;
  private noiseNode: AudioNode | null = null;
  private gainNode: GainNode | null = null;
  private crackleInterval: number | null = null;

  private initContext() {
    if (!this.ctx) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioContextClass();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public play(track: 'rain' | 'fireplace' | 'library' | 'cafe') {
    this.stop();
    this.initContext();
    if (!this.ctx) return;

    this.currentTrack = track;
    this.gainNode = this.ctx.createGain();
    this.gainNode.gain.setValueAtTime(0.15, this.ctx.currentTime);
    this.gainNode.connect(this.ctx.destination);

    if (track === 'rain') {
      // Pink/Brown noise filtered for soothing rainfall
      this.startRainSynth();
    } else if (track === 'fireplace') {
      // Warm low frequency rumble + random gentle crackles
      this.startFireplaceSynth();
    } else if (track === 'library' || track === 'cafe') {
      // Mellow soothing warm acoustic pad
      this.startCozyDroneSynth();
    }
  }

  public stop() {
    if (this.crackleInterval) {
      window.clearInterval(this.crackleInterval);
      this.crackleInterval = null;
    }
    if (this.noiseNode) {
      try {
        (this.noiseNode as any).stop?.();
        this.noiseNode.disconnect();
      } catch (e) {
        // ignore
      }
      this.noiseNode = null;
    }
    if (this.gainNode) {
      this.gainNode.disconnect();
      this.gainNode = null;
    }
    this.currentTrack = null;
  }

  public getCurrentTrack(): string | null {
    return this.currentTrack;
  }

  // Rain: Filtered noise with bandpass shaping
  private startRainSynth() {
    if (!this.ctx || !this.gainNode) return;
    const bufferSize = this.ctx.sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = buffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;

    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.035;
      b6 = white * 0.115926;
    }

    const whiteNoise = this.ctx.createBufferSource();
    whiteNoise.buffer = buffer;
    whiteNoise.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(800, this.ctx.currentTime);

    whiteNoise.connect(filter);
    filter.connect(this.gainNode);
    whiteNoise.start(0);
    this.noiseNode = whiteNoise;
  }

  // Fireplace: Low warm hum + random wood pop crackles
  private startFireplaceSynth() {
    if (!this.ctx || !this.gainNode) return;

    // Base flame rumble
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(65, this.ctx.currentTime);
    const oscGain = this.ctx.createGain();
    oscGain.gain.setValueAtTime(0.08, this.ctx.currentTime);
    osc.connect(oscGain);
    oscGain.connect(this.gainNode);
    osc.start();
    this.noiseNode = osc;

    // Fire crackle burst generator
    this.crackleInterval = window.setInterval(() => {
      if (!this.ctx || !this.gainNode) return;
      if (Math.random() > 0.4) {
        const snapOsc = this.ctx.createOscillator();
        const snapGain = this.ctx.createGain();
        snapOsc.type = 'sine';
        snapOsc.frequency.setValueAtTime(150 + Math.random() * 800, this.ctx.currentTime);
        snapGain.gain.setValueAtTime(0.04 * Math.random(), this.ctx.currentTime);
        snapGain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.05);

        snapOsc.connect(snapGain);
        snapGain.connect(this.gainNode);
        snapOsc.start();
        snapOsc.stop(this.ctx.currentTime + 0.06);
      }
    }, 180);
  }

  // Cozy Library: Gentle warm chords
  private startCozyDroneSynth() {
    if (!this.ctx || !this.gainNode) return;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(174, this.ctx.currentTime); // F3 calming frequency
    const oscGain = this.ctx.createGain();
    oscGain.gain.setValueAtTime(0.06, this.ctx.currentTime);
    osc.connect(oscGain);
    oscGain.connect(this.gainNode);
    osc.start();
    this.noiseNode = osc;
  }

  // Play a quick satisfying page turn chime
  public playPageTurnSound() {
    try {
      this.initContext();
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, this.ctx.currentTime); // D5
      osc.frequency.exponentialRampToValueAtTime(880, this.ctx.currentTime + 0.12); // A5
      gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.18);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.2);
    } catch (e) {
      // ignore
    }
  }
}

export const ambienceManager = new SoundscapeManager();
