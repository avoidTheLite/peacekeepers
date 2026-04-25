# 09 — UI Specification

## Layout Overview

```
┌─────────────────────────────────────────────────────────────────┐
│  HEADER BAR (52px)                                              │
│  Logo | Global SLO | Error Budget | Active P1s | Session Time  │
│  Phase Indicator | Speed Controls                               │
├────────────────────────────────────────┬────────────────────────┤
│                                        │  RIGHT PANEL (360px)   │
│  MAP CANVAS                            │                        │
│  (topology visualization)             │  Resources block        │
│                                        │  SLO Donut + Budget bar│
│  Layer labels (left edge)              │  Alert banner          │
│  Group boundary boxes                  │  Active Incidents list │
│  Node shapes + tension arcs            │  Operations Log        │
│  Edge lines + packets                  │  Node Detail (select)  │
│  Legend (top-left)                     │  Group RT Panel        │
│  Toolbar (bottom-center)               │  DORA gauges           │
│  Tooltip (hover)                       │                        │
└────────────────────────────────────────┴────────────────────────┘
```

---

## Header Bar

### Left: Logo
```
PEACEKEEPERS  //  SRO v2.0
```

### Center: Global Metrics
Five metric chips, left to right:

| Chip | Value | Color Logic |
|---|---|---|
| GLOBAL SLO | `XX.X%` | green ≥ 99.5, yellow 99.0–99.4, red < 99.0 |
| ERROR BUDGET | `XX%` | green > 50%, yellow 20–50%, red < 20%, blink < 10% |
| ACTIVE P1s | `N` | green = 0, red > 0 + blink |
| SERVICES UP | `N/24` | green = 24/24, yellow < 24, red < 20 |
| SESSION | `MM:SS` | neutral |

### Center-Right: Phase Indicator
```
● PEACETIME PHASE  [████████░░░░░░░░  53%]
```
Shows current phase, phase progress bar, ticks remaining in phase.

### Right: Speed Controls
```
[1×]  [2×]  [4×]  [DEMO]
```

---

## Map Canvas

### Layer Labels
- Rendered as semi-transparent horizontal bands
- Label text: `IBM Plex Mono`, 9px, `letter-spacing: 2px`
- Color: `rgba(59,158,255,0.18)`
- Bands alternate slightly in background fill for readability

### Group Boundary Boxes
- Dashed rectangle around each group's nodes
- Color: `rgba(59,158,255,0.07)` for nominal groups
- Color: `rgba(255,122,47,0.15)` for groups with any non-nominal node
- Label: group name in top-left corner of box, 7px monospace

### Node Rendering Rules

#### Shape by Type
```
client:   hexagon
gateway:  diamond (rotated square)
bff:      hexagon
service:  circle
lambda:   upward triangle
db:       rounded rectangle
queue:    rectangle
external: rectangle (slightly wider)
```

#### Node State Colors

The node's `strokeColor` and `fillColor` are derived from status, not type, during gameplay:
```
nominal:  strokeColor = type color at 50% opacity
          fillColor   = type color at 7% opacity
degraded: strokeColor = yellow (#f5c518) at 70% opacity
          fillColor   = yellow at 10%
critical: strokeColor = orange (#ff7a2f) at 80%
          fillColor   = orange at 14%
down:     strokeColor = red (#ff3b5c) at 100% + glow
          fillColor   = red at 20%
```

Type color is still used for:
- The legend
- The tooltip header
- The type badge in the right panel

#### Tension Arc
- Thin arc (2px) drawn around the outer edge of the node
- Arc length = `tension / 100` × full circle
- Color:
  ```
  tension < 30: rgba(59,158,255,0.3)   — blue (nominal)
  tension 30–50: rgba(245,197,24,0.5)  — yellow (watch)
  tension 50–75: rgba(255,122,47,0.7)  — orange (alert)
  tension > 75: rgba(255,59,92,0.9)    — red (critical)
  ```

#### Coverage Rings
- Full Coverage: green dashed ring, 1px, `strokeDashArray: [3,4]`
- Covered only: subtle blue dotted ring
- No coverage: no ring (absence is the signal)

#### Incident Badge
- Small circle, top-right of node
- Background: `#ff3b5c`
- Number of active incidents
- Glow + pulse animation if P1 active

#### Contract Edge Indicators
Edges are styled based on contract state:
```
informal:    dashed, dim color (rgba at 0.1)
contracted:  solid, medium color (rgba at 0.2), small [C] badge at midpoint
sla-bound:   solid, bright, (rgba at 0.35), [SLA] badge at midpoint, subtle green tint
```

Cross-boundary edges have a distinct dash pattern even when solid:
```
cross-boundary informal:   long-dash
cross-boundary contracted: dot-dash
cross-boundary sla-bound:  solid (same as normal sla-bound)
```

#### Hidden Edge Rendering
Hidden edges (undocumented externals) are NOT rendered at all until discovered.
After discovery: render as normal edge in discovered state.

#### Traffic Packets
- Small circles (r=2) traveling along edges
- Color: blue (nominal traffic) / orange (stressed traffic)
- Spawn rate: 1 per 8 ticks on active edges
- Animation: linear lerp from source to destination over ~25 frames

### Tooltip

Shown on node hover. Positioned to avoid canvas edge.

