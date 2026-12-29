import type { AudioSettings } from '../types/game';
import type { VoiceTuning } from '../types/overrides';

export type SceneAudioMood = 'menu' | 'scene' | 'interrogate' | 'board' | 'reveal' | 'solved';

const MOOD_PROFILE: Record<
  SceneAudioMood,
  { rainGain: number; rainFreq: number; droneGain: number; droneFreq: number }
> = {
  menu: { rainGain: 0.085, rainFreq: 900, droneGain: 0.032, droneFreq: 58 },
  scene: { rainGain: 0.072, rainFreq: 780, droneGain: 0.038, droneFreq: 55 },
  interrogate: { rainGain: 0.035, rainFreq: 520, droneGain: 0.052, droneFreq: 49 },
  board: { rainGain: 0.042, rainFreq: 680, droneGain: 0.028, droneFreq: 62 },
  reveal: { rainGain: 0.028, rainFreq: 480, droneGain: 0.062, droneFreq: 46 },
  solved: { rainGain: 0.05, rainFreq: 960, droneGain: 0.018, droneFreq: 73.42 },
};

class DetectiveAudioEngine {
  private ctx: AudioContext | null = null;
  private masterLimiter: DynamicsCompressorNode | null = null;
  private rainGain: GainNode | null = null;
  private rainFilter: BiquadFilterNode | null = null;
  private rainSource: AudioBufferSourceNode | null = null;
  private droneGain: GainNode | null = null;
  private droneOsc: OscillatorNode | null = null;
  private voicesLoaded = false;
  private mood: SceneAudioMood = 'menu';
  private speechActive = false;
  private pendingTimers: number[] = [];
  private settings: AudioSettings = {
    muted: false,
    masterVolume: 0.65,
    musicVolume: 0.7,
    dialogueVolume: 0.9,
    sfxVolume: 0.8,
    rainAmbience: true,
    voiceNarration: true,
    sfxEnabled: true,
  };
  private voiceTuning: VoiceTuning = {
    voiceURI: '',
    rate: 0.94,
    pitch: 0.96,
  };
  private customAudio: HTMLAudioElement | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      // Peak-management limiter prevents harsh clipping on mobile phone speakers
      const limiter = this.ctx.createDynamicsCompressor();
      limiter.threshold.value = -6;
      limiter.knee.value = 12;
      limiter.ratio.value = 6;
      limiter.attack.value = 0.005;
      limiter.release.value = 0.12;
      limiter.connect(this.ctx.destination);
      this.masterLimiter = limiter;
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private getOutputBus(): AudioNode | null {
    const ctx = this.ensureContext();
    if (!ctx) return null;
    return this.masterLimiter ?? ctx.destination;
  }

  private ensureVoices() {
    if (this.voicesLoaded || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.getVoices();
      if ('onvoiceschanged' in window.speechSynthesis) {
        window.speechSynthesis.onvoiceschanged = () => {
          window.speechSynthesis.getVoices();
        };
      }
      this.voicesLoaded = true;
    } catch {
      // ignore environments without speechSynthesis
    }
  }

  private schedule(fn: () => void, delayMs: number) {
    if (typeof window === 'undefined') return;
    const id = window.setTimeout(() => {
      this.pendingTimers = this.pendingTimers.filter((t) => t !== id);
      fn();
    }, delayMs);
    this.pendingTimers.push(id);
  }

  private clearPendingCues() {
    if (typeof window === 'undefined') return;
    for (const id of this.pendingTimers) {
      window.clearTimeout(id);
    }
    this.pendingTimers = [];
  }

  /** Computes current ambient target gains with ~-15 dB speech ducking */
  private applyAmbientMix(fadeSec = 0.25) {
    if (!this.ctx) return;
    const prof = MOOD_PROFILE[this.mood] ?? MOOD_PROFILE.menu;
    const duckFactor = this.speechActive ? 0.18 : 1; // ~-15 dB beneath active Bengali dialogue
    const musicMix = this.settings.masterVolume * this.settings.musicVolume * duckFactor;
    const active = !this.settings.muted && this.settings.rainAmbience;

    if (this.rainGain) {
      const target = active ? musicMix * prof.rainGain : 0;
      this.rainGain.gain.setTargetAtTime(target, this.ctx.currentTime, fadeSec);
    }
    if (this.rainFilter) {
      this.rainFilter.frequency.setTargetAtTime(prof.rainFreq, this.ctx.currentTime, 0.45);
    }
    if (this.droneGain) {
      const target = active ? musicMix * prof.droneGain : 0;
      this.droneGain.gain.setTargetAtTime(target, this.ctx.currentTime, fadeSec + 0.08);
    }
    if (this.droneOsc) {
      this.droneOsc.frequency.setTargetAtTime(prof.droneFreq, this.ctx.currentTime, 0.6);
    }
  }

