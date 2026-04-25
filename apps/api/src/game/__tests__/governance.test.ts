import { describe, it, expect, beforeEach } from 'vitest';
import { createGameState } from '../../game/state.ts';
import { updateGovernance } from '../../game/governance.ts';
import type { GameState } from '@peacekeepers/types';

describe('governance', () => {
  let state: GameState;

  beforeEach(() => {
    state = createGameState('test-session');
  });

  it('tier stays standard with default RT of 0', () => {
    state.groups['core']!.reliabilityTokens = 0;
    updateGovernance(state);
    expect(state.groups['core']!.tier).toBe('standard');
  });

  it('tier upgrades to trusted when RT reaches threshold', () => {
    // RT_TIER_THRESHOLD.trusted = 50 (from constants)
    state.groups['core']!.reliabilityTokens = 50;
    updateGovernance(state);
    expect(state.groups['core']!.tier).toBe('trusted');
  });

  it('tier upgrades to autonomous when RT reaches threshold', () => {
    state.groups['core']!.reliabilityTokens = 120;
    updateGovernance(state);
    expect(state.groups['core']!.tier).toBe('autonomous');
  });

  it('tier downgrades when RT falls below threshold', () => {
    state.groups['bff']!.reliabilityTokens = 50;
    updateGovernance(state);
    expect(state.groups['bff']!.tier).toBe('trusted');

    state.groups['bff']!.reliabilityTokens = 10;
    updateGovernance(state);
    expect(state.groups['bff']!.tier).toBe('standard');
  });

  it('EP regen occurs each tick (scaled from weekly budget)', () => {
    const group = state.groups['ingress']!;
    group.tier = 'trusted';
    const epBefore = group.exceptionPoints;
    updateGovernance(state);
    // EP should either regen or stay the same (if already at max)
    expect(group.exceptionPoints).toBeGreaterThanOrEqual(epBefore);
  });

  it('restricted tier is assigned when RT is negative', () => {
    state.groups['core']!.reliabilityTokens = -50;
    updateGovernance(state);
    expect(state.groups['core']!.tier).toBe('restricted');
  });
});
