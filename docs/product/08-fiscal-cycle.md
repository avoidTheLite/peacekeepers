# 08 — Fiscal Cycle & DORA Metrics

## Overview

Every N ticks, the game completes a **fiscal quarter**. Quarter end is the game's primary feedback loop — it converts reliability performance directly into next-quarter resources, making the connection between SLO/DORA and budget explicit and visceral.

---

## Quarter Duration

| Speed | Ticks per Quarter | Real Time |
|---|---|---|
| 1× | 900 ticks | 15 min |
| 2× | 900 ticks | 7.5 min |
| 4× | 900 ticks | 3.75 min |
| Demo | 900 ticks | ~2 min |

Quarter ticks are fixed. Phases within the quarter:
```
Peacetime:  ticks 0–539    (60%)
Pressure:   ticks 540–854  (35%)
Reckoning:  ticks 855–899  (5%)
```

---

## DORA Metrics

DORA metrics are tracked **per group** throughout the quarter and reported at quarter end. They are not vanity — they are input variables to the budget formula.

### 1. Deployment Frequency

```
Definition: Number of player-initiated deploy actions (ROLLBACK, PATCH, SCALE UP, COVER NODE, FORMALIZE CONTRACT) per quarter

Interpretation in this game:
  Higher = team is actively investing and iterating
  Lower  = team is passive / reactive

Targets:
  Elite:    > 20 actions/quarter    → +10% budget modifier
  High:     10–20 actions/quarter   → +5% budget modifier
  Medium:   5–9 actions/quarter     → +0% modifier
  Low:      < 5 actions/quarter     → -5% budget modifier

Note: This rewards proactive investment, not just reactive firefighting.
Investment actions during Peacetime Phase count double toward this metric.
```

### 2. Lead Time for Change

```
Definition: Average ticks from incident spawn to player first-action on that incident

Interpretation in this game:
  Lower = faster response, better MTTR capability
  Higher = slow triage, incident worsening during detection

Targets:
  Elite:    < 5 ticks              → +10% budget modifier
  High:     5–15 ticks             → +5% modifier
  Medium:   15–30 ticks            → +0% modifier
  Low:      > 30 ticks             → -8% budget modifier

Runbook bonus: Nodes with runbooks reduce LTFC by 30% automatically
               (runbook exists = faster triage even if player is slow)
```

### 3. Change Failure Rate

```
Definition: Percentage of ROLLBACK actions that triggered a new incident on the same node within 10 ticks

Interpretation in this game:
  Lower = good deployment hygiene, tested changes
  Higher = reckless rollbacks, untested hot patches

Targets:
  Elite:    < 5%                   → +10% budget modifier
  High:     5–10%                  → +5% modifier
  Medium:   10–15%                 → +0% modifier
  Low:      > 15%                  → -15% budget modifier  ← steepest penalty

A ROLLBACK that causes a new incident also:
  - Costs -10 RT immediately
  - Spawns a P2: "REGRESSION INTRODUCED BY CHANGE"
  - Is logged as a Change Failure in the DORA record
```

### 4. Mean Time to Restore (MTTR)

```
Definition: Average ticks from incident spawn to resolution (player-resolved OR auto-resolved)

Interpretation in this game:
  Lower = effective response, good tooling, covered nodes
  Higher = slow resolution, likely uncovered nodes or missing runbooks

Targets by severity:
  P1 MTTR target:  < 15 ticks
  P2 MTTR target:  < 30 ticks
  P3 MTTR target:  < 60 ticks

Budget modifier (per group, per quarter):
  All targets met:             +12% budget modifier
  2/3 targets met:             +5% modifier
  1/3 targets met:             +0% modifier
  No targets met:              -10% budget modifier

MTTR is significantly improved by:
  - Node coverage (incident detail visible = faster triage)
  - Runbooks (tool cost -30% = can resolve faster)
  - Tier 2+ (cascade preview = fix before it worsens)
```

---

## Customer Retention Score

The Customer Retention Score (CRS) converts global SLO performance into a customer impact number. This feeds directly into the Ops Budget multiplier.

```
CRS = f(average_global_SLO_this_quarter)

SLO ≥ 99.9%    → CRS: 100%  "Exceptional"
SLO 99.5–99.8% → CRS: 90%   "Meeting SLO"
SLO 99.0–99.4% → CRS: 75%   "At Risk"
SLO 98.5–98.9% → CRS: 55%   "Customer Attrition Occurring"
SLO 98.0–98.4% → CRS: 30%   "Significant Churn"
SLO < 98.0%    → CRS: 0%    "Platform Abandoned"  → GAME OVER
```

### Churn Events

When CRS drops below 55% (SLO < 98.5%), a **Churn Event** fires at quarter end:

```
Effect:   One client-layer node is permanently removed from the board
          (represents a customer segment that stopped using the platform)
          The removed node's edges are also removed
          Global SLO target is unaffected but fewer nodes = less recovery surface
Log:      "[client node] CHURNED — customer segment lost. This node is permanently offline."
Visual:   Node renders as hollow/ghost — cannot be targeted by any tool
```

Churn events stack. Three churn events = all client nodes gone = GAME OVER: PLATFORM ABANDONED.

---

## Ops Budget Formula

The Ops Budget multiplier for next quarter is calculated at quarter end:

