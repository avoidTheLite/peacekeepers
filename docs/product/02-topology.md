# 02 — System Topology

## Overview

The game board represents a real-world microservice architecture. Nodes are services. Edges are communication paths. Layers represent architectural tiers. Groups represent team ownership boundaries.

The topology is **fixed per session** but **states are dynamic**. Node positions do not change. Node health, tension, coverage, and contract state all change continuously.

---

## Layers

Layers are horizontal bands rendered top-to-bottom on the canvas. Each layer has a label and a y-position fraction.

| Layer Key | Label | Y Fraction | Description |
|---|---|---|---|
| `CLIENT` | CLIENT LAYER | 0.08 | User-facing React applications |
| `GATEWAY` | GATEWAY LAYER | 0.22 | Ingress, auth, CDN, WAF |
| `BFF` | BFF / RSC LAYER | 0.36 | Backend-for-frontend, server components, GraphQL |
| `CORE` | CORE SERVICES | 0.52 | Primary microservices |
| `LAMBDA` | LAMBDA WORKERS | 0.67 | Async function workers, grouped by function domain |
| `DATA` | DATA LAYER | 0.82 | Databases, caches, queues, blob storage |
| `EXTERNAL` | EXTERNAL / SAAS | 0.93 | Third-party APIs not owned by the team |

---

## Node Types

Each node has a `type` that determines:
- Visual shape on the canvas
- Default risk multiplier
- Available tool actions
- Incident template pool
- Cascade behavior

| Type | Shape | Color Token | Default Risk | Notes |
|---|---|---|---|---|
| `client` | hexagon | `--col-client` `#3b9eff` | 0.15 | React Web, RN, Admin. High blast radius upward. |
| `gateway` | diamond | `--col-gateway` `#a78bfa` | 0.30 | API GW, CDN, WAF. Failure here is always P1. |
| `bff` | hexagon | `--col-bff` `#2dd4bf` | 0.25 | BFF / RSC. Failure degrades client layer. |
| `service` | circle | `--col-service` `#22d98a` | 0.35 | Core microservices. High interconnect, cascade risk. |
| `lambda` | triangle | `--col-lambda` `#f5c518` | 0.25 | Async workers. Cold start and timeout failure modes. |
| `db` | rectangle (rounded) | `--col-db` `#ff7a2f` | 0.40 | Datastores. Failure cascades aggressively upstream. |
| `queue` | rectangle | `--col-queue` `#f472b6` | 0.30 | Event buses, SQS. Backlog and poison pill failure modes. |
| `external` | rectangle | `--col-external` `#6b7280` | 0.50–0.65 | Cannot be restarted. Fallback coverage required. |

---

## Node Definitions

### CLIENT LAYER

```
id: web        label: React Web       sub: next.js / RSC       group: client
id: mobile     label: React Native    sub: expo SDK            group: client
id: admin      label: Admin Portal    sub: CRA + Vite          group: client
```

### GATEWAY LAYER

```
id: apigw      label: API Gateway     sub: AWS API GW          group: ingress
id: cdn        label: CDN / Edge      sub: CloudFront          group: ingress
id: waf        label: WAF / Auth      sub: Cognito + WAF       group: ingress
```

### BFF / RSC LAYER

```
id: bff-web    label: Web BFF         sub: RSC / tRPC          group: bff
id: bff-mob    label: Mobile BFF      sub: GraphQL / Apollo    group: bff
id: bff-adm    label: Admin BFF       sub: REST / Express      group: bff
```

### CORE SERVICES

```
id: auth       label: Auth Service    sub: JWT / OAuth2        group: core
id: user       label: User Service    sub: CRUD / profiles     group: core
id: product    label: Product Svc     sub: catalog / search    group: core
id: order      label: Order Service   sub: state machine       group: core   risk: HIGH
id: payment    label: Payment Svc     sub: Stripe relay        group: core   risk: HIGH
id: notif      label: Notif Service   sub: push / email        group: core
```

### LAMBDA WORKERS

```
id: lam-img    label: Image Resize    sub: λ Sharp / S3        group: lambda-media
id: lam-pdf    label: PDF Generator   sub: λ Puppeteer         group: lambda-media
id: lam-email  label: Email Worker    sub: λ SES / MJML        group: lambda-ops
id: lam-evt    label: Event Router    sub: λ SQS consumer      group: lambda-ops
id: lam-fraud  label: Fraud Check     sub: λ ML inference      group: lambda-risk   risk: HIGH
id: lam-rep    label: Report Gen      sub: λ scheduled         group: lambda-ops
```

### DATA LAYER

```
id: pg         label: Postgres RDS    sub: primary + read      group: data-sql      risk: HIGH
id: dynamo     label: DynamoDB        sub: sessions / cache    group: data-nosql
id: redis      label: Redis Cache     sub: ElastiCache         group: data-cache
id: sqs        label: SQS / EventBus  sub: async events        group: data-queue
id: s3         label: S3 Blob Store   sub: assets / backups    group: data-blob
```

### EXTERNAL LAYER

```
id: stripe     label: Stripe API      sub: payments SaaS       group: ext    risk: 0.60   NO_TOOLS: true
id: sendgrid   label: SendGrid        sub: email SaaS          group: ext    risk: 0.40   NO_TOOLS: true
id: datadog    label: DataDog         sub: observability       group: ext    risk: 0.20   NO_TOOLS: true
id: pagerduty  label: PagerDuty       sub: alerting SaaS       group: ext    risk: 0.20   NO_TOOLS: true
```

