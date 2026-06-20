import { WebSocketServer, WebSocket, RawData } from 'ws';
import { randomUUID } from 'crypto';
import type { Server } from 'http';
import { validateToken } from '../auth/validateToken';
import { GoogleStreamingSession } from '../speech/GoogleStreamingSession';
import { sessionManager } from '../speech/sessionManager';
import { logger } from '../utils/logger';
import {
  parseClientMessage,
  sendJson,
  type ClientStartMessage,
} from './protocol';

function toBuffer(data: RawData): Buffer {
  if (Buffer.isBuffer(data)) {
    return data;
  }
  if (data instanceof ArrayBuffer) {
    return Buffer.from(data);
  }
  if (Array.isArray(data)) {
    return Buffer.concat(data);
  }
  return Buffer.from(data);
}

export function createSpeechWss(server: Server): WebSocketServer {
  const wss = new WebSocketServer({ server, path: '/v1/speech/stream' });

  wss.on('connection', (ws: WebSocket) => {
    const connectionId = randomUUID();
    let started = false;
    let authToken = '';

    const send = (data: string) => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(data);
      }
    };

    const cleanup = () => {
      sessionManager.remove(connectionId);
      started = false;
    };

    ws.on('message', async (data: RawData, isBinary: boolean) => {
      if (!isBinary) {
        const text = data.toString();
        const message = parseClientMessage(text);

        if (!message) {
          sendJson(send, {
            type: 'error',
            code: 'INVALID_MESSAGE',
            message: 'Invalid control message',
          });
          return;
        }

        if (message.type === 'start') {
          if (started) {
            return;
          }

          const startMsg = message as ClientStartMessage;
          const valid = await validateToken(startMsg.token);
          if (!valid) {
            sendJson(send, {
              type: 'error',
              code: 'UNAUTHORIZED',
              message: 'Invalid auth token',
            });
            ws.close(4401, 'Unauthorized');
            return;
          }

          authToken = startMsg.token;
          started = true;

          const session = new GoogleStreamingSession(
            transcript => sendJson(send, { type: 'interim', transcript }),
            transcript => sendJson(send, { type: 'final', transcript }),
            error => {
              sendJson(send, {
                type: 'error',
                code: 'STT_ERROR',
                message: error.message,
              });
            },
          );

          sessionManager.register(connectionId, session);
          session.start(startMsg.language);

          sendJson(send, { type: 'ready' });
          logger.info({ connectionId }, 'STT session started');
          return;
        }

        if (message.type === 'end') {
          sessionManager.remove(connectionId);
          started = false;
          logger.info({connectionId}, 'STT session ended by client');
          return;
        }

        return;
      }

      if (!started) {
        return;
      }

      const session = sessionManager.get(connectionId);
      if (!session) {
        return;
      }

      session.writeAudio(toBuffer(data));
    });

    ws.on('close', () => {
      logger.info({ connectionId, authToken: authToken ? 'present' : 'none' }, 'WebSocket closed');
      cleanup();
    });

    ws.on('error', error => {
      logger.error({ connectionId, error }, 'WebSocket error');
      cleanup();
    });
  });

  return wss;
}
