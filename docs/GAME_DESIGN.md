# Game design — Direction approved; scenario draft

## Decision (2026-12-10)
The project owner selected A: **A Strange Day in Sweden**, a daily-life voice adventure rather than a standalone detective mystery. The working premise is a sequence of amusing everyday mishaps, with simple narrative suspense as an optional design technique. Prioritize practical beginner Swedish and a format that can later align with curriculum lessons.

Candidate scenes: missing key, impossible fika on a limited budget, wrong train, lost-and-found. Select one first; do not implement all.

## First scenario direction: Var är mina nycklar? (family treasure hunt)

The owner responded positively to replacing the neighbour premise with a domestic family treasure hunt. Develop this direction; detailed mechanics remain proposals pending review.

Proposed story: on a Monday morning, the player cannot find their keys. A fictional spouse (working name Emma) is preparing breakfast and knows that the child (working name Oliver) played with the keys yesterday. Oliver knows where he hid them during a treasure hunt. The player speaks Swedish to family members, asks for clues and searches virtual locations by voice. The game narrates search results; no essential clue depends on visual UI.

Information gap: spouse knows who last handled the keys but not their location; child knows the hiding place; player initially knows only that keys are missing. Working language themes: family, household objects, furniture, colours, location, help requests, clarification. Suggested utterances: Var är mina nycklar?; Kan du hjälpa mig?; Var ska jag leta?; Under sängen; Kan du säga det igen?

Proposed MVP: first validate the speech loop and child-only scenario, then add spouse and simple NPC switching if feasible. Final first-level scope, exact hiding location, clues, search actions, victory condition and hint sequence remain open. No implementation authorized by this story decision alone.

## Approved incremental world design (2026-12-10)
The owner agreed to start with a fixed key location, validate the complete dialogue loop, and add random selection later. The following concrete world model is the working baseline, with exact clues and interaction rules still subject to scenario review.

- Rooms: kitchen, child_room, living_room, hallway. Start in kitchen (proposed).
- Initial key location: inside the blue toy box in child_room (proposed fixed fixture).
- Initial keyFound: false. Emma is in kitchen and knows Oliver handled the keys yesterday, not the hiding place. Oliver is in child_room and knows the hiding place.
- Future randomization: select from a finite set of valid locations and derive NPC knowledge/clues from the selected world fact; never randomize them independently. Examples: blue toy box, under sofa, inside shoes, under kitchen table, school bag. Not required for first working loop.
- Voice actions under design: TALK_TO, MOVE_TO, ASK_LOCATION, ASK_HINT, SEARCH, REPEAT, REQUEST_HELP. Search must be executed by game rules rather than asserted by LLM. Exact location descriptions and success/repair rules to be finalized.
