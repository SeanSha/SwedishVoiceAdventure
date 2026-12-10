# Swedish Voice Adventure

A voice-first Swedish language-learning adventure game for Dialogue Systems 1.

**Status: M1a mock speech engine is implemented.** Live OpenAI speech and microphone capture are not connected. The owner selected a custom lightweight XState-based speech engine with OpenAI speech services, studying Speechstate as a reference rather than a runtime dependency. Course staff have not confirmed the alternate platform.

## Run the M1a prototype

Use Node.js 26.15.0 from `.nvmrc`. Do not change the default Node used by other projects.

```bash
nvm use
npm install
npm run dev:server
npm run dev:client
```

Open http://127.0.0.1:5180. The API listens on http://127.0.0.1:8790.

Start with [AI development instructions](AGENTS.md), [roadmap](docs/ROADMAP.md), [architecture](docs/ARCHITECTURE.md), [project vision](docs/PROJECT_VISION.md), [requirements](docs/REQUIREMENTS.md), [game design](docs/GAME_DESIGN.md), and [dialogue design](docs/DIALOGUE_DESIGN.md).
