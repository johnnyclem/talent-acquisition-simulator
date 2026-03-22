# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **3D Rendering**: Three.js + React Three Fiber + Drei

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   ├── api-server/         # Express API server
│   └── 3d-game/            # Talent Acquisition Simulator (3D game)
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/                # Utility scripts (single workspace package)
│   └── src/                # Individual .ts scripts, run via `pnpm --filter @workspace/scripts run <script>`
├── pnpm-workspace.yaml     # pnpm workspace (artifacts/*, lib/*, lib/integrations/*, scripts)
├── tsconfig.base.json      # Shared TS options (composite, bundler resolution, es2022)
├── tsconfig.json           # Root TS project references
└── package.json            # Root package with hoisted devDeps
```

## Talent Acquisition Simulator (3D Game)

A 3D on-rails office simulator fused with Phoenix Wright-style courtroom drama built with React Three Fiber. Player grows "Quiet Valley Tech" from 12 to 200 employees across 12 story weeks.

### Game Architecture
- **State management**: Zustand store (`src/game/store.ts`) - Full game state with perks, achievements, legal events, save/load
- **Game data**: `src/game/data.ts` - Candidate pools, meeting scripts (6 rotating sets), legal events (8), interview dialogues, endings (5), lore codex
- **3D Environment**: `src/game/OfficeEnvironment.tsx` - Bright office with desk area, meeting room, interview room, break room, HR hallway, open floor desks, placeholder character models (capsule body + sphere head NPCs), office props (coffee mugs, paper stacks, laptops, water bottles, water cooler, wall art), office cat, plants, whiteboard with marker scribbles, hemisphere + directional lighting
- **Camera**: `src/game/CameraController.tsx` - Smooth lerp-based transitions, camera shake on objections

### Game Phases (core loop)
1. **Title Screen** (`TitleScreen.tsx`) - Start, Load Save, New Game+
2. **Desk Phase** (`DeskPhase.tsx`) - Email client (with reply options affecting morale), candidate pipeline (search/filter/archive), job posting (generates real candidates), daily email spawner, follow-up emails, tutorial overlay
3. **Meeting Phase** (`MeetingPhase.tsx`) - Auto-advancing rapid-fire dialogue (1.8s per line), QTE focus mechanic (1s window, 1.8s interval), boredom meter (pseudo-random fill rate, zone-out at 100%), 7 distraction actions with cooldowns and flavor text, **player interjection system** (every 2-3 NPC lines: 3 dialogue options — agreeable/skeptical/chaotic — with 4s timed window, each affecting focus/boredom/morale; skeptical retains a bonus fact; silence costs focus; keyboard 1-2-3 or click; re-entrancy-guarded with atomic refs), memory match mini-panel, Aaron Sorkin-style corporate blowhard AI dialogue, progress bar, tutorial overlay
4. **Interview Phase** (`InterviewPhase.tsx`) - Phoenix Wright-style dialogue with evidence board, objection system (camera shake), relationship meter, salary negotiation mini-game with counter-offers, post-interview debrief UI, inappropriate flag system (3 flags = HR event), tutorial overlay, generic interview generator for dynamically generated candidates
5. **Wrap-up Phase** (`WrapupPhase.tsx`) - Daily metrics review, pipeline summary, perk shop (8 perks), legal events deck (8 events), weekly score calculator, save game, new candidate spawning at end of week
6. **Game Over** (`GameOverScreen.tsx`) - 5 narrative endings, achievements panel (12), lore codex, credits screen, New Game+ option
7. **Pause Menu** (`PauseMenu.tsx`) - Tabbed: perks, achievements, codex, save, quit to title

### Key Systems
- **Perks** (8): Premium Coffee, Legal Advisor, Speed Reader, Networking Pro, Meditation App, Interview Coach, Salary Intel, HR Shield
- **Achievements** (12): First Hire, Stayed Awake, Perfect Interview, Budget Hawk, Clean Record, Full House, The Bowl Spilled, etc.
- **Legal Events** (8): Discrimination Complaint, Salary Leak, Candidate Walkout, EEOC Investigation, Class Action Threat, etc.
- **Endings** (5): Perfect Recruiter, Mission Accomplished, Good Enough, Quietly Let Go, The Bowl Spilled
- **Save/Load**: localStorage key `tas-save`, `hasSave()` is a function
- **New Game+**: Keeps perks/achievements, harder candidates, smaller budget ($400K)

### Important Store Patterns
- `getPerkEffect(effectName)` checks `perks.some(p => p.unlocked && p.effect === effectName)`
- `getFilteredCandidates()` excludes archived candidates and applies search query
- `setPhase("paused")` stores `previousPhase` for resume
- Camera shake dispatched via `window.dispatchEvent(new Event("camera-shake"))`
- `generateCandidates()` in data.ts uses a module-level counter (`candidateCounter`) for unique IDs
- `getInterviewDialogue(candidateId)` returns handcrafted dialogues for c1-c5, generates generic ones for dynamic candidates
- `getMeetingForWeek(week)` rotates through 6 meeting sets

### AI Dialogue System ("Eastworld")
- **AI Service**: `src/game/aiDialogue.ts` - Client-side service calling API endpoints, with fallback to static dialogue
- **API Endpoints** (on api-server):
  - `POST /api/dialogue/generate-interview` - AI-generated interview dialogue with candidate personality, evidence, player choices
  - `POST /api/dialogue/generate-meeting` - AI-generated stakeholder meeting lines with fact tagging
  - `POST /api/dialogue/tts` - ElevenLabs TTS voice acting (model: `eleven_turbo_v2_5`)
  - `GET /api/dialogue/voices` - List available ElevenLabs voices
- **OpenAI**: via Replit AI Integrations proxy (`gpt-4o-mini`), env vars: `AI_INTEGRATIONS_OPENAI_BASE_URL`, `AI_INTEGRATIONS_OPENAI_API_KEY`
- **ElevenLabs**: Direct API calls to `https://api.elevenlabs.io` using `ELEVENLABS_API_KEY` env secret (Replit connector proxy doesn't support POST)
- **Voice Map**: Dana Whitfield=`21m00Tcm4TlvDq8ikWAM`, Marcus Chen=`29vD33N1CtxCmqQRPOHJ`, Priya Sharma=`EXAVITQu4vr4xnSDxMaL`, candidates=`pNInz6obpgDQGcFmaJgB`, narrator=`onwK4e9ZLuTAKqWW03F9`
- **Audio**: Mute toggle in HUD, `audioMuted`/`audioVolume` in store, blob URL caching
- **Fallback**: All AI calls have local static fallback so game never freezes
- **Vite Proxy**: `/api` → `http://localhost:8080` for dev server

