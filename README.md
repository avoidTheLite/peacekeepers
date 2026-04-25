# Peacekeepers

A real-time reliability engineering simulation game. Players manage a 29-node distributed system topology across a quarter-based tick loop — covering services, spending Ops Points, and negotiating contracts before cascading failures cause game over.

---

## Requirements

| Tool | Version |
|------|---------|
| Node | 24 LTS (`nvm use`) |
| pnpm | 10.x (`npm i -g pnpm`) |
| turbo | bundled via devDependencies |

---

## Setup

```bash
# 1. Clone and enter the repo
cd peacekeepers

# 2. Switch to the correct Node version
nvm use

# 3. Install all workspace dependencies
pnpm install
```

---

## Starting the game

```bash
# Start API (port 3001) and web client (port 5173) in parallel
pnpm dev
```

Then open **http://localhost:5173** in your browser.

- **Lobby** (`/`) — Create a new session, optionally selecting a demo scenario
- **Game** (`/play/:sessionId`) — Main simulation view
- **Facilitator** (`/facilitate/:sessionId`) — Group overview (projector / facilitator screen)

---

## Demo scenarios

| ID | Name | Category | Summary |
|----|------|----------|---------|
| `stripe-cascade` | Stripe Degradation Cascade | Real SRE | Stripe API returns 5xx — tension cascades through payment → order. 60-tick window to act. |
| `grey-failure` | The Grey Failure | Real SRE | Postgres read replica + DynamoDB hot partition degrade slowly. High MTTR without peacetime coverage. |
| `siege-of-iron-gate` | The Siege of the Iron Gate | Video game | CDN + WAF under sustained DDoS. Siege flag suppresses decay — only CIRCUIT\_BREAKER or SCALE can stabilize. 28-tick window before GAME OVER. |
| `corrupted-courier` | The Corrupted Courier | Video game | lam-evt deployed without a runbook. Malformed events poison SQS. Root cause only visible via INSPECT. |

To pre-load a scenario when creating a session, send `{ "scenarioId": "<id>" }` in the POST body to `/sessions`, or select it in the lobby UI.

---

## Game mechanics

### Resources
- **Ops Points (OP)** — spent on SRE and governance tools, regenerate each tick
- **Coverage Tokens (CVG)** — spent to cover nodes; limited pool per quarter

### Tension & status
Each node has a tension value (0–100) that drifts upward under pressure:

| Tension | Status |
|---------|--------|
| 0–41 | Nominal |
| 42–67 | Degraded |
| 68–87 | Critical |
| 88–100 | Down |

### Tools
| Tool | Cost | Effect |
|------|------|--------|
| Cover Node | 1 CVG | Reduces drift ×0.7, caps incidents at P2 |
| Chaos Test | 2 CVG | Reveals hidden edges, marks node chaos-tested |
| File Runbook | 15 OP | Enables root cause visibility on incidents |
| Inspect | 5 OP | Refreshes stale runbook, reveals incident causes |
| Scale | 25 OP | −25 tension on node |
| Rollback | 20 OP | −30 tension, resets non-DOWN node to nominal |
| Hotfix | 35 OP | Resolves all active incidents on node |
| Formalize Contract | 20 OP | Upgrades edge to `contracted` (reduces cascade pressure) |
| Bind SLA | 40 OP | Upgrades edge to `sla_bound` (strongest cascade protection) |
| Add Fallback | 30 OP | Sets `hasFallback` on edge (further dampens cascades) |
| Circuit Breaker | 30 OP | Sets `hasFallback` on edge |
| Document External | 10 OP | Applies contract protection to external dependency edges |

### Quarter lifecycle
Each quarter is **900 ticks** split into three phases:

| Phase | Fraction | Effect |
|-------|----------|--------|
| Peacetime | 60% (540t) | Low drift, low incident spawn rate (2%) |
| Pressure | 35% (315t) | 5× drift multiplier, high spawn rate (8%) |
| Reckoning | 5% (45t) | Tension frozen — quarter report calculated |

At reckoning, your **SLO + DORA metrics** determine a budget multiplier (0.4×–1.2×) that scales your next quarter's Ops Points and Coverage Tokens.

### Game over conditions
- SLO falls below minimum threshold
- 3+ services simultaneously DOWN
- 3 customer churn events

---

## Development

```bash
# Type-check all packages
pnpm typecheck

# Run all tests (Vitest)
pnpm test

# Lint
pnpm lint

# Build all packages
pnpm build
```

### Project structure

```
peacekeepers/
├── apps/
│   ├── api/          Express 5 + WebSocket server (port 3001)
│   └── web/          React 19 + Vite 6 client (port 5173)
├── packages/
│   ├── topology/     Canonical 29-node topology (shared)
│   ├── types/        Zod-validated game types
│   ├── util/         Logger, error classes, cn()
│   └── tsconfig/     Shared TypeScript configs
└── turbo.json        Turborepo task graph
```

### Environment variables (API)

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3001` | HTTP + WebSocket server port |
| `CORS_ORIGIN` | `http://localhost:5173` | Allowed CORS origin |
| `TICK_INTERVAL_MS` | `1000` | Milliseconds per game tick |
| `LOG_LEVEL` | `info` | Pino log level |

Create `apps/api/.env` to override defaults.
