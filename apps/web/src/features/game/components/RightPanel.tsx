import type { GameState } from '@peacekeepers/types';
import { useUIStore } from '../../../stores/uiStore.ts';
import { TOPOLOGY } from '@peacekeepers/topology';
import { cn } from '../../../lib/utils.ts';

type RightPanelProps = { state: GameState };

const tabs = ['incidents', 'log', 'node', 'groups'] as const;
type Tab = (typeof tabs)[number];

export const RightPanel = ({ state }: RightPanelProps): React.JSX.Element => {
  const { rightPanelTab, setRightPanelTab, selectedNodeId } = useUIStore();

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Tab bar */}
      <div
        className="flex border-b flex-shrink-0"
        style={{ borderColor: 'hsl(var(--pk-border))' }}
      >
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setRightPanelTab(tab)}
            className={cn(
              'flex-1 px-1 py-2 font-mono text-[10px] uppercase tracking-wider transition-colors',
              rightPanelTab === tab
                ? 'border-b-2'
                : 'hover:opacity-80',
            )}
            style={{
              color:
                rightPanelTab === tab
                  ? 'hsl(var(--primary))'
                  : 'hsl(var(--muted-foreground))',
              borderBottomColor:
                rightPanelTab === tab ? 'hsl(var(--primary))' : 'transparent',
            }}
          >
            {tab === 'node' && selectedNodeId ? selectedNodeId.slice(0, 6) : tab}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="flex-1 overflow-y-auto p-3">
        {rightPanelTab === 'incidents' && <IncidentList state={state} />}
        {rightPanelTab === 'log' && <OpsLog state={state} />}
        {rightPanelTab === 'node' && selectedNodeId && (
          <NodeDetail state={state} nodeId={selectedNodeId} />
        )}
        {rightPanelTab === 'node' && !selectedNodeId && (
          <p className="font-mono text-xs text-center mt-8" style={{ color: 'hsl(var(--muted-foreground))' }}>
            Click a node on the topology to inspect it
          </p>
        )}
        {rightPanelTab === 'groups' && <GroupsPanel state={state} />}
      </div>
    </div>
  );
};

const IncidentList = ({ state }: { state: GameState }): React.JSX.Element => {
  const active = Object.values(state.incidents)
    .filter((i) => !i.resolved)
    .sort((a, b) => {
      const order = { P1: 0, P2: 1, P3: 2 };
      return (order[a.severity] ?? 3) - (order[b.severity] ?? 3);
    });

  if (active.length === 0) {
    return (
      <p className="font-mono text-xs text-center mt-8" style={{ color: 'hsl(var(--pk-status-nominal))' }}>
        ✓ No active incidents
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {active.map((inc) => (
        <IncidentCard key={inc.id} incident={inc} />
      ))}
    </div>
  );
};

const SEVERITY_COLOR: Record<string, string> = {
  P1: 'hsl(var(--pk-status-down))',
  P2: 'hsl(var(--pk-status-critical))',
  P3: 'hsl(var(--pk-status-degraded))',
};

const IncidentCard = ({ incident }: { incident: GameState['incidents'][string] }): React.JSX.Element => (
  <div
    className="p-2 rounded-sm border text-xs font-mono animate-slide-in"
    style={{
      borderColor: `${SEVERITY_COLOR[incident.severity] ?? 'hsl(var(--pk-border))'}55`,
      background: `${SEVERITY_COLOR[incident.severity] ?? 'hsl(var(--pk-border))'}0d`,
    }}
  >
    <div className="flex items-center justify-between gap-1 mb-1">
      <span
        className="font-bold"
        style={{ color: SEVERITY_COLOR[incident.severity] }}
      >
        [{incident.severity}]
      </span>
      <span style={{ color: 'hsl(var(--muted-foreground))' }}>{incident.nodeId}</span>
    </div>
    <p style={{ color: 'hsl(var(--pk-text-hi))' }}>{incident.title}</p>
    {incident.cause && (
      <p className="mt-1 text-[10px]" style={{ color: 'hsl(var(--muted-foreground))' }}>
        ↳ {incident.cause}
      </p>
    )}
    <p className="mt-1 text-[10px]" style={{ color: 'hsl(var(--muted-foreground))' }}>
      TTL: {incident.ttl}t
    </p>
  </div>
);

const LOG_TYPE_COLOR: Record<string, string> = {
  info: 'hsl(var(--pk-text))',
  warn: 'hsl(var(--pk-status-degraded))',
  critical: 'hsl(var(--pk-status-down))',
  success: 'hsl(var(--pk-status-nominal))',
};

const OpsLog = ({ state }: { state: GameState }): React.JSX.Element => (
  <div className="flex flex-col gap-1">
    {state.log.slice(0, 60).map((entry, idx) => (
      <div key={idx} className="font-mono text-[10px] leading-relaxed">
        <span style={{ color: 'hsl(var(--muted-foreground))' }}>T{entry.tick} </span>
        <span style={{ color: LOG_TYPE_COLOR[entry.type] ?? 'hsl(var(--pk-text))' }}>
          {entry.message}
        </span>
      </div>
    ))}
    {state.log.length === 0 && (
      <p className="font-mono text-xs text-center mt-8" style={{ color: 'hsl(var(--muted-foreground))' }}>
        No log entries yet
      </p>
    )}
  </div>
);

const NodeDetail = ({ state, nodeId }: { state: GameState; nodeId: string }): React.JSX.Element => {
  const nodeState = state.nodes[nodeId];
  const nodeDef = TOPOLOGY.nodes.find((n) => n.id === nodeId);
  if (!nodeState || !nodeDef) return <p className="font-mono text-xs" style={{ color: 'hsl(var(--muted-foreground))' }}>Node not found</p>;

  const statusColor = {
    nominal: 'hsl(var(--pk-status-nominal))',
    degraded: 'hsl(var(--pk-status-degraded))',
    critical: 'hsl(var(--pk-status-critical))',
    down: 'hsl(var(--pk-status-down))',
  }[nodeState.status];

  const activeIncidents = nodeState.incidentIds
    .map((id) => state.incidents[id])
    .filter((i) => i && !i.resolved);

  return (
    <div className="flex flex-col gap-3 font-mono text-xs">
      <div>
        <p className="text-base font-sans font-medium" style={{ color: 'hsl(var(--pk-text-hi))' }}>
          {nodeDef.label}
        </p>
        <p style={{ color: 'hsl(var(--muted-foreground))' }}>{nodeDef.sub}</p>
        <p className="text-[10px] mt-0.5" style={{ color: 'hsl(var(--muted-foreground))' }}>
          {nodeDef.type} · {nodeDef.layer} · {nodeDef.group}
        </p>
      </div>

      <DetailRow label="Status">
        <span style={{ color: statusColor }}>{nodeState.status.toUpperCase()}</span>
      </DetailRow>
      <DetailRow label="Tension">
        <TensionBar value={nodeState.tension} />
      </DetailRow>
      <DetailRow label="Uptime">
        <span style={{ color: nodeState.uptime > 99 ? 'hsl(var(--pk-status-nominal))' : 'hsl(var(--pk-status-degraded))' }}>
          {nodeState.uptime.toFixed(2)}%
        </span>
      </DetailRow>

      <div className="border-t pt-2" style={{ borderColor: 'hsl(var(--pk-border))' }}>
        <p className="text-[10px] uppercase tracking-wider mb-1.5" style={{ color: 'hsl(var(--muted-foreground))' }}>
          Coverage
        </p>
        <CoverageRow label="Cover" active={nodeState.coverage.hasCover} />
        <CoverageRow label="Chaos test" active={nodeState.coverage.hasChaosTest} />
        <CoverageRow label="Runbook" active={nodeState.coverage.hasRunbook} />
      </div>

      {activeIncidents.length > 0 && (
        <div className="border-t pt-2" style={{ borderColor: 'hsl(var(--pk-border))' }}>
          <p className="text-[10px] uppercase tracking-wider mb-1.5" style={{ color: 'hsl(var(--muted-foreground))' }}>
            Active Incidents
          </p>
          {activeIncidents.map((inc) =>
            inc ? <IncidentCard key={inc.id} incident={inc} /> : null,
          )}
        </div>
      )}
    </div>
  );
};

const DetailRow = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="flex items-center justify-between gap-2">
    <span style={{ color: 'hsl(var(--muted-foreground))' }}>{label}</span>
    <span>{children}</span>
  </div>
);

