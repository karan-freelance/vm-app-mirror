"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sessionManager = exports.SessionManager = void 0;
class SessionManager {
    sessions = new Map();
    register(id, session) {
        this.remove(id);
        this.sessions.set(id, session);
    }
    get(id) {
        return this.sessions.get(id);
    }
    remove(id) {
        const session = this.sessions.get(id);
        if (session) {
            session.end();
            this.sessions.delete(id);
        }
    }
    count() {
        return this.sessions.size;
    }
}
exports.SessionManager = SessionManager;
exports.sessionManager = new SessionManager();
//# sourceMappingURL=sessionManager.js.map