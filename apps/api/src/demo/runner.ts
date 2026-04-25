import type { DemoScenario, DemoScenarioEvent } from '@peacekeepers/types';
import type { GameState } from '@peacekeepers/types';
import { addLogEntry } from '../game/state.ts';
import { createLogger } from '@peacekeepers/util';

const logger = createLogger({ module: 'demoRunner' });

/**
 * DemoRunner applies pre-scripted scenario events to a GameState at specific ticks.
 * Attach to a session and call `onTick(state)` from the tick loop to fire events.
 */
export class DemoRunner {
  private scenario: DemoScenario;
  private firedTicks: Set<number> = new Set();

  constructor(scenario: DemoScenario) {
    this.scenario = scenario;
  }

  /** Call every tick. Applies any events scheduled for the current state.tick. */
  onTick(state: GameState): void {
    const due = this.scenario.events.filter(
      (e) => e.tick === state.tick && !this.firedTicks.has(state.tick),
    );
    if (due.length === 0) return;

    for (const event of due) {
      this.applyEvent(state, event);
    }
    this.firedTicks.add(state.tick);
  }

  private applyEvent(state: GameState, event: DemoScenarioEvent): void {
    logger.debug({ scenarioId: this.scenario.id, tick: state.tick, type: event.type }, 'demo event');

    switch (event.type) {
      case 'tension_spike': {
        if (!event.nodeId) break;
        const node = state.nodes[event.nodeId];
        if (node) {
          const delta = (event.value as number) ?? 20;
          node.tension = Math.min(100, node.tension + delta);
          addLogEntry(state, 'warn', `[SCENARIO] ${event.nodeId} tension +${delta}`, event.nodeId);
        }
        break;
      }

      case 'force_status': {
        if (!event.nodeId) break;
        const node = state.nodes[event.nodeId];
        if (node) {
          node.status = event.value as GameState['nodes'][string]['status'];
          addLogEntry(state, 'warn', `[SCENARIO] ${event.nodeId} forced → ${node.status}`, event.nodeId);
        }
        break;
      }

      case 'spawn_incident': {
        if (!event.nodeId) break;
        const payload = event.value as { severity: string; title: string; cause?: string; ttl?: number };
        const incId = `demo-${state.tick}-${event.nodeId}`;
        const ttl = payload.ttl ?? 120;
        state.incidents[incId] = {
          id: incId,
          nodeId: event.nodeId,
          severity: payload.severity as 'P1' | 'P2' | 'P3',
          title: payload.title,
          cause: payload.cause ?? null,
          ttl,
          maxTtl: ttl,
          resolved: false,
          resolvedAtTick: null,
          spawnedAtTick: state.tick,
          cascadeFrom: null,
        };
        const node = state.nodes[event.nodeId];
        if (node) node.incidentIds.push(incId);
        addLogEntry(
          state,
          'error',
          `[${payload.severity}] ${payload.title}`,
          event.nodeId,
        );
        break;
      }

      case 'reveal_edge': {
        if (!event.edgeId) break;
        const edge = state.edges[event.edgeId];
        if (edge) edge.revealed = true;
        addLogEntry(state, 'info', `[SCENARIO] Hidden edge revealed: ${event.edgeId}`, null);
        break;
      }

      case 'siege_start': {
        state.siegeActive = true;
        addLogEntry(state, 'error', '⚔ SIEGE DETECTED — Unknown forces battering the outer walls', null);
        break;
      }

      case 'siege_end': {
        state.siegeActive = false;
        addLogEntry(state, 'success', '⚔ SIEGE LIFTED — Gateway pressure subsiding', null);
        break;
      }

      case 'deploy_log': {
        addLogEntry(
          state,
          'info',
          `[DEPLOY] ${(event.value as string) ?? event.message ?? 'deployment event'}`,
          event.nodeId ?? null,
        );
        break;
      }

      case 'external_pressure_override': {
        if (!event.nodeId) break;
        state.externalPressureOverrides[event.nodeId] = (event.value as boolean) ?? true;
        if (event.value) {
          addLogEntry(state, 'warn', `[SCENARIO] External pressure override on ${event.nodeId}`, event.nodeId);
        }
        break;
      }
    }
  }
}

/** Registry of built-in scenarios — loaded lazily */
const scenarioRegistry = new Map<string, () => Promise<DemoScenario>>();

export const registerScenario = (id: string, loader: () => Promise<DemoScenario>): void => {
  scenarioRegistry.set(id, loader);
};

export const loadScenario = async (id: string): Promise<DemoScenario | null> => {
  const loader = scenarioRegistry.get(id);
  if (!loader) return null;
  return loader();
};

export const listScenarios = (): string[] => [...scenarioRegistry.keys()];
