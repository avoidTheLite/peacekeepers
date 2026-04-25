import { useParams, Navigate } from 'react-router-dom';
import { useGameSocket } from '../../hooks/useGameSocket.ts';
import { useGameStore } from '../../stores/gameStore.ts';
import { TOPOLOGY } from '@peacekeepers/topology';

export const FacilitatorPage = (): React.JSX.Element => {
  const { sessionId } = useParams<{ sessionId: string }>();
  if (!sessionId) return <Navigate to="/" replace />;

  useGameSocket(sessionId);
  const { state, connected } = useGameStore();

  return (
    <div
      className="flex flex-col h-full overflow-hidden p-4 gap-4"
      style={{ background: 'hsl(var(--background))' }}
    >
      <header className="flex items-center justify-between">
        <div>
          <h1
            className="font-display text-xs tracking-widest uppercase"
            style={{ color: 'hsl(var(--primary))', letterSpacing: '0.25em' }}
          >
            Peacekeepers — Facilitator View
          </h1>
          <p className="font-mono text-xs mt-0.5" style={{ color: 'hsl(var(--muted-foreground))' }}>
            Session: {sessionId.slice(0, 8)} · {connected ? 'LIVE' : 'CONNECTING...'}
          </p>
        </div>
        {state && (
          <div className="font-mono text-xs" style={{ color: 'hsl(var(--muted-foreground))' }}>
            Q{state.quarter} · T{state.tick} · <span style={{ color: 'hsl(var(--primary))' }}>{state.phase}</span>
          </div>
        )}
      </header>

      {state ? (
        <div className="flex-1 overflow-y-auto grid grid-cols-3 gap-3">
          {/* Group cards */}
          {Object.entries(state.groups).map(([key, group]) => {
            const groupDef = TOPOLOGY.groups.find((g) => g.key === key);
            const groupNodes = groupDef?.nodeIds ?? [];
            const activeIncidents = Object.values(state.incidents).filter(
              (i) => !i.resolved && groupNodes.includes(i.nodeId),
            );
            const downNodes = groupNodes.filter((nId) => state.nodes[nId]?.status === 'down');

            return (
              <div
                key={key}
                className="p-3 border rounded-sm font-mono text-xs"
                style={{
                  borderColor: downNodes.length > 0
                    ? 'hsl(var(--pk-status-down))'
                    : activeIncidents.length > 0
                      ? 'hsl(var(--pk-status-critical))'
                      : 'hsl(var(--pk-border))',
                  background: 'hsl(var(--pk-surface))',
                }}
              >
                <p className="font-sans font-medium text-[11px] mb-1.5" style={{ color: 'hsl(var(--pk-text-hi))' }}>
                  {groupDef?.label ?? key}
                </p>
                <div className="flex flex-col gap-0.5">
                  <Row label="Tier" value={group.tier} />
                  <Row label="RT" value={String(group.reliabilityTokens)} />
                  <Row label="EP" value={`${group.exceptionPoints}/${group.exceptionPointsMax}`} />
                  <Row label="DOWN" value={String(downNodes.length)} alert={downNodes.length > 0} />
                  <Row label="P1s" value={String(activeIncidents.filter((i) => i.severity === 'P1').length)} alert={activeIncidents.some((i) => i.severity === 'P1')} />
                </div>
                {/* Node status dots */}
                <div className="flex gap-1 mt-2 flex-wrap">
                  {groupNodes.map((nId) => {
                    const ns = state.nodes[nId];
                    const col = ns
                      ? { nominal: 'var(--pk-status-nominal)', degraded: 'var(--pk-status-degraded)', critical: 'var(--pk-status-critical)', down: 'var(--pk-status-down)' }[ns.status]
                      : 'var(--pk-border)';
                    return (
                      <span
                        key={nId}
                        title={nId}
                        className="inline-block w-2 h-2 rounded-full"
                        style={{ background: `hsl(${col})` }}
                      />
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center font-mono text-xs animate-blink" style={{ color: 'hsl(var(--muted-foreground))' }}>
          AWAITING STATE...
        </div>
      )}
    </div>
  );
};

const Row = ({ label, value, alert = false }: { label: string; value: string; alert?: boolean }) => (
  <div className="flex justify-between gap-2">
    <span style={{ color: 'hsl(var(--muted-foreground))' }}>{label}</span>
    <span style={{ color: alert ? 'hsl(var(--pk-status-down))' : 'hsl(var(--pk-text))' }}>{value}</span>
  </div>
);