  public setSceneMood(nextMood: SceneAudioMood) {
    if (this.mood === nextMood) return;
    this.mood = nextMood;
    this.applyAmbientMix(0.42);
  }

  public updateSettings(next: AudioSettings) {
    this.settings = next;
    if (next.muted || !next.rainAmbience) {
      this.stopAmbience();
    } else if (this.ctx && !this.rainSource) {
      this.startAmbience();
    } else {
      this.applyAmbientMix(0.18);
    }

    if (next.muted || !next.sfxEnabled) {
      this.clearPendingCues();
    }
    if (next.muted || !next.voiceNarration) {
      this.stopSpeech();
    }
  }

  public updateVoiceTuning(next: VoiceTuning) {
    const clamp = (v: number, min: number, max: number, fb: number) =>
      typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : fb;
    this.voiceTuning = {
      voiceURI: typeof next.voiceURI === 'string' ? next.voiceURI : '',
      rate: clamp(next.rate, 0.5, 1.8, 0.94),
      pitch: clamp(next.pitch, 0.5, 1.6, 0.96),
    };
  }

  public startAmbience() {
    if (this.settings.muted || !this.settings.rainAmbience) return;
    const ctx = this.ensureContext();
    const out = this.getOutputBus();
    if (!ctx || !out || this.rainSource) return;

    const prof = MOOD_PROFILE[this.mood] ?? MOOD_PROFILE.menu;
    const musicMix = this.settings.masterVolume * this.settings.musicVolume;
    const duckFactor = this.speechActive ? 0.18 : 1;

    const bufferSize = ctx.sampleRate * 3;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.035 * white) / 1.035;
      lastOut = data[i];
      data[i] *= 2.4;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = prof.rainFreq;
    filter.Q.value = 0.6;

    const gain = ctx.createGain();
    // Smooth fade-in to respect master * musicVolume from the very first frame
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(
      Math.max(0.0001, musicMix * duckFactor * prof.rainGain),
      ctx.currentTime + 0.9
    );

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(out);
    noise.start();

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = prof.droneFreq;
    const droneGain = ctx.createGain();
    droneGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    droneGain.gain.linearRampToValueAtTime(
      Math.max(0.0001, musicMix * duckFactor * prof.droneGain),
      ctx.currentTime + 1.1
    );
    osc.connect(droneGain);
    droneGain.connect(out);
    osc.start();

