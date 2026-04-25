# 04 — Tension & Cascade System

## Tension

Every node has a `tension` value between `0` and `100`.

Tension is the core health signal. It represents the accumulating stress on a service — rising error rates, latency degradation, resource pressure, team communication breakdown. It maps directly to the "war risk" of the geopolitical metaphor.

### Tension Thresholds

| Range | Status | Incident Severity | Uptime Impact |
|---|---|---|---|
| 0–41 | `nominal` | none | recovering |
| 42–67 | `degraded` | P3 | -0.06/tick |
| 68–87 | `critical` | P2 | -0.25/tick |
| 88–100 | `down` | P1 | -1.20/tick |

---

## Tension Drift Formula

Each tick, tension is updated per node:

```
tension += baseDrift + neighborPressure + phaseMod + shieldMod + scaleMod + drainMod
tension = clamp(tension, 0, 100)
```

### Components

#### `baseDrift`
```
baseDrift = (random() - 0.42) × 2.0 × (1 + node.risk)
```
- Biased slightly positive (0.42 vs 0.5) — tension trends upward without intervention
- Higher `risk` nodes drift faster
- External nodes: `baseDrift × 1.4`

#### `neighborPressure`
Cascade from upstream dependencies (nodes that feed INTO this node):

```
neighborPressure = sum(upstreamNodes) of:
  if upstream.status === 'down'     → +3.0
  if upstream.status === 'critical' → +1.0
  if upstream.status === 'degraded' → +0.3
  else                              → 0

neighborPressure × edgeCascadeModifier × contractProtectionFactor
```

**Edge cascade modifiers:**
```
edge.type === 'critical'  → × 1.8
edge.type === 'http'      → × 1.0
edge.type === 'async'     → × 0.4
```

**Contract protection factors:**
```
edge.contract === 'informal'    → × 1.0  (no protection)
edge.contract === 'contracted'  → × 0.6  (40% cascade reduction)
edge.contract === 'sla-bound'   → × 0.2  (80% cascade reduction)
```

#### `phaseMod`
```
phase === 'peacetime'  → × 0.4
phase === 'pressure'   → × 2.0
phase === 'reckoning'  → × 0.0  (frozen)
```

#### `shieldMod`
```
node.shielded === true  → -2.5 per tick (overrides drift)
```

#### `scaleMod`
```
node.scaledTtl > 0  → -0.8 per tick
```

#### `drainMod`
```
node.drainTtl > 0  → -1.2 per tick
```

---

## Coverage Effect on Tension

Nodes with test coverage have a modified tension system:

```
if node.covered:
  baseDrift × 0.7          (30% slower tension accumulation)
  incident severity capped at P2 (never auto-P1 from tension alone)
  CAUSE field populated on incident cards (not UNKNOWN)
```

Nodes **without** coverage:
```
incident cards show:  CAUSE: UNKNOWN
player must INSPECT before targeted tools work
INSPECT cost on uncovered node: 10 Ops Points (vs 5 standard)
```

---

## Cascade Rules

### Upstream Cascade
When a node enters `down`:
1. Calculate all downstream nodes (nodes this one feeds INTO)
2. Apply immediate tension spike: `+15` to each direct downstream
3. Apply `+8` to all second-degree downstream nodes
4. Log cascade chain in event log

### The Cascade Chain Log Format
```
[CRIT] ORDER SERVICE: DOWN
[CRIT] CASCADE → PAYMENT SVC: +15 tension (order→payment: critical edge)
[CRIT] CASCADE → BFF-WEB: +8 tension (order→bff-web: second degree)
[WARN] CASCADE → WEB CLIENT: +3 tension (bff-web→web: third degree)
```

### Cascade Termination
Cascade pressure stops propagating when:
- An SLA-Bound contract edge is crossed (80% absorption)
- A shielded node is reached (circuit breaker absorbs cascade)
- Tension would be < 1 at that node's current level

### Blast Radius Visualization
When a node enters `down`, the canvas should briefly highlight the cascade path:
- Affected edges flash red for 2 seconds
- Affected downstream nodes pulse red for 2 seconds
- Cascade chain is logged in full

---

## Incident Spawning

### Spawn Triggers

| Trigger | Condition | Severity |
|---|---|---|
| Status transition → `degraded` | tension crosses 42 | P3 |
| Status transition → `critical` | tension crosses 68 | P2 |
| Status transition → `down` | tension crosses 88 | P1 |
| Organic spawn (random) | node not `nominal`, Pressure Phase | matches status severity |
| Contract violation | breaking change without deprecation window | P1 (forced) |
| Hidden dependency discovered via incident | any | P2 (forced) |

