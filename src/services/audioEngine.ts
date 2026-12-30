import { AudioMetrics } from '../types';

export interface AudioEngineCallbacks {
  onTimeUpdate?: (currentTime: number, duration: number) => void;
  onDurationChange?: (duration: number) => void;
  onEnded?: () => void;
  onPlaying?: () => void;
  onPause?: () => void;
  onWaiting?: () => void;
  onError?: () => void;
}

/**
 * AudioEngine manages HTML5 audio playback and optional real-time Web Audio API analysis.
 * If a remote audio host blocks CORS headers when `crossOrigin="anonymous"` is set,
 * the engine seamlessly falls back to standard playback and preserves all callbacks.
 */
export class AudioEngine {
  private audio: HTMLAudioElement;
  private ctx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private source: MediaElementAudioSourceNode | null = null;
  private freqData: Uint8Array<ArrayBuffer> | null = null;
  private corsFailed = false;
  private isConnected = false;
  private callbacks: AudioEngineCallbacks;
  private currentUrl = '';
  private volume = 0.9;

  // Smoothed metrics
  private smoothEnergy = 0;
  private smoothBass = 0;
  private smoothMid = 0;
  private smoothTreble = 0;
  private spectrumBands: number[] = new Array(32).fill(0);

  constructor(callbacks: AudioEngineCallbacks = {}) {
    this.callbacks = callbacks;
    this.audio = this.createAudioElement(true);
  }

  private createAudioElement(useCors: boolean): HTMLAudioElement {
    const el = new Audio();
    el.preload = 'auto';
    el.volume = this.volume;
    if (useCors) {
      el.crossOrigin = 'anonymous';
    }
    this.bindEvents(el);
    return el;
  }

  private bindEvents(el: HTMLAudioElement): void {
    el.addEventListener('timeupdate', () => {
      if (el !== this.audio) return;
      this.callbacks.onTimeUpdate?.(el.currentTime || 0, Number.isFinite(el.duration) ? el.duration : 0);
    });
    el.addEventListener('loadedmetadata', () => {
      if (el !== this.audio) return;
      if (Number.isFinite(el.duration)) {
        this.callbacks.onDurationChange?.(el.duration);
      }
    });
    el.addEventListener('durationchange', () => {
      if (el !== this.audio) return;
      if (Number.isFinite(el.duration)) {
        this.callbacks.onDurationChange?.(el.duration);
      }
    });
    el.addEventListener('ended', () => {
      if (el !== this.audio) return;
      this.callbacks.onEnded?.();
    });
    el.addEventListener('playing', () => {
      if (el !== this.audio) return;
      this.callbacks.onPlaying?.();
    });
    el.addEventListener('pause', () => {
      if (el !== this.audio) return;
      this.callbacks.onPause?.();
    });
    el.addEventListener('waiting', () => {
      if (el !== this.audio) return;
      this.callbacks.onWaiting?.();
    });
    el.addEventListener('error', () => {
      if (el !== this.audio) return;
      // Do not immediately fire error if we can retry without CORS
      if (!this.corsFailed && el.crossOrigin === 'anonymous' && this.currentUrl) {
        return;
      }
      this.callbacks.onError?.();
    });
  }

  public setCallbacks(callbacks: AudioEngineCallbacks): void {
    this.callbacks = callbacks;
  }

  private ensureContext(): void {
    if (this.corsFailed || this.isConnected) return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;

      this.ctx = new AudioCtx();
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 256;
      this.analyser.smoothingTimeConstant = 0.85;

      this.source = this.ctx.createMediaElementSource(this.audio);
      this.source.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);

