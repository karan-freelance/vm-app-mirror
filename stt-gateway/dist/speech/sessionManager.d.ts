import { GoogleStreamingSession } from './GoogleStreamingSession';
export declare class SessionManager {
    private sessions;
    register(id: string, session: GoogleStreamingSession): void;
    get(id: string): GoogleStreamingSession | undefined;
    remove(id: string): void;
    count(): number;
}
export declare const sessionManager: SessionManager;
//# sourceMappingURL=sessionManager.d.ts.map