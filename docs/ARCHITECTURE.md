# V1 architecture — working baseline (2026-12-10)

## Current decisions

The owner selected an independently implemented lightweight speech interaction module based on XState, inspired by Speechstate but not using it as a runtime dependency. All cloud ASR, speech generation, NLU and NLG use OpenAI, replacing earlier Azure proposals. Course requirements recommend Speechstate and ask students to contact Staffan and Vlad if using another platform. The owner chose not to contact staff at present; alternate-platform acceptance remains unconfirmed. No runtime tests or app code yet.

## Stack and boundaries

React + Vite + TypeScript frontend; XState v5 dialogue manager and separate speech actor; Node.js + Express backend; Zod runtime validation; Vitest automated tests. Pin resolved versions with npm lockfile after verifying compatibility. Speechstate v2.16.0 is a reference for actor lifecycles, turn-taking and event contracts, not a dependency. Its GPL-3.0 source and Azure/browser ASR design are documented at https://github.com/vladmaraev/speechstate/tree/v2.16.0 . Implement original code; do not copy licensed source without license review.

Browser: UI, audio capture/playback, speech actor, application dialogue manager, deterministic game rules/world state, curated phrase catalogue and developer trace. Backend: bounded audio transcription and speech-generation endpoints; later /api/nlu and /api/nlg. All long-lived OpenAI keys server-side, ignored local .env, placeholder-only .env.example; same-origin Vite dev proxy. Do not expose publicly before security review. No persistent raw audio or transcript storage by default; local developer trace may contain transient transcripts. Local world data is inspectable, not tamper-proof.

Pipeline: microphone -> ASR -> structured NLU -> Zod validation -> deterministic policy and world update -> constrained NLG -> speech generation -> playback. The speech actor manages only recording, transcription, synthesis, playback, lifecycle events, timeout/cancellation and errors; no knowledge of game rules. NLG receives only permitted facts. The application never delegates mission completion to a generative model.

## Speech engine: minimal original module

Proposed typed command/event contract (names subject to M1 review): commands START_LISTEN, STOP_LISTEN, SPEAK(text, language, voice), CANCEL; events READY, RECORDING_STARTED, TRANSCRIPT, NO_INPUT, SPEAK_COMPLETE, SPEECH_ERROR. Use request/turn IDs or equivalent stale-result protection. Separate browser recording, playback, provider client and XState orchestration; avoid premature multi-provider implementations.

Suggested lifecycle: idle -> recording -> transcribing -> idle; idle -> synthesizing -> playing -> idle; recoverable error/cancel -> idle after cleanup. No simultaneous recording and playback. M1 may use manual end-of-recording first to isolate capture and API behavior; add bounded automatic silence detection for voice-only play in a subsequent M1 step. Use MediaRecorder with supported MIME type and actual format accepted by transcription; release tracks, audio resources and pending requests. Final voice-only game must not require push-to-talk after initial permission/start.

## OpenAI APIs and uncertainty

Verify actual model IDs and endpoint contracts against current official docs and account availability before implementation. Candidate ASR: gpt-transcribe via audio transcription endpoint. Candidate speech generation: gpt-realtime-2.1-mini via Realtime API; do not assume Realtime model works at /v1/audio/speech or that it reads verbatim. See https://developers.openai.com/api/docs/guides/speech-to-text and https://developers.openai.com/api/docs/guides/text-to-speech . Earlier research identified old TTS model retirement risk; recheck current deprecation dates. Test fidelity of approved Swedish phrases, normal/slow speech, English help, voice and usage; report limitations honestly. If direct browser Realtime used, issue short-lived credentials; otherwise keep connection server-side. Configure model IDs via server environment; bound turn duration, session lifetime and request limits. Cache reviewed static examples if useful. No Azure resource or token endpoint.

## Language support and future scope

Use a curated local phrase catalogue (ID, Swedish text, English meaning/usage, intent and context tags). Select using public facts and dialogue state, never hidden clues. Visual cards plus voice-only help. Suspend listening while help plays; restore pending turn; listening to examples never executes actions. Later V2 licensed curriculum/RAG, V3 avatar, V4 optional observable nonverbal signals; none in V1.

Zod checks runtime input structure; game policy checks semantic legitimacy. Vitest tests pure rules, schema and machine behavior with mock providers; live browser tests are separate. M1 validates the speech loop before M2 game core and M3 LLM integration. General-purpose reusable speech library, multi-provider support, full streaming/VAD/barge-in are later learning goals, not first milestone requirements.
