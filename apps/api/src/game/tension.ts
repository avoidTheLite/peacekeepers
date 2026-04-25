import type { GameState, NodeStatus } from '@peacekeepers/types';
import { TOPOLOGY } from '../data/topology.ts';
import { CONSTANTS } from '../data/constants.ts';

const CASCADE_MODIFIER: Record<string, number> = {
  http: 1.0,
  async: 0.4,
  critical: 1.8,
};

const CONTRACT_MOD = CONSTANTS.CONTRACT_CASCADE_MOD;

/**
 * Returns the tension pressure a downstream node receives from one upstream neighbor.
 */
const neighborPressure = (
  upstreamStatus: NodeStatus,
  edgeType: string,
  contractState: string,
  hasFallback: boolean,
): number => {
  const statusPressure = CONSTANTS.NEIGHBOR_PRESSURE;
  let base = 0;
  if (upstreamStatus === 'down') base = statusPressure.down;
  else if (upstreamStatus === 'critical') base = statusPressure.critical;
  else if (upstreamStatus === 'degraded') base = statusPressure.degraded;
  else return 0;

  const cascadeMod = CASCADE_MODIFIER[edgeType] ?? 1.0;
  const contractProtection = hasFallback
    ? CONSTANTS.FALLBACK_CASCADE_MOD
    : (CONTRACT_MOD[contractState as keyof typeof CONTRACT_MOD] ?? 1.0);

  return base * cascadeMod * contractProtection;
};

/**
 * Computes the drift modifier for a node based on coverage state.
 */
const driftMultiplier = (hasCover: boolean, hasChaosTest: boolean, hasRunbook: boolean): number => {
  const fullCoverage = hasCover && hasChaosTest && hasRunbook;
  if (fullCoverage) return CONSTANTS.FULL_COVERAGE_DRIFT_MULTIPLIER;
  if (hasCover) return CONSTANTS.COVERAGE_DRIFT_MULTIPLIER;
  return 1.0;
};

/**
 * Advances tension for all nodes by one tick.
 * Mutates state.nodes in place.
 */
export const updateTension = (state: GameState): void => {
  const phaseMod = CONSTANTS.PHASE_MOD[state.phase];

  // Build a lookup of upstream edges per node (edges that point TO this node)
  const incomingEdges = new Map<string, Array<{ fromId: string; edgeId: string }>>();
  for (const edge of TOPOLOGY.edges) {
    if (!state.edges[edge.id]?.revealed) continue;
    const list = incomingEdges.get(edge.to) ?? [];
    list.push({ fromId: edge.from, edgeId: edge.id });
    incomingEdges.set(edge.to, list);
  }

  for (const nodeDef of TOPOLOGY.nodes) {
    const node = state.nodes[nodeDef.id];
    if (!node || state.removedNodeIds.includes(nodeDef.id)) continue;

    // Skip tension update during reckoning (frozen)
    if (state.phase === 'reckoning') continue;

    // Skip if siege override suppresses natural decay (handled in processCascades for gateway)
    const isSiegeOverridden = state.externalPressureOverrides[nodeDef.id] ?? false;

    // Base drift
    const randomWalk = Math.random() < CONSTANTS.BASE_DRIFT_BIAS ? 1 : -1;
    const externalMod = nodeDef.type === 'external' ? CONSTANTS.EXTERNAL_DRIFT_MULTIPLIER : 1.0;
    const coverageMod = driftMultiplier(
      node.coverage.hasCover,
      node.coverage.hasChaosTest,
      node.coverage.hasRunbook,
    );

    let drift =
      randomWalk * CONSTANTS.BASE_DRIFT_SCALE * nodeDef.risk * externalMod * phaseMod * coverageMod;

    // Siege override: gateway nodes do not decay naturally
    if (isSiegeOverridden && drift < 0) drift = 0;

    // Neighbor pressure from upstream
    let pressure = 0;
    for (const { fromId, edgeId } of incomingEdges.get(nodeDef.id) ?? []) {
      const upstream = state.nodes[fromId];
      const edge = state.edges[edgeId];
      const edgeDef = TOPOLOGY.edges.find((e) => e.id === edgeId);
      if (!upstream || !edge || !edgeDef) continue;
      pressure += neighborPressure(
        upstream.status,
        edgeDef.type,
        edge.contractState,
        edge.hasFallback,
      );
    }

    node.tension = Math.max(0, Math.min(100, node.tension + drift + pressure));

    // Update status from tension thresholds
    if (node.tension >= CONSTANTS.TENSION_DOWN) node.status = 'down';
    else if (node.tension >= CONSTANTS.TENSION_CRITICAL) node.status = 'critical';
    else if (node.tension >= CONSTANTS.TENSION_DEGRADED) node.status = 'degraded';
    else node.status = 'nominal';

    // Uptime decay
    node.uptime = Math.max(
      0,
      node.uptime - (CONSTANTS.UPTIME_DECAY[node.status] ?? 0),
    );
  }
};
