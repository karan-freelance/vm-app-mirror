"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const http_1 = __importDefault(require("http"));
const express_1 = __importDefault(require("express"));
const env_1 = require("./config/env");
const server_1 = require("./websocket/server");
const sessionManager_1 = require("./speech/sessionManager");
const logger_1 = require("./utils/logger");
(0, env_1.assertEnv)();
const app = (0, express_1.default)();
app.get('/healthz', (_req, res) => {
    res.json({
        status: 'ok',
        activeSessions: sessionManager_1.sessionManager.count(),
    });
});
const server = http_1.default.createServer(app);
(0, server_1.createSpeechWss)(server);
server.listen(env_1.env.port, () => {
    logger_1.logger.info({ port: env_1.env.port }, 'STT gateway listening');
});
//# sourceMappingURL=index.js.map