import type {
  DynatraceAdapter,
  DynatraceEntity,
  DynatraceProblem,
  DynatraceMetricResult,
} from '@peacekeepers/types';
import type { GameState } from '@peacekeepers/types';
import { TOPOLOGY } from '../data/topology.ts';

/**
 * Mock Dynatrace adapter.
 * Implements DynatraceAdapter using live GameState as the source of truth.
 * A real adapter would call the Dynatrace API v2 REST endpoints.
 */
export class MockDynatraceAdapter implements DynatraceAdapter {
  private state: GameState;

  constructor(state: GameState) {
    this.state = state;
  }

  updateState(state: GameState): void {
    this.state = state;
  }

  async getTopology(): Promise<DynatraceEntity[]> {
    return TOPOLOGY.nodes.map((node) => ({
      entityId: this.toEntityId(node.id),
      displayName: node.label,
      type: this.toDtType(node.type),
      managementZones: [{ id: node.group, name: node.group }],
    }));
  }

  async getProblems(): Promise<DynatraceProblem[]> {
    const problems: DynatraceProblem[] = [];
    for (const incident of Object.values(this.state.incidents)) {
      if (incident.resolved) continue;
      const node = TOPOLOGY.nodes.find((n) => n.id === incident.nodeId);
      problems.push({
        problemId: `P-${incident.id.toUpperCase()}`,
        title: incident.title,
        status: 'OPEN',
        severityLevel:
          incident.severity === 'P1'
            ? 'AVAILABILITY'
            : incident.severity === 'P2'
              ? 'PERFORMANCE'
              : 'RESOURCE_CONTENTION',
        affectedEntities: [
          {
            entityId: this.toEntityId(incident.nodeId),
            name: node?.label ?? incident.nodeId,
          },
        ],
        startTime: Date.now() - incident.ttl * 1000,
      });
    }
    return problems;
  }

  async getMetrics(metricIds: string[], entityIds: string[]): Promise<DynatraceMetricResult[]> {
    const results: DynatraceMetricResult[] = [];
    const now = Date.now();

    for (const [nodeId, nodeState] of Object.entries(this.state.nodes)) {
      const entityId = this.toEntityId(nodeId);
      if (entityIds.length > 0 && !entityIds.includes(entityId)) continue;
      const tension = nodeState.tension;

      if (metricIds.length === 0 || metricIds.includes('builtin:service.errors.total.rate')) {
        results.push({
          metricId: 'builtin:service.errors.total.rate',
          entityId,
          value: Math.min(100, tension * 1.05),
          unit: '%',
          timestamp: now,
        });
      }

      if (metricIds.length === 0 || metricIds.includes('builtin:service.response.time')) {
        results.push({
          metricId: 'builtin:service.response.time',
          entityId,
          value: 50 + tension * 3.5,
          unit: 'ms',
          timestamp: now,
        });
      }
    }
    return results;
  }

  private toEntityId(nodeId: string): string {
    return `CUSTOM_DEVICE-${nodeId.toUpperCase().replace(/-/g, '')}`;
  }

  private toDtType(nodeType: string): string {
    const map: Record<string, string> = {
      client: 'BROWSER',
      gateway: 'SERVICE',
      bff: 'SERVICE',
      service: 'SERVICE',
      lambda: 'AWS_LAMBDA_FUNCTION',
      db: 'RELATIONAL_DATABASE_SERVICE',
      queue: 'QUEUE',
      external: 'EXTERNAL_SYNTHETIC_TEST',
    };
    return map[nodeType] ?? 'SERVICE';
  }
}
