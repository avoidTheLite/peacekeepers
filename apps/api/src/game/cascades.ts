import type { GameState } from '@peacekeepers/types';
import { TOPOLOGY } from '../data/topology.ts';
import { CONSTANTS } from '../data/constants.ts';
import { addLogEntry } from './state.ts';

/**
 * Fires cascade tension spikes when a node transitions to DOWN this tick.
 * Called after updateTension so status is already set.
 */
export const processCascades = (state: GameState): void => {
  // Find nodes that just went DOWN (tension >= threshold, status = down)
  // We detect this by tracking nodes that are down + haven't had their cascade fired yet.
  // We use a simple heuristic: any DOWN node spawns cascade on its first tick down.
  // In practice the tick loop sets status before calling this, so we fire cascades
  // for nodes in the 'down' state that have tension exactly at the DOWN threshold
  // (within one tick of transition).

  // Build downstream edge map (from → to)
  const outgoing = new Map<string, Array<{ toId: string; edgeId: string }>>();
  for (const edge of TOPOLOGY.edges) {
    const list = outgoing.get(edge.from) ?? [];
    list.push({ toId: edge.to, edgeId: edge.id });
    outgoing.set(edge.from, list);
  }

  for (const nodeDef of TOPOLOGY.nodes) {
    const node = state.nodes[nodeDef.id];
    if (!node || node.status !== 'down') continue;
    if (state.removedNodeIds.includes(nodeDef.id)) continue;

    // Only spike if just transitioned (tension within 1 tick above threshold)
    const justTransitioned =
      node.tension >= CONSTANTS.TENSION_DOWN &&
      node.tension < CONSTANTS.TENSION_DOWN + 5;
    if (!justTransitioned) continue;

    // Direct downstream spike
    for (const { toId } of outgoing.get(nodeDef.id) ?? []) {
      const downstream = state.nodes[toId];
      if (!downstream || downstream.status === 'down') continue;
      downstream.tension = Math.min(100, downstream.tension + CONSTANTS.CASCADE_SPIKE_DIRECT);
      addLogEntry(state, 'warn', `CASCADE: ${nodeDef.label} → ${toId} (+${CONSTANTS.CASCADE_SPIKE_DIRECT} tension)`, toId);

      // Second-degree
      for (const { toId: toId2 } of outgoing.get(toId) ?? []) {
        const secondDeg = state.nodes[toId2];
        if (!secondDeg || secondDeg.status === 'down') continue;
        secondDeg.tension = Math.min(100, secondDeg.tension + CONSTANTS.CASCADE_SPIKE_SECOND_DEGREE);
      }
    }
  }
};
