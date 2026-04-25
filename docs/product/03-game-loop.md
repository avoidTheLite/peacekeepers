# 03 — Core Game Loop

## Overview

The game runs in a continuous real-time loop with three distinct **phases** that rotate on a quarterly fiscal cycle. Phase transitions are automatic and announced on the event log.

```
┌─────────────────────────────────────────────────────────────┐
│                    FISCAL QUARTER CYCLE                      │
│                                                             │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐  │
│  │  PEACETIME   │───▶│   PRESSURE   │───▶│  QUARTER END │  │
│  │  INVESTMENT  │    │    PHASE     │    │   RECKONING  │  │
│  │   PHASE      │◀───│              │    │              │  │
│  └──────────────┘    └──────────────┘    └──────────────┘  │
│       60%                 35%                  5%           │
│    of quarter           of quarter           of quarter     │
└─────────────────────────────────────────────────────────────┘
```

---

## Phase 1: Peacetime Investment Phase (60% of quarter)

### What happens
- Tension drift is **low** — base drift rate × 0.4
- Incident spawn rate is **minimal** — ~2% per tick
- Player has full access to investment actions (Coverage, Contract, Fallback)
- Ops Points regenerate at **1.5× base rate**

### What the player should be doing
- Investing Coverage Tokens on uncovered nodes
- Formalizing informal contracts on cross-boundary edges
- Documenting external dependencies
- Filing runbooks for high-risk nodes
- Building Reliability Token reserves

### What bad players do during this phase
- Nothing. They wait for something to break.
- This is the behavior the game must make feel costly in retrospect.

### Phase start announcement
```
LOG: [INFO] PEACETIME PHASE — Stability window active. Invest now.
LOG: [INFO] X nodes uncovered. Y contracts informal. Z externals undocumented.
```

---

## Phase 2: Pressure Phase (35% of quarter)

### What happens
- Tension drift increases: base drift rate × 2.0
- Incident spawn rate spikes: ~8% per tick on stressed nodes
- External nodes begin volatility spikes
- Cascade pressure on cross-boundary edges increases by 40%
- Ops Points regenerate at **base rate** (no bonus)

### What the player should be doing
- Applying SRE tools reactively (Restart, Rollback, Circuit Breaker)
- Triaging P1s before they cascade
- Using Exception Points for emergency deploys if needed

### How prior investment pays off during this phase
- Covered nodes: incident severity capped at P2 (never jump to P1 directly)
- SLA-Bound contracts: downstream nodes get free circuit breaker protection
- Documented externals: fallback behavior activates automatically
- Filed runbooks: tool costs reduced by 30% on that node

### Phase start announcement
```
LOG: [WARN] PRESSURE PHASE — Incident rate increasing. Stability eroding.
LOG: [WARN] High-risk nodes: [list of top 5 by tension]. Monitor closely.
```

---

## Phase 3: Quarter End Reckoning (5% of quarter)

### What happens
- All tension values freeze — no new drift
- Quarter metrics are calculated
- Report cards generated per group
- New Ops Budget allocated for next quarter
- Reliability Tokens updated (gains and losses applied)
- Exception Point budgets reset (with tier-based allocation)
- Phase resets to Peacetime Investment

### Calculations (see `08-fiscal-cycle.md` for full formulas)
- SLO performance → Customer Retention Score → Ops Budget multiplier
- DORA metrics → Budget modifier (positive or negative)
- RT ledger delta → new tier assignment
- EP reset → new quarterly budget based on tier

### Quarter End announcement
```
LOG: [SYSTEM] QUARTER END — Calculating performance...
LOG: [SYSTEM] Global SLO: X% | Error Budget Remaining: Y%
LOG: [SYSTEM] Generating group report cards...
LOG: [SYSTEM] Customer Retention: Z% | Next Quarter Budget: W%
LOG: [SYSTEM] New quarter beginning. Peacetime phase active.
```

---

## Tick Rate

| Speed | Ticks/second | Quarter Duration |
|---|---|---|
| 1× | 1 | 15 min |
| 2× | 2 | 7.5 min |
| 4× | 4 | 3.75 min |
| Demo | 8 | ~2 min |

All time-based values (TTLs, phase durations, RT passive gains) are denominated in **ticks**, not seconds, so they scale correctly with game speed.

---

## Win Condition

There is no discrete "win" — the game is a **continuous performance simulation**. The score is the cumulative Reliability Token balance and the Customer Retention percentage at any point.

A session ends when:
- The player chooses to end it (generates a final report)
- Game Over condition is triggered (see below)

### Soft Win States
- RT Tier 3 (Autonomous) on majority of groups → "Leading" status
- Global SLO ≥ 99.5% for 3 consecutive quarters → "Stable" achievement
- All cross-boundary edges SLA-Bound → "Full Contract Coverage" achievement
- All external nodes documented with fallback → "Resilient" achievement

