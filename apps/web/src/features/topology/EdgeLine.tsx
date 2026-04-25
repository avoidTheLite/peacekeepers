import type { EdgeDefinition, EdgeState, ContractState } from '@peacekeepers/types';

type EdgeLineProps = {
  from: { x: number; y: number };
  to: { x: number; y: number };
  edgeDef: EdgeDefinition;
  edgeState: EdgeState | undefined;
  selected: boolean;
  onClick: () => void;
};

const CONTRACT_DASH: Record<ContractState, string | undefined> = {
  informal: '4 4',
  contracted: undefined,
  sla_bound: undefined,
};

const CONTRACT_OPACITY: Record<ContractState, number> = {
  informal: 0.35,
  contracted: 0.6,
  sla_bound: 0.85,
};

export const EdgeLine = ({ from, to, edgeDef, edgeState, selected, onClick }: EdgeLineProps): React.JSX.Element => {
  if (edgeDef.hidden && !edgeState?.revealed) {
    return <></>;
  }

  const contract: ContractState = edgeState?.contractState ?? 'informal';
  const isFallback = edgeState?.hasFallback ?? false;
  const isSla = contract === 'sla_bound';
  const dash = CONTRACT_DASH[contract];
  const opacity = selected ? 1 : CONTRACT_OPACITY[contract];
  const strokeColor = selected
    ? 'hsl(var(--primary))'
    : isSla
      ? 'hsl(var(--pk-status-nominal))'
      : isFallback
        ? 'hsl(var(--pk-col-service))'
        : 'hsl(var(--pk-border-hi))';

  return (
    <g style={{ cursor: 'pointer' }} onClick={onClick}>
      {/* Hit target (invisible wide stroke) */}
      <line
        x1={from.x}
        y1={from.y}
        x2={to.x}
        y2={to.y}
        stroke="transparent"
        strokeWidth={12}
      />
      {/* Visible edge */}
      <line
        x1={from.x}
        y1={from.y}
        x2={to.x}
        y2={to.y}
        stroke={strokeColor}
        strokeWidth={selected ? 2 : 1}
        strokeDasharray={dash}
        strokeOpacity={opacity}
        strokeLinecap="round"
      />
      {/* SLA double-line indicator */}
      {isSla && (
        <line
          x1={from.x}
          y1={from.y}
          x2={to.x}
          y2={to.y}
          stroke={strokeColor}
          strokeWidth={0.5}
          strokeOpacity={opacity * 0.5}
          transform={`translate(2,2)`}
        />
      )}
    </g>
  );
};
