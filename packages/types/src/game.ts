import { z } from 'zod';

// ---------------------------------------------------------------------------
// Enumerations
// ---------------------------------------------------------------------------

export const NodeType = z.enum([
  'client',
  'gateway',
  'bff',
  'service',
  'lambda',
  'db',
  'queue',
  'external',
]);
export type NodeType = z.infer<typeof NodeType>;

export const EdgeType = z.enum(['http', 'async', 'critical']);
export type EdgeType = z.infer<typeof EdgeType>;

export const NodeStatus = z.enum(['nominal', 'degraded', 'critical', 'down']);
export type NodeStatus = z.infer<typeof NodeStatus>;

export const ContractState = z.enum(['informal', 'contracted', 'sla_bound']);
export type ContractState = z.infer<typeof ContractState>;

export const IncidentSeverity = z.enum(['P1', 'P2', 'P3']);
export type IncidentSeverity = z.infer<typeof IncidentSeverity>;

export const GamePhase = z.enum(['peacetime', 'pressure', 'reckoning']);
export type GamePhase = z.infer<typeof GamePhase>;

export const RTTier = z.enum(['restricted', 'standard', 'trusted', 'autonomous']);
export type RTTier = z.infer<typeof RTTier>;

export const ToolAction = z.enum([
  'COVER_NODE',
  'CHAOS_TEST',
  'FILE_RUNBOOK',
  'FORMALIZE_CONTRACT',
  'BIND_SLA',
  'DOCUMENT_EXTERNAL',
  'ADD_FALLBACK',
  'SCALE',
  'ROLLBACK',
  'CIRCUIT_BREAKER',
  'INSPECT',
  'HOTFIX',
]);
export type ToolAction = z.infer<typeof ToolAction>;

// ---------------------------------------------------------------------------
// Topology static definitions
// ---------------------------------------------------------------------------

export const LayerKey = z.enum([
  'CLIENT',
  'GATEWAY',
  'BFF',
  'CORE',
  'LAMBDA',
  'DATA',
  'EXTERNAL',
]);
export type LayerKey = z.infer<typeof LayerKey>;

export const LayerDefinition = z.object({
  key: LayerKey,
  label: z.string(),
  yFraction: z.number().min(0).max(1),
});
export type LayerDefinition = z.infer<typeof LayerDefinition>;

export const NodeDefinition = z.object({
  id: z.string(),
  label: z.string(),
  sub: z.string(),
  type: NodeType,
  layer: LayerKey,
  group: z.string(),
  risk: z.number().min(0).max(1),
  noTools: z.boolean().default(false),
  xFraction: z.number().min(0).max(1),
});
export type NodeDefinition = z.infer<typeof NodeDefinition>;

export const EdgeDefinition = z.object({
  id: z.string(),
  from: z.string(),
  to: z.string(),
  type: EdgeType,
  hidden: z.boolean().default(false),
});
export type EdgeDefinition = z.infer<typeof EdgeDefinition>;

export const GroupDefinition = z.object({
  key: z.string(),
  label: z.string(),
  nodeIds: z.array(z.string()),
});
export type GroupDefinition = z.infer<typeof GroupDefinition>;

export const TopologyDefinition = z.object({
  layers: z.array(LayerDefinition),
  nodes: z.array(NodeDefinition),
  edges: z.array(EdgeDefinition),
  groups: z.array(GroupDefinition),
});
export type TopologyDefinition = z.infer<typeof TopologyDefinition>;

// ---------------------------------------------------------------------------
// Runtime state
// ---------------------------------------------------------------------------

export const CoverageState = z.object({
  hasCover: z.boolean(),
  hasChaosTest: z.boolean(),
  hasRunbook: z.boolean(),
  runbookStale: z.boolean(),
  quartersWithoutIncident: z.number(),
});
export type CoverageState = z.infer<typeof CoverageState>;

export const NodeState = z.object({
  id: z.string(),
  status: NodeStatus,
  tension: z.number().min(0).max(100),
  uptime: z.number().min(0).max(100),
  coverage: CoverageState,
  incidentIds: z.array(z.string()),
  hiddenEdgesRevealed: z.boolean(),
});
export type NodeState = z.infer<typeof NodeState>;

