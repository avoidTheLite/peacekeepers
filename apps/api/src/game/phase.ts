import type { GameState } from '@peacekeepers/types';
import { CONSTANTS } from '../data/constants.ts';
import { addLogEntry } from './state.ts';

export const checkGameOver = (state: GameState): void => {
  if (state.gameOver) return;

  // SLO breach
  if (state.slo < CONSTANTS.GAME_OVER_MIN_SLO) {
    state.gameOver = true;
    state.gameOverReason = `SLO collapsed to ${state.slo.toFixed(2)}% — error budget fully consumed`;
    return;
  }

  // Simultaneous DOWN nodes
  const downCount = Object.values(state.nodes).filter(
    (n) => n.status === 'down' && !state.removedNodeIds.includes(n.id),
  ).length;
  if (downCount >= CONSTANTS.GAME_OVER_SIMULTANEOUS_DOWN) {
    state.gameOver = true;
    state.gameOverReason = `Cascade collapse — ${downCount} services simultaneously DOWN`;
    return;
  }

  // Churn extinction
  if (state.churnCount >= CONSTANTS.GAME_OVER_CHURN_EVENTS) {
    state.gameOver = true;
    state.gameOverReason = `3 customer segments permanently lost — churn extinction event`;
    return;
  }
};

export const updatePhase = (state: GameState): void => {
  state.phaseTick += 1;

  const peacetimeTicks = Math.floor(CONSTANTS.TICKS_PER_QUARTER * CONSTANTS.PHASE_FRACTIONS.peacetime);
  const pressureTicks = Math.floor(CONSTANTS.TICKS_PER_QUARTER * CONSTANTS.PHASE_FRACTIONS.pressure);

  if (state.phase === 'peacetime' && state.phaseTick >= peacetimeTicks) {
    state.phase = 'pressure';
    state.phaseTick = 0;
    addLogEntry(state, 'warn', '⚡ PRESSURE PHASE — tension accelerating, incident rate rising', null);
  } else if (state.phase === 'pressure' && state.phaseTick >= pressureTicks) {
    state.phase = 'reckoning';
    state.phaseTick = 0;
    addLogEntry(state, 'info', '📊 RECKONING — calculating quarter performance...', null);
  }

  // Ops Points regen (per tick)
  const opsRegenPerTick = state.opsPointsMax * CONSTANTS.OPS_REGEN_PER_TICK / CONSTANTS.TICKS_PER_QUARTER;
  state.opsPoints = Math.min(state.opsPointsMax, state.opsPoints + opsRegenPerTick);

  // Global SLO: weighted average uptime across non-removed nodes
  const activeNodes = Object.values(state.nodes).filter(
    (n) => !state.removedNodeIds.includes(n.id),
  );
  if (activeNodes.length > 0) {
    const avgUptime = activeNodes.reduce((sum, n) => sum + n.uptime, 0) / activeNodes.length;
    // Smooth SLO update (weighted toward current)
    state.slo = state.slo * 0.99 + avgUptime * 0.01;
    state.errorBudgetRemaining = Math.max(0, (state.slo - 98.5) / 1.5 * 100);
  }
};
