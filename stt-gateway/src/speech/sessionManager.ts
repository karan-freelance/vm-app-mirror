import { GoogleStreamingSession } from './GoogleStreamingSession';

export class SessionManager {
  private sessions = new Map<string, GoogleStreamingSession>();

  register(id: string, session: GoogleStreamingSession): void {
    this.remove(id);
    this.sessions.set(id, session);
  }

  get(id: string): GoogleStreamingSession | undefined {
    return this.sessions.get(id);
  }

  remove(id: string): void {
    const session = this.sessions.get(id);
    if (session) {
      session.end();
      this.sessions.delete(id);
    }
  }

  count(): number {
    return this.sessions.size;
  }
}

export const sessionManager = new SessionManager();
