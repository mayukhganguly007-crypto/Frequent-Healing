/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type FrequencyPreset = {
  id: string;
  name: string;
  description: string;
  frequency: number;
  type: 'solfeggio' | 'sanskrit' | 'custom' | 'instrumental';
  mantra?: string;
};

export const PRESETS: FrequencyPreset[] = [
  { id: 'ohm', name: 'Ohm (Aum)', description: 'Universal Resonance & Cosmic Grounding', frequency: 136.1, type: 'sanskrit', mantra: 'ॐ' },
  { id: 'gayatri', name: 'Gayatri Drone', description: 'Illumination & Wisdom (432Hz Base)', frequency: 432, type: 'sanskrit', mantra: 'धियो यो नः प्रचोदयात्' },
  { id: 'shiva', name: 'Shiva Deep', description: 'Destruction of Ego (Deep Bass 164Hz)', frequency: 164, type: 'sanskrit', mantra: 'ॐ नमः शिवाय' },
  { id: 'ganesha', name: 'Ganesha Root', description: 'Obstacle Removal (417Hz Change)', frequency: 417, type: 'sanskrit', mantra: 'ॐ गं गणपतये नमः' },
  { id: '174', name: 'Security (174 Hz)', description: 'Pain Relief & Foundation', frequency: 174, type: 'solfeggio' },
  { id: '285', name: 'Quantum (285 Hz)', description: 'Healing Tissue & Cognition', frequency: 285, type: 'solfeggio' },
  { id: '396', name: 'Liberation (396 Hz)', description: 'Releasing Guilt & Grief', frequency: 396, type: 'solfeggio' },
  { id: '528', name: 'Miracle (528 Hz)', description: 'DNA Repair & Love Harmony', frequency: 528, type: 'solfeggio' },
  { id: '639', name: 'Community (639 Hz)', description: 'Connection & Relationships', frequency: 639, type: 'solfeggio' },
  { id: '741', name: 'Intuition (741 Hz)', description: 'Expression & Solving Problems', frequency: 741, type: 'solfeggio' },
  { id: '852', name: 'Spirit (852 Hz)', description: 'Awakening Higher Consciousness', frequency: 852, type: 'solfeggio' },
  { id: '963', name: 'Oneness (963 Hz)', description: 'Return to Spiritual Order', frequency: 963, type: 'solfeggio' },
];

class AudioManager {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private oscPrimary: OscillatorNode | null = null;
  private oscSub: OscillatorNode | null = null;
  private oscHarmonic: OscillatorNode | null = null;
  private analyser: AnalyserNode | null = null;
  private isInitialized = false;

  constructor() {}

  private init() {
    if (this.ctx) return;
    this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    this.masterGain = this.ctx.createGain();
    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 256;
    
    this.masterGain.connect(this.analyser);
    this.analyser.connect(this.ctx.destination);
    
    this.masterGain.gain.setValueAtTime(0, this.ctx.currentTime);
    this.isInitialized = true;
  }

  public getAnalyser() {
    this.init();
    return this.analyser;
  }

  public async start(freq: number, volume: number = 0.5) {
    if (!this.ctx) this.init();
    if (this.ctx!.state === 'suspended') {
      await this.ctx!.resume();
    }

    this.stop(); // Clear previous

    const now = this.ctx!.currentTime;
    
    // Primary Tone
    this.oscPrimary = this.ctx!.createOscillator();
    this.oscPrimary.type = 'sine';
    this.oscPrimary.frequency.setValueAtTime(freq, now);
    
    // Sub Octave (for depth)
    this.oscSub = this.ctx!.createOscillator();
    this.oscSub.type = 'sine';
    this.oscSub.frequency.setValueAtTime(freq / 2, now);
    
    // Harmonic Overlay
    this.oscHarmonic = this.ctx!.createOscillator();
    this.oscHarmonic.type = 'sine';
    this.oscHarmonic.frequency.setValueAtTime(freq * 1.5, now);

    const gPrimary = this.ctx!.createGain();
    const gSub = this.ctx!.createGain();
    const gHarmonic = this.ctx!.createGain();

    gPrimary.gain.setValueAtTime(0.6, now);
    gSub.gain.setValueAtTime(0.3, now);
    gHarmonic.gain.setValueAtTime(0.1, now);

    this.oscPrimary.connect(gPrimary);
    this.oscSub.connect(gSub);
    this.oscHarmonic.connect(gHarmonic);

    gPrimary.connect(this.masterGain!);
    gSub.connect(this.masterGain!);
    gHarmonic.connect(this.masterGain!);

    this.masterGain!.gain.linearRampToValueAtTime(volume, now + 0.1);

    this.oscPrimary.start();
    this.oscSub.start();
    this.oscHarmonic.start();
  }

  public setFrequency(freq: number) {
    if (!this.ctx || !this.oscPrimary) return;
    const now = this.ctx.currentTime;
    this.oscPrimary.frequency.exponentialRampToValueAtTime(freq, now + 0.2);
    this.oscSub?.frequency.exponentialRampToValueAtTime(freq / 2, now + 0.2);
    this.oscHarmonic?.frequency.exponentialRampToValueAtTime(freq * 1.5, now + 0.2);
  }

  public setVolume(vol: number) {
    if (!this.masterGain || !this.ctx) return;
    this.masterGain.gain.linearRampToValueAtTime(vol, this.ctx.currentTime + 0.1);
  }

  public stop() {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.linearRampToValueAtTime(0, now + 0.2);
    
    setTimeout(() => {
      this.oscPrimary?.stop();
      this.oscSub?.stop();
      this.oscHarmonic?.stop();
      this.oscPrimary = null;
      this.oscSub = null;
      this.oscHarmonic = null;
    }, 250);
  }
}

export const audioManager = new AudioManager();
