export type SpeechState =
  | 'idle'
  | 'connecting'
  | 'listening'
  | 'processing'
  | 'error';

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

export type ServerMessage =
  | ServerReadyMessage
  | ServerInterimMessage
  | ServerFinalMessage
  | ServerErrorMessage;

export type ClientStartMessage = {
  type: 'start';
  language: string;
  token: string;
};

export type ClientEndMessage = {
  type: 'end';
};
