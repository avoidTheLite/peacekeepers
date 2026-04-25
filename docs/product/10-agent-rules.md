# 10 — Agent Implementation Rules

> This document defines constraints, conventions, and implementation rules for AI coding agents working on the Peacekeepers codebase.  
> **Read this document before writing any code.**

---

## Project Structure

```
peacekeepers/
├── README.md                    ← this GDD index
├── docs/                        ← all GDD documents
├── src/
│   ├── main.ts                  ← entry point
│   ├── game/
│   │   ├── state.ts             ← all mutable game state (single source of truth)
│   │   ├── tick.ts              ← tick engine and phase management
│   │   ├── tension.ts           ← tension drift and cascade logic
│   │   ├── incidents.ts         ← incident spawning and resolution
│   │   ├── contracts.ts         ← contract health and violation logic
│   │   ├── coverage.ts          ← coverage investment logic
│   │   ├── governance.ts        ← RT ledger, EP budget, tier logic
│   │   ├── fiscal.ts            ← quarterly cycle and DORA calculations
│   │   └── tools.ts             ← all player tool action handlers
│   ├── data/
│   │   ├── topology.ts          ← NODES_DEF, EDGES_DEF (static definitions)
│   │   ├── incidents.ts         ← INC_TEMPLATES per node type
│   │   └── constants.ts         ← all magic numbers, thresholds, costs
│   ├── render/
│   │   ├── canvas.ts            ← main canvas render loop
│   │   ├── nodes.ts             ← node shape drawing functions
│   │   ├── edges.ts             ← edge and packet drawing
│   │   ├── layers.ts            ← layer labels and group boundaries
│   │   └── ui.ts                ← right panel DOM updates
│   └── types/
│       └── index.ts             ← all TypeScript interfaces and types
├── tests/
│   ├── tension.test.ts
│   ├── cascade.test.ts
│   ├── governance.test.ts
│   └── fiscal.test.ts
└── package.json
```

---

## Coding Conventions

### TypeScript First
- All files must be `.ts` or `.tsx`
- No `any` types. No implicit `any`. Use `unknown` + type guard where necessary.
- All game state interfaces must be defined in `src/types/index.ts`

### No Magic Numbers
All thresholds, costs, durations, and multipliers must be defined as named constants in `src/data/constants.ts`. Agents must never hardcode numeric values in logic files.

```typescript
// ✗ WRONG
if (node.tension >= 88) { ... }

// ✓ CORRECT
import { TENSION_DOWN_THRESHOLD } from '../data/constants'
if (node.tension >= TENSION_DOWN_THRESHOLD) { ... }
```

### State Mutation Rules
- All game state lives in `src/game/state.ts`
- State is a single mutable object — `GameState`
- All mutations must go through functions in the relevant module (tension.ts, governance.ts, etc.)
- Never mutate state directly from render files
- Never mutate state from the topology/constants data files

### Render Separation
- Canvas rendering (`render/`) must ONLY read from state — never mutate
- DOM updates in `render/ui.ts` must ONLY read from state — never mutate
- All game logic is in `game/` — no rendering code there

### Tick Engine
- The tick engine in `tick.ts` orchestrates module calls in a defined order
- Tick order must be respected — do not reorder without updating this doc

```typescript
// TICK ORDER (do not reorder)
1. updatePhase()           // phase transitions
2. updateTension()         // drift all nodes
3. processCascades()       // cascade pressure propagation
4. spawnIncidents()        // incident generation
5. tickIncidents()         // TTL decay, auto-resolve
6. tickPackets()           // traffic animation state
7. updateGovernance()      // passive RT gains
8. checkQuarterEnd()       // fiscal cycle trigger
9. checkGameOver()         // lose condition check
```

---

## Types Reference