export const EdgeState = z.object({
  id: z.string(),
  contractState: ContractState,
  hasFallback: z.boolean(),
  revealed: z.boolean(),
  trafficPacketIds: z.array(z.string()),
});
export type EdgeState = z.infer<typeof EdgeState>;

export const Incident = z.object({
  id: z.string(),
  nodeId: z.string(),
  severity: IncidentSeverity,
  title: z.string(),
  cause: z.string().nullable(),
  spawnedAtTick: z.number(),
  ttl: z.number(),
  maxTtl: z.number(),
  resolved: z.boolean(),
  resolvedAtTick: z.number().nullable(),
  cascadeFrom: z.string().nullable(),
});
export type Incident = z.infer<typeof Incident>;

export const Packet = z.object({
  id: z.string(),
  edgeId: z.string(),
  progress: z.number().min(0).max(1),
  stressed: z.boolean(),
});
export type Packet = z.infer<typeof Packet>;

export const DORAMetrics = z.object({
  deploymentFrequency: z.number(),
  leadTimeForChange: z.number(),
  changeFailureRate: z.number(),
  mttrP1: z.number(),
  mttrP2: z.number(),
  mttrP3: z.number(),
});
export type DORAMetrics = z.infer<typeof DORAMetrics>;

export const FiscalResult = z.object({
  crs: z.number().min(0).max(100),
  doraModifier: z.number(),
  budgetMultiplier: z.number().min(0.4).max(1.2),
  opsRegenModifier: z.number(),
  coverageTokenDelta: z.number(),
  deploySlotDelta: z.number(),
  outcome: z.enum(['surplus', 'full', 'reduced', 'constrained', 'austerity']),
});
export type FiscalResult = z.infer<typeof FiscalResult>;

export const QuarterReport = z.object({
  quarter: z.number(),
  sloAchieved: z.number(),
  dora: DORAMetrics,
  fiscal: FiscalResult,
  rtDelta: z.record(z.string(), z.number()),
  churnEvents: z.number(),
  coverageSummary: z.record(z.string(), z.object({ covered: z.number(), total: z.number() })),
});
export type QuarterReport = z.infer<typeof QuarterReport>;

export const GroupState = z.object({
  key: z.string(),
  reliabilityTokens: z.number(),
  tier: RTTier,
  exceptionPoints: z.number(),
  exceptionPointsMax: z.number(),
  deploySlots: z.number(),
  deploySlotMax: z.number(),
  deploymentCount: z.number(),
  borrowedEpFrom: z.string().nullable(),
  borrowedEpAmount: z.number(),
});
export type GroupState = z.infer<typeof GroupState>;

export const GameState = z.object({
  sessionId: z.string(),
  tick: z.number(),
  quarter: z.number(),
  phase: GamePhase,
  phaseTick: z.number(),
  speed: z.enum(['1x', '2x', '4x', 'demo']),
  slo: z.number().min(0).max(100),
  errorBudgetRemaining: z.number().min(0).max(100),
  opsPoints: z.number(),
  opsPointsMax: z.number(),
  coverageTokens: z.number(),
  coverageTokensMax: z.number(),
  nodes: z.record(z.string(), NodeState),
  edges: z.record(z.string(), EdgeState),
  incidents: z.record(z.string(), Incident),
  packets: z.record(z.string(), Packet),
  groups: z.record(z.string(), GroupState),
  quarterReports: z.array(QuarterReport),
  gameOver: z.boolean(),
  gameOverReason: z.string().nullable(),
  churnCount: z.number(),
  removedNodeIds: z.array(z.string()),
  siegeActive: z.boolean(),
  externalPressureOverrides: z.record(z.string(), z.boolean()),
  log: z.array(
    z.object({
      tick: z.number(),
      type: z.enum(['info', 'warn', 'error', 'success', 'deploy', 'dim']),
      message: z.string(),
      nodeId: z.string().nullable(),
    }),
  ),
});
export type GameState = z.infer<typeof GameState>;