    this.rainSource = noise;
    this.rainFilter = filter;
    this.rainGain = gain;
    this.droneOsc = osc;
    this.droneGain = droneGain;
  }

  public stopAmbience() {
    this.clearPendingCues();
    try {
      this.rainSource?.stop();
      this.rainSource?.disconnect();
      this.rainFilter?.disconnect();
      this.rainGain?.disconnect();
      this.droneOsc?.stop();
      this.droneOsc?.disconnect();
      this.droneGain?.disconnect();
    } catch {
      // ignore already stopped nodes
    }
    this.rainSource = null;
    this.rainFilter = null;
    this.rainGain = null;
    this.droneOsc = null;
    this.droneGain = null;
  }

  private playTone(
    freq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType = 'triangle',
    volume = 0.14
  ) {
    if (this.settings.muted || !this.settings.sfxEnabled) return;
    const ctx = this.ensureContext();
    const out = this.getOutputBus();
    if (!ctx || !out) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), ctx.currentTime + duration);

    const v = Math.max(0.0001, this.settings.masterVolume * this.settings.sfxVolume * volume);
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(v, ctx.currentTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(out);
    osc.onended = () => {
      try {
        osc.disconnect();
        gain.disconnect();
      } catch {
        // ignore
      }
    };
    osc.start();
    osc.stop(ctx.currentTime + duration + 0.02);
  }

  public playClick() {
    this.playTone(420, 280, 0.06, 'sine', 0.075);
  }

  public playClueFound() {
    this.playTone(523.25, 659.25, 0.14, 'triangle', 0.15);
    this.schedule(() => this.playTone(783.99, 1046.5, 0.24, 'sine', 0.11), 110);
  }

  public playCameraShutter() {
    this.playTone(900, 120, 0.07, 'square', 0.08);
    this.schedule(() => this.playTone(300, 80, 0.09, 'sawtooth', 0.055), 60);
  }

  public playContradiction() {
    this.playTone(196, 130.81, 0.32, 'sawtooth', 0.17);
    this.schedule(() => this.playTone(261.63, 246.94, 0.38, 'triangle', 0.15), 90);
  }

  public playWrong() {
    this.playTone(220, 140, 0.25, 'sawtooth', 0.13);
  }

  public playCaseSolved() {
    const notes = [392, 493.88, 587.33, 783.99];
    notes.forEach((n, idx) => {
      this.schedule(() => this.playTone(n, n * 1.01, 0.36, 'triangle', 0.14), idx * 120);
    });
  }

  public playSceneTransition() {
    this.playTone(110, 68, 0.42, 'sine', 0.14);
  }

  private releaseCustomAudio() {
    if (!this.customAudio) return;
    try {
      this.customAudio.pause();
      this.customAudio.removeAttribute('src');
      this.customAudio.load();
    } catch {
      // ignore cleanup errors
    }
    this.customAudio = null;
  }

  /** Reliable Bengali TTS narration with automatic -15 dB background ducking */
  public speakBengali(text: string): boolean {
    if (!text?.trim() || this.settings.muted || !this.settings.voiceNarration) return false;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
    this.releaseCustomAudio();
    this.ensureVoices();
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      const voices = window.speechSynthesis.getVoices();
      const preferred = this.voiceTuning.voiceURI
        ? voices.find((v) => v.voiceURI === this.voiceTuning.voiceURI)
        : undefined;
      const bnVoice = preferred ?? voices.find((v) => v.lang.toLowerCase().startsWith('bn'));
      if (bnVoice) utter.voice = bnVoice;
      utter.lang = bnVoice ? bnVoice.lang : 'bn-IN';
      utter.rate = this.voiceTuning.rate;
      utter.pitch = this.voiceTuning.pitch;
      utter.volume = Math.min(
        1,
        Math.max(0.05, this.settings.masterVolume * this.settings.dialogueVolume)
      );

      this.speechActive = true;
      this.applyAmbientMix(0.14);

      const releaseDuck = () => {
        this.speechActive = false;
        this.applyAmbientMix(0.45);
      };
      utter.onend = releaseDuck;
      utter.onerror = releaseDuck;

      window.speechSynthesis.speak(utter);
      return true;
    } catch {
      this.speechActive = false;
      this.applyAmbientMix(0.3);
      return false;
    }
  }

  /** Plays a user-uploaded/recorded audio clip with ducking, falling back to Bengali TTS */
  public playCustomAudio(dataUrl: string | undefined, fallbackText?: string): boolean {
    if (this.settings.muted || !this.settings.voiceNarration) return false;
    if (!dataUrl?.trim() || typeof Audio === 'undefined') {
      return fallbackText ? this.speakBengali(fallbackText) : false;
    }

    this.stopSpeech();
    try {
      const audio = new Audio(dataUrl);
      audio.volume = Math.min(
        1,
        Math.max(0.05, this.settings.masterVolume * this.settings.dialogueVolume)
      );
      this.customAudio = audio;
      this.speechActive = true;
      this.applyAmbientMix(0.14);

      const finish = () => {
        if (this.customAudio === audio) {
          this.customAudio = null;
        }
        this.speechActive = false;
        this.applyAmbientMix(0.45);
      };

      audio.onended = finish;
      audio.onerror = () => {
        finish();
        if (fallbackText) this.speakBengali(fallbackText);
      };

      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          finish();
          if (fallbackText) this.speakBengali(fallbackText);
        });
      }
      return true;
    } catch {
      this.releaseCustomAudio();
      this.speechActive = false;
      this.applyAmbientMix(0.3);
      return fallbackText ? this.speakBengali(fallbackText) : false;
    }
  }

  public stopSpeech() {
    this.releaseCustomAudio();
    this.speechActive = false;
    this.applyAmbientMix(0.3);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
  }
}

export const audioEngine = new DetectiveAudioEngine();
