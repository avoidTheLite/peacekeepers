import { Router, type Router as ExpressRouter } from 'express';
import bodyParser from 'body-parser';
import { sessionsController } from './sessionsController.ts';

export const sessionsRouter: ExpressRouter = Router();
sessionsRouter.use(bodyParser.json());

const ctrl = sessionsController();

sessionsRouter.post('/', ctrl.create);
sessionsRouter.get('/:id', ctrl.getById);
sessionsRouter.get('/:id/state', ctrl.getState);
sessionsRouter.post('/:id/actions', ctrl.applyAction);
