import { afterEach, describe, expect, it } from 'vitest';
import { createActor, waitFor } from 'xstate';
import { createSpeechMachine, type SpeechActor } from '../src/speech/machine';
import { createMockServices, type MockServicesHandle } from '../src/speech/mockServices';
import type { SpeechTraceEvent } from '../src/speech/contract';

const actors: SpeechActor[] = [];
const mocks: MockServicesHandle[] = [];

function traceOf(actor: SpeechActor): SpeechTraceEvent[] {
  return actor.getSnapshot().context.trace;
}

function start(): { actor: SpeechActor; mock: MockServicesHandle } {
  const mock = createMockServices({ manual: true });
  const actor = createActor(createSpeechMachine(mock.services)).start();
  actors.push(actor);
  mocks.push(mock);
  return { actor, mock };
}

async function flush(): Promise<void> {
  await new Promise((resolve) => {
    setTimeout(resolve, 20);
  });
}

async function whenTranscribePending(mock: MockServicesHandle): Promise<void> {
  for (let attempt = 0; attempt < 20; attempt += 1) {
    if (mock.pendingTranscribeCount() > 0) {
      return;
    }
    await Promise.resolve();
  }
  throw new Error('Timed out waiting for transcription to start');
}

afterEach(() => {
  for (const actor of actors) {
    actor.stop();
  }
  for (const mock of mocks) {
    mock.drain();
  }
  actors.length = 0;
  mocks.length = 0;
});

