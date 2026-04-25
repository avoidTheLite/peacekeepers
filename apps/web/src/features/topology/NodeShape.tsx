import type { NodeDefinition, NodeState, NodeStatus, NodeType } from '@peacekeepers/types';
import { NODE_TYPE_COLOR, NODE_RADIUS, STATUS_COLOR } from './constants.ts';

type NodeShapeProps = {
  nodeDef: NodeDefinition;
  nodeState: NodeState;
  x: number;
  y: number;
  selected: boolean;
  onClick: () => void;
};

const getStatusClass = (status: NodeStatus): string => {
  switch (status) {
    case 'nominal': return 'text-status-nominal';
    case 'degraded': return 'text-status-degraded';
    case 'critical': return 'text-status-critical';
    case 'down': return 'text-status-down';
  }
};

export const NodeShape = ({ nodeDef, nodeState, x, y, selected, onClick }: NodeShapeProps): React.JSX.Element => {
  const r = NODE_RADIUS[nodeDef.type as NodeType] ?? 12;
  const typeColor = `hsl(${NODE_TYPE_COLOR[nodeDef.type as NodeType]})`;
  const statusColor = `hsl(${STATUS_COLOR[nodeState.status]})`;
  const hasIncident = nodeState.incidentIds.length > 0;
  const hasRunbook = nodeState.coverage.hasRunbook;
  const hasCover = nodeState.coverage.hasCover;
  const isDown = nodeState.status === 'down';
  const tension = nodeState.tension;

  // Tension arc: fraction around circumference (0–1)
  const tensionAngle = (tension / 100) * 2 * Math.PI;
  const arcX = x + r * Math.sin(tensionAngle);
  const arcY = y - r * Math.cos(tensionAngle);
  const largeArc = tensionAngle > Math.PI ? 1 : 0;

  return (
    <g style={{ cursor: 'pointer' }} onClick={onClick}>
      {/* Coverage ring (outermost) */}
      {hasCover && (
        <circle
          cx={x}
          cy={y}
          r={r + 6}
          fill="none"
          stroke="hsl(var(--primary))"
          strokeWidth={1}
          strokeOpacity={0.45}
          strokeDasharray="3 2"
        />
      )}

      {/* Tension arc — drawn over background ring */}
      {tension > 5 && (
        <>
          {/* Background track */}
          <circle
            cx={x}
            cy={y}
            r={r + 3}
            fill="none"
            stroke="hsl(var(--pk-border-hi))"
            strokeWidth={2}
            strokeOpacity={0.2}
          />
          {/* Foreground arc */}
          <path
            d={`M ${x} ${y - r - 3} A ${r + 3} ${r + 3} 0 ${largeArc} 1 ${arcX} ${arcY}`}
            fill="none"
            stroke={statusColor}
            strokeWidth={2}
            strokeOpacity={isDown ? 0.9 : 0.65}
            strokeLinecap="round"
          />
        </>
      )}

      {/* Selection glow */}
      {selected && (
        <circle cx={x} cy={y} r={r + 10} fill={`hsl(var(--primary) / 0.1)`} stroke="hsl(var(--primary))" strokeWidth={1.5} />
      )}

      {/* Main body */}
      <circle
        cx={x}
        cy={y}
        r={r}
        fill={isDown ? 'hsl(var(--background))' : `hsl(${NODE_TYPE_COLOR[nodeDef.type as NodeType]} / 0.12)`}
        stroke={isDown ? statusColor : typeColor}
        strokeWidth={isDown ? 2 : 1.5}
        strokeOpacity={isDown ? 0.9 : 0.7}
      />

      {/* Incident badge */}
      {hasIncident && (
        <g>
          <circle cx={x + r - 2} cy={y - r + 2} r={4} fill="hsl(var(--destructive))" />
          <text
            x={x + r - 2}
            y={y - r + 5.5}
            textAnchor="middle"
            fontSize={6}
            fill="white"
            fontFamily="var(--font-mono)"
          >
            {nodeState.incidentIds.length}
          </text>
        </g>
      )}

      {/* Runbook dot */}
      {hasRunbook && (
        <circle cx={x - r + 2} cy={y - r + 2} r={2.5} fill="hsl(var(--pk-status-nominal))" />
      )}

      {/* Node label */}
      <text
        x={x}
        y={y + r + 10}
        textAnchor="middle"
        fontSize={8}
        fill="hsl(var(--pk-text))"
        fontFamily="var(--font-mono)"
      >
        {nodeDef.sub}
      </text>
    </g>
  );
};