---

## Game Over Conditions

Game over is triggered when **any** of the following occur:

### Condition 1: Error Budget Fully Consumed
```
Global SLO drops below 98.5% at any point during Pressure Phase
→ Error budget = 0
→ GAME OVER: "SLA BREACHED"
```

### Condition 2: Cascade Collapse
```
5 or more nodes simultaneously in DOWN status
→ GAME OVER: "SYSTEM COLLAPSE"
Detail: List the cascade chain that caused it
```

### Condition 3: Churn Extinction
```
3 consecutive quarters of SLO < 99.0%
→ All client-layer nodes go dark permanently (customers churned)
→ GAME OVER: "PLATFORM ABANDONED"
```

### Condition 4: Budget Collapse
```
Ops Budget reduced to < 20% for 2 consecutive quarters
→ Team cannot invest in any coverage or contracts
→ Tension drift becomes unmanageable
→ GAME OVER: "DEFUNDED"
```

---

## Resource Types

| Resource | Earns From | Spends On | Regens? |
|---|---|---|---|
| **Ops Points** | Passive per tick | SRE tool actions | Yes — rate varies by phase |
| **Coverage Tokens** | Quarterly budget allocation | Node coverage investment | No — spend or lose |
| **Reliability Tokens** | Behaviors (see 07) | Governance tier (automatic) | No — ledger only |
| **Exception Points** | Quarterly tier reset | Off-window actions | Slow — 5 EP/week of clean ops |
| **Deploy Slots** | Quarterly budget allocation | Rollback / deploy actions | No — finite per quarter |

---

## State Machine: Node Status

```
NOMINAL ──────────────────────────────────────────────────▶ NOMINAL
   │                                                          ▲
   │ tension ≥ 42                                             │ tension < 42
   ▼                                                          │
DEGRADED ─────────────────────────────────────────────────▶ DEGRADED
   │                                                          ▲
   │ tension ≥ 68                                             │ tension < 68
   ▼                                                          │
CRITICAL ─────────────────────────────────────────────────▶ CRITICAL
   │                                                          ▲
   │ tension ≥ 88                                             │ tension < 88 (slow)
   ▼                                                          │
  DOWN ──────────────────────────────────────────────────▶  DOWN
```

### Status Effects on Uptime

| Status | Uptime delta per tick | Min uptime floor |
|---|---|---|
| `nominal` | +0.08 | — |
| `degraded` | -0.06 | 90% |
| `critical` | -0.25 | 80% |
| `down` | -1.20 | 0% |

### Status Effects on Incident Severity

| Status | Base incident severity | With full coverage |
|---|---|---|
| `degraded` | P3 | P3 |
| `critical` | P2 | P3 |
| `down` | P1 | P2 (never P1 if covered) |

---

## Player Actions Summary

### Investment Actions (Peacetime preferred)

| Action | Cost | Effect | Target |
|---|---|---|---|
| `COVER NODE` | 1 Coverage Token | Adds test coverage to node | Any uncovered node |
| `FORMALIZE CONTRACT` | 20 Ops Points | Informal → Contracted | Any informal edge |
| `SLA-BIND CONTRACT` | 40 Ops Points + 1 Deploy Slot | Contracted → SLA-Bound | Any contracted edge |
| `DOCUMENT EXTERNAL` | 10 Ops Points | Reveals edge, prevents undiscovered penalty | Any external edge |
| `ADD FALLBACK` | 30 Ops Points | External edge gets fallback behavior | Any external edge |
| `FILE RUNBOOK` | 15 Ops Points | Reduces tool cost 30% on target node | Any node |

### SRE Tool Actions (Reactive)

| Action | Cost | Effect | Restriction |
|---|---|---|---|
| `RESTART` | 15 Ops Points | Tension -25 | None |
| `ROLLBACK` | 30 Ops Points + 1 Deploy Slot | Tension -40, resolves P2/P3 | Costs deploy slot |
| `SCALE UP` | 25 Ops Points | Tension -15, scaledTtl=60 | None |
| `CIRCUIT BREAKER` | 40 Ops Points | Tension -35, shieldTtl=50, resolves P1/P2 | None |
| `HOT PATCH` | 20 Ops Points | Tension -20, resolves P3 | None |
| `DRAIN` | 10 Ops Points | Tension -10 slow, drainTtl=40 | None |
| `INSPECT` | 5 Ops Points | Reveals hidden edges, logs dependency graph | None |

### Governance Actions

| Action | Cost | Effect |
|---|---|---|
| `BORROW EP` | 0 Ops Points | Request EP from higher-tier group. Creates formal dependency record. |
| `SPONSOR TEAM` | Tier 2+ required | Tier 2/3 group vouches for Tier 0 group. Shared RT risk. |
| `VETO DEPLOY` | Tier 3 required | Block a risky cross-team contract proposal for 1 phase. |
