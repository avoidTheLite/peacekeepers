import type { GameState } from '@peacekeepers/types';

type HeaderBarProps = {
  sessionId: string;
  connected: boolean;
  state: GameState | null;
};

const statusDot = (connected: boolean) => (
  <span
    className="inline-block w-2 h-2 rounded-full mr-1"
    style={{
      background: connected ? 'hsl(var(--pk-status-nominal))' : 'hsl(var(--pk-status-down))',
      boxShadow: connected
        ? '0 0 4px 1px hsl(var(--pk-status-nominal) / 0.6)'
        : '0 0 4px 1px hsl(var(--pk-status-down) / 0.6)',
    }}
  />
);

const phaseColor = (phase: GameState['phase'] | undefined): string => {
  if (phase === 'reckoning') return 'hsl(var(--pk-status-down))';
  if (phase === 'pressure') return 'hsl(var(--pk-status-critical))';
  return 'hsl(var(--pk-status-nominal))';
};

export const HeaderBar = ({ sessionId, connected, state }: HeaderBarProps): React.JSX.Element => {
  const activeP1s = state
    ? Object.values(state.incidents).filter((i) => !i.resolved && i.severity === 'P1').length
    : 0;
  const downCount = state
    ? Object.values(state.nodes).filter((n) => n.status === 'down').length
    : 0;
  const slo = state?.slo.toFixed(2) ?? '—';
  const errorBudget = state?.errorBudgetRemaining.toFixed(1) ?? '—';

  return (
    <header
      className="flex items-center justify-between px-4 py-2 border-b flex-shrink-0"
      style={{
        background: 'hsl(var(--pk-surface))',
        borderColor: 'hsl(var(--pk-border))',
        minHeight: 44,
      }}
    >
      {/* Left: brand + session */}
      <div className="flex items-center gap-4">
        <span
          className="font-display text-xs tracking-widest uppercase"
          style={{ color: 'hsl(var(--primary))', letterSpacing: '0.2em' }}
        >
          PEACEKEEPERS
        </span>
        <span className="font-mono text-xs" style={{ color: 'hsl(var(--muted-foreground))' }}>
          {statusDot(connected)}
          {sessionId.slice(0, 8)}
        </span>
        {state && (
          <span
            className="font-mono text-xs uppercase px-1.5 py-0.5 rounded-sm"
            style={{
              color: phaseColor(state.phase),
              background: `${phaseColor(state.phase)}1a`,
              border: `1px solid ${phaseColor(state.phase)}55`,
            }}
          >
            {state.phase}
          </span>
        )}
      </div>

      {/* Center: key metrics */}
      {state && (
        <div className="flex items-center gap-6 font-mono text-xs">
          <MetricPill
            label="SLO"
            value={`${slo}%`}
            alert={state.slo < 99.5}
            critical={state.slo < 99.0}
          />
          <MetricPill
            label="ERR BUDGET"
            value={`${errorBudget}%`}
            alert={state.errorBudgetRemaining < 30}
            critical={state.errorBudgetRemaining < 10}
          />
          <MetricPill
            label="P1"
            value={String(activeP1s)}
            alert={activeP1s > 0}
            critical={activeP1s >= 3}
          />
          <MetricPill
            label="DOWN"
            value={String(downCount)}
            alert={downCount > 0}
            critical={downCount >= 3}
          />
          <MetricPill
            label="OPS"
            value={`${state.opsPoints}/${state.opsPointsMax}`}
            alert={false}
            critical={false}
          />
          <MetricPill
            label="CVG"
            value={`${state.coverageTokens}/${state.coverageTokensMax}`}
            alert={false}
            critical={false}
          />
          <MetricPill
            label="Q"
            value={String(state.quarter)}
            alert={false}
            critical={false}
          />
          <MetricPill
            label="T"
            value={String(state.tick)}
            alert={false}
            critical={false}
          />
        </div>
      )}

      {/* Right: speed */}
      {state && (
        <div className="flex items-center gap-1 font-mono text-xs" style={{ color: 'hsl(var(--muted-foreground))' }}>
          SPEED:
          <span style={{ color: 'hsl(var(--primary))' }}>{state.speed}</span>
        </div>
      )}
    </header>
  );
};

const MetricPill = ({
  label,
  value,
  alert,
  critical,
}: {
  label: string;
  value: string;
  alert: boolean;
  critical: boolean;
}): React.JSX.Element => {
  const color = critical
    ? 'hsl(var(--pk-status-down))'
    : alert
      ? 'hsl(var(--pk-status-critical))'
      : 'hsl(var(--pk-text))';

  return (
    <span className="flex items-baseline gap-1">
      <span style={{ color: 'hsl(var(--muted-foreground))' }}>{label}:</span>
      <span
        style={{ color }}
        className={critical ? 'animate-alert-pulse' : undefined}
      >
        {value}
      </span>
    </span>
  );
};
