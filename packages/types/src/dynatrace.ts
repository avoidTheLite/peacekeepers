import { z } from 'zod';
import type { GameState } from './game.ts';

// ---------------------------------------------------------------------------
// Dynatrace adapter interface
// ---------------------------------------------------------------------------

export const DynatraceEntity = z.object({
  entityId: z.string(),
  displayName: z.string(),
  type: z.string(),
  managementZones: z.array(z.object({ id: z.string(), name: z.string() })),
});
export type DynatraceEntity = z.infer<typeof DynatraceEntity>;

export const DynatraceProblem = z.object({
  problemId: z.string(),
  title: z.string(),
  severityLevel: z.enum(['AVAILABILITY', 'ERROR', 'PERFORMANCE', 'RESOURCE_CONTENTION']),
  status: z.enum(['OPEN', 'RESOLVED']),
  affectedEntities: z.array(z.object({ entityId: z.string(), name: z.string() })),
  startTime: z.number(),
});
export type DynatraceProblem = z.infer<typeof DynatraceProblem>;

export const DynatraceMetricResult = z.object({
  metricId: z.string(),
  entityId: z.string(),
  value: z.number(),
  unit: z.string(),
  timestamp: z.number(),
});
export type DynatraceMetricResult = z.infer<typeof DynatraceMetricResult>;

/** Adapter interface — implement MockDynatraceAdapter for dev/demo, real for prod */
export type DynatraceAdapter = {
  getProblems(): Promise<DynatraceProblem[]>;
  getTopology(): Promise<DynatraceEntity[]>;
  getMetrics(metricIds: string[], entityIds: string[]): Promise<DynatraceMetricResult[]>;
};

// ---------------------------------------------------------------------------
// Demo scenarios
// ---------------------------------------------------------------------------

export const DemoScenarioEvent = z.object({
  tick: z.number(),
  type: z.enum([
    'tension_spike',
    'force_status',
    'spawn_incident',
    'reveal_edge',
    'siege_start',
    'siege_end',
    'deploy_log',
    'external_pressure_override',
  ]),
  nodeId: z.string().optional(),
  edgeId: z.string().optional(),
  value: z.unknown().optional(),
  message: z.string().optional(),
});
export type DemoScenarioEvent = z.infer<typeof DemoScenarioEvent>;

export const DemoScenario = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  category: z.enum(['real_sre', 'video_game']),
  events: z.array(DemoScenarioEvent),
  /** Optional partial GameState overrides applied before the scenario starts */
  initialStateOverrides: z
    .function()
    .args(z.custom<GameState>())
    .returns(z.custom<Partial<GameState>>())
    .optional(),
});
export type DemoScenario = z.infer<typeof DemoScenario>;
