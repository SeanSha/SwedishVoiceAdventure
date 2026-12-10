export interface CaptureResult {
  /** Opaque handle for this turn's captured audio. M1a mocks use a token. */
  token: string;
}

export type TranscribeResult = { text: string } | { empty: true };

export interface SynthesizeRequest {
  turnId: string;
  text: string;
  language: string;
  voice?: string;
}

export interface SynthesizeResult {
  playbackToken: string;
}

export interface PlaybackRequest {
  turnId: string;
  playbackToken: string;
}

/**
 * Ports used by the speech actor. M1a supplies mocks.
 * M1b can replace these with browser capture and server speech calls.
 */
export interface SpeechServices {
  startCapture(turnId: string): Promise<void>;
  stopCapture(turnId: string): Promise<CaptureResult>;
  releaseCapture(turnId: string): Promise<void>;
  transcribe(input: { turnId: string; capture: CaptureResult }): Promise<TranscribeResult>;
  synthesize(input: SynthesizeRequest): Promise<SynthesizeResult>;
  play(input: PlaybackRequest): Promise<void>;
  stopPlayback(turnId: string): Promise<void>;
}
