# 07 — Risk Currency & Governance

## Overview

**Reliability Tokens (RT)** are the game's governance currency. They represent a team's demonstrated reliability track record and directly determine their deployment autonomy, tool access, and governance privileges.

**Exception Points (EP)** are the change management budget — the "permission" to operate outside standard governance windows.

This system is the mechanical expression of **LO-4: SLOs and DORA as Real Constraints**, specifically the link between reliability performance and organizational autonomy.

---

## Reliability Tokens (RT)

### What RT Is

RT is a ledger, not a spendable resource. It accumulates and decays based on behaviors. It does not reset between quarters — it carries forward as a **cumulative reputation score** across the session.

RT is tracked **per group** (team boundary), not per node.

### RT Earning Events

| Event | RT Delta | Notes |
|---|---|---|
| Quarter at SLO ≥ 99.5% | +50 | Per group maintaining SLO |
| Quarter at SLO 99.0–99.4% | +15 | Partial credit |
| Quarter at SLO < 99.0% | +0 | No gain |
| Covered node (per node, per quarter) | +1 | Passive, cumulative |
| Node at Full Coverage (per node, per quarter) | +3 | Replaces +1 for fully covered nodes |
| Runbook filed on node with incidents (per node, per quarter) | +2 | Only if incidents occurred and runbook existed |
| Cross-boundary contract formalized | +5 | Both groups, per edge |
| SLA-bound contract established | +10 | Both groups + cross-boundary bonus +5 if applicable |
| External dependency documented proactively | +3 | Before incident discovery |
| External fallback configured | +8 | One-time per external edge |
| Chaos experiment completed | +8 | One-time per node |
| P3 incident resolved within TTL target (< 80% of maxTTL) | +2 | Per incident |
| P2 incident resolved within TTL target (< 70% of maxTTL) | +5 | Per incident |
| P1 incident resolved within TTL target (< 60% of maxTTL) | +10 | Per incident |
| P1 resolved via player action (not auto-resolve) | +5 bonus | Player engagement bonus |
| Quarter with zero P1 incidents | +20 | Per group |
| Runbook refreshed before going stale | +3 | Per runbook refresh |
| EP borrowing repaid cleanly (no incident from borrowed deploy) | +5 | Sponsor group earns this |

### RT Loss Events