const CoverageRow = ({ label, active }: { label: string; active: boolean }) => (
  <div className="flex items-center gap-2 text-[10px] mb-0.5">
    <span style={{ color: active ? 'hsl(var(--pk-status-nominal))' : 'hsl(var(--muted-foreground))' }}>
      {active ? '✓' : '○'}
    </span>
    <span style={{ color: active ? 'hsl(var(--pk-text))' : 'hsl(var(--muted-foreground))' }}>
      {label}
    </span>
  </div>
);

const TensionBar = ({ value }: { value: number }) => {
  const pct = Math.min(100, value);
  const color =
    pct >= 88
      ? 'hsl(var(--pk-status-down))'
      : pct >= 68
        ? 'hsl(var(--pk-status-critical))'
        : pct >= 42
          ? 'hsl(var(--pk-status-degraded))'
          : 'hsl(var(--pk-status-nominal))';

  return (
    <span className="flex items-center gap-2">
      <span style={{ color }}>{pct.toFixed(0)}</span>
      <span
        className="inline-block h-1 rounded-full"
        style={{ width: 60, background: 'hsl(var(--pk-border-hi))' }}
      >
        <span
          className="block h-full rounded-full transition-all"
          style={{ width: `${pct}%`, background: color }}
        />
      </span>
    </span>
  );
};

const GroupsPanel = ({ state }: { state: GameState }): React.JSX.Element => (
  <div className="flex flex-col gap-2 font-mono text-xs">
    {Object.entries(state.groups).map(([key, grp]) => (
      <div
        key={key}
        className="p-2 border rounded-sm"
        style={{ borderColor: 'hsl(var(--pk-border))', background: 'hsl(var(--pk-surface-2))' }}
      >
        <p className="font-sans font-medium text-[11px] mb-1" style={{ color: 'hsl(var(--pk-text-hi))' }}>
          {key}
        </p>
        <div className="flex flex-col gap-0.5">
          <DetailRow label="Tier">
            <span style={{ color: 'hsl(var(--primary))' }}>{grp.tier}</span>
          </DetailRow>
          <DetailRow label="RT">
            <span>{grp.reliabilityTokens}</span>
          </DetailRow>
          <DetailRow label="EP">
            <span>{grp.exceptionPoints}/{grp.exceptionPointsMax}</span>
          </DetailRow>
        </div>
      </div>
    ))}
  </div>
);
