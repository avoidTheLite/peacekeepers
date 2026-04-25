# 06 — Coverage System

## Overview

Test coverage, chaos experiments, and runbooks are the primary **peacetime investments** available to the player. They represent the work that reduces incident severity, speeds up resolution, and earns passive Reliability Tokens over time.

This system is the mechanical expression of **LO-1: Proactive Reliability Ownership**.

---

## Coverage Types

Each node can hold three types of coverage investment, each independent:

| Type | Investment Name | Cost | Effect |
|---|---|---|---|
| Integration tests | `COVER NODE` | 1 Coverage Token | Tension drift -30%, incident severity capped at P2 |
| Chaos experiment | `CHAOS TEST` | 2 Coverage Tokens | Reveals failure modes proactively, RT bonus |
| Runbook | `FILE RUNBOOK` | 15 Ops Points | Tool costs -30% on this node, MTTR improvement |

A node is considered **fully covered** when it has all three.

---

## Coverage Tokens

Coverage Tokens are a finite resource allocated per quarter from the Ops Budget.

```
Base allocation per quarter:  8 tokens
Budget multiplier applied:    tokens × budget_multiplier (see 08-fiscal-cycle.md)
Carry-over:                   unused tokens carry forward (max 12 total)
```

Coverage Tokens are the **scarcest resource in the game** — there are 29 nodes, most players have 8 tokens per quarter. Prioritization decisions are forced.

### Prioritization Signal
The game provides a **Coverage Priority Ranking** — a sorted list of uncovered nodes by risk exposure:

```
COVERAGE PRIORITY (by risk × tension × cascade_potential)
─────────────────────────────────────────────────────────
1.  payment      [service]  risk:HIGH  tension:62  cascade:CRITICAL  ← !!
2.  pg           [db]       risk:HIGH  tension:54  cascade:HIGH
3.  order        [service]  risk:HIGH  tension:48  cascade:CRITICAL
4.  stripe       [external] risk:0.60  tension:—   cascade:HIGH
5.  apigw        [gateway]  risk:0.30  tension:38  cascade:HIGH
...
```

This ranking is shown in the UI but the player chooses — and is responsible for the choice.

---

## `COVER NODE` — Integration Test Coverage

```
Investment:  1 Coverage Token
Immediate:   none
Ongoing:     tension baseDrift × 0.7 (drift 30% slower)
             incident severity capped at P2 if node goes down
             incident CAUSE field populated (not UNKNOWN)
             INSPECT cost: standard 5 Ops Points (not penalized 10)
Passive RT:  +1 RT per quarter this node remains covered
Log:         "[node]: Integration coverage added. Drift resistance active."
```

### Uncovered Node Penalty Summary
```
• Incident cards show: CAUSE: UNKNOWN / DETAIL: INVESTIGATING...
• Must INSPECT (10 Ops Points) before targeted tools unlock
• Incident severity can escalate to P1 directly from tension alone
• No passive RT earned for this node
• Full drift rate (no resistance)
```

---

## `CHAOS TEST` — Chaos Experiment

A chaos experiment is a one-time investment that "discovers" a node's failure modes before they occur in production.

```
Investment:  2 Coverage Tokens
Immediate:   Reveals the node's most likely incident template
             Reveals all hidden edges connected to this node
             +8 RT immediate bonus ("P3 caught before prod")
Duration:    Permanent — chaos test result is logged to node history
Ongoing:     None beyond coverage effects
Prerequisite: Node must already have COVER NODE applied
Log:         "[node]: Chaos experiment completed. Failure mode documented: [incident title]"
             "[node]: Hidden dependency discovered: [edge revealed]"
```

### Chaos Test Reveal Logic
When a chaos test is applied to a node:
1. Sample the node's incident template pool — select the highest-severity template
2. Log it as "discovered failure mode" — this is now a known risk
3. Check for any hidden edges connected to this node — reveal them
4. If revealed edges lead to external nodes, those external nodes become documented

