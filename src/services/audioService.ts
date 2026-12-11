import { getCachedTtsAudio, saveCachedTtsAudio } from './offlineSyncService';

export type SfxKind =
  | 'click'
  | 'success'
  | 'hint'
  | 'celebrate'
  | 'flip'
  | 'portal';

class MadrasatiAudioService {
  private muted = false;
  private currentAudio: HTMLAudioElement | null = null;
  private audioCtx: AudioContext | null = null;
  private serverTtsCooldownUntil = 0;
  private speakGenerationId = 0;
  private activeAbortController: AbortController | null = null;
  private inFlightTts = new Map<string, Promise<string | null>>();
  private availableVoices: SpeechSynthesisVoice[] = [];

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const refreshVoices = () => {
        try {
          this.availableVoices = window.speechSynthesis.getVoices();
        } catch {
          this.availableVoices = [];
        }
      };
      refreshVoices();
      window.speechSynthesis.addEventListener?.('voiceschanged', refreshVoices);
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    if (mute) {
      this.stopSpeech();
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public stopSpeech(): void {
    this.speakGenerationId++;
    if (this.activeAbortController) {
      this.activeAbortController.abort();
      this.activeAbortController = null;
    }
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio.currentTime = 0;
      this.currentAudio = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.audioCtx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (Ctx) {
        this.audioCtx = new Ctx();
      }
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      void this.audioCtx.resume();
    }
    return this.audioCtx;
  }

  /**
   * Deduplicated cloud TTS fetch that respects server quota cooldowns
   * and persists audio into IndexedDB so each phrase is generated at most once.
   */
  private async fetchCloudTtsAudio(
    cacheKey: string,
    text: string,
    voiceName: string,
    signal: AbortSignal
  ): Promise<string | null> {
    const existing = this.inFlightTts.get(cacheKey);
    if (existing) {
      return existing;
    }

    const requestPromise = (async (): Promise<string | null> => {
      try {
        const res = await fetch('/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text, voiceName }),
          signal,
        });

        if (!res.ok) {
          this.serverTtsCooldownUntil = Date.now() + 60_000;
          return null;
        }

        const data = (await res.json()) as {
          audioDataUrl?: string;
          fallback?: boolean;
          retryAfterMs?: number;
        };

        if (data.audioDataUrl) {
          await saveCachedTtsAudio(cacheKey, data.audioDataUrl);
          return data.audioDataUrl;
        }

        if (data.fallback) {
          const waitMs = Math.min(
            Math.max(data.retryAfterMs ?? 90_000, 15_000),
            3_600_000
          );
          this.serverTtsCooldownUntil = Date.now() + waitMs;
        }
        return null;
      } catch {
        return null;
      } finally {
        this.inFlightTts.delete(cacheKey);
      }
    })();

