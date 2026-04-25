import { useMemo } from 'react';
import type { GameState } from '@peacekeepers/types';
import { NodeShape } from './NodeShape.tsx';
import { EdgeLine } from './EdgeLine.tsx';
import { buildCoordMap } from './layout.ts';
import { TOPOLOGY } from '@peacekeepers/topology';
import { useUIStore } from '../../stores/uiStore.ts';

type TopologyCanvasProps = {
  state: GameState;
  width: number;
  height: number;
};

export const TopologyCanvas = ({ state, width, height }: TopologyCanvasProps): React.JSX.Element => {
  const { selectedNodeId, selectedEdgeId, setSelectedNode, setSelectedEdge } = useUIStore();

  const coords = useMemo(
    () => buildCoordMap(TOPOLOGY.nodes, TOPOLOGY.layers, width, height),
    [width, height],
  );

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      style={{ display: 'block', background: 'transparent' }}
    >
      {/* Edges — drawn first (below nodes) */}
      {TOPOLOGY.edges.map((edgeDef) => {
        const from = coords.get(edgeDef.from);
        const to = coords.get(edgeDef.to);
        if (!from || !to) return null;
        const edgeState = state.edges[edgeDef.id];
        return (
          <EdgeLine
            key={edgeDef.id}
            from={from}
            to={to}
            edgeDef={edgeDef}
            edgeState={edgeState}
            selected={selectedEdgeId === edgeDef.id}
            onClick={() => setSelectedEdge(selectedEdgeId === edgeDef.id ? null : edgeDef.id)}
          />
        );
      })}

      {/* Nodes */}
      {TOPOLOGY.nodes.map((nodeDef) => {
        const pos = coords.get(nodeDef.id);
        if (!pos) return null;
        const nodeState = state.nodes[nodeDef.id];
        if (!nodeState) return null;
        return (
          <NodeShape
            key={nodeDef.id}
            nodeDef={nodeDef}
            nodeState={nodeState}
            x={pos.x}
            y={pos.y}
            selected={selectedNodeId === nodeDef.id}
            onClick={() => setSelectedNode(selectedNodeId === nodeDef.id ? null : nodeDef.id)}
          />
        );
      })}
    </svg>
  );
};
