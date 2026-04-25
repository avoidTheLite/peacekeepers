import { describe, it, expect } from 'vitest';
import { createGameState } from '../../game/state.ts';
import { tick } from '../../game/tick.ts';

describe('tick integration', () => {
  it('advances tick counter each call', () => {
    const state = createGameState('tick-test');
    expect(state.tick).toBe(0);
    tick(state);
    expect(state.tick).toBe(1);
    tick(state);
    expect(state.tick).toBe(2);
  });

  it('runs 10 ticks without throwing', () => {
    const state = createGameState('tick-test-2');
    expect(() => {
      for (let i = 0; i < 10; i++) tick(state);
    }).not.toThrow();
  });

  it('tension stays in [0, 100] after 50 ticks', () => {
    const state = createGameState('tension-bounds');
    for (let i = 0; i < 50; i++) tick(state);
    for (const [id, node] of Object.entries(state.nodes)) {
      expect(node.tension, `node ${id} tension OOB`).toBeGreaterThanOrEqual(0);
      expect(node.tension, `node ${id} tension OOB`).toBeLessThanOrEqual(100);
    }
  });

  it('uptime stays in [0, 100] after 50 ticks', () => {
    const state = createGameState('uptime-bounds');
    // Push some tensions high to exercise non-nominal paths
    for (const node of Object.values(state.nodes)) {
      node.tension = 50;
    }
    for (let i = 0; i < 50; i++) tick(state);
    for (const [id, node] of Object.entries(state.nodes)) {
      expect(node.uptime, `node ${id} uptime OOB`).toBeGreaterThanOrEqual(0);
      expect(node.uptime, `node ${id} uptime OOB`).toBeLessThanOrEqual(100);
    }
  });

  it('phase transitions from peacetime to pressure at correct phaseTick', () => {
    const state = createGameState('phase-test');
    // peacetime → pressure at phaseTick >= 540
    state.phaseTick = 539;
    state.phase = 'peacetime';
    tick(state); // phaseTick becomes 540 → triggers transition
    expect(state.phase).toBe('pressure');
  });

  it('gameOver is false after 10 ticks with default state', () => {
    const state = createGameState('gameover-test');
    for (let i = 0; i < 10; i++) tick(state);
    expect(state.gameOver).toBe(false);
  });

  it('quarter increments after reckoning phase completes', () => {
    const state = createGameState('quarter-test');
    // Advance to reckoning: peacetime(540) + pressure(315) = 855 phaseTicks
    state.phase = 'reckoning';
    state.phaseTick = 44; // reckoning ticks = floor(900 * 0.05) = 45
    const q1 = state.quarter;
    tick(state); // phaseTick → 45 → triggers quarter end
    expect(state.quarter).toBe(q1 + 1);
    expect(state.phase).toBe('peacetime'); // reset after quarter
  });

  it('log entries are created during tick', () => {
    const state = createGameState('log-test');
    // Force high tension to trigger incidents / log entries
    for (const node of Object.values(state.nodes)) {
      node.tension = 80;
    }
    for (let i = 0; i < 20; i++) tick(state);
    // After 20 ticks with high tension, at least one log entry expected
    expect(state.log.length).toBeGreaterThan(0);
  });
});
