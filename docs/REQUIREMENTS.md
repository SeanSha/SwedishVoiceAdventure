# V1 requirements — Draft

## Proposed MVP
- One complete beginner-friendly game scenario; add a second only if the first is stable.
- Browser-based spoken dialogue, with voice-only completion after initial setup and microphone permission.
- Free Swedish utterances, keywords and imperfect grammar; no required fixed sentences.
- Statechart-controlled task progress, NPC facts and completion; validated structured LLM NLU and constrained response generation.
- Voice-based repetition, slowing, simplification, keyword hints, optional English help, restart and quit.
- Optional text/scene/portrait and a developer view for transcripts, intents, transitions and latency.
- Basic end-of-game feedback based on observed language use, not inferred mastery.
- Handle no input, ASR errors, ambiguous intent, timeouts and service failure.

## Proposed acceptance criteria
A player completes the scenario entirely by voice after setup; paraphrases and keyword answers can advance when unambiguous; unsupported claims cannot change world state; hidden facts are withheld until permitted; help and restart work; failures produce a recoverable response. Core transition tests pass. No secrets in client code. Detailed thresholds and scenario-specific criteria TBD after approval.

## Exclusions
No curriculum RAG, 3D rendering, webcam, complex game engine, validated CEFR assessment or production accounts in V1.
