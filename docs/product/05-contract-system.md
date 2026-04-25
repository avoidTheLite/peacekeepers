# 05 — Contract System

## Overview

Every edge between nodes has a **Contract Health** state. Contracts represent the formality and reliability of the communication agreement between two services — whether there are explicit SLAs, versioning, deprecation windows, and consumer notifications in place.

The contract system is the mechanical expression of **LO-2: Cross-Boundary Contract Communication**.

---

## Contract States

### `INFORMAL`
- **Default state** for all edges at game start
- No versioning, no SLA, no deprecation process
- Cascade modifier: **1.0×** (full cascade passes through)
- Deploy event risk: 40% chance of unplanned cascade to downstream
- Render: dashed line, dim color, no contract badge

### `CONTRACTED`
- API contract exists — versioned, consumer notified of changes
- Cascade modifier: **0.6×** (40% cascade reduction)
- Deploy event risk: 10% chance — player gets a deprecation warning with time to respond
- Render: solid line, medium brightness, contract badge `[C]`

### `SLA-BOUND`
- Full SLA in place — uptime commitment, latency SLA, deprecation window defined
- Cascade modifier: **0.2×** (80% cascade reduction)
- Deploy event risk: 0% — downstream gets automatic circuit breaker during any upstream disruption
- Render: solid line, bright, SLA badge `[SLA]`, subtle green tint

---

## Contract Upgrade Actions

### Informal → Contracted
```
Action:      FORMALIZE CONTRACT
Cost:        20 Ops Points
Target:      Any informal edge
Duration:    Instant
RT Reward:   +5 RT to both owning groups (mutual benefit)
Log:         "[edge label]: Contract formalized. CASCADE RISK -40%."
```

### Contracted → SLA-Bound
```
Action:      SLA-BIND CONTRACT
Cost:        40 Ops Points + 1 Deploy Slot
Target:      Any contracted edge
Duration:    Instant
RT Reward:   +10 RT to both owning groups
Log:         "[edge label]: SLA binding active. Downstream auto-protected."
```

**Note:** SLA-binding a cross-group edge earns a **bonus of +5 RT** to both groups (cross-boundary collaboration bonus).

---

## Contract Violations

### Breaking Change Without Deprecation Window
A "deploy event" is simulated randomly during Pressure Phase. When a node in state `critical` or `down` has an outgoing edge that is `informal`, a breaking change event can trigger:

```
Trigger:     node.status === 'critical' AND outgoing edge.contract === 'informal'
Probability: 15% per tick during Pressure Phase
Effect:      FORCED P1 on downstream node regardless of downstream tension
             -35 RT to upstream group (contract violation penalty)
             Log: "[upstream] → [downstream]: BREAKING CHANGE — no deprecation window. P1 forced."
```

This cannot happen on `contracted` or `sla-bound` edges. This is the single largest RT loss event in the game — deliberately so.

### SLA Breach
When an `sla-bound` edge's upstream node enters `down` for more than 30 ticks:
```
Trigger:     upstream.status === 'down' for > 30 ticks AND edge.contract === 'sla-bound'
Effect:      SLA breach recorded
             -15 RT to upstream group
             Downstream group earns +5 RT (they honored their contract expectations)
             Log: "[upstream]: SLA BREACH — downstream SLA violated after 30 ticks down."
```

---

## Cross-Boundary Priority

Edges that cross group boundaries (see topology `02`) are flagged with `CROSS_BOUNDARY: true`. These edges:

1. Have higher cascade modifiers than same-group edges (+20% additional cascade)
2. Display a distinct visual indicator on the canvas (different dash pattern)
3. Are listed in the **Cross-Boundary Liability Panel** — a dedicated UI section showing all informal cross-boundary edges sorted by risk
4. Earn a bonus RT on formalization (as noted above)

### The Informal Cross-Boundary Count
The dashboard should always display:
```
INFORMAL CROSS-BOUNDARY EDGES: X / Y
```
This is a direct proxy for organizational communication debt. It should feel bad to see it high.

---

## Contract Health Dashboard

A dedicated panel (or collapsible section in the right panel) shows:

```
CONTRACT HEALTH
───────────────────────────────────
Total Edges:              38
  SLA-Bound:               5  (13%)   ████░░░░░░
  Contracted:             11  (29%)   ████████░░
  Informal:               22  (58%)   ▒▒▒▒▒▒▒▒▒▒  ← liability

Cross-Boundary (12 total):
  SLA-Bound:               1  (8%)
  Contracted:              3  (25%)
  Informal:                8  (67%)   ← HIGH RISK

Most Vulnerable Paths:
  order → payment          INFORMAL  CRITICAL EDGE  ← !!
  payment → stripe         INFORMAL  EXTERNAL       ← !!
  bff-web → order          INFORMAL  CROSS-BOUNDARY
```

---

## External Edge Contracts

External edges (`payment → stripe`, `lam-email → sendgrid`, etc.) cannot be upgraded to `CONTRACTED` or `SLA-BOUND` in the traditional sense — the external party doesn't negotiate with you.

Instead, external edges have two investment options:

### `DOCUMENT EXTERNAL`
```
Cost:    10 Ops Points
Effect:  Edge becomes visible in dependency map
         Hidden edge is revealed permanently
         Fallback investment becomes available
         +3 RT to owning group
```

### `ADD FALLBACK`
```
Cost:    30 Ops Points
Effect:  Edge gains fallback behavior
         If external node goes down:
           - Downstream service degrades gracefully instead of crashing
           - Cascade modifier → 0.1× (90% reduction)
           - Incident severity: P3 instead of P1
         +8 RT to owning group
         Log: "[external]: Fallback behavior configured. Resilience improved."
```

Without fallback, an external node going down has:
- Cascade modifier: 1.5× (amplified — you didn't plan for this)
- Incident severity: P1 (forced)

---

## Deprecation Window Mechanic

When a player performs a `ROLLBACK` or `HOT PATCH` on a node that has outgoing `contracted` or `sla-bound` edges, a **Deprecation Window** is automatically opened:

```
Duration:   15 ticks
Effect:     Downstream nodes receive a warning indicator
            Cascade from this event is reduced by 50% during the window
            After the window, change takes full effect
Log:        "[node]: Deprecation window open (15 ticks). Downstream teams notified."
```

If the player performs the same action on a node with only `informal` edges, no deprecation window exists — the change hits immediately and at full cascade risk.

This makes the player *feel* the difference between contracted and uncontracted edges in a concrete, mechanical way.

---

## EP Cost for Contract Violations

Performing certain actions that bypass contract norms costs Exception Points:

| Action | EP Cost | Condition |
|---|---|---|
| Deploy to node with informal cross-boundary edges during Pressure Phase | 10 EP | Pressure Phase only |
| Rollback without deprecation window | 8 EP | If outgoing edges are contracted |
| Emergency rollback during active P1 (appropriate exception) | 2 EP | Always discounted for emergencies |
| Patch that introduces a breaking change on SLA-bound edge | 20 EP + P1 forced | Intentional violation |