### Key Dependencies
- `three`, `@react-three/fiber`, `@react-three/drei` - 3D rendering
- `zustand` - State management
- `wouter` - Routing (inherited from scaffold)
- `openai` - OpenAI SDK (api-server)
- `@replit/connectors-sdk` - ElevenLabs connector (api-server)

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references. This means:

- **Always typecheck from the root** — run `pnpm run typecheck` (which runs `tsc --build --emitDeclarationOnly`). This builds the full dependency graph so that cross-package imports resolve correctly. Running `tsc` inside a single package will fail if its dependencies haven't been built yet.
- **`emitDeclarationOnly`** — we only emit `.d.ts` files during typecheck; actual JS bundling is handled by esbuild/tsx/vite...etc, not `tsc`.
- **Project references** — when package A depends on package B, A's `tsconfig.json` must list B in its `references` array. `tsc --build` uses this to determine build order and skip up-to-date packages.

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages that define it
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references

## Packages

### `artifacts/api-server` (`@workspace/api-server`)

Express 5 API server. Routes live in `src/routes/` and use `@workspace/api-zod` for request and response validation and `@workspace/db` for persistence.

- Entry: `src/index.ts` — reads `PORT`, starts Express
- App setup: `src/app.ts` — mounts CORS, JSON/urlencoded parsing, routes at `/api`
- Routes: `src/routes/index.ts` mounts sub-routers; `src/routes/health.ts` exposes `GET /health` (full path: `/api/health`)
- Depends on: `@workspace/db`, `@workspace/api-zod`
- `pnpm --filter @workspace/api-server run dev` — run the dev server
- `pnpm --filter @workspace/api-server run build` — production esbuild bundle (`dist/index.cjs`)
- Build bundles an allowlist of deps (express, cors, pg, drizzle-orm, zod, etc.) and externalizes the rest

### `artifacts/3d-game` (`@workspace/3d-game`)

Talent Acquisition Simulator - React Three Fiber 3D game.

- Entry: `src/main.tsx` -> `src/App.tsx` -> `src/game/Game.tsx`
- Game store: `src/game/store.ts` (Zustand)
- Game data: `src/game/data.ts` (candidates, dialogues, meeting scripts, legal events, endings)
- 3D scene: `src/game/OfficeEnvironment.tsx`
- Camera: `src/game/CameraController.tsx`
- UI overlays: `DeskPhase.tsx`, `MeetingPhase.tsx`, `InterviewPhase.tsx`, `WrapupPhase.tsx`, `HUD.tsx`, `TitleScreen.tsx`, `GameOverScreen.tsx`, `PauseMenu.tsx`

### `lib/db` (`@workspace/db`)

Database layer using Drizzle ORM with PostgreSQL. Exports a Drizzle client instance and schema models.

- `src/index.ts` — creates a `Pool` + Drizzle instance, exports schema
- `src/schema/index.ts` — barrel re-export of all models
- `src/schema/<modelname>.ts` — table definitions with `drizzle-zod` insert schemas (no models definitions exist right now)
- `drizzle.config.ts` — Drizzle Kit config (requires `DATABASE_URL`, automatically provided by Replit)
- Exports: `.` (pool, db, schema), `./schema` (schema only)

Production migrations are handled by Replit when publishing. In development, we just use `pnpm --filter @workspace/db run push`, and we fallback to `pnpm --filter @workspace/db run push-force`.

### `lib/api-spec` (`@workspace/api-spec`)

Owns the OpenAPI 3.1 spec (`openapi.yaml`) and the Orval config (`orval.config.ts`). Running codegen produces output into two sibling packages:

1. `lib/api-client-react/src/generated/` — React Query hooks + fetch client
2. `lib/api-zod/src/generated/` — Zod schemas

Run codegen: `pnpm --filter @workspace/api-spec run codegen`

### `lib/api-zod` (`@workspace/api-zod`)

Generated Zod schemas from the OpenAPI spec (e.g. `HealthCheckResponse`). Used by `api-server` for response validation.

### `lib/api-client-react` (`@workspace/api-client-react`)

Generated React Query hooks and fetch client from the OpenAPI spec (e.g. `useHealthCheck`, `healthCheck`).

### `scripts` (`@workspace/scripts`)

Utility scripts package. Each script is a `.ts` file in `src/` with a corresponding npm script in `package.json`. Run scripts via `pnpm --filter @workspace/scripts run <script>`. Scripts can import any workspace package (e.g., `@workspace/db`) by adding it as a dependency in `scripts/package.json`.
