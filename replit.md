# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Red Team vs Blue Team Security Simulator multi-agent system.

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
- **Frontend**: React + Vite, Tailwind CSS, framer-motion, recharts

## Project: Red Team vs Blue Team Security Simulator

### Features
- **Multi-Agent System**: 4 agents — RedTeamAgent, BlueTeamAgent, RefereeAgent, SystemAgent
- **State Machine**: IDLE → ATTACK → DETECT → MITIGATE → EVALUATE → COMPLETE (10 rounds)
- **Animated Dark Cyberpunk UI** with 4 panels:
  - Agent Matrix (active agent highlighted with glow)
  - Execution Cycle (state machine diagram with transition history)
  - Terminal Output (agent messages with timestamps and color-coded badges)
  - Live Telemetry (metrics: detection rate, mitigation rate, breach rate, scores, recharts chart)
- **Run Controls**: Start (with seed), Stop, Reset, Run Next Round, Auto-run toggle
- **Reproducible**: Seeded RNG for deterministic results
- **Baseline comparison**: 80% baseline breach rate shown in metrics

### Simulation Logic
- Located in `artifacts/api-server/src/lib/simulationEngine.ts`
- Seeded RNG (`SeededRandom` using LCG algorithm) for reproducibility
- 10 attack types: SQL Injection, XSS, DDoS, Phishing, Ransomware, MITM, Zero-Day, Brute Force, DNS Spoofing, Supply Chain
- Scoring: Red gets 1/3/10 per round, Blue gets 0/3/5/10 per round based on outcomes

### API Endpoints
- `GET /api/simulation/state` — current state
- `POST /api/simulation/start` — `{ seed, totalRounds }` 
- `POST /api/simulation/stop`
- `POST /api/simulation/reset`
- `POST /api/simulation/next-round`

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/         # Express API server
│   │   └── src/lib/simulationEngine.ts  # Core simulation logic
│   │   └── src/routes/simulation.ts     # Simulation REST endpoints
│   └── security-simulator/ # React + Vite frontend
│       └── src/
│           ├── components/ # AgentPanel, StateMachine, InteractionLog, MetricsDashboard, RunControls
│           ├── hooks/      # use-simulation-controller.ts
│           └── pages/      # Dashboard.tsx
├── lib/
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── tsconfig.json
└── package.json
```

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`.

- **Always typecheck from the root** — run `pnpm run typecheck`
- **`emitDeclarationOnly`** — only emit `.d.ts` files during typecheck
- **Project references** — when package A depends on package B, A's `tsconfig.json` must list B in its `references` array

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages that define it
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API client + Zod schemas
