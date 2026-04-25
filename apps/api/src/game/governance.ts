import type { GameState, RTTier } from '@peacekeepers/types';
import { CONSTANTS } from '../data/constants.ts';

const tierFromRT = (rt: number): RTTier => {
  if (rt >= 100) return 'autonomous';
  if (rt >= 50) return 'trusted';
  if (rt >= 0) return 'standard';
  return 'restricted';
};

export const updateGovernance = (state: GameState): void => {
  for (const group of Object.values(state.groups)) {
    // Recalculate tier
    group.tier = tierFromRT(group.reliabilityTokens);

    // EP regen per tick (weekly regen converted to per-tick rate)
    // Quarters are 900 ticks; a "week" ≈ 225 ticks (4 weeks per quarter)
    const epRegenPerWeek = group.tier === 'autonomous' ? 5 : group.tier === 'trusted' ? 3 : group.tier === 'standard' ? 2 : 0;
    const epRegenPerTick = epRegenPerWeek / 225;
    group.exceptionPoints = Math.min(group.exceptionPointsMax, group.exceptionPoints + epRegenPerTick);
  }
};
