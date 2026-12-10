import { assign, fromPromise, setup, type ActorRefFrom } from 'xstate';
import { appendTrace, type SpeechCommand, type SpeechErrorCode, type SpeechTraceEvent } from './contract';
import type { SpeechServices } from './services';

export interface SpeechContext {
  turnId: string | null;
  generation: number;
  speakText: string | null;
  language: string | null;
  voice: string | null;
  playbackToken: string | null;
  trace: SpeechTraceEvent[];
}

interface TurnInput {
  turnId: string;
  generation: number;
}

interface RecognizeOutput extends TurnInput {
  outcome: 'transcript' | 'no_input' | 'aborted' | 'error';
  text?: string;
  message?: string;
  code?: Extract<SpeechErrorCode, 'capture_failed' | 'transcribe_failed'>;
}

interface SynthesizeOutput extends TurnInput {
  aborted: boolean;
  playbackToken?: string;
}

interface PlayOutput extends TurnInput {
  aborted: boolean;
}

function errorMessage(error: unknown): string {
  if (error instanceof Error && error.message.length > 0) {
    return error.message;
  }
  return 'Speech service failed';
}

function readOutput<T>(event: unknown): T {
  if (typeof event !== 'object' || event === null || !('output' in event)) {
    throw new Error('Expected an invoked actor result');
  }
  return (event as { output: T }).output;
}

function readErrorMessage(event: unknown): string {
  if (typeof event === 'object' && event !== null && 'error' in event) {
    return errorMessage((event as { error: unknown }).error);
  }
  return 'Speech service failed';
}

function sameTurn(context: SpeechContext, output: TurnInput): boolean {
  return output.turnId === context.turnId && output.generation === context.generation;
}

function requireTurn(turnId: string | null): string {
  if (!turnId) {
    throw new Error('Expected an active speech turn');
  }
  return turnId;
}