```
┌─────────────────────────────┐
│ NODE NAME        [TYPE]     │
│ Sub-label                   │
│─────────────────────────────│
│ STATUS      NOMINAL         │
│ TENSION     34/100          │
│ UPTIME      99.71%          │
│ INCIDENTS   0               │
│ COVERAGE    ✓ + Runbook     │
│ DEPENDS ON  auth, redis      │
│ CONTRACT    2 formal / 3    │
│─────────────────────────────│
│ TOOL ACTIVE: click to apply │
└─────────────────────────────┘
```

### Toolbar

Fixed to bottom-center of canvas. Semi-transparent background.

Two rows of tools:
- Row 1: Investment tools (COVER NODE, FORMALIZE, SLA-BIND, DOCUMENT EXT, ADD FALLBACK, FILE RUNBOOK)
- Row 2: SRE tools (RESTART, ROLLBACK, SCALE UP, CIRCUIT BRK, HOT PATCH, DRAIN, INSPECT)

Each tool button shows:
- Icon (emoji or SVG)
- Name
- Cost
- Disabled state if insufficient resources or tier restriction

---

## Right Panel

### Resources Block (top)
Three metrics in a row:
```
OPS POINTS  |  COVERAGE TOKENS  |  DEPLOY SLOTS
```

### SLO Block
- Donut chart showing global SLO percentage
- Error budget progress bar below

### Phase Countdown
- Current phase name
- Progress bar
- Ticks remaining

### Alert Banner
- Shown only when any node is `critical` or `down`
- Pulsing red: `⚠ CRITICAL INCIDENT — SLO DEGRADING`

### Active Incidents List

Sorted: P1 first, then P2, then P3. Within severity: by TTL ascending (most urgent first).

Each incident card:
```
● [P1]  ORDER SERVICE — SERVICE CRASH LOOP
        P1 · INC-0042 · service · CORE GROUP
        ████████████░░░  TTL: 12s  ← red if < 10s
```

Clicking an incident card:
- Selects the node on the canvas
- Opens Node Detail panel

### Operations Log

Scrolling log of all events. Colors:
```
ok:   green  — resolutions, investments, improvements
warn: yellow — degradations, approaching thresholds
crit: red    — P1s, cascades, violations, game over warnings
info: grey   — system messages, phase transitions
dim:  dark   — inspect results, verbose state info
```

### Node Detail Panel

Shown when a node is selected (click on canvas or incident).

```
NODE NAME                    [TYPE BADGE]
node.sub · group.label

┌──────────┬──────────┐
│ STATUS   │ UPTIME   │
│ CRITICAL │ 97.4%    │
├──────────┼──────────┤
│ TENSION  │ INCIDENTS│
│ 74/100   │ 2        │
└──────────┴──────────┘

COVERAGE: ✓ Covered  ✓ Runbook  ✗ Chaos

CONTRACTS: [3 outgoing]
  → payment   CRITICAL   [INFORMAL]  ← !!
  → pg        http       [CONTRACTED]
  → redis     http       [SLA-BOUND]

[RESTART] [ROLLBACK] [SCALE UP] [CIRCUIT BRK]
[PATCH]   [DRAIN]    [INSPECT]
[COVER]   [CHAOS]    [RUNBOOK]
```

Buttons are disabled if:
- Insufficient Ops Points
- Tier restriction applies
- Node is external (most tools blocked)

### Group RT Panel (collapsible)

Shows each group's RT tier badge, current RT, EP bar, and top AT RISK item.

### DORA Gauges (collapsible)

Four horizontal bar gauges for the current quarter, per selected group:
```
DEPLOY FREQUENCY   ████████░░  14  [HIGH ↑]
LEAD TIME          ████░░░░░░   9t [HIGH ↑]
CHANGE FAIL RATE   ██░░░░░░░░  11% [MED  →]
MTTR P1            ████████░░  18t [MED  ↓ behind target]
```

---

## Quarter End Modal

Full-screen overlay. Displays quarterly report card for all groups.
Tabs per group. Auto-selects the group with worst performance first.

Dismiss button: "BEGIN Q[N+1]" — starts next quarter Peacetime Phase.

---

## Game Over Screen

```
[Full-screen dark overlay]

SLA BREACHED           ← large, red, Syne font
  or
SYSTEM COLLAPSE
  or
PLATFORM ABANDONED
  or
DEFUNDED

[Subtitle]: cause description

SESSION STATS:
  Quarters: N | Best SLO: X% | P1s: N | Score: N

[REINITIALIZE SYSTEM]  ← button
```

---

## Color Tokens (CSS Variables)

```css
--bg:          #07090d
--surface:     #0c1017
--surface2:    #111827
--border:      #1c2535
--border-hi:   #243044
--text:        #7a92b0
--text-hi:     #b8cfe8
--text-lo:     #2e4055
--accent:      #3b9eff
--accent-dim:  rgba(59,158,255,0.12)
--green:       #22d98a
--green-dim:   rgba(34,217,138,0.1)
--yellow:      #f5c518
--orange:      #ff7a2f
--red:         #ff3b5c
--red-dim:     rgba(255,59,92,0.12)
--purple:      #a78bfa
--teal:        #2dd4bf

/* Node type colors */
--col-client:   #3b9eff
--col-gateway:  #a78bfa
--col-bff:      #2dd4bf
--col-service:  #22d98a
--col-lambda:   #f5c518
--col-db:       #ff7a2f
--col-queue:    #f472b6
--col-external: #6b7280
```

## Typography

```
Display / Headers:  Syne 700/800 — game title, node names, game over
Monospace data:     IBM Plex Mono 300/400/500/600 — metrics, logs, code-like labels
Body / UI:          DM Sans 300/400/500/600/700 — panel labels, descriptions
```