```
base = 1.0

// Customer Retention
base × (CRS / 100)

// DORA modifiers (additive, then applied)
dora_mod = deployment_frequency_mod
         + lead_time_mod
         + change_failure_mod
         + mttr_mod
// dora_mod range: -38% to +42%

budget_multiplier = clamp(base × (1 + dora_mod), 0.40, 1.20)
```

### Budget Multiplier Effects

| Multiplier Range | Label | Effect |
|---|---|---|
| 1.10–1.20 | SURPLUS | +20% Ops Points regen, +2 bonus Coverage Tokens |
| 1.00–1.09 | FULL | Standard allocation |
| 0.80–0.99 | REDUCED | Standard Ops Points, -2 Coverage Tokens |
| 0.60–0.79 | CONSTRAINED | -20% Ops Points regen, -4 Coverage Tokens, -2 Deploy Slots |
| 0.40–0.59 | AUSTERITY | -40% Ops Points regen, -6 Coverage Tokens, tools restricted |
| < 0.40 | DEFUNDED | Most tools locked, game approaching GAME OVER: DEFUNDED |

---

## Quarterly Report Card

At quarter end, each group generates a report card. This is shown in a modal or log panel before the next quarter begins.

```
╔══════════════════════════════════════════════════════════╗
║          QUARTERLY RELIABILITY REPORT — Q2               ║
║          GROUP: CORE SERVICES                            ║
╠══════════════════════════════════════════════════════════╣
║  SLO PERFORMANCE                                         ║
║    Average SLO:         99.6%   ✓ Target Met             ║
║    Error Budget Used:   38%     ✓ Safe                   ║
║    Churn Events:        0       ✓                        ║
║                                                          ║
║  DORA METRICS                                            ║
║    Deploy Frequency:    14 ↑    [HIGH]     +5%          ║
║    Lead Time:           9 ticks [HIGH]     +5%          ║
║    Change Failure Rate: 11%     [MEDIUM]   +0%          ║
║    MTTR P1:             18 ticks ✗ missed  }             ║
║    MTTR P2:             24 ticks ✓ met     } -0% avg    ║
║    MTTR P3:             45 ticks ✓ met     }             ║
║                                                          ║
║  RELIABILITY TOKENS                                      ║
║    Quarter SLO bonus:   +50 RT                           ║
║    Coverage passive:    +4 RT  (4 covered nodes)         ║
║    Runbook passive:     +4 RT  (2 nodes with incidents)  ║
║    Contract bonuses:    +10 RT (1 new SLA-bound)         ║
║    P1 incident:         -20 RT (1 P1 this quarter)       ║
║    ────────────────────────────────                      ║
║    Net RT this quarter: +48 RT                           ║
║    Cumulative RT:        82 → Tier 2 TRUSTED ✓           ║
║                                                          ║
║  EXCEPTION POINTS                                        ║
║    EP Used:             22 / 50                          ║
║    Borrowed EP:         0                                ║
║    Next Quarter EP:     50 (Tier 2 reset)                ║
║                                                          ║
║  BUDGET OUTCOME                                          ║
║    Customer Retention:  90%                              ║
║    DORA Modifier:       +10%                             ║
║    Budget Multiplier:   1.08  [FULL]                     ║
║    Coverage Tokens:     8 (standard)                     ║
║    Deploy Slots:        8 (standard)                     ║
║                                                          ║
║  ⚠ AT RISK NEXT QUARTER:                                 ║
║    → payment node UNCOVERED — liability score: CRITICAL  ║
║    → order→payment edge INFORMAL CRITICAL — highest risk ║
║    → lam-fraud→stripe UNDOCUMENTED external              ║
║                                                          ║
║  PRIORITY INVESTMENTS (recommended):                     ║
║    1. Cover: payment       (1 Coverage Token)            ║
║    2. Formalize: order→payment  (20 Ops Points)          ║
║    3. Document: stripe fallback (10 + 30 Ops Points)     ║
╚══════════════════════════════════════════════════════════╝
```

The "AT RISK" and "PRIORITY INVESTMENTS" sections are auto-generated by the game engine. They are not prescriptive in tone — they present facts, not lectures. The player decides whether to act.

---

## Multi-Quarter Progression

The game tracks cumulative stats across all quarters in the session:

```
SESSION STATS (shown in final report / game over screen)
─────────────────────────────────────────────────────────
  Quarters Completed:     4
  Best SLO Quarter:       Q2 (99.71%)
  Worst SLO Quarter:      Q3 (99.12%)
  Total P1 Incidents:     6
  Total P1s Player-Resolved: 4  (67% engagement rate)
  Contracts Formalized:   8
  SLA-Bindings:           3
  Externals Documented:   3
  Coverage Invested:      14 nodes
  Full Coverage Nodes:    3
  
  Churn Events:           1 (Q3 — React Web churned)
  
  Reliability Token Peak: 94 (end of Q2)
  Reliability Token Final: 71

  DORA Trend:
    Deploy Freq:    8 → 14 → 18 → 22  ↑ improving
    MTTR P1:       28 → 18 → 15 → 12  ↑ improving
    CFR:           18% → 12% → 8% → 6% ↑ improving

  VERDICT: IMPROVING — System reliability trending toward elite.
           Focus area: Cross-boundary contracts still 40% informal.
```
