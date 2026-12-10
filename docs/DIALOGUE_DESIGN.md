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

## Family treasure hunt — working world model
The owner approved fixed-location-first, randomization-later. Proposed fixture: keys inside blue toy box in child_room; player starts in kitchen; Emma knows last handler, Oliver knows location. Keep canonical world facts distinct from each NPC's authorized knowledge. Treat the proposed actions TALK_TO, MOVE_TO, ASK_LOCATION, ASK_HINT, SEARCH, REPEAT and REQUEST_HELP as a starting vocabulary, not a finalized intent contract. Next design step: specify intent/slot schemas, context-dependent short replies, search validation and task completion.

## Beginner phrase support — V1
Separate language help (how to say something) from game hints (what to do). Proposed global intents: REQUEST_PHRASE_HELP, PLAY_EXAMPLE, REPEAT_EXAMPLE, RESUME; distinguish them from ASK_HINT and REPEAT_NPC. Contextual help depends on active scene, pending question, and visible/public facts; do not reveal hidden locations. Examples: "Kan du hjälpa mig?" (Can you help me?), "Var är mina nycklar?" (Where are my keys?), "Kan du säga det igen?" (Can you say that again?), "Jag vill leta under bordet." (I want to look under the table; only when the table is a known valid example). In voice-only mode narrate the English usage/meaning and Swedish example, then invite the player's own utterance. Pause game dialogue while help audio is playing, prevent microphone from treating playback as input, resume the same pending dialogue context afterward. Listening to an example never executes its intent or changes world state. Track exposure/help use separately from independent language production; no claim of mastery.

## V1 NLU contract direction — approved 2026-12-10
The owner approved Single Intent + Multiple Slots per spoken turn. Select one primary intent; extract all relevant slots for that intent. When independent requests compete, handle the primary request and clarify or invite the player to restate the remaining request when needed. Do not silently execute additional actions. Multi-intent execution is deferred. This decision may be revisited after the owner reviews working code and a playable prototype.

Working intent groups (names are provisional): game actions (TALK_TO, MOVE_TO, ASK_LOCATION, SEARCH, ASK_HINT, DESCRIBE_ROOM, CONFIRM, DENY; ordinary conversational acts such as GREET and REQUEST_HELP as needed); learning support (REQUEST_EXAMPLE, PLAY_EXAMPLE, TRANSLATE, REPEAT, SLOW_DOWN, SIMPLIFY, EXPLAIN_WORD); system controls (PAUSE, RESUME, RESTART, QUIT) and UNKNOWN as a repair outcome. Reconcile aliases from earlier draft sections before implementation; distinguish NPC replay from example replay using current context. Proposed structured result: {intent, slots, requiresClarification}; slots use typed values and may be absent, with context-based resolution and validation by game policy. This is a draft interface, not approved final field names or schema. Next: specify dialogue policy with concrete rules and test examples.