| Event | RT Delta | Notes |
|---|---|---|
| P1 incident in group | -20 | Per incident |
| P1 caused by breaking change without deprecation window | -35 | Largest single loss |
| SLO breach in a quarter (group SLO < 99.0%) | -30 | Per quarter |
| Change failure rate > 15% in a quarter | -20 | Per quarter |
| MTTR > target for quarter average | -10 | See MTTR targets in 08 |
| Undocumented external dependency discovered via incident | -25 | One-time per edge |
| SLA breach (upstream down >30 ticks on SLA-bound edge) | -15 | Upstream group |
| Deploy during restricted window without EP | -15 | |
| Stale runbook during an incident | -5 | Per incident where runbook was stale |
| EP budget overrun (spending EP the group doesn't have) | -10 + incident forced | Hard block attempt |
| Sponsoring a group that then causes a P1 | -10 | Shared risk of sponsorship |
| Governance Review exit (climbing back from < 0 RT) | 0 | No penalty for exit — exit is the reward |

### RT Floor Behavior

```
RT cannot go below -50 within a single session.
RT below 0 → group enters GOVERNANCE REVIEW automatically.
RT below -25 → group enters HARD LOCKDOWN (most tools blocked).
```

---

## Reliability Token Tiers

RT tier is recalculated at the end of each quarter and is displayed as a badge on each group.

| Tier | RT Range | Label | Color |
|---|---|---|---|
| 0 | < 0 | RESTRICTED | red |
| 1 | 0–49 | STANDARD | grey |
| 2 | 50–99 | TRUSTED | blue |
| 3 | 100+ | AUTONOMOUS | green |

### Tier Privileges

#### TIER 0 — RESTRICTED
```
Deployment Rights:
  ✗ No off-hours deploys
  ✗ No exception deploys without explicit Tier 2+ sponsor
  ✗ Cannot formalize new contracts (communication freeze)
  ✗ Cannot borrow EP

Tool Access:
  ✗ ROLLBACK costs 2× Ops Points
  ✗ CIRCUIT BREAKER unavailable
  ✗ SCALE UP unavailable
  ✓ RESTART, DRAIN, INSPECT available at full cost
  ✓ PATCH available

Incident Visibility:
  ✗ All incident CAUSE fields hidden (INVESTIGATING...) regardless of coverage
  ✗ Must INSPECT even on covered nodes

Exception Points:  0 EP per quarter
Deploy Slots:      1 per quarter
```

#### TIER 1 — STANDARD
```
Deployment Rights:
  ✓ Standard change windows (no weekends, no peak hours)
  ✓ 2 exception deploy slots per quarter
  ✗ No off-hours deploy without EP
  ✗ Cannot borrow more than 10 EP from Tier 2

Tool Access:
  ✓ All tools at standard cost
  ✓ ROLLBACK, CIRCUIT BREAKER, SCALE UP available

Incident Visibility:
  ✓ Standard — CAUSE shown if node covered

Exception Points:  20 EP per quarter
Deploy Slots:      4 per quarter
```

#### TIER 2 — TRUSTED
```
Deployment Rights:
  ✓ Extended change windows (off-hours unlocked)
  ✓ 5 exception deploy slots per quarter
  ✓ Can sponsor one Tier 0 group per quarter
  ✓ Can lend up to 20 EP to other groups

Tool Access:
  ✓ All tools at -10% Ops Point cost (efficiency bonus)
  ✓ Priority access during high-demand tool slots

Incident Visibility:
  ✓ Early warning: neighbor tension visible at -10 tick lead time
  ✓ Cascade preview: can see which downstream nodes will be affected before cascade lands

Exception Points:  50 EP per quarter
Deploy Slots:      8 per quarter
```

#### TIER 3 — AUTONOMOUS
```
Deployment Rights:
  ✓ Deploy anytime, any volume, no change window restriction
  ✓ Unlimited exception deploys within SLO bounds
  ✓ Can veto a risky cross-team contract proposal (once per quarter)
  ✓ Can issue "stability guarantees" to downstream teams
    (downstream gets free circuit breaker on all SLA-bound edges for 1 quarter)
  ✓ DORA benchmark — this group's metrics displayed as the session benchmark

Tool Access:
  ✓ All tools at -20% Ops Point cost
  ✓ Cascade preview available
  ✓ Can request a "reliability ambassador" action — reduces neighbor tension by 15 (once per quarter)

Incident Visibility:
  ✓ Full visibility — even on uncovered nodes, partial CAUSE shown
  ✓ Neighbor tension at -20 tick lead time

Exception Points:  100 EP per quarter
Deploy Slots:      Unlimited
```

---

## Exception Points (EP)

### What EP Is

EP is a finite, per-quarter budget that allows a group to operate outside standard governance parameters. Unlike RT, EP **does reset each quarter** — but the amount you receive is determined by your RT tier.

EP is tracked **per group**.

### EP Allocations by Tier

| Tier | EP per Quarter | EP Regen (during quarter) |
|---|---|---|
| 0 | 0 | 0 |
| 1 | 20 | 2 EP per week of clean ops (no P1) |
| 2 | 50 | 3 EP per week of clean ops |
| 3 | 100 | 5 EP per week of clean ops |

"Week of clean ops" = 10 ticks × game speed without a P1 in the group.

### EP Costs

| Governance Exception | EP Cost | Description |
|---|---|---|
| Deploy outside change window | 10 EP | Off-hours, weekend, peak traffic period |
| Skip deprecation window on contracted edge | 8 EP | Fast-track a change |
| Emergency deploy during active P1 | 2 EP | Discounted — appropriate emergency action |
| Two deploys to same node within 24 ticks | 8 EP | Rapid iteration risk |
| Deploy without runbook on high-risk node | 5 EP | Operating blind |
| Cross-boundary deploy without consumer notification | 12 EP | Most expensive — encourages communication |
| Override circuit breaker manually | 15 EP | Forcibly restoring a shielded node |

### EP Borrowing (Cross-Team Mechanic)

A group that has used all its EP but needs to take an exception action can **borrow EP** from a higher-tier group.

```
Request: borrowing group → lending group: "REQUEST EP BORROW [amount]"
Approval: lending group must confirm (or auto-approve if Tier 3 has set open lending)
Effect:   borrowing group can spend borrowed EP as normal
          A dependency record is created: [borrower] owes [lender]

Risk sharing:
  If the borrowed EP action results in a P1: lending group -10 RT
  If the borrowed EP action is clean: lending group +5 RT
  Borrowing group always bears full incident RT consequences
```

This mechanic forces the cross-team conversation: "I need to deploy outside the window — I need your EP, and I need to explain why."

### EP Overrun Behavior

If a group attempts an action that costs EP and they have 0 EP:
```
Option A: Hard block — action refused, log: "[group]: Insufficient EP. Action blocked."
Option B: Emergency override — action proceeds but costs -15 RT immediately + EP goes to -10
          (Tier 0 groups: Option A only. No override available.)
```

---

## Governance UI

### RT Ledger Panel

Each group displays:
```
┌──────────────────────────────────────────┐
│ CORE GROUP                               │
│ ● TRUSTED  [Tier 2]     RT: 67 (+12 ↑)  │
│                                          │
│ EP Budget:  ████████░░░  32 / 50         │
│ Dep Slots:  ████████░░░   6 / 8          │
│                                          │
│ This Quarter:                            │
│   SLO: 99.6%  ✓  P1s: 1  MTTR: 12min   │
│   Coverage: 4/6  Contracts: 3 formal    │
│                                          │
│ AT RISK:                                 │
│   ⚠ payment: UNCOVERED                  │
│   ⚠ order→payment: INFORMAL CRITICAL    │
└──────────────────────────────────────────┘
```

### Global RT Leaderboard
Shown in the top bar or a collapsible panel:
```
RELIABILITY LEADERBOARD
─────────────────────────────────
  1. data-sql     [AUTONOMOUS]   RT: 142
  2. ingress      [TRUSTED]      RT: 78
  3. bff          [TRUSTED]      RT: 61
  4. core         [STANDARD]     RT: 34
  5. lambda-ops   [STANDARD]     RT: 22
  6. lambda-risk  [RESTRICTED]   RT: -8  ← GOVERNANCE REVIEW
```
