import { z } from 'zod';

export const speechCommandSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('START_LISTEN') }),
  z.object({ type: z.literal('STOP_LISTEN') }),
  z.object({
    type: z.literal('SPEAK'),
    text: z.string().min(1),
    language: z.string().min(1),
    voice: z.string().min(1).optional(),
  }),
  z.object({ type: z.literal('CANCEL') }),
]);

export type SpeechCommand = z.infer<typeof speechCommandSchema>;

export const speechErrorCodes = [
  'capture_failed',
  'transcribe_failed',
  'synthesize_failed',
  'playback_failed',
] as const;

export type SpeechErrorCode = (typeof speechErrorCodes)[number];

export type SpeechTraceEvent =
  | { type: 'READY' }
  | { type: 'RECORDING_STARTED'; turnId: string }
  | { type: 'TRANSCRIPT'; turnId: string; text: string }
  | { type: 'NO_INPUT'; turnId: string }
  | { type: 'SPEAK_COMPLETE'; turnId: string }
  | {
      type: 'SPEECH_ERROR';
      turnId: string;
      code: SpeechErrorCode;
      message: string;
    }
  | { type: 'CANCELLED'; turnId: string }
  | { type: 'COMMAND_REJECTED'; reason: 'busy' | 'invalid_state' };

export const TRACE_LIMIT = 100;

export function appendTrace(
  trace: readonly SpeechTraceEvent[],
  event: SpeechTraceEvent,
): SpeechTraceEvent[] {
  const next = [...trace, event];
  if (next.length <= TRACE_LIMIT) {
    return next;
  }
  return next.slice(next.length - TRACE_LIMIT);
}
