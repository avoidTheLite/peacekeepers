/** All game constants. Never hardcode magic numbers elsewhere — import from here. */

export const CONSTANTS = {
  // Tick timing
  TICKS_PER_QUARTER: 900,
  PHASE_FRACTIONS: { peacetime: 0.6, pressure: 0.35, reckoning: 0.05 },

  // Tension thresholds
  TENSION_DEGRADED: 42,
  TENSION_CRITICAL: 68,
  TENSION_DOWN: 88,

  // Tension physics
  BASE_DRIFT_BIAS: 0.42,
  BASE_DRIFT_SCALE: 0.5,
  EXTERNAL_DRIFT_MULTIPLIER: 1.4,
  PHASE_MOD: { peacetime: 0.4, pressure: 2.0, reckoning: 0.0 },

  // Neighbor pressure per status
  NEIGHBOR_PRESSURE: { down: 3.0, critical: 1.0, degraded: 0.3 },

  // Cascade spikes on DOWN transition
  CASCADE_SPIKE_DIRECT: 15,
  CASCADE_SPIKE_SECOND_DEGREE: 8,

  // Coverage effects
  COVERAGE_DRIFT_MULTIPLIER: 0.7,
  FULL_COVERAGE_DRIFT_MULTIPLIER: 0.65,

  // Contract cascade protection
  CONTRACT_CASCADE_MOD: { informal: 1.0, contracted: 0.6, sla_bound: 0.2 },
  FALLBACK_CASCADE_MOD: 0.1,

  // Uptime decay per status per tick (percentage points)
  UPTIME_DECAY: { nominal: 0, degraded: 0.05, critical: 0.2, down: 0.5 },

  // Resource defaults
  DEFAULT_OPS_POINTS: 100,
  DEFAULT_OPS_POINTS_MAX: 100,
  OPS_REGEN_PER_TICK: 0.5,
  DEFAULT_COVERAGE_TOKENS: 8,
  DEFAULT_COVERAGE_TOKENS_MAX: 12,

  // Tool costs (Ops Points unless noted)
  TOOL_COST: {
    COVER_NODE: 0, // costs 1 Coverage Token
    CHAOS_TEST: 0, // costs 2 Coverage Tokens
    FILE_RUNBOOK: 15,
    FORMALIZE_CONTRACT: 20,
    BIND_SLA: 40,
    DOCUMENT_EXTERNAL: 10,
    ADD_FALLBACK: 30,
    SCALE: 25,
    ROLLBACK: 20,
    CIRCUIT_BREAKER: 30,
    INSPECT: 5,
    HOTFIX: 35,
  },

  // RT earning
  RT_EARN: {
    QUARTER_SLO_EXCELLENT: 50,
    COVERED_NODE_PER_QUARTER: 1,
    FULL_COVERAGE_NODE_PER_QUARTER: 3,
    CONTRACT_FORMALIZED: 5,
    SLA_BOUND: 10,
    SLA_BOUND_CROSS_BOUNDARY_BONUS: 5,
    P1_FAST_RESOLVE: 10,
  },

  // RT losses
  RT_LOSE: {
    P1_INCIDENT: -20,
    P1_BREAKING_CHANGE_NO_DEPRECATION: -35,
    UNDOCUMENTED_EXTERNAL_INCIDENT: -25,
  },

  // RT tier thresholds
  RT_TIER_THRESHOLD: { restricted: -Infinity, standard: 0, trusted: 50, autonomous: 100 },

  // Exception points per tier per quarter
  EP_PER_TIER: { restricted: 0, standard: 20, trusted: 50, autonomous: 100 },

  // Deploy slots per tier per quarter
  DEPLOY_SLOTS_PER_TIER: { restricted: 1, standard: 4, trusted: 8, autonomous: Infinity },

  // EP costs
  EP_COST: {
    DEPLOY_OUTSIDE_WINDOW: 10,
    SKIP_DEPRECATION: 8,
    EMERGENCY_DEPLOY_P1: 2,
    CROSS_BOUNDARY_NO_NOTIFICATION: 12,
  },

  // Incident spawn thresholds
  INCIDENT_SPAWN_TENSION: 55,
  INCIDENT_SPAWN_CHANCE_PEACETIME: 0.02,
  INCIDENT_SPAWN_CHANCE_PRESSURE: 0.08,

  // Incident severity caps
  COVERED_NODE_MAX_SEVERITY: 'P2' as const,

  // Deploy risk
  DEPLOY_RISK_INFORMAL: 0.4,
  DEPLOY_RISK_CONTRACTED: 0.1,
  DEPLOY_RISK_SLA_BOUND: 0,

  // SLO → CRS thresholds
  SLO_CRS: [
    { minSlo: 99.9, crs: 100 },
    { minSlo: 99.5, crs: 90 },
    { minSlo: 99.0, crs: 75 },
    { minSlo: 98.5, crs: 55 },
    { minSlo: 98.0, crs: 30 },
    { minSlo: 0, crs: 0 },
  ],

  // Game over thresholds
  GAME_OVER_MIN_SLO: 98.0,
  GAME_OVER_SIMULTANEOUS_DOWN: 5,
  GAME_OVER_CHURN_EVENTS: 3,
  GAME_OVER_CONSECUTIVE_LOW_BUDGET_QUARTERS: 2,
  GAME_OVER_LOW_BUDGET_THRESHOLD: 0.2,

  // DORA thresholds
  DORA_DEPLOYMENT_FREQ: { elite: 20, high: 10, medium: 5 },
  DORA_LEAD_TIME: { elite: 5, high: 15, medium: 30 },
  DORA_CFR: { elite: 0.05, high: 0.1, medium: 0.15 },
  DORA_MTTR_TARGETS: { P1: 15, P2: 30, P3: 60 },

  // DORA budget modifiers
  DORA_MOD: {
    deployFreq: { elite: 0.1, high: 0.05, medium: 0, low: -0.05 },
    leadTime: { elite: 0.1, high: 0.05, medium: 0, low: -0.08 },
    cfr: { elite: 0.1, high: 0.05, medium: 0, low: -0.15 },
    mttr: { allMet: 0.12, twoThirds: 0.05, onethird: 0, noneMet: -0.1 },
  },

  // Budget outcome thresholds
  BUDGET_OUTCOME: {
    surplus: 1.1,
    full: 1.0,
    reduced: 0.8,
    constrained: 0.6,
    austerity: 0.4,
  },
} as const;
