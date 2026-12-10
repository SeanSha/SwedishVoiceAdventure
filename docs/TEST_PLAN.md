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
