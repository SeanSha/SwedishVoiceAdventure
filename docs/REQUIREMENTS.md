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

## V1 requirement — Beginner phrase support (owner request, 2026-12-10)
Players with little or no previous Swedish instruction must have access to context-relevant Swedish example phrases, English meanings/usage explanations and audible Swedish pronunciation examples. Support both optional visual phrase cards and a voice-only help path. A player may listen, replay, and then respond freely; example phrases are suggestions, not required scripts. Provide an introductory survival phrase guide before play and contextual examples during play. Help must not reveal hidden game facts or execute game actions. Suggested initial UX: 3–5 useful phrases at a time; Swedish audio at normal and slower speed where supported. The exact UI and phrase count are proposals. Allow an English help command and/or an English voice-help fallback for beginners, subject to ASR implementation verification.
