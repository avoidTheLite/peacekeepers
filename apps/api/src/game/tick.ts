import type { GameState } from '@peacekeepers/types';
import { updatePhase, checkGameOver } from './phase.ts';
import { updateTension } from './tension.ts';
import { processCascades } from './cascades.ts';
import { spawnIncidents, tickIncidents } from './incidents.ts';
import { updateGovernance } from './governance.ts';
import { processQuarterEnd } from './fiscal.ts';
import { CONSTANTS } from '../data/constants.ts';

/**
 * Advances game state by one tick.
 * Tick order is immutable per 10-agent-rules.md:
 * 1. updatePhase
 * 2. updateTension
 * 3. processCascades
 * 4. spawnIncidents
 * 5. tickIncidents
 * 6. tickPackets (inline here)
 * 7. updateGovernance
 * 8. checkQuarterEnd
 * 9. checkGameOver
 */
export const tick = (state: GameState): void => {
  if (state.gameOver) return;

  state.tick += 1;

  // 1. Phase advancement + ops regen + SLO update
  updatePhase(state);

  // 2. Tension drift + neighbor pressure
  updateTension(state);

  // 3. Cascade spikes on DOWN transitions
  processCascades(state);

  // 4. Incident spawning
  spawnIncidents(state);

  // 5. Incident TTL countdown
  tickIncidents(state);

  // 6. Packet movement (simple progress increment)
  for (const packet of Object.values(state.packets)) {
    packet.progress = Math.min(1, packet.progress + 0.05);
  }
  // Remove completed packets
  for (const [id, packet] of Object.entries(state.packets)) {
    if (packet.progress >= 1) {
      delete state.packets[id];
      const edge = state.edges[packet.edgeId];
      if (edge) edge.trafficPacketIds = edge.trafficPacketIds.filter((pid) => pid !== id);
    }
  }

  // 7. Governance (tier recalculation, EP regen)
  updateGovernance(state);

  // 8. Quarter end check
  const quarterTicks = CONSTANTS.TICKS_PER_QUARTER;
  if (state.tick % quarterTicks === 0 && state.phase !== 'reckoning') {
    processQuarterEnd(state);
  }
  // Also trigger when reckoning phase completes
  if (state.phase === 'reckoning' && state.phaseTick >= Math.floor(quarterTicks * CONSTANTS.PHASE_FRACTIONS.reckoning)) {
    processQuarterEnd(state);
  }

  // 9. Game over check
  checkGameOver(state);
};
