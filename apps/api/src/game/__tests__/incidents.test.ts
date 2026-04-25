import { describe, it, expect, beforeEach } from 'vitest';
import { createGameState } from '../../game/state.ts';
import { spawnIncidents, tickIncidents } from '../../game/incidents.ts';
import type { GameState } from '@peacekeepers/types';

describe('incidents', () => {
  let state: GameState;

  beforeEach(() => {
    state = createGameState('test-session');
    for (const node of Object.values(state.nodes)) {
      node.tension = 10;
    }
  });

  it('spawns incident on node with tension >= 55 during pressure phase', () => {
    state.phase = 'pressure';
    const node = state.nodes['payment']!;
    node.tension = 80;
    node.status = 'critical'; // required — spawn skips 'nominal' nodes

    // Run many ticks — probability 8% per tick, should spawn within 40 attempts with high confidence
    let spawned = false;
    for (let i = 0; i < 50; i++) {
      spawnIncidents(state);
      if (Object.values(state.incidents).some((inc) => inc.nodeId === 'payment')) {
        spawned = true;
        break;
      }
    }
    expect(spawned).toBe(true);
  });

  it('covered node incident is capped at P2 severity', () => {
    state.phase = 'pressure';
    const node = state.nodes['auth']!;
    node.tension = 90;
    node.status = 'down';
    node.coverage.hasCover = true;

    // Spawn many incidents, none should be P1
    for (let i = 0; i < 60; i++) {
      spawnIncidents(state);
    }

    const authIncidents = Object.values(state.incidents).filter(
      (inc) => inc.nodeId === 'auth',
    );
    for (const inc of authIncidents) {
      expect(inc.severity).not.toBe('P1');
    }
  });

  it('uncovered node incident has null cause', () => {
    state.phase = 'pressure';
    const node = state.nodes['pg']!;
    node.tension = 90;
    node.status = 'down';
    node.coverage.hasCover = false;

    let found = false;
    for (let i = 0; i < 60; i++) {
      spawnIncidents(state);
      const pgInc = Object.values(state.incidents).find((inc) => inc.nodeId === 'pg');
      if (pgInc) {
        expect(pgInc.cause).toBeNull();
        found = true;
        break;
      }
    }
    expect(found).toBe(true);
  });

  it('does not spawn incident on peacetime node below threshold', () => {
    state.phase = 'peacetime';
    state.nodes['web']!.tension = 40; // below 55 threshold

    for (let i = 0; i < 100; i++) spawnIncidents(state);

    const webIncidents = Object.values(state.incidents).filter((inc) => inc.nodeId === 'web');
    expect(webIncidents).toHaveLength(0);
  });

  it('auto-resolves incident when TTL reaches 0', () => {
    // Manually inject an incident with TTL 1
    const nodeId = 'redis';
    state.nodes[nodeId]!.incidentIds.push('test-inc-1');
    state.incidents['test-inc-1'] = {
      id: 'test-inc-1',
      nodeId,
      severity: 'P2',
      title: 'Test incident',
      cause: null,
      ttl: 1,
      maxTtl: 1,
      resolved: false,
      resolvedAtTick: null,
      spawnedAtTick: 0,
      cascadeFrom: null,
    };

    tickIncidents(state);

    expect(state.incidents['test-inc-1']!.resolved).toBe(true);
    expect(state.nodes[nodeId]!.incidentIds).not.toContain('test-inc-1');
  });

  it('TTL decrements each tick', () => {
    state.incidents['ttl-test'] = {
      id: 'ttl-test',
      nodeId: 'redis',
      severity: 'P3',
      title: 'TTL test',
      cause: null,
      ttl: 10,
      maxTtl: 10,
      resolved: false,
      resolvedAtTick: null,
      spawnedAtTick: 0,
      cascadeFrom: null,
    };

    tickIncidents(state);
    expect(state.incidents['ttl-test']!.ttl).toBe(9);
    tickIncidents(state);
    expect(state.incidents['ttl-test']!.ttl).toBe(8);
  });
});
