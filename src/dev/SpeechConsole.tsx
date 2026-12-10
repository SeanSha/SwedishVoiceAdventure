import { useEffect, useRef, useState } from 'react';
import { createActor } from 'xstate';
import { fetchHealth, type HealthResult } from '../api/health';
import { speechCommandSchema, type SpeechCommand } from '../speech/contract';
import { createSpeechMachine, type SpeechActor } from '../speech/machine';
import { createMockServices, type MockConfig, type MockServicesHandle } from '../speech/mockServices';

const SAMPLE_UTTERANCE = 'Hej. Det här är ett test.';

type MockMode = 'text' | 'no_input' | 'transcribe_error' | 'speak_error';

function applyMockMode(config: MockConfig, mode: MockMode, text: string): void {
  config.speak =
    mode === 'speak_error'
      ? { kind: 'error', message: 'Mock speech synthesis failed' }
      : { kind: 'ok' };
  if (mode === 'no_input') {
    config.transcribe = { kind: 'empty' };
    return;
  }
  if (mode === 'transcribe_error') {
    config.transcribe = { kind: 'error', message: 'Mock transcription failed' };
    return;
  }
  config.transcribe = { kind: 'text', text: text.trim() || 'hej' };
}

export function SpeechConsole() {
  const mockRef = useRef<MockServicesHandle | null>(null);
  const actorRef = useRef<SpeechActor | null>(null);
  if (mockRef.current === null) {
    mockRef.current = createMockServices();
  }
  if (actorRef.current === null) {
    actorRef.current = createActor(createSpeechMachine(mockRef.current.services)).start();
  }

  const actor = actorRef.current;
  const [snapshot, setSnapshot] = useState(() => actor.getSnapshot());
  const [health, setHealth] = useState<HealthResult | null>(null);
  const [mode, setMode] = useState<MockMode>('text');
  const [sampleText, setSampleText] = useState('hej');
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    const subscription = actor.subscribe((next) => {
      setSnapshot(next);
    });
    return () => {
      subscription.unsubscribe();
    };
  }, [actor]);

  useEffect(() => {
    const mock = mockRef.current;
    if (mock) {
      applyMockMode(mock.config, mode, sampleText);
    }
  }, [mode, sampleText]);

  useEffect(() => {
    let cancelled = false;
    void fetchHealth().then((result) => {
      if (!cancelled) {
        setHealth(result);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  function send(command: SpeechCommand): void {
    const parsed = speechCommandSchema.safeParse(command);
    if (!parsed.success) {
      setValidationError(parsed.error.issues.map((issue) => issue.message).join(' '));
      return;
    }
    setValidationError(null);
    actor.send(parsed.data);
  }

  async function recheckHealth(): Promise<void> {
    setHealth(await fetchHealth());
  }

  const state = typeof snapshot.value === 'string' ? snapshot.value : JSON.stringify(snapshot.value);

  return (
    <main className="wrap">
      <h1>M1a speech console</h1>
      <p className="lede">
        Mock speech actor. No microphone and no OpenAI calls. Buttons send commands; the trace lists
        what the actor actually did.
      </p>

      <section className="panel">
        <dl className="status">
          <div>
            <dt>State</dt>
            <dd>{state}</dd>
          </div>
          <div>
            <dt>Turn</dt>
            <dd>{snapshot.context.turnId ?? '—'}</dd>
          </div>
          <div>
            <dt>Generation</dt>
            <dd>{snapshot.context.generation}</dd>
          </div>
          <div>
            <dt>API health</dt>
            <dd className={health?.ok ? 'ok' : health ? 'down' : undefined}>
              {health === null ? 'Checking…' : health.ok ? 'ok' : health.reason}
            </dd>
          </div>
        </dl>
      </section>

      <section className="panel">
        <div className="row">
          <button type="button" onClick={() => send({ type: 'START_LISTEN' })}>
            Start listening
          </button>
          <button type="button" onClick={() => send({ type: 'STOP_LISTEN' })}>
            Stop listening
          </button>
          <button
            type="button"
            onClick={() => send({ type: 'SPEAK', text: SAMPLE_UTTERANCE, language: 'sv' })}
          >
            Speak sample
          </button>
          <button type="button" onClick={() => send({ type: 'CANCEL' })}>
            Cancel
          </button>
          <button type="button" onClick={() => void recheckHealth()}>
            Check health
          </button>
        </div>
        {validationError ? <p className="down">{validationError}</p> : null}
      </section>

      <section className="panel">
        <div className="row">
          <label>
            Next mock result
            <select value={mode} onChange={(event) => setMode(event.target.value as MockMode)}>
              <option value="text">Transcript text</option>
              <option value="no_input">No input</option>
              <option value="transcribe_error">Transcription error</option>
              <option value="speak_error">Speech error</option>
            </select>
          </label>
          <label>
            Transcript text
            <input
              value={sampleText}
              onChange={(event) => setSampleText(event.target.value)}
              disabled={mode !== 'text'}
            />
          </label>
        </div>
      </section>

      <section className="panel">
        <h2>Trace</h2>
        <ol className="trace">
          {snapshot.context.trace.map((event, index) => (
            <li key={`${index}-${event.type}`}>
              <code>{JSON.stringify(event)}</code>
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
