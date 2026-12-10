# Dialogue design — Draft

Suggested intent inventory: GREET, REQUEST_HELP, ASK_LOCATION, DESCRIBE_OBJECT, CONFIRM, DENY, REPEAT, SLOW_DOWN, HINT, NON_UNDERSTANDING, RESTART, QUIT, UNKNOWN. Adapt to selected scenario; support multiple entities and context-dependent utterances.

```mermaid
stateDiagram-v2
    [*] --> Speak
    Speak --> Listen: speech finished
    Listen --> Understand: recognition result
    Listen --> Repair: no input / failure
    Understand --> Decide: validated NLU
    Understand --> Repair: unknown / ambiguous
    Decide --> Speak: allowed action / progress
    Decide --> Repair: missing information
    Decide --> Complete: deterministic goal met
    Repair --> Listen: prompt spoken
    Complete --> [*]
```

This is a conceptual statechart, not final XState code. Add global restart/quit, timeouts and service failures. Ensure microphone and playback turn-taking.

World state: mission, canonical facts, collected clues, completion conditions. NPC state: persona, permitted facts, disclosure conditions. Learner state: observed expressions, hint count, independent use and task outcomes. Dialogue state: current question, pending clarification, transcript context. NLU extracts intents/slots; game policy validates values and chooses allowed facts/actions; NLG receives only permitted facts and language constraints. ASR uncertainty is not a learner error.
