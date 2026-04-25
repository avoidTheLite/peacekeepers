import type { NodeStatus, NodeType } from '@peacekeepers/types';

/** Map node type → CSS HSL var name */
export const NODE_TYPE_COLOR: Record<NodeType, string> = {
  client: 'var(--pk-col-client)',
  gateway: 'var(--pk-col-gateway)',
  bff: 'var(--pk-col-bff)',
  service: 'var(--pk-col-service)',
  lambda: 'var(--pk-col-lambda)',
  db: 'var(--pk-col-db)',
  queue: 'var(--pk-col-queue)',
  external: 'var(--pk-col-external)',
};

/** Map status → CSS HSL var name */
export const STATUS_COLOR: Record<NodeStatus, string> = {
  nominal: 'var(--pk-status-nominal)',
  degraded: 'var(--pk-status-degraded)',
  critical: 'var(--pk-status-critical)',
  down: 'var(--pk-status-down)',
};

/** Node radii by type */
export const NODE_RADIUS: Record<NodeType, number> = {
  client: 12,
  gateway: 14,
  bff: 13,
  service: 12,
  lambda: 11,
  db: 13,
  queue: 11,
  external: 11,
};
