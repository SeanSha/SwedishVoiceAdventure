import type { SpeechServices } from './services';

export type MockTranscribeConfig =
  | { kind: 'text'; text: string }
  | { kind: 'empty' }
  | { kind: 'error'; message: string };

export type MockSpeakConfig = { kind: 'ok' } | { kind: 'error'; message: string };

export interface MockConfig {
  transcribe: MockTranscribeConfig;
  speak: MockSpeakConfig;
}

interface Waiter {
  resolve: () => void;
}

function createQueue() {
  const pending: Waiter[] = [];
  return {
    size(): number {
      return pending.length;
    },
    wait(): Promise<void> {
      return new Promise((resolve) => {
        pending.push({ resolve });
      });
    },
    resolveNext(): void {
      const waiter = pending.shift();
      if (!waiter) {
        throw new Error('No pending mock operation to resolve');
      }
      waiter.resolve();
    },
    drain(): void {
      while (pending.length > 0) {
        pending.shift()?.resolve();
      }
    },
  };
}

export interface MockServicesHandle {
  services: SpeechServices;
  config: MockConfig;
  releaseCaptureCalls: string[];
  stopPlaybackCalls: string[];
  pendingTranscribeCount: () => number;
  resolveTranscribe: () => void;
  resolveSynthesize: () => void;
  resolvePlay: () => void;
  drain: () => void;
}

const defaultConfig = (): MockConfig => ({
  transcribe: { kind: 'text', text: 'hej' },
  speak: { kind: 'ok' },
});

export function createMockServices(options?: {
  manual?: boolean;
  config?: MockConfig;
}): MockServicesHandle {
  const manual = options?.manual ?? false;
  const config = options?.config ?? defaultConfig();
  const releaseCaptureCalls: string[] = [];
  const stopPlaybackCalls: string[] = [];
  const transcribeQueue = createQueue();
  const synthesizeQueue = createQueue();
  const playQueue = createQueue();

  const services: SpeechServices = {
    async startCapture() {
      return undefined;
    },
    async stopCapture(turnId) {
      return { token: turnId };
    },
    async releaseCapture(turnId) {
      releaseCaptureCalls.push(turnId);
    },
    async transcribe() {
      if (manual) {
        await transcribeQueue.wait();
      }
      if (config.transcribe.kind === 'error') {
        throw new Error(config.transcribe.message);
      }
      if (config.transcribe.kind === 'empty') {
        return { empty: true };
      }
      return { text: config.transcribe.text };
    },
    async synthesize(input) {
      if (manual) {
        await synthesizeQueue.wait();
      }
      if (config.speak.kind === 'error') {
        throw new Error(config.speak.message);
      }
      return { playbackToken: `mock:${input.turnId}` };
    },
    async play() {
      if (manual) {
        await playQueue.wait();
      }
    },
    async stopPlayback(turnId) {
      stopPlaybackCalls.push(turnId);
    },
  };

  return {
    services,
    config,
    releaseCaptureCalls,
    stopPlaybackCalls,
    pendingTranscribeCount: () => transcribeQueue.size(),
    resolveTranscribe: () => transcribeQueue.resolveNext(),
    resolveSynthesize: () => synthesizeQueue.resolveNext(),
    resolvePlay: () => playQueue.resolveNext(),
    drain() {
      transcribeQueue.drain();
      synthesizeQueue.drain();
      playQueue.drain();
    },
  };
}
