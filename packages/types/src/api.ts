import { z } from 'zod';
import type { ToolAction } from './game.ts';

// ---------------------------------------------------------------------------
// WebSocket messages (client ↔ server)
// ---------------------------------------------------------------------------

export const WsClientMessage = z.discriminatedUnion('type', [
  z.object({ type: z.literal('join'), sessionId: z.string(), groupKey: z.string().optional() }),
  z.object({ type: z.literal('leave'), sessionId: z.string() }),
  z.object({
    type: z.literal('action'),
    sessionId: z.string(),
    action: z.custom<ToolAction>(),
    nodeId: z.string().optional(),
    edgeId: z.string().optional(),
    targetGroupKey: z.string().optional(),
  }),
  z.object({ type: z.literal('set_speed'), sessionId: z.string(), speed: z.enum(['1x', '2x', '4x', 'demo']) }),
  z.object({ type: z.literal('ping') }),
]);
export type WsClientMessage = z.infer<typeof WsClientMessage>;

export const WsServerMessage = z.discriminatedUnion('type', [
  z.object({ type: z.literal('state_snapshot'), state: z.unknown() }),
  z.object({ type: z.literal('tick'), tick: z.number(), statePatch: z.unknown() }),
  z.object({ type: z.literal('action_ack'), actionId: z.string(), success: z.boolean(), message: z.string().optional() }),
  z.object({ type: z.literal('quarter_end'), report: z.unknown() }),
  z.object({ type: z.literal('game_over'), reason: z.string() }),
  z.object({ type: z.literal('error'), message: z.string() }),
  z.object({ type: z.literal('pong') }),
]);
export type WsServerMessage = z.infer<typeof WsServerMessage>;

// ---------------------------------------------------------------------------
// REST API shapes
// ---------------------------------------------------------------------------

export const CreateSessionBody = z.object({
  scenarioId: z.string().optional(),
  speed: z.enum(['1x', '2x', '4x', 'demo']).default('1x'),
  groupCount: z.number().min(1).max(13).default(1),
});
export type CreateSessionBody = z.infer<typeof CreateSessionBody>;

export const CreateSessionResponse = z.object({
  sessionId: z.string(),
  joinCode: z.string(),
  wsUrl: z.string(),
});
export type CreateSessionResponse = z.infer<typeof CreateSessionResponse>;

export const ActionBody = z.object({
  action: z.string(),
  nodeId: z.string().optional(),
  edgeId: z.string().optional(),
  targetGroupKey: z.string().optional(),
});
export type ActionBody = z.infer<typeof ActionBody>;

export const ActionResponse = z.object({
  success: z.boolean(),
  message: z.string(),
  opsPointsSpent: z.number().optional(),
  coverageTokensSpent: z.number().optional(),
});
export type ActionResponse = z.infer<typeof ActionResponse>;
