"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createSpeechWss = createSpeechWss;
const ws_1 = require("ws");
const crypto_1 = require("crypto");
const validateToken_1 = require("../auth/validateToken");
const GoogleStreamingSession_1 = require("../speech/GoogleStreamingSession");
const sessionManager_1 = require("../speech/sessionManager");
const logger_1 = require("../utils/logger");
const protocol_1 = require("./protocol");
function toBuffer(data) {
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
function createSpeechWss(server) {
    const wss = new ws_1.WebSocketServer({ server, path: '/v1/speech/stream' });
    wss.on('connection', (ws) => {
        const connectionId = (0, crypto_1.randomUUID)();
        let started = false;
        let authToken = '';
        const send = (data) => {
            if (ws.readyState === ws_1.WebSocket.OPEN) {
                ws.send(data);
            }
        };
        const cleanup = () => {
            sessionManager_1.sessionManager.remove(connectionId);
            started = false;
        };
        ws.on('message', async (data, isBinary) => {
            if (!isBinary) {
                const text = data.toString();
                const message = (0, protocol_1.parseClientMessage)(text);
                if (!message) {
                    (0, protocol_1.sendJson)(send, {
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
                    const startMsg = message;
                    const valid = await (0, validateToken_1.validateToken)(startMsg.token);
                    if (!valid) {
                        (0, protocol_1.sendJson)(send, {
                            type: 'error',
                            code: 'UNAUTHORIZED',
                            message: 'Invalid auth token',
                        });
                        ws.close(4401, 'Unauthorized');
                        return;
                    }
                    authToken = startMsg.token;
                    started = true;
                    const session = new GoogleStreamingSession_1.GoogleStreamingSession(transcript => (0, protocol_1.sendJson)(send, { type: 'interim', transcript }), transcript => (0, protocol_1.sendJson)(send, { type: 'final', transcript }), error => {
                        (0, protocol_1.sendJson)(send, {
                            type: 'error',
                            code: 'STT_ERROR',
                            message: error.message,
                        });
                    });
                    sessionManager_1.sessionManager.register(connectionId, session);
                    session.start(startMsg.language);
                    (0, protocol_1.sendJson)(send, { type: 'ready' });
                    logger_1.logger.info({ connectionId }, 'STT session started');
                    return;
                }
                if (message.type === 'end') {
                    sessionManager_1.sessionManager.remove(connectionId);
                    started = false;
                    logger_1.logger.info({ connectionId }, 'STT session ended by client');
                    return;
                }
                return;
            }
            if (!started) {
                return;
            }
            const session = sessionManager_1.sessionManager.get(connectionId);
            if (!session) {
                return;
            }
            session.writeAudio(toBuffer(data));
        });
        ws.on('close', () => {
            logger_1.logger.info({ connectionId, authToken: authToken ? 'present' : 'none' }, 'WebSocket closed');
            cleanup();
        });
        ws.on('error', error => {
            logger_1.logger.error({ connectionId, error }, 'WebSocket error');
            cleanup();
        });
    });
    return wss;
}
//# sourceMappingURL=server.js.map