```typescript
// src/types/index.ts

type NodeStatus = 'nominal' | 'degraded' | 'critical' | 'down'
type IncidentSeverity = 'p1' | 'p2' | 'p3'
type EdgeType = 'http' | 'async' | 'critical'
type ContractState = 'informal' | 'contracted' | 'sla-bound'
type NodeType = 'client' | 'gateway' | 'bff' | 'service' | 'lambda' | 'db' | 'queue' | 'external'
type Phase = 'peacetime' | 'pressure' | 'reckoning'
type RTTier = 0 | 1 | 2 | 3

interface NodeDef {
  id: string
  label: string
  sub: string
  type: NodeType
  layer: string
  x: number        // 0–1 fraction of canvas width
  risk: number     // 0–1 base risk multiplier
  group: string
  noTools?: boolean  // true for external nodes
}

interface NodeState {
  id: string
  tension: number           // 0–100
  uptime: number            // 0–99.99
  status: NodeStatus
  covered: boolean          // integration test coverage
  chaosTestDone: boolean    // chaos experiment completed
  runbookFiled: boolean     // runbook exists
  runbookStale: boolean     // runbook not refreshed in 2 quarters
  shielded: boolean         // circuit breaker active
  shieldTtl: number
  scaledTtl: number
  drainTtl: number
  incidents: string[]       // incident IDs active on this node
  lastActivityTick: number  // for runbook staleness tracking
}

interface EdgeDef {
  from: string
  to: string
  type: EdgeType
}

interface EdgeState {
  from: string
  to: string
  contract: ContractState
  hidden: boolean           // undocumented external edges start hidden
  fallbackConfigured: boolean
  isCrossBoundary: boolean
  deprecationWindowTtl: number  // > 0 when window is open
}

interface Incident {
  id: string
  nodeId: string
  nodeName: string
  nodeType: NodeType
  nodeGroup: string
  sev: IncidentSeverity
  title: string
  detail: string
  cause: string
  covered: boolean
  ttl: number
  maxTtl: number
  spawnTick: number
  firstActionTick?: number    // for LTFC / MTTR tracking
  resolvedTick?: number
  resolvedBy?: string
  mttr?: number
}

interface GroupState {
  id: string
  label: string
  rt: number               // cumulative Reliability Token balance
  tier: RTTier
  ep: number               // current Exception Points
  epMax: number            // tier-based EP max
  deploySlots: number      // remaining deploy slots this quarter
  deploySlotMax: number
  // DORA tracking (reset each quarter)
  quarterDeployCount: number
  quarterIncidents: Incident[]
  quarterP1Count: number
  quarterChangeFailures: number
  quarterMttrSum: number
  quarterMttrCount: number
}

interface QuarterReport {
  quarter: number
  groupId: string
  sloAverage: number
  errorBudgetUsed: number
  doraDeployFreq: number
  doraLeadTime: number
  doraChangeFailRate: number
  doraMttrP1: number
  doraMttrP2: number
  doraMttrP3: number
  rtDelta: number
  rtFinal: number
  tierChange: [RTTier, RTTier]   // [from, to]
  budgetMultiplier: number
  coverageTokensNext: number
  deploySlotsNext: number
  epNext: number
  churnEvent: string | null       // node ID if churned, null if not
  atRisk: string[]               // list of warning strings
}

interface GameState {
  tick: number
  session: number              // session ticks elapsed
  quarter: number
  phase: Phase
  phaseTick: number            // ticks elapsed in current phase
  
  globalSlo: number
  errorBudget: number          // 0–100
  customerRetentionScore: number
  
  opsPoints: number
  coverageTokens: number
  
  nodes: Record<string, NodeState>
  edges: Record<string, EdgeState>   // key: `${from}-${to}`
  incidents: Record<string, Incident>
  groups: Record<string, GroupState>
  
  packets: Packet[]
  
  quarterReports: QuarterReport[]
  sessionScore: number
  
  dead: boolean
  deadReason?: string
  
  speed: number                // 1 | 2 | 4 | 8
  selectedTool: string | null
  hoveredNodeId: string | null
  selectedNodeId: string | null
}

interface Packet {
  id: string
  fromId: string
  toId: string
  t: number        // 0–1 animation progress
  stressed: boolean
  edgeType: EdgeType
}
```

---

## Constants Reference (partial — extend as needed)

