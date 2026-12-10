import { describe, expect, it } from 'vitest';
import { TRACE_LIMIT, appendTrace, speechCommandSchema } from '../src/speech/contract';

describe('speech command schema', () => {
  it('accepts the four speech commands', () => {
    expect(speechCommandSchema.safeParse({ type: 'START_LISTEN' }).success).toBe(true);
    expect(speechCommandSchema.safeParse({ type: 'STOP_LISTEN' }).success).toBe(true);
    expect(speechCommandSchema.safeParse({ type: 'CANCEL' }).success).toBe(true);
    expect(
      speechCommandSchema.safeParse({
        type: 'SPEAK',
        text: 'Hej',
        language: 'sv',
        voice: 'alloy',
      }).success,
    ).toBe(true);
    expect(speechCommandSchema.safeParse({ type: 'SPEAK', text: 'Hej', language: 'sv' }).success).toBe(
      true,
    );
  });

  it('rejects missing fields and unknown command types', () => {
    expect(speechCommandSchema.safeParse({ type: 'SPEAK', language: 'sv' }).success).toBe(false);
    expect(speechCommandSchema.safeParse({ type: 'SPEAK', text: '', language: 'sv' }).success).toBe(
      false,
    );
    expect(speechCommandSchema.safeParse({ type: 'LISTEN' }).success).toBe(false);
    expect(speechCommandSchema.safeParse({}).success).toBe(false);
  });
});

describe('trace limit', () => {
  it('keeps the newest 100 events', () => {
    let trace = appendTrace([], { type: 'READY' });
    for (let index = 0; index < TRACE_LIMIT + 5; index += 1) {
      trace = appendTrace(trace, {
        type: 'COMMAND_REJECTED',
        reason: 'invalid_state',
      });
    }
    expect(trace).toHaveLength(TRACE_LIMIT);
    expect(trace[0]).toEqual({ type: 'COMMAND_REJECTED', reason: 'invalid_state' });
    expect(trace.at(-1)).toEqual({ type: 'COMMAND_REJECTED', reason: 'invalid_state' });
  });
});
