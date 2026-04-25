# PEACEKEEPERS — Game Design Document

> **Version:** 0.1.0-draft  
> **Status:** Active Design — Agent Implementation Ready  
> **Purpose:** SRE simulation game that teaches engineering and TPO reliability behaviors through direct mechanical reinforcement.

---

## Document Index

| File | Contents |
|---|---|
| [`/docs/01-concept.md`](./docs/01-concept.md) | Core concept, thesis, and learning objectives |
| [`/docs/02-topology.md`](./docs/02-topology.md) | System topology, node types, edge types, layer definitions |
| [`/docs/03-game-loop.md`](./docs/03-game-loop.md) | Core game loop, phases, win/lose conditions |
| [`/docs/04-tension-system.md`](./docs/04-tension-system.md) | Tension, cascade, incident mechanics |
| [`/docs/05-contract-system.md`](./docs/05-contract-system.md) | Contract health, treaty mechanics, cross-boundary rules |
| [`/docs/06-coverage-system.md`](./docs/06-coverage-system.md) | Test coverage investment, chaos experiments, runbooks |
| [`/docs/07-risk-currency.md`](./docs/07-risk-currency.md) | Reliability Tokens, tiers, Exception Points, governance |
| [`/docs/08-fiscal-cycle.md`](./docs/08-fiscal-cycle.md) | Quarterly budget cycle, DORA metrics, customer retention |
| [`/docs/09-ui-spec.md`](./docs/09-ui-spec.md) | UI layout, panels, canvas rendering rules |
| [`/docs/10-agent-rules.md`](./docs/10-agent-rules.md) | Implementation rules, constraints, and coding conventions for AI agents |

---

## Guiding Principle

> **The game mechanics ARE the curriculum.**  
> Every reward, penalty, and feedback loop must directly reinforce a behavior the engineering organization wants to see in production.

The four target behaviors, in priority order:

1. **Proactive reliability ownership** — invest in coverage before incidents, not after
2. **Cross-boundary contract communication** — clear intent across team interfaces improves system reliability
3. **End-to-end ownership** — teams map and own dependencies they don't control
4. **SLOs and DORA as real constraints** — reliability performance drives funding and deployment autonomy

---

## Quick Reference: The Analogy Map

| Game Concept | Real Engineering Analog |
|---|---|
| Country / Region | Microservice / team boundary |
| War / Conflict | Outage / P1 incident |
| Tension | Error rate / latency degradation signal |
| Peace | Uptime / SLO compliance |
| Trade Agreement | Service contract / API SLA |
| Treaty | Formally versioned + deprecation-windowed API |
| Economic disruption | Cascading failure across contract boundary |
| Peacekeeping force | Circuit breaker |
| Diplomatic envoy | On-call escalation / runbook execution |
| Undiscovered territory | Undocumented external dependency |
| Fiscal quarter | Quarterly OKR / budget cycle |
| Customer attrition | Churn event — node goes dark permanently |
| Reliability Tokens | Deployment governance license |
| Exception Points | Change management exception budget |