### Severity Cap with Coverage
```
if node.covered AND trigger === 'status-transition':
  severity = max(P2, calculated_severity)
  // a covered node can never auto-escalate to P1 from tension alone
```

### Incident Card Schema

```typescript
interface Incident {
  id: string
  nodeId: string
  nodeName: string
  nodeType: NodeType
  nodeGroup: string
  sev: 'p1' | 'p2' | 'p3'
  title: string
  detail: string          // UNKNOWN if node uncovered
  cause: string           // UNKNOWN if node uncovered
  covered: boolean        // whether node had coverage at incident spawn
  ttl: number             // ticks remaining before auto-resolve
  maxTtl: number
  spawnTick: number
  resolvedBy?: string     // tool used, or 'auto', or 'cascade-resolved'
  mttr?: number           // ticks from spawn to resolve (for DORA)
}
```

### Auto-Resolve TTL by Severity

| Severity | Base TTL (ticks) | With runbook filed | Without coverage |
|---|---|---|---|
| P3 | 120 | 90 | 150 |
| P2 | 80 | 55 | 110 |
| P1 | 45 | 30 | 65 |

P1s that auto-resolve (not player-resolved) still count against MTTR and RT scoring.

---

## Incident Template Pools

Each node type has a pool of incident templates. Templates are selected randomly from the pool matching the spawned severity. Covered nodes see the full `detail` field; uncovered nodes see `CAUSE: UNKNOWN` and a generic detail.

### `gateway` pool
```
p1: GATEWAY RATE LIMIT HIT — 429 storm, downstream flood, traffic spike
p1: AUTH TOKEN VALIDATION FAIL — JWT verification down, all 401s
p2: WAF RULE FALSE POSITIVE — legitimate traffic blocked
p2: CDN CACHE POISONING — stale cache serving wrong content to 30% of users
p3: ORIGIN HEALTH CHECK FAILING — intermittent 504s from origin
```

### `service` pool
```
p1: SERVICE CRASH LOOP — OOM kill, pod restart cycle
p1: DATABASE POOL EXHAUSTED — connections at 100%, query queue building
p2: CIRCUIT BREAKER OPEN — downstream failing, requests short-circuiting
p2: HIGH ERROR RATE — 5xx rate >5%, deployment regression suspected
p2: MEMORY LEAK DETECTED — heap growing, approaching OOM threshold
p3: SLOW QUERY DETECTED — P99 latency >2s, missing index on hot path
p3: DEPLOYMENT DRIFT — config divergence between replicas
```

### `lambda` pool
```
p2: COLD START STORM — concurrency spike, P99 latency >8s
p2: FUNCTION TIMEOUT — hitting 29s limit, async tasks incomplete
p2: DLQ BACKLOG CRITICAL — dead letter queue depth 50k+
p3: MEMORY LIMIT HIT — OOM on large payloads
p3: PROVISIONED CONCURRENCY EXHAUSTED — burst limit reached
```

### `db` pool
```
p1: PRIMARY FAILOVER — RDS primary unreachable, automatic failover initiated
p1: REPLICATION LAG CRITICAL — read replica >45s behind, stale reads
p2: CACHE EVICTION STORM — Redis hit rate <30%, cold cache at 10× QPS
p2: DISK USAGE CRITICAL — storage >90%, auto-scaling not triggered
p3: SLOW QUERY STORM — table scan on unindexed column
```

### `queue` pool
```
p2: QUEUE DEPTH CRITICAL — SQS depth 500k+, consumer lag growing
p2: CONSUMER GROUP LAG — processing delay >15min
p3: POISON PILL MESSAGE — malformed event blocking queue processing
```

### `external` pool
```
p1: EXTERNAL DEPENDENCY DOWN — third-party API returning 503
p2: WEBHOOK DELIVERY FAILURE — callbacks failing, event confirmation lost
p2: API RATE LIMIT REACHED — throttling active on external SaaS
p3: ELEVATED EXTERNAL LATENCY — P99 >3s on third-party endpoint
```

### `client` pool
```
p2: CLIENT RENDER FAILURE — hydration mismatch, RSC boundary error
p2: WEBSOCKET DISCONNECT — real-time connection pool exhausted
p3: BUNDLE SIZE SPIKE — JS bundle >2MB, Core Web Vitals degrading
p3: AUTH TOKEN EXPIRY — session refresh failing, forced logouts
```

### `bff` pool
```
p2: RSC STREAMING TIMEOUT — server component streaming stalled
p2: GRAPHQL N+1 DETECTED — DataLoader bypass, 400+ queries per request
p3: TRPC TYPE MISMATCH — schema drift between client and server
p3: RESPONSE PAYLOAD BLOAT — response size >1MB, mobile clients timing out
```
