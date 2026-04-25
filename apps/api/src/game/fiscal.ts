import type { GameState, FiscalResult, QuarterReport, DORAMetrics } from '@peacekeepers/types';
import { TOPOLOGY } from '../data/topology.ts';
import { CONSTANTS } from '../data/constants.ts';
import { addLogEntry } from './state.ts';

const sloToCrs = (slo: number): number => {
  for (const { minSlo, crs } of CONSTANTS.SLO_CRS) {
    if (slo >= minSlo) return crs;
  }
  return 0;
};

const computeDoraMod = (dora: DORAMetrics): number => {
  const { deployFreq, leadTime, cfr, mttr } = CONSTANTS.DORA_MOD;

  const dfMod =
    dora.deploymentFrequency >= CONSTANTS.DORA_DEPLOYMENT_FREQ.elite
      ? deployFreq.elite
      : dora.deploymentFrequency >= CONSTANTS.DORA_DEPLOYMENT_FREQ.high
        ? deployFreq.high
        : dora.deploymentFrequency >= CONSTANTS.DORA_DEPLOYMENT_FREQ.medium
          ? deployFreq.medium
          : deployFreq.low;

  const ltMod =
    dora.leadTimeForChange <= CONSTANTS.DORA_LEAD_TIME.elite
      ? leadTime.elite
      : dora.leadTimeForChange <= CONSTANTS.DORA_LEAD_TIME.high
        ? leadTime.high
        : dora.leadTimeForChange <= CONSTANTS.DORA_LEAD_TIME.medium
          ? leadTime.medium
          : leadTime.low;

  const cfrMod =
    dora.changeFailureRate <= CONSTANTS.DORA_CFR.elite
      ? cfr.elite
      : dora.changeFailureRate <= CONSTANTS.DORA_CFR.high
        ? cfr.high
        : dora.changeFailureRate <= CONSTANTS.DORA_CFR.medium
          ? cfr.medium
          : cfr.low;

  const mttrTargetsMet = [
    dora.mttrP1 <= CONSTANTS.DORA_MTTR_TARGETS.P1,
    dora.mttrP2 <= CONSTANTS.DORA_MTTR_TARGETS.P2,
    dora.mttrP3 <= CONSTANTS.DORA_MTTR_TARGETS.P3,
  ].filter(Boolean).length;

  const mttrMod =
    mttrTargetsMet === 3
      ? mttr.allMet
      : mttrTargetsMet === 2
        ? mttr.twoThirds
        : mttrTargetsMet === 1
          ? mttr.onethird
          : mttr.noneMet;

  return dfMod + ltMod + cfrMod + mttrMod;
};

const budgetOutcome = (multiplier: number): FiscalResult['outcome'] => {
  const { surplus, full, reduced, constrained } = CONSTANTS.BUDGET_OUTCOME;
  if (multiplier >= surplus) return 'surplus';
  if (multiplier >= full) return 'full';
  if (multiplier >= reduced) return 'reduced';
  if (multiplier >= constrained) return 'constrained';
  return 'austerity';
};

export const computeFiscalResult = (state: GameState, dora: DORAMetrics): FiscalResult => {
  const crs = sloToCrs(state.slo);
  const doraModifier = computeDoraMod(dora);
  const raw = (crs / 100) * (1 + doraModifier);
  const budgetMultiplier = Math.max(0.4, Math.min(1.2, raw));
  const outcome = budgetOutcome(budgetMultiplier);

  const opsRegenModifier = outcome === 'surplus' ? 1.2 : outcome === 'constrained' ? 0.8 : outcome === 'austerity' ? 0.6 : 1.0;
  const coverageTokenDelta = outcome === 'surplus' ? 2 : outcome === 'reduced' ? -2 : outcome === 'constrained' ? -4 : outcome === 'austerity' ? -6 : 0;
  const deploySlotDelta = outcome === 'constrained' ? -2 : outcome === 'austerity' ? -4 : 0;

  return { crs, doraModifier, budgetMultiplier, opsRegenModifier, coverageTokenDelta, deploySlotDelta, outcome };
};