export function createSpeechMachine(services: SpeechServices) {
  return setup({
    types: {
      context: {} as SpeechContext,
      events: {} as SpeechCommand,
    },
    actions: {
      rejectBusy: assign(({ context }) => ({
        trace: appendTrace(context.trace, { type: 'COMMAND_REJECTED', reason: 'busy' }),
      })),
      rejectInvalidState: assign(({ context }) => ({
        trace: appendTrace(context.trace, {
          type: 'COMMAND_REJECTED',
          reason: 'invalid_state',
        }),
      })),
      beginListen: assign(({ context }) => {
        const turnId = crypto.randomUUID();
        return {
          generation: context.generation + 1,
          turnId,
          speakText: null,
          language: null,
          voice: null,
          playbackToken: null,
          trace: appendTrace(context.trace, { type: 'RECORDING_STARTED', turnId }),
        };
      }),
      noteStopListen: assign(({ context }) => ({
        generation: context.generation + 1,
      })),
      beginSpeak: assign(({ context, event }) => {
        if (event.type !== 'SPEAK') {
          return {};
        }
        return {
          generation: context.generation + 1,
          turnId: crypto.randomUUID(),
          speakText: event.text,
          language: event.language,
          voice: event.voice ?? null,
          playbackToken: null,
        };
      }),
      noteCancelled: assign(({ context }) => ({
        generation: context.generation + 1,
        trace: appendTrace(context.trace, {
          type: 'CANCELLED',
          turnId: requireTurn(context.turnId),
        }),
      })),
      savePlayback: assign(({ event }) => ({
        playbackToken: readOutput<SynthesizeOutput>(event).playbackToken ?? null,
      })),
      traceTranscript: assign(({ context, event }) => {
        const output = readOutput<RecognizeOutput>(event);
        return {
          trace: appendTrace(context.trace, {
            type: 'TRANSCRIPT',
            turnId: requireTurn(context.turnId),
            text: output.text ?? '',
          }),
        };
      }),
      traceNoInput: assign(({ context }) => ({
        trace: appendTrace(context.trace, {
          type: 'NO_INPUT',
          turnId: requireTurn(context.turnId),
        }),
      })),
      traceRecognizeError: assign(({ context, event }) => {
        const output = readOutput<RecognizeOutput>(event);
        return {
          trace: appendTrace(context.trace, {
            type: 'SPEECH_ERROR',
            turnId: requireTurn(context.turnId),
            code: output.code ?? 'transcribe_failed',
            message: output.message ?? 'Speech service failed',
          }),
        };
      }),
      traceSynthesizeError: assign(({ context, event }) => ({
        trace: appendTrace(context.trace, {
          type: 'SPEECH_ERROR',
          turnId: requireTurn(context.turnId),
          code: 'synthesize_failed',
          message: readErrorMessage(event),
        }),
      })),
      tracePlaybackError: assign(({ context, event }) => ({
        trace: appendTrace(context.trace, {
          type: 'SPEECH_ERROR',
          turnId: requireTurn(context.turnId),
          code: 'playback_failed',
          message: readErrorMessage(event),
        }),
      })),
      traceCaptureError: assign(({ context, event }) => ({
        trace: appendTrace(context.trace, {
          type: 'SPEECH_ERROR',
          turnId: requireTurn(context.turnId),
          code: 'capture_failed',
          message: readErrorMessage(event),
        }),
      })),
      traceSpeakComplete: assign(({ context }) => ({
        trace: appendTrace(context.trace, {
          type: 'SPEAK_COMPLETE',
          turnId: requireTurn(context.turnId),
        }),
      })),
      releaseCapture: ({ context }) => {
        if (context.turnId) {
          void services.releaseCapture(context.turnId);
        }
      },
      stopPlayback: ({ context }) => {
        if (context.turnId) {
          void services.stopPlayback(context.turnId);
        }
      },
      clearTurn: assign(() => ({
        turnId: null,
        speakText: null,
        language: null,
        voice: null,
        playbackToken: null,
      })),
    },
    actors: {
      capture: fromPromise<void, TurnInput>(async ({ input, signal }) => {
        await services.startCapture(input.turnId);
        if (signal.aborted) {
          return;
        }
      }),
      recognize: fromPromise<RecognizeOutput, TurnInput>(async ({ input, signal }) => {
        let capture: Awaited<ReturnType<SpeechServices['stopCapture']>>;
        try {
          capture = await services.stopCapture(input.turnId);
        } catch (error) {
          if (signal.aborted) {
            return { ...input, outcome: 'aborted' };
          }
          return {
            ...input,
            outcome: 'error',
            code: 'capture_failed',
            message: errorMessage(error),
          };
        }
        if (signal.aborted) {
          return { ...input, outcome: 'aborted' };
        }
        try {
          const result = await services.transcribe({ turnId: input.turnId, capture });
          if (signal.aborted) {
            return { ...input, outcome: 'aborted' };
          }
          if ('empty' in result) {
            return { ...input, outcome: 'no_input' };
          }
          return { ...input, outcome: 'transcript', text: result.text };
        } catch (error) {
          if (signal.aborted) {
            return { ...input, outcome: 'aborted' };
          }
          return {
            ...input,
            outcome: 'error',
            code: 'transcribe_failed',
            message: errorMessage(error),
          };
        }
      }),
      synthesize: fromPromise<SynthesizeOutput, TurnInput & { text: string; language: string; voice: string | null }>(
        async ({ input, signal }) => {
          try {
            const result = await services.synthesize({
              turnId: input.turnId,
              text: input.text,
              language: input.language,
              voice: input.voice ?? undefined,
            });
            if (signal.aborted) {
              return { turnId: input.turnId, generation: input.generation, aborted: true };
            }
            return {
              turnId: input.turnId,
              generation: input.generation,
              aborted: false,
              playbackToken: result.playbackToken,
            };
          } catch (error) {
            if (signal.aborted) {
              return { turnId: input.turnId, generation: input.generation, aborted: true };
            }
            throw error;
          }
        },
      ),
      play: fromPromise<PlayOutput, TurnInput & { playbackToken: string }>(async ({ input, signal }) => {
        try {
          await services.play({
            turnId: input.turnId,
            playbackToken: input.playbackToken,
          });
          return {
            turnId: input.turnId,
            generation: input.generation,
            aborted: signal.aborted,
          };
        } catch (error) {
          if (signal.aborted) {
            return { turnId: input.turnId, generation: input.generation, aborted: true };
          }
          throw error;
        }
      }),
    },
    guards: {
      isStaleRecognize: ({ context, event }) => !sameTurn(context, readOutput<RecognizeOutput>(event)),
      isAbortedRecognize: ({ event }) => readOutput<RecognizeOutput>(event).outcome === 'aborted',
      isRecognizeError: ({ event }) => readOutput<RecognizeOutput>(event).outcome === 'error',
      isNoInput: ({ event }) => readOutput<RecognizeOutput>(event).outcome === 'no_input',
      isCurrentSynthesize: ({ context, event }) => {
        const output = readOutput<SynthesizeOutput>(event);
        return sameTurn(context, output) && !output.aborted;
      },
      isAbortedSynthesize: ({ context, event }) => {
        const output = readOutput<SynthesizeOutput>(event);
        return sameTurn(context, output) && output.aborted;
      },
      isCurrentPlay: ({ context, event }) => {
        const output = readOutput<PlayOutput>(event);
        return sameTurn(context, output) && !output.aborted;
      },
      isAbortedPlay: ({ context, event }) => {
        const output = readOutput<PlayOutput>(event);
        return sameTurn(context, output) && output.aborted;
      },
    },
  }).createMachine({
    id: 'speech',
    initial: 'idle',
    context: {
      turnId: null,
      generation: 0,
      speakText: null,
      language: null,
      voice: null,
      playbackToken: null,
      trace: [{ type: 'READY' }],
    },
    states: {
      idle: {
        entry: 'clearTurn',
        on: {
          START_LISTEN: { target: 'recording', actions: 'beginListen' },
          SPEAK: { target: 'synthesizing', actions: 'beginSpeak' },
          STOP_LISTEN: { actions: 'rejectInvalidState' },
        },
      },
      recording: {
        invoke: {
          src: 'capture',
          input: ({ context }) => ({
            turnId: requireTurn(context.turnId),
            generation: context.generation,
          }),
          onError: {
            target: 'idle',
            actions: ['traceCaptureError', 'releaseCapture'],
          },
        },
        on: {
          STOP_LISTEN: { target: 'transcribing', actions: 'noteStopListen' },
          CANCEL: { target: 'idle', actions: ['noteCancelled', 'releaseCapture'] },
          START_LISTEN: { actions: 'rejectBusy' },
          SPEAK: { actions: 'rejectBusy' },
        },
      },
      transcribing: {
        invoke: {
          src: 'recognize',
          input: ({ context }) => ({
            turnId: requireTurn(context.turnId),
            generation: context.generation,
          }),
          onDone: [
            { guard: 'isStaleRecognize' },
            {
              guard: 'isAbortedRecognize',
              target: 'idle',
              actions: 'releaseCapture',
            },
            {
              guard: 'isRecognizeError',
              target: 'idle',
              actions: ['traceRecognizeError', 'releaseCapture'],
            },
            {
              guard: 'isNoInput',
              target: 'idle',
              actions: ['traceNoInput', 'releaseCapture'],
            },
            { target: 'idle', actions: ['traceTranscript', 'releaseCapture'] },
          ],
        },
        on: {
          CANCEL: { target: 'idle', actions: ['noteCancelled', 'releaseCapture'] },
          START_LISTEN: { actions: 'rejectBusy' },
          SPEAK: { actions: 'rejectBusy' },
          STOP_LISTEN: { actions: 'rejectInvalidState' },
        },
      },
      synthesizing: {
        invoke: {
          src: 'synthesize',
          input: ({ context }) => ({
            turnId: requireTurn(context.turnId),
            generation: context.generation,
            text: context.speakText ?? '',
            language: context.language ?? '',
            voice: context.voice,
          }),
          onDone: [
            { guard: 'isCurrentSynthesize', target: 'playing', actions: 'savePlayback' },
            { guard: 'isAbortedSynthesize', target: 'idle' },
          ],
          onError: {
            target: 'idle',
            actions: 'traceSynthesizeError',
          },
        },
        on: {
          CANCEL: { target: 'idle', actions: 'noteCancelled' },
          START_LISTEN: { actions: 'rejectBusy' },
          SPEAK: { actions: 'rejectBusy' },
          STOP_LISTEN: { actions: 'rejectInvalidState' },
        },
      },
      playing: {
        invoke: {
          src: 'play',
          input: ({ context }) => ({
            turnId: requireTurn(context.turnId),
            generation: context.generation,
            playbackToken: context.playbackToken ?? '',
          }),
          onDone: [
            {
              guard: 'isCurrentPlay',
              target: 'idle',
              actions: ['traceSpeakComplete', 'stopPlayback'],
            },
            { guard: 'isAbortedPlay', target: 'idle', actions: 'stopPlayback' },
          ],
          onError: {
            target: 'idle',
            actions: ['tracePlaybackError', 'stopPlayback'],
          },
        },
        on: {
          CANCEL: { target: 'idle', actions: ['noteCancelled', 'stopPlayback'] },
          START_LISTEN: { actions: 'rejectBusy' },
          SPEAK: { actions: 'rejectBusy' },
          STOP_LISTEN: { actions: 'rejectInvalidState' },
        },
      },
    },
  });
}

export type SpeechMachine = ReturnType<typeof createSpeechMachine>;
export type SpeechActor = ActorRefFrom<SpeechMachine>;
