import express from 'express';
import cors from 'cors';
import { env } from './shared/config/env';
import { apiRouter } from './di/container';
import { errorHandlerMiddleware } from './presentation/http/middlewares/error-handler.middleware';

export function createApp() {
  const app = express();
  app.use(cors({ origin: env.corsOrigin }));
  app.use(express.json());
  app.get('/health', (_req, res) => res.json({ status: 'ok' }));
  app.use('/api', apiRouter);
  app.use(errorHandlerMiddleware);
  return app;
}