```typescript
// src/data/constants.ts

// Tension thresholds
export const TENSION_DEGRADED_THRESHOLD = 42
export const TENSION_CRITICAL_THRESHOLD = 68
export const TENSION_DOWN_THRESHOLD     = 88

// Phase duration (in ticks, at 1× speed = 1 tick/second)
export const QUARTER_TICKS     = 900
export const PEACETIME_RATIO   = 0.60
export const PRESSURE_RATIO    = 0.35
export const RECKONING_RATIO   = 0.05

// Tension drift
export const DRIFT_BIAS        = 0.42   // < 0.5 = upward bias
export const DRIFT_SCALE       = 2.0
export const DRIFT_EXTERNAL    = 1.4    // multiplier for external nodes
export const PHASE_PEACETIME   = 0.4
export const PHASE_PRESSURE    = 2.0

// Cascade modifiers
export const CASCADE_EDGE_CRITICAL = 1.8
export const CASCADE_EDGE_HTTP     = 1.0
export const CASCADE_EDGE_ASYNC    = 0.4

export const CASCADE_CONTRACT_INFORMAL    = 1.0
export const CASCADE_CONTRACT_CONTRACTED  = 0.6
export const CASCADE_CONTRACT_SLA_BOUND   = 0.2
export const CASCADE_CONTRACT_NO_FALLBACK = 1.5  // external, no fallback

// Cascade spikes on DOWN transition
export const CASCADE_DOWN_DIRECT  = 15
export const CASCADE_DOWN_SECOND  = 8
export const CASCADE_DOWN_THIRD   = 3

// Uptime decay rates per tick
export const UPTIME_DECAY_DEGRADED = -0.06
export const UPTIME_DECAY_CRITICAL = -0.25
export const UPTIME_DECAY_DOWN     = -1.20
export const UPTIME_RECOVERY       = 0.08

// Coverage effects
export const COVERAGE_DRIFT_MULTIPLIER = 0.70
export const COVERAGE_CHAOS_DRIFT      = 0.65  // full coverage = 35% slower

// Tool costs (Ops Points)
export const COST_RESTART    = 15
export const COST_ROLLBACK   = 30
export const COST_SCALE_UP   = 25
export const COST_CIRCUIT    = 40
export const COST_PATCH      = 20
export const COST_DRAIN      = 10
export const COST_INSPECT    = 5
export const COST_INSPECT_UNCOVERED = 10
export const COST_FORMALIZE  = 20
export const COST_SLA_BIND   = 40
export const COST_DOC_EXT    = 10
export const COST_ADD_FALLBACK = 30
export const COST_RUNBOOK    = 15

// Tool tension effects
export const TOOL_RESTART_TENSION    = -25
export const TOOL_ROLLBACK_TENSION   = -40
export const TOOL_SCALE_TENSION      = -15
export const TOOL_CIRCUIT_TENSION    = -35
export const TOOL_PATCH_TENSION      = -20
export const TOOL_DRAIN_TENSION      = -10

// Tool TTLs
export const TTL_SHIELD = 50
export const TTL_SCALE  = 60
export const TTL_DRAIN  = 40

// Runbook discount
export const RUNBOOK_TOOL_DISCOUNT = 0.70   // × 0.70 on tool costs

// Incident TTLs
export const INC_TTL_P1 = 45
export const INC_TTL_P2 = 80
export const INC_TTL_P3 = 120
export const INC_TTL_P1_RUNBOOK = 30
export const INC_TTL_P2_RUNBOOK = 55
export const INC_TTL_P3_RUNBOOK = 90

// RT values
export const RT_QUARTER_SLO_ELITE    = 50
export const RT_QUARTER_SLO_HIGH     = 15
export const RT_NODE_COVERED         = 1
export const RT_NODE_FULL_COVERAGE   = 3
export const RT_NODE_RUNBOOK_ACTIVE  = 2
export const RT_CHAOS_TEST           = 8
export const RT_FORMALIZE_CONTRACT   = 5
export const RT_SLA_BIND             = 10
export const RT_SLA_BIND_CROSS       = 5   // bonus for cross-boundary
export const RT_DOC_EXTERNAL         = 3
export const RT_FALLBACK_CONFIGURED  = 8
export const RT_P3_RESOLVED_FAST     = 2
export const RT_P2_RESOLVED_FAST     = 5
export const RT_P1_RESOLVED_FAST     = 10
export const RT_P1_PLAYER_RESOLVED   = 5   // bonus
export const RT_ZERO_P1_QUARTER      = 20
export const RT_RUNBOOK_REFRESH      = 3
export const RT_EP_BORROW_CLEAN      = 5

export const RT_LOSS_P1             = -20
export const RT_LOSS_CONTRACT_BREAK = -35
export const RT_LOSS_SLO_BREACH     = -30
export const RT_LOSS_CFR_HIGH       = -20
export const RT_LOSS_MTTR_MISSED    = -10
export const RT_LOSS_HIDDEN_DEP     = -25
export const RT_LOSS_SLA_BREACH     = -15
export const RT_LOSS_BAD_WINDOW     = -15
export const RT_LOSS_STALE_RUNBOOK  = -5
export const RT_LOSS_EP_OVERRUN     = -10
export const RT_LOSS_SPONSORED_P1   = -10

// RT tier thresholds
export const RT_TIER_0_MAX = -1
export const RT_TIER_1_MAX = 49
export const RT_TIER_2_MAX = 99
// Tier 3: 100+

// EP budgets by tier
export const EP_TIER_0 = 0
export const EP_TIER_1 = 20
export const EP_TIER_2 = 50
export const EP_TIER_3 = 100

// EP costs
export const EP_COST_OFF_HOURS         = 10
export const EP_COST_SKIP_DEPRECATION  = 8
export const EP_COST_EMERGENCY         = 2
export const EP_COST_RAPID_REDEPLOY    = 8
export const EP_COST_NO_RUNBOOK        = 5
export const EP_COST_NO_CONSUMER_NOTIF = 12
export const EP_COST_OVERRIDE_CIRCUIT  = 15

// DORA targets
export const DORA_DEPLOY_ELITE  = 20
export const DORA_DEPLOY_HIGH   = 10
export const DORA_DEPLOY_LOW    = 5
export const DORA_LTFC_ELITE    = 5
export const DORA_LTFC_HIGH     = 15
export const DORA_LTFC_LOW      = 30
export const DORA_CFR_ELITE     = 0.05
export const DORA_CFR_HIGH      = 0.10
export const DORA_CFR_LOW       = 0.15
export const DORA_MTTR_P1       = 15
export const DORA_MTTR_P2       = 30
export const DORA_MTTR_P3       = 60

// SLO → CRS mapping
export const SLO_CRS = [
  { min: 99.9,  crs: 100 },
  { min: 99.5,  crs: 90  },
  { min: 99.0,  crs: 75  },
  { min: 98.5,  crs: 55  },
  { min: 98.0,  crs: 30  },
  { min: 0,     crs: 0   },
]
```

