import type { GameState } from '@peacekeepers/types';
import { useUIStore } from '../../../stores/uiStore.ts';

type QuarterEndModalProps = { state: GameState };

export const QuarterEndModal = ({ state }: QuarterEndModalProps): React.JSX.Element => {
  const { setShowQuarterReport } = useUIStore();
  const lastReport = state.quarterReports[state.quarterReports.length - 1];

  if (!lastReport) return <></>;

  const budgetClass =
    lastReport.fiscal.budgetMultiplier >= 1.0
      ? 'hsl(var(--pk-status-nominal))'
      : lastReport.fiscal.budgetMultiplier >= 0.7
        ? 'hsl(var(--pk-status-degraded))'
        : 'hsl(var(--pk-status-down))';

  return (
    <div
      className="absolute inset-0 flex items-center justify-center z-50"
      style={{ background: 'rgba(7,9,13,0.85)', backdropFilter: 'blur(2px)' }}
    >
      <div
        className="flex flex-col gap-4 p-6 rounded-sm border animate-slide-in"
        style={{
          background: 'hsl(var(--card))',
          borderColor: 'hsl(var(--primary))',
          minWidth: 380,
          maxWidth: 480,
        }}
      >
        <div>
          <h2
            className="font-display text-sm uppercase tracking-widest"
            style={{ color: 'hsl(var(--primary))' }}
          >
            Quarter {lastReport.quarter} Complete
          </h2>
          <p className="font-mono text-xs mt-0.5" style={{ color: 'hsl(var(--muted-foreground))' }}>
            SLO: {lastReport.sloAchieved.toFixed(2)}%
          </p>
        </div>

        {/* DORA metrics */}
        <div className="grid grid-cols-2 gap-2 font-mono text-xs">
          <MetricCard label="Deploy Freq" value={`${lastReport.dora.deploymentFrequency}/Q`} />
          <MetricCard label="Lead Time" value={`${lastReport.dora.leadTimeForChange}m`} />
          <MetricCard label="MTTR P1" value={`${lastReport.dora.mttrP1.toFixed(0)}t`} />
          <MetricCard label="Change Fail" value={`${(lastReport.dora.changeFailureRate * 100).toFixed(0)}%`} />
        </div>

        {/* Budget multiplier */}
        <div
          className="flex items-center justify-between p-3 rounded-sm border font-mono"
          style={{
            borderColor: `${budgetClass}44`,
            background: `${budgetClass}0d`,
          }}
        >
          <span className="text-xs" style={{ color: 'hsl(var(--muted-foreground))' }}>
            Budget multiplier
          </span>
          <span className="text-lg font-bold" style={{ color: budgetClass }}>
            ×{lastReport.fiscal.budgetMultiplier.toFixed(2)}
          </span>
        </div>

        {/* Churn events */}
        {lastReport.churnEvents > 0 && (
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wider" style={{ color: 'hsl(var(--pk-status-down))' }}>
              Churn Events: {lastReport.churnEvents}
            </p>
          </div>
        )}

        <button
          onClick={() => setShowQuarterReport(false)}
          className="mt-2 px-4 py-2 font-mono text-xs border rounded-sm transition-all hover:opacity-90"
          style={{
            borderColor: 'hsl(var(--primary))',
            color: 'hsl(var(--primary))',
          }}
        >
          CONTINUE TO Q{state.quarter}
        </button>
      </div>
    </div>
  );
};

const MetricCard = ({ label, value }: { label: string; value: string }) => (
  <div
    className="p-2 border rounded-sm"
    style={{ borderColor: 'hsl(var(--pk-border))', background: 'hsl(var(--pk-surface-2))' }}
  >
    <p className="text-[9px] uppercase tracking-wider mb-0.5" style={{ color: 'hsl(var(--muted-foreground))' }}>
      {label}
    </p>
    <p style={{ color: 'hsl(var(--pk-text-hi))' }}>{value}</p>
  </div>
);
