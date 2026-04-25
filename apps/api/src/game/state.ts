import { v4 as uuidv4 } from 'uuid';
import type { GameState, NodeState, EdgeState, GroupState } from '@peacekeepers/types';
import { TOPOLOGY } from '../data/topology.ts';
import { CONSTANTS } from '../data/constants.ts';

const initialCoverage = () => ({
  hasCover: false,
  hasChaosTest: false,
  hasRunbook: false,
  runbookStale: false,
  quartersWithoutIncident: 0,
});

const initialNodeState = (nodeId: string): NodeState => ({
  id: nodeId,
  status: 'nominal',
  tension: Math.random() * 15, // start with slight variance
  uptime: 100,
  coverage: initialCoverage(),
  incidentIds: [],
  hiddenEdgesRevealed: false,
});

const initialEdgeState = (edgeId: string): EdgeState => ({
  id: edgeId,
  contractState: 'informal',
  hasFallback: false,
  revealed: !TOPOLOGY.edges.find((e) => e.id === edgeId)?.hidden,
  trafficPacketIds: [],
});

const initialGroupState = (groupKey: string): GroupState => ({
  key: groupKey,
  reliabilityTokens: 0,
  tier: 'standard',
  exceptionPoints: CONSTANTS.EP_PER_TIER.standard,
  exceptionPointsMax: CONSTANTS.EP_PER_TIER.standard,
  deploySlots: CONSTANTS.DEPLOY_SLOTS_PER_TIER.standard,
  deploySlotMax: CONSTANTS.DEPLOY_SLOTS_PER_TIER.standard,
  deploymentCount: 0,
  borrowedEpFrom: null,
  borrowedEpAmount: 0,
});

export const createGameState = (sessionId: string): GameState => ({
  sessionId,
  tick: 0,
  quarter: 1,
  phase: 'peacetime',
  phaseTick: 0,
  speed: '1x',
  slo: 100,
  errorBudgetRemaining: 100,
  opsPoints: CONSTANTS.DEFAULT_OPS_POINTS,
  opsPointsMax: CONSTANTS.DEFAULT_OPS_POINTS_MAX,
  coverageTokens: CONSTANTS.DEFAULT_COVERAGE_TOKENS,
  coverageTokensMax: CONSTANTS.DEFAULT_COVERAGE_TOKENS_MAX,
  nodes: Object.fromEntries(TOPOLOGY.nodes.map((n) => [n.id, initialNodeState(n.id)])),
  edges: Object.fromEntries(TOPOLOGY.edges.map((e) => [e.id, initialEdgeState(e.id)])),
  incidents: {},
  packets: {},
  groups: Object.fromEntries(
    TOPOLOGY.groups.filter((g) => g.key !== 'ext').map((g) => [g.key, initialGroupState(g.key)]),
  ),
  quarterReports: [],
  gameOver: false,
  gameOverReason: null,
  churnCount: 0,
  removedNodeIds: [],
  siegeActive: false,
  externalPressureOverrides: {},
  log: [],
});

export const addLogEntry = (
  state: GameState,
  type: GameState['log'][number]['type'],
  message: string,
  nodeId: string | null = null,
): void => {
  state.log.unshift({ tick: state.tick, type, message, nodeId });
  // Keep log bounded at 200 entries
  if (state.log.length > 200) state.log.length = 200;
};

/** Generate a short unique id for incidents/packets */
export const shortId = (): string => uuidv4().slice(0, 8);
