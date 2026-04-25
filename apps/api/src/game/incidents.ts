import type { GameState, Incident, IncidentSeverity } from '@peacekeepers/types';
import { TOPOLOGY } from '../data/topology.ts';
import { CONSTANTS } from '../data/constants.ts';
import { addLogEntry, shortId } from './state.ts';
import { INCIDENT_TEMPLATES } from '../data/incidentTemplates.ts';

const spawnChance = (phase: GameState['phase']): number => {
  if (phase === 'reckoning') return 0;
  if (phase === 'pressure') return CONSTANTS.INCIDENT_SPAWN_CHANCE_PRESSURE;
  return CONSTANTS.INCIDENT_SPAWN_CHANCE_PEACETIME;
};

const pickSeverity = (hasCover: boolean, tension: number): IncidentSeverity => {
  if (tension >= CONSTANTS.TENSION_DOWN) {
    return hasCover ? 'P2' : 'P1';
  }
  if (tension >= CONSTANTS.TENSION_CRITICAL) {
    return hasCover ? 'P2' : 'P1';
  }
  return hasCover ? 'P3' : 'P2';
};

export const spawnIncidents = (state: GameState): void => {
  const chance = spawnChance(state.phase);

  for (const nodeDef of TOPOLOGY.nodes) {
    const node = state.nodes[nodeDef.id];
    if (!node || node.status === 'nominal') continue;
    if (state.removedNodeIds.includes(nodeDef.id)) continue;

    // Don't spawn if node already has active incidents
    const activeIncidents = node.incidentIds.filter((id) => {
      const inc = state.incidents[id];
      return inc && !inc.resolved;
    });
    if (activeIncidents.length >= 2) continue;

    if (node.tension < CONSTANTS.INCIDENT_SPAWN_TENSION) continue;
    if (Math.random() > chance) continue;

    const severity = pickSeverity(node.coverage.hasCover, node.tension);
    const templates = INCIDENT_TEMPLATES[nodeDef.type] ?? INCIDENT_TEMPLATES['service']!;
    const template = templates[Math.floor(Math.random() * templates.length)]!;

    const ttl = severity === 'P1' ? 120 : severity === 'P2' ? 180 : 300;

    const incident: Incident = {
      id: shortId(),
      nodeId: nodeDef.id,
      severity,
      title: template.title,
      cause: node.coverage.hasCover ? template.cause : null,
      spawnedAtTick: state.tick,
      ttl,
      maxTtl: ttl,
      resolved: false,
      resolvedAtTick: null,
      cascadeFrom: null,
    };

    state.incidents[incident.id] = incident;
    node.incidentIds.push(incident.id);

    const icon = severity === 'P1' ? '🔴' : severity === 'P2' ? '🟠' : '🟡';
    addLogEntry(
      state,
      severity === 'P1' ? 'error' : 'warn',
      `${icon} ${severity} — ${nodeDef.label}: ${template.title}`,
      nodeDef.id,
    );
  }
};

export const tickIncidents = (state: GameState): void => {
  for (const incident of Object.values(state.incidents)) {
    if (incident.resolved) continue;

    incident.ttl -= 1;

    // Auto-resolve at TTL=0 — poor outcome (node recovers slowly)
    if (incident.ttl <= 0) {
      incident.resolved = true;
      incident.resolvedAtTick = state.tick;
      const node = state.nodes[incident.nodeId];
      if (node) {
        node.incidentIds = node.incidentIds.filter((id) => id !== incident.id);
        // Tension relief on auto-resolve, but slow
        node.tension = Math.max(0, node.tension - 10);
      }
      addLogEntry(
        state,
        'dim',
        `AUTO-RESOLVED: ${incident.severity} on ${incident.nodeId} (TTL exhausted)`,
        incident.nodeId,
      );
    }
  }
};
