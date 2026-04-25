import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import { errorHandler } from '@peacekeepers/util';
import { sessionsRouter } from './sessions/sessionsRouter.ts';
import { env } from './config.ts';
import { createLogger } from '@peacekeepers/util';

const logger = createLogger({ module: 'app' });

export const createApp = (): express.Express => {
  const app = express();

  app.use(cors({ origin: env.CORS_ORIGIN }));

  app.use((req, _res, next) => {
    logger.info({ method: req.method, url: req.url }, 'request');
    next();
  });

  app.use('/sessions', sessionsRouter);

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.use(errorHandler);

  return app;
};
