import http from 'http';
import express from 'express';
import { assertEnv, env } from './config/env';
import { createSpeechWss } from './websocket/server';
import { sessionManager } from './speech/sessionManager';
import { logger } from './utils/logger';

assertEnv();

const app = express();

app.get('/healthz', (_req, res) => {
  res.json({
    status: 'ok',
    activeSessions: sessionManager.count(),
  });
});

const server = http.createServer(app);
createSpeechWss(server);

server.listen(env.port, () => {
  logger.info({ port: env.port }, 'STT gateway listening');
});