This means a chaos test on `payment` would reveal the hidden `lam-fraud → stripe` edge and the associated external dependency risk.

---

## `FILE RUNBOOK` — Runbook Investment

A runbook represents documented operational knowledge for a specific service.

```
Investment:  15 Ops Points (not Coverage Tokens — intentional)
Immediate:   None
Ongoing:     All tool actions on this node cost 30% fewer Ops Points
             Incident auto-resolve TTL reduced by 25% (faster even without player action)
             MTTR tracking improved — partial credit for fast auto-resolves
Passive RT:  +2 RT per quarter this runbook remains filed and node has incidents
             (reward for documenting and maintaining runbooks on hard nodes)
Log:         "[node]: Runbook filed. Ops cost -30% active. Auto-resolve efficiency improved."
```

### Runbook Staleness
If a node has a runbook filed but has not had any incidents or player interactions for 2 quarters, the runbook is flagged as `STALE`:
```
Effect:   Stale runbook provides no Ops cost discount
          +0 RT per quarter (runbook must be refreshed)
          UI shows runbook badge as dim/orange instead of green
Refresh:  Apply INSPECT action to the node (5 Ops Points) — refreshes the runbook
```

This teaches the behavior that runbooks must be maintained, not just written once and forgotten.

---

## Full Coverage State

When a node has all three coverage types (`COVER NODE` + `CHAOS TEST` + `RUNBOOK`), it enters **Full Coverage** state:

```
Visual:     Node renders with a distinct green ring
Dashboard:  Listed under "FULLY COVERED NODES" count
Passive RT: +3 RT per quarter (sum of all three: 1 + 0 + 2)
Behavior:
  - Tension drift at 0.65× (35% slower — compounding resistance)
  - Incident severity capped at P2 always
  - Tool costs -30% (runbook effect)
  - Auto-resolve TTL -25% (runbook effect)
  - CAUSE always populated on incidents
  - Hidden edges revealed (chaos effect)
```

---

## Coverage Across Groups

Coverage is tracked **per node** but reported **per group**.

The group coverage percentage is shown in the right panel:

```
GROUP COVERAGE
──────────────────────────────────────────
core           [4/6 nodes] ████████░░  67%
  payment      ✗ UNCOVERED  ← liability
  order        ✗ UNCOVERED  ← liability
  auth         ✓ Covered + Runbook
  user         ✓ Covered + Chaos + Runbook  [FULL]
  product      ✓ Covered
  notif        ✓ Covered + Runbook

ingress        [1/3 nodes] ████░░░░░░  33%  ← HIGH RISK
data-sql       [1/1 nodes] ██████████ 100%  [FULL]
lambda-risk    [0/1 nodes] ░░░░░░░░░░   0%  ← CRITICAL
```

A group with 0% coverage is flagged `CRITICAL` in the coverage panel.

---

## The Proactive Reward Feedback Loop

The game must make the following sequence *feel* true:

```
Peacetime:  Invest Coverage Tokens on payment, order, pg
              → Costs 3 tokens, feels like "nothing is happening"

Pressure:   payment enters critical
              → Incident spawns as P2 (not P1) because covered
              → CAUSE: "DATABASE POOL EXHAUSTED" (not UNKNOWN)
              → Tools available immediately (no INSPECT tax)
              → Circuit Breaker costs 28 Ops Points (not 40, runbook discount)
              → Incident resolved in 8 ticks

Without coverage (alternate timeline):
              → Incident spawns as P1
              → CAUSE: UNKNOWN — INSPECT costs 10 Ops Points first
              → Tools cost full price
              → Incident resolved in 18 ticks
              → MTTR logged as 18 — affects DORA score
              → -20 RT for the P1
```

The differential must be visible, logged, and stark. The player who invested should feel smart. The player who didn't should feel the tax immediately and understand exactly why.
