# Test plan — Draft

## Core tests
- State transitions for valid/missing/invalid slots; completion only if conditions met.
- NLU cases: paraphrases, single words, grammatical errors, ambiguous requests and out-of-scope utterances.
- NPC consistency: no unsupported facts or unauthorized clue disclosure, including attempts to override rules.
- Speech: Swedish input/output, no-input, interruption/turn-taking, ASR errors, network/API failures.
- Repair: repeat, slower speech, simplification, hint, English assistance, restart and quit.
- Voice-only end-to-end play after initial setup; optional visuals must not convey essential unavailable information.

## Evaluation
Select a manageable number of measures: task completion, annotated intent accuracy, response latency and hint/repair counts; record peer feedback and limitations. Separate ASR errors from NLU errors. Do not equate task completion with real language learning. Obtain consent for any participant recordings and minimize stored personal information. Sample size, thresholds and cases TBD when scenario approved.

## Beginner phrase support tests (V1)
- Example phrases display Swedish and accurate English meaning/usage and play intelligible Swedish pronunciation; verify replay and slower playback if implemented.
- Voice-only player can request phrase help and hear both English explanation and Swedish example without relying on the screen. Verify beginner English help path if implemented.
- Examples match the current context, do not reveal hidden facts, and never require exact repetition for task progress.
- Help playback does not trigger ASR self-recognition, execute a search or advance mission state; the pending turn resumes afterward.
- Example exposure and prompted utterances are distinguishable from independent language use. Test with beginners or proxy users and report limitations.

## OpenAI-first speech and validation checks
- Mock speech actor and NLU providers in Vitest; test correct and invalid searches, wrong room/relation, missing slots, unknown intents, hidden fact disclosure and no world mutation on help or malformed output.
- Zod runtime schema rejection is distinct from policy rejection of well-formed but impossible actions.
- Live OpenAI smoke test: Swedish and English samples, bounded recording, transcript, faithful reading of approved text, slow/replay behavior, playback completion, timeout, cancellation, no self-recognition and usage tracking. Realtime speech generation is not guaranteed verbatim; report observed errors and investigate alternatives if fidelity fails. No live test without credentials and microphone.
