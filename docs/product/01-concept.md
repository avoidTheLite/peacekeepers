# 01 — Concept & Learning Objectives

## The Core Thesis

**Peacekeepers** is an SRE simulation game disguised as a geopolitical strategy game.

Players manage a network of interconnected microservices represented as countries on a hex/node topology board. The goal is to maintain 100% peacetime (system uptime) across all services. "War" — conflict between nations — directly represents incidents, outages, and cascading failures.

The magic of the analogy: **the decisions a player makes as a systems administrator directly impact the reliability outcomes of neighboring services.** Bad actors ripple. Good governance compounds. The game teaches systems thinking by making blast radius *visible* and *immediate*.

---

## What This Is Not

- Not a lecture or training module
- Not a score-based trivia game about SRE concepts
- Not a sandbox where any strategy is equally valid

The game must make **wrong behaviors feel bad and right behaviors feel rewarding** through mechanical feedback alone — not through instructional text or tooltips explaining what the player "should" have done.

---

## Primary Learning Objectives

These are the four behaviors the game is designed to instill. Every mechanic in every other doc must trace back to at least one of these.

### LO-1: Proactive Reliability Ownership

> Engineers and TPOs invest in reliability infrastructure *before* incidents, not as a reaction to them.

**Target behavior in production:**
- Writing integration and contract tests before shipping
- Running chaos experiments during low-risk periods
- Maintaining runbooks before they are needed
- Monitoring coverage as a health metric, not an afterthought

**How the game reinforces it:**
- Nodes with test coverage resist tension escalation and spawn lower-severity incidents
- Undercovered nodes produce opaque `CAUSE UNKNOWN` incidents — you must spend extra to diagnose
- Coverage investments during peacetime earn passive Reliability Tokens every quarter
- Teams that never invested in peacetime arrive at crises with fewer tools and less budget

---

### LO-2: Cross-Boundary Contract Communication

> Teams communicate intent clearly across service boundaries. Breaking changes include deprecation windows. SLAs are written and honored.

**Target behavior in production:**
- API versioning and formal deprecation windows
- Publishing and maintaining OpenAPI / AsyncAPI contracts
- Proactively notifying consumer teams of upcoming changes
- Defining explicit SLAs between producer and consumer services

**How the game reinforces it:**
- Every edge between nodes has a Contract Health state (Informal → Contracted → SLA-Bound)
- Informal edges make cascading failures more likely and more severe
- A breaking change without a deprecation window triggers an automatic P1 regardless of node health
- SLA-Bound edges give downstream services free circuit breaker protection

---

### LO-3: End-to-End Dependency Ownership

> Teams own the blast radius of their external dependencies, even when they don't control the dependency.

**Target behavior in production:**
- Mapping all third-party dependencies explicitly
- Implementing fallback and degraded-mode behavior for every external call
- Not treating external failures as "not my problem"
- Owning the customer experience through the full dependency chain

**How the game reinforces it:**
- External nodes (Stripe, SendGrid, etc.) cannot be restarted or patched — they are uncontrollable
- Undocumented external dependency edges are hidden until the external fails — then they appear, already cascading
- Documenting externals proactively earns Reliability Tokens; discovering them via incident destroys them
- Fallback Coverage investment on external edges prevents cascade; no fallback means full blast radius

---

### LO-4: SLOs and DORA Metrics as Real Constraints

> SLO performance and DORA metrics drive organizational funding, deployment autonomy, and team reputation — they are not vanity dashboards.

**Target behavior in production:**
- Treating error budget burn as a genuine signal to slow down deployment velocity
- Using MTTR, change failure rate, and deployment frequency as operational levers
- Connecting reliability performance to budget conversations with leadership
- Making funding ask conversations data-driven

**How the game reinforces it:**
- Quarterly fiscal cycle converts SLO + DORA performance into next-quarter Ops Budget
- SLO breach triggers a Churn Event — a customer-segment node goes permanently dark
- DORA scores gate deployment tool effectiveness and coverage investment costs
- The Reliability Token tier system converts historical performance into deployment autonomy rights

---

## The Emotional Arc the Game Should Create

A player who plays correctly should feel:

1. **Early game (peacetime investment):** Slightly impatient — "this feels like busywork, why am I formalizing contracts when nothing is wrong?"
2. **Mid game (first incident wave):** The relief and competence of covered nodes vs. the chaos of uncovered ones
3. **Late game (quarter end):** Pride or regret — the budget they receive next quarter is a direct mirror of decisions made during peacetime
4. **Repeat play:** The compounding effect — teams that invested early have progressively more autonomy and resources; teams that always reacted are perpetually constrained

> The game should never need to *tell* the player what they should have done. The mechanics should make it obvious in retrospect.

---

## Audience

- Engineering teams as a group exercise
- TPOs learning end-to-end system ownership
- Engineering leadership demonstrating reliability tradeoffs
- Onboarding for engineers joining a value stream model org

## Session Length Targets

| Format | Duration | Quarter Length |
|---|---|---|
| Demo / intro | 15 min | 3 min |
| Team exercise | 45 min | 8 min |
| Full simulation | 90 min | 15 min |
