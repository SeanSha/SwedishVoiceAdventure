# Roadmap — working baseline (2026-12-10)

M0: agreed working design, with detailed schemas and gameplay tuning revisitable after prototype. Course AI rules and acceptance of alternate speech platform remain unconfirmed; owner elected not to contact staff at present.

## M1 — original speech engine and minimal spoken loop

**Start here.** Build a minimal local prototype, not the game. Use React/Vite/TypeScript, XState v5, Node/Express, Zod as needed and Vitest. No Speechstate dependency or Azure. Study Speechstate concepts as reference, implement independently.

1. M1a scaffold and mocks: local app/backend, environment example and gitignore, typed speech commands/events, minimal actor with mock services, trace panel; tests for speaking/listening exclusion, completion, cancellation and errors. Verify npm install, build, typecheck and tests.
2. M1b real speech: browser capture (initial manual stop acceptable), OpenAI transcription and speech-generation endpoints, fixed Swedish greeting, transcript and fixed or echo response, actual playback-completion event. Test repeated turns on owner's Chrome with microphone/API credentials. Verify current API/model docs before coding. Do not log secrets or claim a live test without hardware and credentials.
3. M1c voice-only loop: bounded recording and automatic end-of-turn/no-input recovery after initial start; test Swedish/English, phrase fidelity and normal/slow replay. Record limitations and cost/latency where measured. Full streaming, barge-in and generalized providers deferred.

Acceptance: start, listen, transcribe, speak, return to listening repeatedly; no self-recognition; error/cancel cleanup; visible genuine event trace. No LLM NLU/NLG, game story or RAG in M1. If provider blocks live speech, continue mock tests and document blocker. Owner reviews working code and prototype before M2.

M2: deterministic game core and scenario facts, test via text events.
M3: validated LLM NLU, permitted-fact NLG, language help and trace.
M4: integrate playable voice-only scenario, playtest and improve; second scenario only if justified.
M5: course submission, peer feedback, README, test results, statechart, presentation/demo; verify schedule.

V2–V4 and general-purpose speech framework development are separate later milestones.