      this.freqData = new Uint8Array(new ArrayBuffer(this.analyser.frequencyBinCount));
      this.isConnected = true;
    } catch {
      this.corsFailed = true;
    }
  }

  public async resume(): Promise<void> {
    if (this.ctx && this.ctx.state === 'suspended') {
      try {
        await this.ctx.resume();
      } catch {
        // Ignore resume failure
      }
    }
  }

  public async loadAndPlay(url: string, autoPlay: boolean): Promise<boolean> {
    if (!url) return false;

    if (this.currentUrl !== url) {
      this.currentUrl = url;
      this.audio.src = url;
      this.audio.load();
    }

    if (!autoPlay) return true;

    this.ensureContext();
    await this.resume();

    try {
      await this.audio.play();
      return true;
    } catch {
      // If anonymous CORS prevented playback, swap to non-CORS element preserving events
      if (!this.corsFailed && this.audio.crossOrigin === 'anonymous') {
        this.corsFailed = true;
        try {
          this.audio.pause();
          const fallback = this.createAudioElement(false);
          fallback.src = url;
          fallback.load();
          this.audio = fallback;
          await this.audio.play();
          return true;
        } catch {
          this.callbacks.onError?.();
          return false;
        }
      }
      return false;
    }
  }

  public async play(): Promise<boolean> {
    if (!this.currentUrl) return false;
    this.ensureContext();
    await this.resume();
    try {
      await this.audio.play();
      return true;
    } catch {
      if (!this.corsFailed && this.audio.crossOrigin === 'anonymous') {
        return this.loadAndPlay(this.currentUrl, true);
      }
      return false;
    }
  }

  public pause(): void {
    this.audio.pause();
  }

  public seek(timeSec: number): void {
    if (Number.isFinite(timeSec) && timeSec >= 0) {
      try {
        this.audio.currentTime = timeSec;
      } catch {
        // Ignore seek errors before metadata loads
      }
    }
  }

  public setVolume(vol: number): void {
    this.volume = Math.max(0, Math.min(1, vol));
    this.audio.volume = this.volume;
  }

  public getCurrentTime(): number {
    return this.audio.currentTime || 0;
  }

  public getDuration(): number {
    return Number.isFinite(this.audio.duration) ? this.audio.duration : 0;
  }

  public sample(timeSec: number, isPlaying: boolean): AudioMetrics {
    let rawEnergy = 0;
    let rawBass = 0;
    let rawMid = 0;
    let rawTreble = 0;
    let liveActive = false;

    if (this.isConnected && !this.corsFailed && this.analyser && this.freqData && isPlaying) {
      this.analyser.getByteFrequencyData(this.freqData);
      const len = this.freqData.length;

      let totalSum = 0;
      let bassSum = 0;
      let midSum = 0;
      let trebleSum = 0;

      const bassEnd = Math.max(4, Math.floor(len * 0.14));
      const midEnd = Math.max(bassEnd + 8, Math.floor(len * 0.55));

      for (let i = 0; i < len; i++) {
        const v = this.freqData[i] / 255;
        totalSum += v;
        if (i < bassEnd) bassSum += v;
        else if (i < midEnd) midSum += v;
        else trebleSum += v;
      }

      rawEnergy = Math.min(1, (totalSum / len) * 2.15);
      rawBass = Math.min(1, (bassSum / bassEnd) * 1.5);
      rawMid = Math.min(1, (midSum / (midEnd - bassEnd)) * 1.9);
      rawTreble = Math.min(1, (trebleSum / Math.max(1, len - midEnd)) * 2.6);

      if (rawEnergy > 0.008) {
        liveActive = true;
        const step = Math.max(1, Math.floor(len / 32));
        for (let b = 0; b < 32; b++) {
          const idx = Math.min(len - 1, b * step);
          const target = this.freqData[idx] / 255;
          this.spectrumBands[b] += (target - this.spectrumBands[b]) * 0.28;
        }
      }
    }

    if (!liveActive) {
      if (isPlaying) {
        const cadence =
          0.32 +
          0.22 * Math.sin(timeSec * 2.05) +
          0.14 * Math.sin(timeSec * 4.5 + 1.1) +
          0.08 * Math.cos(timeSec * 0.8);
        rawEnergy = Math.max(0.12, Math.min(0.75, cadence));
        rawBass = rawEnergy * (0.9 + 0.12 * Math.sin(timeSec * 1.6));
        rawMid = rawEnergy * (0.85 + 0.18 * Math.cos(timeSec * 3.0));
        rawTreble = rawEnergy * 0.5;
      } else {
        const idle = 0.09 + 0.04 * Math.sin(timeSec * 0.6);
        rawEnergy = idle;
        rawBass = idle * 1.05;
        rawMid = idle * 0.72;
        rawTreble = idle * 0.35;
      }

      for (let b = 0; b < 32; b++) {
        const centerDist = Math.abs(b - 15.5) / 15.5;
        const bell = Math.cos(centerDist * Math.PI * 0.45);
        const wave = 0.5 + 0.5 * Math.sin(timeSec * (isPlaying ? 3.3 : 0.85) + b * 0.42);
        const target = Math.max(0.02, rawEnergy * bell * (0.4 + 0.6 * wave));
        this.spectrumBands[b] += (target - this.spectrumBands[b]) * 0.16;
      }
    }

    const attack = 0.18;
    const release = 0.065;

    this.smoothEnergy +=
      (rawEnergy - this.smoothEnergy) * (rawEnergy > this.smoothEnergy ? attack : release);
    this.smoothBass +=
      (rawBass - this.smoothBass) * (rawBass > this.smoothBass ? attack : release);
    this.smoothMid += (rawMid - this.smoothMid) * (rawMid > this.smoothMid ? attack : release);
    this.smoothTreble +=
      (rawTreble - this.smoothTreble) * (rawTreble > this.smoothTreble ? attack : release);

    return {
      energy: this.smoothEnergy,
      bass: this.smoothBass,
      mid: this.smoothMid,
      treble: this.smoothTreble,
      spectrum: this.spectrumBands,
      isLiveAnalyser: liveActive,
    };
  }

  public dispose(): void {
    try {
      this.audio.pause();
      this.audio.src = '';
    } catch {
      // Ignore
    }
    if (this.ctx) {
      this.ctx.close().catch(() => {});
    }
  }
}