`NO_TOOLS: true` — no SRE tools available. Only `INSPECT` and `FALLBACK` (coverage investment) apply.

---

## Edge Definitions

### Edge Types

| Type | Render Style | Cascade Modifier | Description |
|---|---|---|---|
| `http` | solid line + arrowhead | 1.0× | Synchronous HTTP call |
| `async` | dashed line + arrowhead | 0.4× | Async / event-driven, lower cascade pressure |
| `critical` | thick solid line | 1.8× | Critical path — failure here is immediately P1 |

### Edge List

```
# Client → Gateway
web      → waf       http
web      → cdn       http
mobile   → apigw     http
admin    → apigw     http

# Gateway internal
waf      → apigw     http

# Gateway → BFF
apigw    → bff-web   http
apigw    → bff-mob   http
apigw    → bff-adm   http
cdn      → bff-web   http

# BFF → Core
bff-web  → auth      http
bff-web  → user      http
bff-web  → product   http
bff-web  → order     http
bff-mob  → auth      http
bff-mob  → user      http
bff-mob  → product   http
bff-mob  → order     http
bff-adm  → auth      http
bff-adm  → user      http
bff-adm  → notif     http

# Core → Core
order    → payment   critical
order    → notif     async
order    → product   http
auth     → user      http
payment  → lam-fraud http

# Core → Lambda
user     → lam-img   async
user     → lam-email async
product  → lam-img   async
product  → lam-pdf   async
notif    → lam-email async
order    → lam-evt   async
lam-evt  → lam-email async
lam-evt  → lam-pdf   async
auth     → lam-rep   async

# Core → Data
auth     → dynamo    http
auth     → redis     http
user     → pg        http
user     → redis     http
product  → pg        http
product  → redis     http
product  → s3        http
order    → pg        http
order    → dynamo    http
order    → sqs       async
payment  → pg        http
notif    → dynamo    http

# Lambda → Data
lam-img  → s3        http
lam-pdf  → s3        http
lam-email→ dynamo    http
lam-evt  → sqs       async
lam-fraud→ dynamo    http
lam-rep  → pg        http
lam-rep  → s3        http
sqs      → lam-evt   async

# External
payment  → stripe    critical
lam-email→ sendgrid  http
lam-fraud→ stripe    http
notif    → sendgrid  async
auth     → datadog   async
order    → datadog   async
lam-evt  → pagerduty async
```

---

## Groups

Groups are rendered as dashed boundary rectangles. They represent **team ownership boundaries** — the unit at which Contract Health, Coverage, and Reliability Tokens are tracked.

| Group Key | Members | Ownership Label |
|---|---|---|
| `client` | web, mobile, admin | Frontend Team |
| `ingress` | apigw, cdn, waf | Platform / Infrastructure |
| `bff` | bff-web, bff-mob, bff-adm | API Experience Team |
| `core` | auth, user, product, order, payment, notif | Backend Domain Teams |
| `lambda-media` | lam-img, lam-pdf | Media Processing Team |
| `lambda-ops` | lam-email, lam-evt, lam-rep | Operations Automation Team |
| `lambda-risk` | lam-fraud | Risk & Compliance Team |
| `data-sql` | pg | Database Team |
| `data-nosql` | dynamo | Database Team |
| `data-cache` | redis | Database Team |
| `data-queue` | sqs | Platform Team |
| `data-blob` | s3 | Platform Team |
| `ext` | stripe, sendgrid, datadog, pagerduty | EXTERNAL — no ownership |

### Cross-Group Edges (High Priority for Contract Formalization)

These edges cross team ownership boundaries and are the highest-priority targets for contract formalization investment:

```
bff-web  → order     (bff → core)         CROSS-BOUNDARY
bff-mob  → order     (bff → core)         CROSS-BOUNDARY
order    → payment   (core → core)        CROSS-BOUNDARY + CRITICAL
payment  → stripe    (core → ext)         CROSS-BOUNDARY + CRITICAL + EXTERNAL
user     → pg        (core → data-sql)    CROSS-BOUNDARY
order    → sqs       (core → data-queue)  CROSS-BOUNDARY
lam-evt  → pagerduty (lambda → ext)       CROSS-BOUNDARY + EXTERNAL
```

---

## Hidden Edges (Discovery Mechanic)

At game start, the following edges are **hidden** — not rendered, not visible in the incident panel. They become visible only when the external node fails and cascade pressure appears on a connected node with no visible cause.

```
lam-fraud → stripe    (hidden until Stripe fails OR player INSPECT-discovers it)
notif     → sendgrid  (hidden until SendGrid fails OR player INSPECT-discovers it)
auth      → datadog   (hidden until DataDog fails OR player INSPECT-discovers it)
```

Discovering a hidden edge via `INSPECT` before it fails:
- Reveals the edge permanently
- Awards `+3 Reliability Tokens` to the owning group
- Logs: `"Undocumented dependency discovered and documented proactively."`

Discovering a hidden edge via incident cascade (node degrades for unknown reason):
- Reveals the edge
- Applies `-25 Reliability Tokens` to the owning group
- Spawns a P2 incident tagged `UNDOCUMENTED DEPENDENCY DISCOVERED`
- Logs: `"Hidden dependency exposed by incident. Documentation required."`
