# Architecture — Draft

Proposed stack: React + TypeScript, Speechstate, XState, server-side LLM API; actual ASR/TTS provider, package versions and backend TBD after checking official docs and course examples.

Pipeline: microphone -> ASR -> structured NLU -> schema validation -> dialogue policy/statechart -> constrained NLG -> TTS. UI observes state and sends user events. Keep deterministic world logic separate from language services. Validate generated content or use safe fallback templates when facts must be exact. Pass only allowed NPC facts to NLG. Store API credentials server-side. Use minimal interfaces for language and speech services; no speculative future modules.

Later: V2 knowledge provider (structured curriculum lookup and semantic retrieval where justified, source metadata, copyright); V3 avatar renderer (speech, expression, gesture, visemes); V4 local optional camera event source (nod/shake etc., not reliable emotion or comprehension inference). No raw camera storage by default; voice-only functionality remains intact.

Open decisions: Speechstate/XState compatibility, Swedish speech support, backend, schema library, logging retention, deployment and cost constraints.