export const processQuarterEnd = (state: GameState): void => {
  // Build DORA metrics from state (simplified: using counts accumulated during the quarter)
  const dora: DORAMetrics = {
    deploymentFrequency: Object.values(state.groups).reduce((sum, g) => sum + g.deploymentCount, 0),
    leadTimeForChange: 15, // TODO: track first-action latency per incident
    changeFailureRate: 0.05, // TODO: track ROLLBACK → new incident rate
    mttrP1: 15,
    mttrP2: 30,
    mttrP3: 60,
  };

  const fiscal = computeFiscalResult(state, dora);

  // RT earning per group based on coverage
  const rtDelta: Record<string, number> = {};
  for (const group of Object.values(state.groups)) {
    const nodeIds = TOPOLOGY.groups.find((g) => g.key === group.key)?.nodeIds ?? [];
    let earned = 0;
    for (const nodeId of nodeIds) {
      const node = state.nodes[nodeId];
      if (!node) continue;
      const { hasCover, hasChaosTest, hasRunbook } = node.coverage;
      if (hasCover && hasChaosTest && hasRunbook) earned += CONSTANTS.RT_EARN.FULL_COVERAGE_NODE_PER_QUARTER;
      else if (hasCover) earned += CONSTANTS.RT_EARN.COVERED_NODE_PER_QUARTER;
    }
    if (state.slo >= 99.5) earned += CONSTANTS.RT_EARN.QUARTER_SLO_EXCELLENT;
    group.reliabilityTokens += earned;
    rtDelta[group.key] = earned;
  }

  // Coverage summary
  const coverageSummary: QuarterReport['coverageSummary'] = {};
  for (const g of TOPOLOGY.groups.filter((g) => g.key !== 'ext')) {
    const covered = g.nodeIds.filter((id) => state.nodes[id]?.coverage.hasCover).length;
    coverageSummary[g.key] = { covered, total: g.nodeIds.length };
  }

  const report: QuarterReport = {
    quarter: state.quarter,
    sloAchieved: state.slo,
    dora,
    fiscal,
    rtDelta,
    churnEvents: state.churnCount,
    coverageSummary,
  };
  state.quarterReports.push(report);

  // Apply budget outcomes
  state.opsPointsMax = Math.round(CONSTANTS.DEFAULT_OPS_POINTS_MAX * fiscal.opsRegenModifier);
  state.coverageTokens = Math.max(
    0,
    Math.min(
      state.coverageTokensMax,
      CONSTANTS.DEFAULT_COVERAGE_TOKENS + fiscal.coverageTokenDelta,
    ),
  );

  // Churn: remove a client node if SLO < 98.5
  if (state.slo < 98.5) {
    const clientNodes = TOPOLOGY.nodes
      .filter((n) => n.type === 'client' && !state.removedNodeIds.includes(n.id));
    const victim = clientNodes[Math.floor(Math.random() * clientNodes.length)];
    if (victim) {
      state.removedNodeIds.push(victim.id);
      state.churnCount += 1;
      addLogEntry(state, 'error', `CHURN: ${victim.label} permanently lost — customer segment gone`, victim.id);
    }
  }

  // Reset quarterly counters
  for (const group of Object.values(state.groups)) {
    group.deploymentCount = 0;
    group.exceptionPoints = CONSTANTS.EP_PER_TIER[group.tier] ?? 0;
    group.exceptionPointsMax = CONSTANTS.EP_PER_TIER[group.tier] ?? 0;
    group.deploySlots = CONSTANTS.DEPLOY_SLOTS_PER_TIER[group.tier] ?? 0;
    group.deploySlotMax = CONSTANTS.DEPLOY_SLOTS_PER_TIER[group.tier] ?? 0;
  }

  state.quarter += 1;
  state.phase = 'peacetime';
  state.phaseTick = 0;
  state.errorBudgetRemaining = 100;
  state.slo = 100;

  addLogEntry(state, 'info', `--- QUARTER ${state.quarter - 1} COMPLETE — Budget: ${fiscal.outcome.toUpperCase()} (${(fiscal.budgetMultiplier * 100).toFixed(0)}%) ---`, null);
};
