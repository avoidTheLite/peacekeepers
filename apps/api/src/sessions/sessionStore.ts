import { v4 as uuidv4 } from 'uuid';
import type { GameState } from '@peacekeepers/types';
import { createGameState } from '../game/state.ts';
import { tick } from '../game/tick.ts';
import { env } from '../config.ts';
import { createLogger } from '@peacekeepers/util';

const logger = createLogger({ module: 'sessionStore' });

type Session = {
  id: string;
  joinCode: string;
  state: GameState;
  intervalId: ReturnType<typeof setInterval> | null;
  subscribers: Set<(state: GameState) => void>;
};

const sessions = new Map<string, Session>();
const sessionsByCode = new Map<string, string>();

const generateJoinCode = (): string => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
};

export const createSession = (scenarioId?: string): Session => {
  const id = uuidv4();
  let joinCode = generateJoinCode();
  while (sessionsByCode.has(joinCode)) joinCode = generateJoinCode();

  const state = createGameState(id);

  const session: Session = {
    id,
    joinCode,
    state,
    intervalId: null,
    subscribers: new Set(),
  };

  sessions.set(id, session);
  sessionsByCode.set(joinCode, id);

  // Start tick loop
  const intervalMs = env.TICK_INTERVAL_MS;
  session.intervalId = setInterval(() => {
    tick(session.state);
    if (session.subscribers.size > 0) {
      for (const cb of session.subscribers) cb(session.state);
    }
    if (session.state.gameOver) {
      stopSession(id);
    }
  }, intervalMs);

  logger.info({ sessionId: id, joinCode, scenarioId }, 'session created');
  return session;
};

export const getSession = (id: string): Session | undefined => sessions.get(id);

export const getSessionByCode = (code: string): Session | undefined => {
  const id = sessionsByCode.get(code.toUpperCase());
  return id ? sessions.get(id) : undefined;
};

export const stopSession = (id: string): void => {
  const session = sessions.get(id);
  if (!session) return;
  if (session.intervalId) clearInterval(session.intervalId);
  session.intervalId = null;
  logger.info({ sessionId: id }, 'session stopped');
};

export const subscribeToSession = (id: string, cb: (state: GameState) => void): (() => void) => {
  const session = sessions.get(id);
  if (!session) return () => {};
  session.subscribers.add(cb);
  return () => session.subscribers.delete(cb);
};
