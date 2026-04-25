import type { NodeDefinition, LayerDefinition } from '@peacekeepers/types';

/** Convert topology node fractions to SVG pixel coords */
export const fracToSvg = (
  xFraction: number,
  yFraction: number,
  svgWidth: number,
  svgHeight: number,
): { x: number; y: number } => ({
  x: Math.round(xFraction * svgWidth),
  y: Math.round(yFraction * svgHeight),
});

/** Build coordinate lookup map from topology */
export const buildCoordMap = (
  nodes: NodeDefinition[],
  layers: LayerDefinition[],
  svgWidth: number,
  svgHeight: number,
): Map<string, { x: number; y: number }> => {
  const layerY = new Map<string, number>(layers.map((l) => [l.key, l.yFraction]));
  const coords = new Map<string, { x: number; y: number }>();
  for (const node of nodes) {
    const y = layerY.get(node.layer) ?? 0.5;
    coords.set(node.id, fracToSvg(node.xFraction, y, svgWidth, svgHeight));
  }
  return coords;
};