describe('speech machine', () => {
  it('starts idle and records READY once', () => {
    const { actor } = start();
    expect(actor.getSnapshot().value).toBe('idle');
    expect(traceOf(actor)).toEqual([{ type: 'READY' }]);
  });

  it('enters recording and emits RECORDING_STARTED with a turn id', () => {
    const { actor } = start();
    actor.send({ type: 'START_LISTEN' });
    const snapshot = actor.getSnapshot();
    expect(snapshot.value).toBe('recording');
    const started = snapshot.context.trace.find((event) => event.type === 'RECORDING_STARTED');
    expect(started).toMatchObject({ type: 'RECORDING_STARTED' });
    if (started?.type === 'RECORDING_STARTED') {
      expect(started.turnId).toBe(snapshot.context.turnId);
      expect(started.turnId.length).toBeGreaterThan(0);
    }
  });

  it('returns the transcript for the same turn after STOP_LISTEN', async () => {
    const { actor, mock } = start();
    mock.config.transcribe = { kind: 'text', text: 'hej' };
    actor.send({ type: 'START_LISTEN' });
    const turnId = actor.getSnapshot().context.turnId;
    actor.send({ type: 'STOP_LISTEN' });
    expect(actor.getSnapshot().value).toBe('transcribing');
    await whenTranscribePending(mock);
    mock.resolveTranscribe();
    await waitFor(actor, (snapshot) => snapshot.matches('idle'));
    expect(traceOf(actor)).toContainEqual({ type: 'TRANSCRIPT', turnId, text: 'hej' });
  });

  it('emits NO_INPUT when the mock returns an empty transcript', async () => {
    const { actor, mock } = start();
    mock.config.transcribe = { kind: 'empty' };
    actor.send({ type: 'START_LISTEN' });
    const turnId = actor.getSnapshot().context.turnId;
    actor.send({ type: 'STOP_LISTEN' });
    await whenTranscribePending(mock);
    mock.resolveTranscribe();
    await waitFor(actor, (snapshot) => snapshot.matches('idle'));
    expect(traceOf(actor)).toContainEqual({ type: 'NO_INPUT', turnId });
  });

  it('speaks through synthesizing and playing, then emits SPEAK_COMPLETE', async () => {
    const { actor, mock } = start();
    actor.send({ type: 'SPEAK', text: 'Hej', language: 'sv' });
    expect(actor.getSnapshot().value).toBe('synthesizing');
    mock.resolveSynthesize();
    await waitFor(actor, (snapshot) => snapshot.matches('playing'));
    mock.resolvePlay();
    await waitFor(actor, (snapshot) => snapshot.matches('idle'));
    expect(traceOf(actor).some((event) => event.type === 'SPEAK_COMPLETE')).toBe(true);
  });

  it('rejects START_LISTEN while playing and stays in playing', async () => {
    const { actor, mock } = start();
    actor.send({ type: 'SPEAK', text: 'Hej', language: 'sv' });
    mock.resolveSynthesize();
    await waitFor(actor, (snapshot) => snapshot.matches('playing'));
    actor.send({ type: 'START_LISTEN' });
    expect(actor.getSnapshot().value).toBe('playing');
    expect(traceOf(actor)).toContainEqual({ type: 'COMMAND_REJECTED', reason: 'busy' });
    expect(traceOf(actor).some((event) => event.type === 'RECORDING_STARTED')).toBe(false);
  });

  it('rejects SPEAK while recording and stays in recording', () => {
    const { actor } = start();
    actor.send({ type: 'START_LISTEN' });
    actor.send({ type: 'SPEAK', text: 'Hej', language: 'sv' });
    expect(actor.getSnapshot().value).toBe('recording');
    expect(traceOf(actor)).toContainEqual({ type: 'COMMAND_REJECTED', reason: 'busy' });
    expect(actor.getSnapshot().value).not.toBe('synthesizing');
  });

  it('cancels recording, releases capture, and does not emit a transcript', async () => {
    const { actor, mock } = start();
    actor.send({ type: 'START_LISTEN' });
    const turnId = actor.getSnapshot().context.turnId;
    actor.send({ type: 'CANCEL' });
    expect(actor.getSnapshot().value).toBe('idle');
    expect(mock.releaseCaptureCalls).toContain(turnId);
    expect(mock.pendingTranscribeCount()).toBe(0);
    await flush();
    expect(traceOf(actor).some((event) => event.type === 'TRANSCRIPT')).toBe(false);
    expect(traceOf(actor)).toContainEqual({ type: 'CANCELLED', turnId });
  });

  it('cancels playback, stops playback, and ignores a late SPEAK_COMPLETE', async () => {
    const { actor, mock } = start();
    actor.send({ type: 'SPEAK', text: 'Hej', language: 'sv' });
    mock.resolveSynthesize();
    await waitFor(actor, (snapshot) => snapshot.matches('playing'));
    const turnId = actor.getSnapshot().context.turnId;
    actor.send({ type: 'CANCEL' });
    expect(actor.getSnapshot().value).toBe('idle');
    expect(mock.stopPlaybackCalls).toContain(turnId);
    mock.resolvePlay();
    await flush();
    expect(traceOf(actor).some((event) => event.type === 'SPEAK_COMPLETE')).toBe(false);
  });

  it('returns to idle with transcribe_failed and releases capture', async () => {
    const { actor, mock } = start();
    mock.config.transcribe = { kind: 'error', message: 'boom' };
    actor.send({ type: 'START_LISTEN' });
    const turnId = actor.getSnapshot().context.turnId;
    actor.send({ type: 'STOP_LISTEN' });
    await whenTranscribePending(mock);
    mock.resolveTranscribe();
    await waitFor(actor, (snapshot) => snapshot.matches('idle'));
    expect(traceOf(actor)).toContainEqual({
      type: 'SPEECH_ERROR',
      turnId,
      code: 'transcribe_failed',
      message: 'boom',
    });
    expect(mock.releaseCaptureCalls).toContain(turnId);
  });

  it('returns to idle with synthesize_failed', async () => {
    const { actor, mock } = start();
    mock.config.speak = { kind: 'error', message: 'synth down' };
    actor.send({ type: 'SPEAK', text: 'Hej', language: 'sv' });
    expect(actor.getSnapshot().value).toBe('synthesizing');
    mock.resolveSynthesize();
    await waitFor(actor, (snapshot) => snapshot.matches('idle'));
    const turnId = traceOf(actor).find((event) => event.type === 'SPEECH_ERROR');
    expect(turnId).toMatchObject({
      type: 'SPEECH_ERROR',
      code: 'synthesize_failed',
      message: 'synth down',
    });
  });

  it('drops a late transcript from a cancelled turn and keeps the next turn', async () => {
    const { actor, mock } = start();
    actor.send({ type: 'START_LISTEN' });
    const turnA = actor.getSnapshot().context.turnId;
    actor.send({ type: 'STOP_LISTEN' });
    expect(actor.getSnapshot().value).toBe('transcribing');
    await whenTranscribePending(mock);
    actor.send({ type: 'CANCEL' });
    expect(actor.getSnapshot().value).toBe('idle');
    mock.resolveTranscribe();
    await flush();
    expect(traceOf(actor).some((event) => event.type === 'TRANSCRIPT')).toBe(false);

    mock.config.transcribe = { kind: 'text', text: 'hej igen' };
    actor.send({ type: 'START_LISTEN' });
    const turnB = actor.getSnapshot().context.turnId;
    expect(turnB).not.toBe(turnA);
    actor.send({ type: 'STOP_LISTEN' });
    await whenTranscribePending(mock);
    mock.resolveTranscribe();
    await waitFor(actor, (snapshot) =>
      snapshot.context.trace.some((event) => event.type === 'TRANSCRIPT'),
    );
    const transcripts = traceOf(actor).filter((event) => event.type === 'TRANSCRIPT');
    expect(transcripts).toEqual([{ type: 'TRANSCRIPT', turnId: turnB, text: 'hej igen' }]);
  });
});