---

## Testing Requirements

All logic modules must have corresponding tests. Minimum coverage targets:

| Module | Target |
|---|---|
| `tension.ts` | 90% — drift formula, cascade, phase modifiers |
| `governance.ts` | 95% — RT earn/lose, tier assignment, EP budget |
| `fiscal.ts` | 90% — budget formula, DORA calculation, CRS |
| `contracts.ts` | 85% — violation triggers, cascade modifiers |
| `coverage.ts` | 85% — coverage effects, staleness |

### Key Test Cases (must exist)

```typescript
// tension.test.ts
describe('cascade pressure')
  it('down node adds +15 to direct downstream')
  it('down node adds +8 to second-degree downstream')
  it('sla-bound contract reduces cascade by 80%')
  it('informal critical edge multiplies cascade by 1.8')
  it('external node with no fallback amplifies cascade 1.5×')
  it('shielded node absorbs cascade and blocks propagation')

// governance.test.ts
describe('RT tier assignment')
  it('assigns Tier 0 when RT < 0')
  it('assigns Tier 3 when RT >= 100')
  it('Tier 0 blocks CIRCUIT BREAKER tool')
  it('Tier 3 unlocks unlimited deploy slots')

describe('EP budget')
  it('EP resets to tier allocation at quarter start')
  it('off-hours deploy costs 10 EP')
  it('emergency action costs 2 EP')
  it('EP overrun triggers RT loss and forced incident')

// fiscal.test.ts
describe('budget formula')
  it('SLO 99.7% + elite DORA → budget multiplier > 1.0')
  it('SLO 98.8% → CRS 55% → churn event fires')
  it('change failure rate > 15% applies -15% DORA modifier')
  it('three consecutive churn events triggers PLATFORM ABANDONED')
```

---

## Agent Task Conventions

When picking up a task, the agent must:

1. Read the relevant GDD doc(s) before writing any code
2. Identify all constants needed — add to `constants.ts` before implementing logic
3. Define or extend types in `types/index.ts` before use
4. Write the logic module
5. Write tests for the module
6. Update `state.ts` if new state fields are required
7. Wire into tick order in `tick.ts` if a new per-tick update is needed
8. Update `render/` files last — rendering is always the final step

### Branch Naming
```
feature/tension-system
feature/contract-system
feature/coverage-system
feature/governance-rt
feature/fiscal-cycle
feature/render-contracts
feature/render-coverage
feature/ui-dora-gauges
feature/ui-report-card
```

### Commit Message Format
```
[module] description of change

Examples:
[tension] add cascade pressure from upstream DOWN nodes
[governance] implement EP borrowing cross-team mechanic
[fiscal] wire DORA change failure rate into budget formula
[render] show contract state badges on edges
[test] coverage for cascade sla-bound absorption
```

---

## What Agents Must NOT Do

- Do not invent new game mechanics not described in this GDD
- Do not change constants values without updating this doc
- Do not add node definitions not in `02-topology.md`
- Do not skip writing tests for logic modules
- Do not mutate state from render modules
- Do not hardcode text strings — use a constants/strings file
- Do not change the tick order without documenting it here
- Do not ship a feature without a corresponding GDD reference in the PR description
