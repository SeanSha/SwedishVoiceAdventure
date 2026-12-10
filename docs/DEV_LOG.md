# Development log

## Initial design draft
- Prepared project scope, candidate scenarios, conceptual dialogue architecture and future roadmap from owner discussions.
- No game story or specific implementation stack has been finalized; no source code implemented or tested.
- Next: approve first scenario and statechart; verify course dates, AI policy and framework compatibility.

## 2026-12-10 — M0: Game direction selected
- Owner selected A: A Strange Day in Sweden (daily-life adventure).
- Rationale: practical beginner Swedish, modular scenarios, future curriculum alignment.
- Proposed first scenario: The Missing Key; not yet approved. Exact game rules and implementation decisions remain open.
- Documentation updated with AI assistance; no application code or tests run.
- Next: agree the first scenario and its voice-only gameplay before specifying intents and state transitions.

## 2026-12-10 — M0: Family treasure hunt direction
- Owner preferred a realistic home setting to asking a neighbour about missing keys and responded positively to the family treasure hunt revision.
- Proposed two fictional NPCs with different knowledge: spouse knows the child handled the keys; child knows the hiding location.
- First validate one NPC, then consider multi-NPC switching. This implementation sequence is a recommendation, not a finalized requirement.
- Next: agree canonical world facts, voice search actions, clues and success criteria. No application code or tests run.

## 2026-12-10 — M0: World model and incremental implementation
- Owner agreed to a fixed hiding location first, then optional finite randomization after the voice loop works.
- Recorded proposed baseline: four rooms, Emma and Oliver with separate knowledge, keys inside the blue toy box; exact details and clue rules still open.
- Next: design intent/slot mapping and deterministic action outcomes. No application code or tests run.

## 2026-12-10 — M0: Beginner phrase support
- Owner requested Swedish example phrases, English explanations and audible pronunciation so players with little prior Swedish can participate.
- Added V1 requirement and proposed contextual phrase library, visual cards plus voice-only help, separate from gameplay clues. Audio and ASR coordination to be verified during implementation.
- No application code or audio playback tests performed. UI details, exact phrase inventory and speech provider remain open.

## 2026-12-10 — M0: Intent handling direction
- Owner approved Single Intent + Multiple Slots for V1; multi-intent execution deferred.
- Owner prefers to understand the high-level design now and revisit concrete changes after seeing the working implementation and code.
- Recorded provisional intent groups and structured output shape; final schemas, policy and statechart are still open.
- Next: dialogue policy, then statechart and technical architecture. No application code or tests run.

## 2026-12-10 — M0: Dialogue policy and statechart lesson
- Owner requested the next lesson following the rule-based dialogue policy proposal. Recorded the deterministic policy as the working agreed direction.
- Added a proposed reusable voice dialogue statechart covering listening, NLU, policy, execution, generation, repair, language assistance, and completion.
- Statechart and precise transitions remain subject to review and technical compatibility checks. No application code or tests run.
- Next: confirm the statechart direction and select/verify the V1 technical architecture.

## 2026-12-10 — M0: Technical architecture lesson
- Owner requested the next lesson after statechart design. Recorded recommended implementation baseline and first speech-loop milestone; technical choices are architect proposals pending owner review.
- Verified Speechstate v2.16.0 dependency on XState ^5.21.0 and token URL implementation; Azure Swedish standard ASR/TTS and published free-tier quotas checked. Documented limitations of slow speech and bilingual recognition, and GPL-3.0 review requirement.
- No installation, runtime tests, Azure resource creation or app code performed. Next: Cursor planning and M1 smoke test, subject to course AI rules and credentials.

## 2026-12-10 — M0: OpenAI-first provider decision
- Owner selected OpenAI for both ASR and TTS to centralize billing and management; Azure-specific V1 setup superseded.
- Checked current OpenAI transcription and TTS guidance and Speechstate v2.16.0 ASR source. Recommended gpt-transcribe and Realtime speech generation spike, not deprecated TTS models. Native Speechstate OpenAI ASR not established; course approval required if alternate platform is used.
- Retain proposed Zod and Vitest, with beginner-friendly hands-on explanation. Owner expressed interest in eventually building a Speechstate-like tool; keep that separate from V1 scope.
- No code, credentials, installs, API calls or runtime audio tests performed. Next: confirm course compatibility and test the minimal speech adapter path.

## 2026-12-10 — M0: Original speech engine decision and M1 planning
- Owner selected independent lightweight XState speech module inspired by Speechstate, OpenAI-only speech APIs, no Speechstate dependency.
- Owner chose not to contact course staff at present; alternate-platform acceptance remains unconfirmed. No staff approval claimed.
- Consolidated architecture and roadmap to remove superseded Azure/Speechstate integration instructions. M1 split into mock scaffold, live speech and voice-only loop. Owner prefers learning by inspecting running code.
- No application code, dependency installation or live tests performed. Next: clone repository, inspect local environment and ask Cursor to plan M1a only.

## 2026-12-10 — M1a: Mock speech engine
- Contributor: AI assistance, after the owner configured Node.js 26.15.0 with nvm and the architect approved the revised M1a plan.
- Added a Vite/React console, an Express health endpoint, and an XState speech actor with mock capture, transcription, synthesis, and playback. No OpenAI client and no microphone recording.
- Node is pinned with `.nvmrc` (`26.15.0`) and `package.json` `engines.node` (`>=26.15.0 <27`). `.npmrc` sets `engine-strict=true`. Frontend port 5180, backend port 8790. Ports 5173, 5174, 8787, and 8788 were left untouched because other local apps use them.
- Direct versions: React 19.3.1, TypeScript 7.0.2, Vite 8.4.2, Vitest 5.1.2, XState 5.33.5, Zod 4.6.7, Express 5.3.0.
- Tests and checks with Node v26.15.0: `npm run typecheck` passed, `npm test` passed (16 tests), `npm run build` passed. Repeated before commit: typecheck, 16 tests, and build passed again.
- Owner manual acceptance passed: normal transcription, speech completion, listening/speaking mutual exclusion, cancellation, no input, transcription failure, and synthesis failure.
- Rationale: prove turn-taking, cancellation, and stale-result handling before live speech in M1b.
- Next: code review and study of the M1a implementation. M1b is not started. Live OpenAI speech, microphone capture, and automatic end-of-turn remain out of scope.

## Log template
Date / milestone / contributor (human or AI assistance) / changes / rationale / tests and results / issues / next steps.
