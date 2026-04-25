import type { GameState } from '@peacekeepers/types';
import type { ActionBody, ActionResponse } from '@peacekeepers/types';
import { TOPOLOGY } from '../data/topology.ts';
import { CONSTANTS } from '../data/constants.ts';
import { addLogEntry, shortId } from './state.ts';

const costOps = (state: GameState, amount: number): boolean => {
  if (state.opsPoints < amount) return false;
  state.opsPoints -= amount;
  return true;
};

const costCoverageToken = (state: GameState, amount: number): boolean => {
  if (state.coverageTokens < amount) return false;
  state.coverageTokens -= amount;
  return true;
};

export const applyToolAction = (state: GameState, body: ActionBody): ActionResponse => {
  const { action, nodeId, edgeId } = body;

  const node = nodeId ? state.nodes[nodeId] : undefined;
  const nodeDef = nodeId ? TOPOLOGY.nodes.find((n) => n.id === nodeId) : undefined;
  const edge = edgeId ? state.edges[edgeId] : undefined;

  switch (action) {
    case 'COVER_NODE': {
      if (!node || !nodeDef) return { success: false, message: 'Node not found' };
      if (node.coverage.hasCover) return { success: false, message: 'Node already covered' };
      if (!costCoverageToken(state, 1)) return { success: false, message: 'Not enough Coverage Tokens', coverageTokensSpent: 0 };
      node.coverage.hasCover = true;
      addLogEntry(state, 'success', `COVER: ${nodeDef.label} — coverage activated`, nodeId);
      return { success: true, message: `${nodeDef.label} is now covered`, coverageTokensSpent: 1 };
    }

    case 'CHAOS_TEST': {
      if (!node || !nodeDef) return { success: false, message: 'Node not found' };
      if (!node.coverage.hasCover) return { success: false, message: 'Node must be covered first' };
      if (node.coverage.hasChaosTest) return { success: false, message: 'Chaos test already run' };
      if (!costCoverageToken(state, 2)) return { success: false, message: 'Not enough Coverage Tokens (need 2)', coverageTokensSpent: 0 };
      node.coverage.hasChaosTest = true;
      // Reveal hidden edges connected to this node
      for (const edgeDef of TOPOLOGY.edges.filter((e) => e.from === nodeId || e.to === nodeId)) {
        if (edgeDef.hidden) {
          const edgeState = state.edges[edgeDef.id];
          if (edgeState) edgeState.revealed = true;
        }
      }
      addLogEntry(state, 'success', `CHAOS TEST: ${nodeDef.label} — hidden edges revealed`, nodeId);
      return { success: true, message: `Chaos test complete on ${nodeDef.label}`, coverageTokensSpent: 2 };
    }

    case 'FILE_RUNBOOK': {
      if (!node || !nodeDef) return { success: false, message: 'Node not found' };
      const cost = CONSTANTS.TOOL_COST.FILE_RUNBOOK;
      if (!costOps(state, cost)) return { success: false, message: `Not enough Ops Points (need ${cost})`, opsPointsSpent: 0 };
      node.coverage.hasRunbook = true;
      node.coverage.runbookStale = false;
      addLogEntry(state, 'success', `RUNBOOK: Filed for ${nodeDef.label}`, nodeId);
      return { success: true, message: `Runbook filed for ${nodeDef.label}`, opsPointsSpent: cost };
    }

    case 'FORMALIZE_CONTRACT': {
      if (!edge || !edgeId) return { success: false, message: 'Edge not found' };
      if (edge.contractState !== 'informal') return { success: false, message: 'Contract already formalized' };
      const cost = CONSTANTS.TOOL_COST.FORMALIZE_CONTRACT;
      if (!costOps(state, cost)) return { success: false, message: `Not enough Ops Points (need ${cost})` };
      edge.contractState = 'contracted';
      addLogEntry(state, 'success', `CONTRACT: ${edgeId} — now contracted`, null);
      return { success: true, message: 'Contract formalized', opsPointsSpent: cost };
    }

    case 'BIND_SLA': {
      if (!edge || !edgeId) return { success: false, message: 'Edge not found' };
      if (edge.contractState === 'sla_bound') return { success: false, message: 'Already SLA-bound' };
      const edgeDef = TOPOLOGY.edges.find((e) => e.id === edgeId);
      // Cannot SLA-bind to external nodes
      const toNode = edgeDef ? TOPOLOGY.nodes.find((n) => n.id === edgeDef.to) : undefined;
      if (toNode?.type === 'external') return { success: false, message: 'Cannot SLA-bind external edges' };
      const cost = CONSTANTS.TOOL_COST.BIND_SLA;
      if (!costOps(state, cost)) return { success: false, message: `Not enough Ops Points (need ${cost})` };
      edge.contractState = 'sla_bound';
      addLogEntry(state, 'success', `SLA BOUND: ${edgeId}`, null);
      return { success: true, message: 'SLA binding applied', opsPointsSpent: cost };
    }

    case 'ADD_FALLBACK': {
      if (!edge || !edgeId) return { success: false, message: 'Edge not found' };
      if (edge.hasFallback) return { success: false, message: 'Fallback already added' };
      const cost = CONSTANTS.TOOL_COST.ADD_FALLBACK;
      if (!costOps(state, cost)) return { success: false, message: `Not enough Ops Points (need ${cost})` };
      edge.hasFallback = true;
      addLogEntry(state, 'success', `FALLBACK: Added to ${edgeId}`, null);
      return { success: true, message: 'Fallback added', opsPointsSpent: cost };
    }

    case 'SCALE': {
      if (!node || !nodeDef) return { success: false, message: 'Node not found' };
      const cost = CONSTANTS.TOOL_COST.SCALE;
      if (!costOps(state, cost)) return { success: false, message: `Not enough Ops Points (need ${cost})` };
      node.tension = Math.max(0, node.tension - 25);
      addLogEntry(state, 'success', `SCALE: ${nodeDef.label} — tension reduced`, nodeId);
      return { success: true, message: `${nodeDef.label} scaled`, opsPointsSpent: cost };
    }

    case 'ROLLBACK': {
      if (!node || !nodeDef) return { success: false, message: 'Node not found' };
      const cost = CONSTANTS.TOOL_COST.ROLLBACK;
      if (!costOps(state, cost)) return { success: false, message: `Not enough Ops Points (need ${cost})` };
      node.tension = Math.max(0, node.tension - 30);
      if (node.status !== 'down') node.status = 'nominal';
      addLogEntry(state, 'success', `ROLLBACK: ${nodeDef.label} — reverted`, nodeId);
      return { success: true, message: `${nodeDef.label} rolled back`, opsPointsSpent: cost };
    }

    case 'CIRCUIT_BREAKER': {
      if (!edge || !edgeId) return { success: false, message: 'Edge not found' };
      const cost = CONSTANTS.TOOL_COST.CIRCUIT_BREAKER;
      if (!costOps(state, cost)) return { success: false, message: `Not enough Ops Points (need ${cost})` };
      // Temporarily suppress cascade by upgrading contract protection (simulated)
      edge.hasFallback = true;
      addLogEntry(state, 'success', `CIRCUIT BREAKER: ${edgeId} — cascade suppressed`, null);
      return { success: true, message: `Circuit breaker applied to ${edgeId}`, opsPointsSpent: cost };
    }

    case 'INSPECT': {
      if (!node || !nodeDef) return { success: false, message: 'Node not found' };
      const cost = CONSTANTS.TOOL_COST.INSPECT;
      if (!costOps(state, cost)) return { success: false, message: `Not enough Ops Points (need ${cost})` };
      // Refresh runbook staleness
      if (node.coverage.hasRunbook) node.coverage.runbookStale = false;
      // Reveal active incident causes
      for (const incId of node.incidentIds) {
        const inc = state.incidents[incId];
        if (inc && !inc.cause && node.coverage.hasRunbook) {
          // Runbook reveals cause
          inc.cause = 'Revealed via INSPECT + runbook correlation';
        }
      }
      addLogEntry(state, 'info', `INSPECT: ${nodeDef.label} — diagnostics run`, nodeId);
      return { success: true, message: `Inspected ${nodeDef.label}`, opsPointsSpent: cost };
    }

    case 'HOTFIX': {
      if (!node || !nodeDef) return { success: false, message: 'Node not found' };
      const cost = CONSTANTS.TOOL_COST.HOTFIX;
      if (!costOps(state, cost)) return { success: false, message: `Not enough Ops Points (need ${cost})` };
      // Resolve all active incidents on node
      for (const incId of node.incidentIds) {
        const inc = state.incidents[incId];
        if (inc && !inc.resolved) {
          inc.resolved = true;
          inc.resolvedAtTick = state.tick;
        }
      }
      node.incidentIds = [];
      node.tension = Math.max(0, node.tension - 40);
      addLogEntry(state, 'success', `HOTFIX: ${nodeDef.label} — incidents cleared`, nodeId);
      return { success: true, message: `${nodeDef.label} hotfixed`, opsPointsSpent: cost };
    }

    default:
      return { success: false, message: `Unknown action: ${action}` };
  }
};
