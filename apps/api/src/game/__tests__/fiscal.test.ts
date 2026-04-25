import { describe, it, expect, beforeEach } from 'vitest';
import { createGameState } from '../../game/state.ts';
import { computeFiscalResult } from '../../game/fiscal.ts';
import type { GameState, DORAMetrics } from '@peacekeepers/types';

describe('fiscal', () => {
  let state: GameState;

  const goodDORA: DORAMetrics = {
    deploymentFrequency: 10,
    leadTimeForChange: 30,
    mttrP1: 15,
    mttrP2: 30,
    mttrP3: 60,
    changeFailureRate: 0.02,
  };

  const badDORA: DORAMetrics = {
    deploymentFrequency: 1,
    leadTimeForChange: 400,
    mttrP1: 300,
    mttrP2: 600,
    mttrP3: 1200,
    changeFailureRate: 0.35,
  };

  beforeEach(() => {
    state = createGameState('fiscal-test');
    state.slo = 99.95;
  });

  it('computes budget multiplier in [0.4, 1.2] range', () => {
    const result = computeFiscalResult(state, goodDORA);
    expect(result.budgetMultiplier).toBeGreaterThanOrEqual(0.4);
    expect(result.budgetMultiplier).toBeLessThanOrEqual(1.2);
  });

  it('good DORA + high SLO gives multiplier >= 1.0', () => {
    state.slo = 99.99;
    const result = computeFiscalResult(state, goodDORA);
    expect(result.budgetMultiplier).toBeGreaterThanOrEqual(1.0);
  });

  it('bad DORA + low SLO gives multiplier < 1.0', () => {
    state.slo = 97.0;
    const result = computeFiscalResult(state, badDORA);
    expect(result.budgetMultiplier).toBeLessThan(1.0);
  });

  it('CRS is > 0', () => {
    const result = computeFiscalResult(state, goodDORA);
    expect(result.crs).toBeGreaterThan(0);
  });

  it('doraModifier is bounded', () => {
    const resultGood = computeFiscalResult(state, goodDORA);
    const resultBad = computeFiscalResult(state, badDORA);
    expect(resultGood.doraModifier).toBeGreaterThanOrEqual(resultBad.doraModifier);
  });
});
