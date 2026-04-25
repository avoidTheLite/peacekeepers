import { describe, it, expect, beforeEach } from 'vitest';
import { createGameState } from '../../game/state.ts';
import { applyToolAction } from '../../game/tools.ts';
import type { GameState } from '@peacekeepers/types';

describe('tools', () => {
  let state: GameState;

  beforeEach(() => {
    state = createGameState('tools-test');
    state.opsPoints = 100;
    state.coverageTokens = 8;
  });

  describe('COVER_NODE', () => {
    it('sets hasCover and costs 1 coverage token', () => {
      const before = state.coverageTokens;
      const result = applyToolAction(state, { action: 'COVER_NODE', nodeId: 'auth' });
      expect(result.success).toBe(true);
      expect(state.nodes['auth']!.coverage.hasCover).toBe(true);
      expect(state.coverageTokens).toBe(before - 1);
    });

    it('fails if already covered', () => {
      applyToolAction(state, { action: 'COVER_NODE', nodeId: 'auth' });
      const result = applyToolAction(state, { action: 'COVER_NODE', nodeId: 'auth' });
      expect(result.success).toBe(false);
    });

    it('fails with insufficient coverage tokens', () => {
      state.coverageTokens = 0;
      const result = applyToolAction(state, { action: 'COVER_NODE', nodeId: 'auth' });
      expect(result.success).toBe(false);
    });
  });

  describe('CHAOS_TEST', () => {
    it('requires cover first', () => {
      const result = applyToolAction(state, { action: 'CHAOS_TEST', nodeId: 'auth' });
      expect(result.success).toBe(false);
    });

    it('reveals hidden edges and costs 2 tokens after cover', () => {
      applyToolAction(state, { action: 'COVER_NODE', nodeId: 'lam-fraud' });
      const tokensBefore = state.coverageTokens;
      const result = applyToolAction(state, { action: 'CHAOS_TEST', nodeId: 'lam-fraud' });
      expect(result.success).toBe(true);
      expect(state.nodes['lam-fraud']!.coverage.hasChaosTest).toBe(true);
      expect(state.coverageTokens).toBe(tokensBefore - 2);
      // lam-fraud-stripe is a hidden edge — should now be revealed
      expect(state.edges['lam-fraud-stripe']!.revealed).toBe(true);
    });
  });

  describe('FILE_RUNBOOK', () => {
    it('sets hasRunbook and costs 15 OP', () => {
      const result = applyToolAction(state, { action: 'FILE_RUNBOOK', nodeId: 'pg' });
      expect(result.success).toBe(true);
      expect(state.nodes['pg']!.coverage.hasRunbook).toBe(true);
      expect(state.opsPoints).toBe(85);
    });

    it('fails with insufficient OP', () => {
      state.opsPoints = 10;
      const result = applyToolAction(state, { action: 'FILE_RUNBOOK', nodeId: 'pg' });
      expect(result.success).toBe(false);
    });
  });

  describe('FORMALIZE_CONTRACT', () => {
    it('upgrades edge contractState from informal to contracted', () => {
      const result = applyToolAction(state, { action: 'FORMALIZE_CONTRACT', edgeId: 'order-payment' });
      expect(result.success).toBe(true);
      expect(state.edges['order-payment']!.contractState).toBe('contracted');
    });

    it('fails if edge not found', () => {
      const result = applyToolAction(state, { action: 'FORMALIZE_CONTRACT', edgeId: 'nonexistent-edge' });
      expect(result.success).toBe(false);
    });
  });

  describe('BIND_SLA', () => {
    it('upgrades edge to sla_bound', () => {
      state.opsPoints = 100;
      const result = applyToolAction(state, { action: 'BIND_SLA', edgeId: 'user-pg' });
      expect(result.success).toBe(true);
      expect(state.edges['user-pg']!.contractState).toBe('sla_bound');
    });
  });

  describe('SCALE', () => {
    it('reduces node tension by 25', () => {
      state.nodes['auth']!.tension = 80;
      const result = applyToolAction(state, { action: 'SCALE', nodeId: 'auth' });
      expect(result.success).toBe(true);
      expect(state.nodes['auth']!.tension).toBe(55);
    });
  });

  describe('ROLLBACK', () => {
    it('reduces tension by 30 and resets non-down node to nominal', () => {
      state.nodes['order']!.tension = 75;
      state.nodes['order']!.status = 'critical';
      const result = applyToolAction(state, { action: 'ROLLBACK', nodeId: 'order' });
      expect(result.success).toBe(true);
      expect(state.nodes['order']!.tension).toBe(45);
      expect(state.nodes['order']!.status).toBe('nominal');
    });
  });

  describe('HOTFIX', () => {
    it('resolves active incidents on node', () => {
      // Inject an incident
      state.incidents['test-inc'] = {
        id: 'test-inc', nodeId: 'payment', severity: 'P1',
        title: 'Test', cause: null, ttl: 60, maxTtl: 60,
        resolved: false, resolvedAtTick: null, spawnedAtTick: 0,
        cascadeFrom: null,
      };
      state.nodes['payment']!.incidentIds.push('test-inc');
      state.nodes['payment']!.tension = 90;

      const result = applyToolAction(state, { action: 'HOTFIX', nodeId: 'payment' });
      expect(result.success).toBe(true);
      expect(state.incidents['test-inc']!.resolved).toBe(true);
      expect(state.nodes['payment']!.incidentIds).toHaveLength(0);
    });
  });

  describe('INSPECT', () => {
    it('refreshes runbook staleness', () => {
      state.nodes['dynamo']!.coverage.hasRunbook = true;
      state.nodes['dynamo']!.coverage.runbookStale = true;
      applyToolAction(state, { action: 'INSPECT', nodeId: 'dynamo' });
      expect(state.nodes['dynamo']!.coverage.runbookStale).toBe(false);
    });
  });
});
