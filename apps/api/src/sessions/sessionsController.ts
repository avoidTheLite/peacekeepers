import type { Request, Response } from 'express';
import { CreateSessionBody, ActionBody } from '@peacekeepers/types';
import { NotFoundError, ValidationError } from '@peacekeepers/types';
import { createSession, getSession } from './sessionStore.ts';
import { applyToolAction } from '../game/tools.ts';
import { env } from '../config.ts';

export const sessionsController = () => {
  const create = (req: Request, res: Response): void => {
    const result = CreateSessionBody.safeParse(req.body ?? {});
    if (!result.success) throw new ValidationError(result.error.message);

    const session = createSession(result.data.scenarioId);
    res.status(201).json({
      sessionId: session.id,
      joinCode: session.joinCode,
      wsUrl: `ws://localhost:${env.PORT}/ws?session=${session.id}`,
    });
  };

  const getById = (req: Request, res: Response): void => {
    const session = getSession(String(req.params['id'] ?? ''));
    if (!session) throw new NotFoundError('Session not found');
    res.json({ sessionId: session.id, joinCode: session.joinCode });
  };

  const getState = (req: Request, res: Response): void => {
    const session = getSession(String(req.params['id'] ?? ''));
    if (!session) throw new NotFoundError('Session not found');
    res.json(session.state);
  };

  const applyAction = (req: Request, res: Response): void => {
    const session = getSession(String(req.params['id'] ?? ''));
    if (!session) throw new NotFoundError('Session not found');

    const result = ActionBody.safeParse(req.body);
    if (!result.success) throw new ValidationError(result.error.message);

    const outcome = applyToolAction(session.state, result.data);
    res.json(outcome);
  };

  return { create, getById, getState, applyAction };
};