    this.inFlightTts.set(cacheKey, requestPromise);
    return requestPromise;
  }

  /**
   * Speaks Arabic or English text using IndexedDB-cached Gemini TTS (`gemini-3.8-flash-lite-tts`)
   * and switches immediately to natural browser speech synthesis when offline or during quota cooldowns.
   */
  public async speak(
    text: string,
    options?: { lang?: 'ar-SA' | 'en-GB'; onEnd?: () => void }
  ): Promise<void> {
    if (this.muted || !text.trim()) {
      options?.onEnd?.();
      return;
    }

    this.stopSpeech();
    const myGenId = this.speakGenerationId;
    const trimmed = text.trim();
    const isEnglish =
      options?.lang === 'en-GB' ||
      (/^[A-Za-z0-9\s.,!?'"-]+$/.test(trimmed) && trimmed.length < 180);
    const cacheKey = `${isEnglish ? 'en' : 'ar'}:${trimmed.slice(0, 220)}`;

    try {
      // 1. Instant local IndexedDB hit (works offline & during quota cooldown)
      const cached = await getCachedTtsAudio(cacheKey);
      if (myGenId !== this.speakGenerationId) return;
      if (cached) {
        await this.playAudioDataUrl(cached, options?.onEnd);
        return;
      }

      // 2. Cloud TTS only when online AND not in quota cooldown window
      if (
        typeof navigator !== 'undefined' &&
        navigator.onLine &&
        Date.now() >= this.serverTtsCooldownUntil
      ) {
        const controller = new AbortController();
        this.activeAbortController = controller;
        const audioDataUrl = await this.fetchCloudTtsAudio(
          cacheKey,
          trimmed,
          isEnglish ? 'Puck' : 'Kore',
          controller.signal
        );
        if (myGenId !== this.speakGenerationId) return;
        if (audioDataUrl) {
          await this.playAudioDataUrl(audioDataUrl, options?.onEnd);
          return;
        }
      }
    } catch {
      if (myGenId !== this.speakGenerationId) return;
    }

    if (myGenId !== this.speakGenerationId) return;
    this.speakWithBrowserFallback(
      trimmed,
      isEnglish ? 'en-GB' : 'ar-SA',
      options?.onEnd
    );
  }

  private playAudioDataUrl(dataUrl: string, onEnd?: () => void): Promise<void> {
    return new Promise((resolve) => {
      const audio = new Audio(dataUrl);
      this.currentAudio = audio;
      audio.onended = () => {
        if (this.currentAudio === audio) this.currentAudio = null;
        onEnd?.();
        resolve();
      };
      audio.onerror = () => {
        if (this.currentAudio === audio) this.currentAudio = null;
        onEnd?.();
        resolve();
      };
      void audio.play().catch(() => {
        onEnd?.();
        resolve();
      });
    });
  }

  private selectBestVoice(targetLang: string): SpeechSynthesisVoice | null {
    if (
      this.availableVoices.length === 0 &&
      typeof window !== 'undefined' &&
      'speechSynthesis' in window
    ) {
      try {
        this.availableVoices = window.speechSynthesis.getVoices();
      } catch {
        return null;
      }
    }

    const prefix = targetLang.startsWith('ar') ? 'ar' : 'en';
    const matching = this.availableVoices.filter((v) =>
      v.lang.toLowerCase().startsWith(prefix)
    );
    if (matching.length === 0) return null;

    // Prefer high-clarity natural voices (Iraq / Gulf / Modern Standard Arabic, or British/US English)
    const preferredLocales =
      prefix === 'ar'
        ? ['ar-iq', 'ar-sa', 'ar-ae', 'ar-eg', 'ar-001', 'ar']
        : ['en-gb', 'en-us', 'en'];

    const scored = [...matching].sort((a, b) => {
      const aLang = a.lang.toLowerCase();
      const bLang = b.lang.toLowerCase();
      const aLocaleRank = preferredLocales.findIndex((p) => aLang.startsWith(p));
      const bLocaleRank = preferredLocales.findIndex((p) => bLang.startsWith(p));
      const aScore =
        (a.name.includes('Natural') || a.name.includes('Google') ? 20 : 0) +
        (aLocaleRank >= 0 ? 10 - aLocaleRank : 0);
      const bScore =
        (b.name.includes('Natural') || b.name.includes('Google') ? 20 : 0) +
        (bLocaleRank >= 0 ? 10 - bLocaleRank : 0);
      return bScore - aScore;
    });

    return scored[0] || null;
  }

  private speakWithBrowserFallback(
    text: string,
    lang: string,
    onEnd?: () => void
  ): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      onEnd?.();
      return;
    }
    const utter = new SpeechSynthesisUtterance(text);
    const preferredVoice = this.selectBestVoice(lang);
    if (preferredVoice) {
      utter.voice = preferredVoice;
      utter.lang = preferredVoice.lang;
    } else {
      utter.lang = lang;
    }
    utter.rate = lang.startsWith('ar') ? 0.92 : 0.9;
    utter.pitch = 1.06;
    utter.onend = () => onEnd?.();
    utter.onerror = () => onEnd?.();
    window.speechSynthesis.speak(utter);
  }

  /**
   * Tactile, lightweight Web Audio sound effects (zero external MP3 assets required).
   */
  public playSfx(kind: SfxKind): void {
    if (this.muted) return;
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const playTone = (
      freq: number,
      startOffset: number,
      duration: number,
      type: OscillatorType = 'sine',
      gainVal = 0.12
    ) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now + startOffset);
      gain.gain.setValueAtTime(gainVal, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + startOffset + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + duration);
    };

    switch (kind) {
      case 'click':
        playTone(580, 0, 0.07, 'triangle', 0.1);
        break;
      case 'flip':
        playTone(320, 0, 0.08, 'sine', 0.08);
        playTone(460, 0.04, 0.09, 'sine', 0.07);
        break;
      case 'portal':
        playTone(440, 0, 0.12, 'triangle', 0.1);
        playTone(554.37, 0.08, 0.14, 'triangle', 0.1);
        playTone(659.25, 0.16, 0.2, 'triangle', 0.12);
        break;
      case 'success':
        playTone(523.25, 0, 0.12, 'triangle', 0.14);
        playTone(659.25, 0.1, 0.18, 'triangle', 0.14);
        break;
      case 'hint':
        playTone(392, 0, 0.14, 'sine', 0.1);
        playTone(349.23, 0.12, 0.18, 'sine', 0.09);
        break;
      case 'celebrate':
        playTone(523.25, 0, 0.14, 'triangle', 0.15);
        playTone(659.25, 0.11, 0.14, 'triangle', 0.15);
        playTone(783.99, 0.22, 0.16, 'triangle', 0.15);
        playTone(1046.5, 0.34, 0.35, 'triangle', 0.17);
        break;
    }
  }

  /**
   * Plays a cheerful procedural classroom xylophone melody when offline or in instant synth mode.
   * Returns a stop function.
   */
  public playCheerfulMelody(): () => void {
    const ctx = this.getContext();
    if (!ctx || this.muted) return () => {};

    const notes = [
      523.25, 587.33, 659.25, 523.25,
      659.25, 698.46, 783.99, 0,
      783.99, 880.0, 783.99, 698.46,
      659.25, 587.33, 523.25, 0,
    ];
    let stopped = false;
    const timers: number[] = [];

    notes.forEach((freq, idx) => {
      const t = window.setTimeout(() => {
        if (stopped || freq === 0 || this.muted) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        gain.gain.setValueAtTime(0.14, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.28);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.3);
      }, idx * 290);
      timers.push(t);
    });

    return () => {
      stopped = true;
      timers.forEach((id) => window.clearTimeout(id));
    };
  }
}

export const audioService = new MadrasatiAudioService();
