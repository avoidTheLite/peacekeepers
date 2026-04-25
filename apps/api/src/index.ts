import http from 'node:http';
import { createApp } from './app.ts';
import { env } from './config.ts';
import { createLogger } from '@peacekeepers/util';
import { attachWsServer } from './ws/wsServer.ts';

const logger = createLogger({ module: 'index' });

const app = createApp();
const server = http.createServer(app);

attachWsServer(server);

server.listen(env.PORT, () => {
  logger.info({ port: env.PORT }, 'peacekeepers api listening');
});
