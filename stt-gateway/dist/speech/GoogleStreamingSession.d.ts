type TranscriptHandler = (transcript: string) => void;
export declare class GoogleStreamingSession {
    private stream;
    private client;
    private restartTimer;
    private language;
    private committedTranscript;
    private readonly onInterim;
    private readonly onFinal;
    private readonly onStreamError;
    constructor(onInterim: TranscriptHandler, onFinal: TranscriptHandler, onStreamError: (error: Error) => void);
    start(language?: string): void;
    writeAudio(chunk: Buffer): void;
    end(): void;
    private recognizerPath;
    private openStream;
    private scheduleRestart;
    private clearRestartTimer;
}
export {};
//# sourceMappingURL=GoogleStreamingSession.d.ts.map