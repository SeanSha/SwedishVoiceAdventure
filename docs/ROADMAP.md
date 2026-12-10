# Roadmap — Draft

**Current provider decision (2026-12-10):** The owner selected OpenAI for ASR and speech generation, replacing Azure as the planned V1 provider. Earlier Azure-specific proposals below are historical, not current requirements. Speechstate integration versus an alternative speech actor remains an open course-approval and technical question.

M0 Design: agree one scenario, goals, language scope, intent/slot inventory, statechart and acceptance tests; verify course AI rules and official technology docs.
M1 Speech loop: browser microphone, Swedish ASR/TTS, turn-taking, error recovery. Demonstrate a simple voice-only interaction.
M2 Game core: deterministic state machine and scenario facts, test via text events before integrating speech.
M3 LLM integration: validated NLU, permitted-fact response generation, fallback, hints and developer trace.
M4 Playable MVP: integrate one scenario, run voice-only playtests, fix issues; add second scene only if justified.
M5 Course submission: peer feedback, README, test results, statechart, presentation and demo. Confirm actual schedule before assigning dates.

V2–V4: separate future milestones, no implementation during V1 unless explicitly approved.

## M1 implementation boundary — recommended
Scaffold minimal React/TypeScript and Node backend, add Speechstate actor and compatible XState v5, token endpoint and local environment template. One Start button for browser permission; fixed Swedish utterance and recognition echo (not a completed game). Display transcript and actual speech events. Verify repeated turns and no-input handling in Chrome on localhost. No LLM, game world, RAG, avatar or camera yet. Check slow/English speech capabilities in a focused spike. Record results and remaining blockers; do not claim a working microphone test if credentials/hardware unavailable. Owner may revisit design once a working prototype exists.

## Revised M1 — OpenAI speech spike
First inspect course policy and confirm with staff if alternate speech actor/platform is required. Investigate Speechstate integration; if allowed, scaffold a minimal speech adapter. Test a bounded browser recording with gpt-transcribe and speech output using gpt-realtime-2.1-mini via Realtime API; validate exact phrase fidelity, Swedish voice, English help, replay/slow speech, turn-taking, cancellation, and usage. No automatic conversational agent controlling game state. No Azure resource or token endpoint for this route. Proceed to mock/text game core if provider or course permission blocks speech implementation. Keep independent speech-framework study separate until V1 is playable.
