export type ClientStartMessage = {
    type: 'start';
    language?: string;
    token: string;
};
export type ClientEndMessage = {
    type: 'end';
};
export type ClientMessage = ClientStartMessage | ClientEndMessage;
export type ServerReadyMessage = {
    type: 'ready';
};
export type ServerInterimMessage = {
    type: 'interim';
    transcript: string;
};
export type ServerFinalMessage = {
    type: 'final';
    transcript: string;
};
export type ServerErrorMessage = {
    type: 'error';
    code: string;
    message: string;
};
export type ServerMessage = ServerReadyMessage | ServerInterimMessage | ServerFinalMessage | ServerErrorMessage;
export declare function parseClientMessage(raw: string): ClientMessage | null;
export declare function sendJson(send: (data: string) => void, message: ServerMessage): void;
//# sourceMappingURL=protocol.d.ts.map