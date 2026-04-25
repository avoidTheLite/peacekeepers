import type { IncomingMessage, Server } from 'node:http';
import { WebSocketServer, WebSocket } from 'ws';
import { WsClientMessage } from '@peacekeepers/types';
import { createLogger } from '@peacekeepers/util';
import { getSession, subscribeToSession } from '../sessions/sessionStore.ts';
import { applyToolAction } from '../game/tools.ts';

const logger = createLogger({ module: 'wsServer' });

const send = (ws: WebSocket, msg: object): void => {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(msg));
  }
};

export const attachWsServer = (server: Server): void => {
  const wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws: WebSocket, req: IncomingMessage) => {
    const url = new URL(req.url ?? '', 'http://localhost');
    const sessionId = url.searchParams.get('session');
    let unsubscribe: (() => void) | null = null;

    logger.info({ sessionId }, 'ws client connected');

    if (sessionId) {
      const session = getSession(sessionId);
      if (session) {
        // Send initial snapshot
        send(ws, { type: 'state_snapshot', state: session.state });

        // Subscribe to tick updates
        unsubscribe = subscribeToSession(sessionId, (state) => {
          send(ws, { type: 'tick', tick: state.tick, statePatch: state });
          if (state.gameOver) {
            send(ws, { type: 'game_over', reason: state.gameOverReason });
          }
        });
      } else {
        send(ws, { type: 'error', message: 'Session not found' });
      }
    }

    ws.on('message', (raw) => {
      let parsed: unknown;
      try {
        parsed = JSON.parse(raw.toString());
      } catch {
        send(ws, { type: 'error', message: 'Invalid JSON' });
        return;
      }

      const result = WsClientMessage.safeParse(parsed);
      if (!result.success) {
        send(ws, { type: 'error', message: 'Invalid message format' });
        return;
      }

      const msg = result.data;

      if (msg.type === 'ping') {
        send(ws, { type: 'pong' });
        return;
      }

      if (msg.type === 'action') {
        const session = getSession(msg.sessionId);
        if (!session) {
          send(ws, { type: 'error', message: 'Session not found' });
          return;
        }
        const outcome = applyToolAction(session.state, {
          action: msg.action,
          nodeId: msg.nodeId,
          edgeId: msg.edgeId,
          targetGroupKey: msg.targetGroupKey,
        });
        send(ws, { type: 'action_ack', actionId: '', success: outcome.success, message: outcome.message });
      }

      if (msg.type === 'set_speed') {
        const session = getSession(msg.sessionId);
        if (session) session.state.speed = msg.speed;
      }
    });

    ws.on('close', () => {
      logger.info({ sessionId }, 'ws client disconnected');
      unsubscribe?.();
    });

    ws.on('error', (err) => {
      logger.error({ err, sessionId }, 'ws error');
    });
  });
};
