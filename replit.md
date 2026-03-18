# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Red Team vs Blue Team Security Simulator multi-agent system with full cyberpunk UI, auth, and real-time simulation.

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
- **Routing**: Wouter (lightweight React router)
- **Auth**: localStorage-based auth (AuthProvider context)

## Project: SEC-SIM-OS — Red Team vs Blue Team Security Simulator

### Auth System
- **Login/Signup page** (`/login`) — Full cyberpunk split-panel design
  - Left panel: glitch logo, animated boot sequence terminal, system status indicators
  - Right panel: styled form card with corner brackets, tab switcher, animated inputs
- **AuthProvider context** (`src/context/auth-context.tsx`) — localStorage-based
- **Route guards**: ProtectedRoute (dashboard), PublicOnlyRoute (login)
- **User menu** in RunControls: username, clearance level, session time, logout button

### Dashboard Features
- **Multi-Agent System**: 4 agents — RedTeamAgent, BlueTeamAgent, RefereeAgent, SystemAgent
- **State Machine**: IDLE → ATTACK → DETECT → MITIGATE → EVALUATE → COMPLETE (10 rounds)
- **Layout**: 3-column main grid + 5-col second row (2 heatmap + 3 metrics)

### Dashboard Panels
1. **Agent Matrix**: Active agent highlight with glow, glitch text effect on active agents
2. **Battle Map (NetworkTopology)**: Animated SVG showing ATTACKER→FIREWALL→WEB SERVER→DATABASE with IDS/IPS, attack path animation + compact state machine below
3. **Terminal Output**: Color-coded agent messages, timestamped, badge-labeled
4. **Live Telemetry (MetricsDashboard)**: Stats, score comparison, score trajectory recharts chart
5. **Attack Heatmap**: Per-attack-type success/fail bars with colored cell squares
6. **DEFCON Indicator**: 5-level threat dial (DEFCON 5→1) based on breach rate
7. **Server Health**: PROD-SERVER-01 HP bar depleting with breaches
8. **Replay Controls**: Clickable round squares post-simulation to inspect per-round data

### Visual Effects
- **MatrixRain**: Canvas-based Japanese/hex character rain background
- **CRT Scanlines**: Repeating gradient overlay
- **Cyber Grid + Vignette**: Fixed background decorations
- **BreachAlert**: Full-screen red flash + glitch text on breach events
- **PacketVisualizer**: Animated PAYLOAD/ALERT/BLOCK badges flying across screen
- **WinnerScreen**: Full-screen overlay with particle explosion on completion
- **Sound Effects** (`use-sound-effects.ts`): Web Audio API synthesized tones (attack/detect/mitigate/breach/win/lose)

### Controls
- Start (with seed input), Stop, Reset, Step (next round), Auto-run toggle
- Sound toggle (🔊/🔇)
- User menu with logout

### Backend (api-server)
- Simulation engine (`simulationEngine.ts`): seeded RNG, 10 attack types
- REST endpoints: `/api/simulation/start|stop|reset|state|next-round`
- OpenAPI spec: `lib/api-spec/openapi.yaml`
- Codegen via Orval → `lib/api-client-react/`

### Fonts & Colors
- Chakra Petch (UI), Share Tech Mono (terminal/code)
- bg: #030508, green: #00ff66, red: #ff003c, blue: #00f0ff, yellow: #ffe600

## Ports
- Frontend (security-simulator): port from $PORT env, proxied at `/`
- API server: port 8080, proxied at `/api`
