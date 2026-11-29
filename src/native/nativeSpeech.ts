/**
 * Android WebView has no Web Speech API (SpeechRecognition), so every microphone button in the app
 * would be disabled. When running inside the Capacitor Android app this installs a small adapter
 * on window.webkitSpeechRecognition that is backed by Android's native recogniser
 * (@capacitor-community/speech-recognition). services/speechService.ts then works unchanged.
 * In a normal browser nothing happens.
 */
import { Capacitor } from '@capacitor/core';

type Handler<T> = ((event: T) => void) | null;

class NativeSpeechRecognition {
  lang = 'en-IN';
  continuous = false;
  interimResults = true;
  onresult: Handler<{ resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }> = null;
  onerror: Handler<{ error: string }> = null;
  onend: (() => void) | null = null;

  private lastText = '';
  private ended = false;
  private cleanups: Array<() => void> = [];

  start(): void {
    void this.run();
  }

  private async run(): Promise<void> {
    try {
      const { SpeechRecognition } = await import('@capacitor-community/speech-recognition');
      const avail = await SpeechRecognition.available();
      if (!avail.available) throw new Error('service-not-allowed');
      const perm = await SpeechRecognition.requestPermissions();
      if (perm.speechRecognition !== 'granted') throw new Error('not-allowed');

      const partial = await SpeechRecognition.addListener('partialResults', (data: { matches?: string[] }) => {
        const text = data.matches?.[0] ?? '';
        if (!text) return;
        this.lastText = text;
        this.onresult?.({ resultIndex: 0, results: [{ isFinal: false, 0: { transcript: text } }] });
      });
      const state = await SpeechRecognition.addListener('listeningState', (data: { status: string }) => {
        if (data.status === 'stopped') this.finish();
      });
      this.cleanups.push(() => void partial.remove(), () => void state.remove());

      await SpeechRecognition.start({
        language: this.lang,
        partialResults: true,
        popup: false,
      });
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'audio-capture';
      this.onerror?.({ error: msg === 'not-allowed' || msg === 'service-not-allowed' ? msg : 'audio-capture' });
      this.finish(false);
    }
  }

  /** Deliver the last heard text as the final result, then signal the end. */
  private finish(deliverFinal = true): void {
    if (this.ended) return;
    this.ended = true;
    if (deliverFinal && this.lastText) {
      this.onresult?.({ resultIndex: 0, results: [{ isFinal: true, 0: { transcript: this.lastText } }] });
    } else if (deliverFinal) {
      this.onerror?.({ error: 'no-speech' });
    }
    this.cleanups.forEach((fn) => fn());
    this.cleanups = [];
    this.onend?.();
  }

  stop(): void {
    void import('@capacitor-community/speech-recognition').then(({ SpeechRecognition }) =>
      SpeechRecognition.stop().catch(() => undefined)
    );
  }

  abort(): void {
    this.onresult = null;
    this.onerror = null;
    this.stop();
  }
}

export function installNativeSpeechRecognition(): void {
  if (typeof window === 'undefined' || !Capacitor.isNativePlatform()) return;
  const win = window as unknown as Record<string, unknown>;
  if (win.SpeechRecognition || win.webkitSpeechRecognition) return;
  win.webkitSpeechRecognition = NativeSpeechRecognition;
}
