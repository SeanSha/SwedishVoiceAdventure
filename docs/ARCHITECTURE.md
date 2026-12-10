# Architecture — Draft

Proposed stack: React + TypeScript, Speechstate, XState, server-side LLM API; actual ASR/TTS provider, package versions and backend TBD after checking official docs and course examples.

Pipeline: microphone -> ASR -> structured NLU -> schema validation -> dialogue policy/statechart -> constrained NLG -> TTS. UI observes state and sends user events. Keep deterministic world logic separate from language services. Validate generated content or use safe fallback templates when facts must be exact. Pass only allowed NPC facts to NLG. Store API credentials server-side. Use minimal interfaces for language and speech services; no speculative future modules.

Later: V2 knowledge provider (structured curriculum lookup and semantic retrieval where justified, source metadata, copyright); V3 avatar renderer (speech, expression, gesture, visemes); V4 local optional camera event source (nod/shake etc., not reliable emotion or comprehension inference). No raw camera storage by default; voice-only functionality remains intact.

Open decisions: Speechstate/XState compatibility, Swedish speech support, backend, schema library, logging retention, deployment and cost constraints.

## V1 beginner phrase library (proposed implementation)
Use a small curated local JSON/TypeScript phrase catalogue rather than curriculum RAG for V1. Each entry has a stable ID, Swedish text, English meaning, English usage note, intent tag, and scenario/context tags. Select examples using dialogue state and public facts only. Reuse the Swedish TTS adapter for example playback (normal/slow where supported); verify actual provider capabilities and audio/microphone coordination before selecting the API. A phrase-help controller or dialogue substate suspends the main listening turn, plays examples, then restores pending dialogue state. Optional visual cards and spoken help share the same data source. No LLM is required to generate initial phrase examples; later curriculum retrieval can supply reviewed entries without changing the game rules.
