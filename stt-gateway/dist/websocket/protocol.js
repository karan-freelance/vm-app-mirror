"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseClientMessage = parseClientMessage;
exports.sendJson = sendJson;
function parseClientMessage(raw) {
    try {
        const parsed = JSON.parse(raw);
        if (parsed.type === 'start' || parsed.type === 'end') {
            return parsed;
        }
        return null;
    }
    catch {
        return null;
    }
}
function sendJson(send, message) {
    send(JSON.stringify(message));
}
//# sourceMappingURL=protocol.js.map