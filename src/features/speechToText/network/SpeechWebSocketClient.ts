import {
  STT_LANGUAGE,
  STT_MAX_RECONNECT_ATTEMPTS,
  STT_WS_URL,
} from '../constants';
import type {ServerMessage} from '../types';

export type SpeechWebSocketCallbacks = {
  onReady: () => void;
  onInterim: (transcript: string) => void;
  onFinal: (transcript: string) => void;
  onError: (code: string, message: string) => void;
  onClose: () => void;
};

const RECONNECT_BASE_MS = 500;

export class SpeechWebSocketClient {
  private ws: WebSocket | null = null;
  private reconnectAttempts = 0;
  private intentionallyClosed = false;
  private callbacks: SpeechWebSocketCallbacks | null = null;
  private authToken = '';

  async connect(
    token: string,
    callbacks: SpeechWebSocketCallbacks,
  ): Promise<void> {
    this.authToken = token;
    this.callbacks = callbacks;
    this.intentionallyClosed = false;
    this.reconnectAttempts = 0;
    await this.openConnection();
  }

  sendAudio(pcm: ArrayBuffer): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(pcm);
    }
  }

  sendEnd(): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({type: 'end'}));
    }
  }

  close(): void {
    this.intentionallyClosed = true;
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  private openConnection(): Promise<void> {
    return new Promise((resolve, reject) => {
      const ws = new WebSocket(STT_WS_URL);
      ws.binaryType = 'arraybuffer';
      this.ws = ws;

      ws.onopen = () => {
        ws.send(
          JSON.stringify({
            type: 'start',
            language: STT_LANGUAGE,
            token: this.authToken,
          }),
        );
      };

      ws.onmessage = event => {
        if (typeof event.data !== 'string') {
          return;
        }

        let message: ServerMessage;
        try {
          message = JSON.parse(event.data) as ServerMessage;
        } catch {
          this.callbacks?.onError('INVALID_MESSAGE', 'Invalid server message');
          return;
        }

        switch (message.type) {
          case 'ready':
            this.reconnectAttempts = 0;
            this.callbacks?.onReady();
            resolve();
            break;
          case 'interim':
            this.callbacks?.onInterim(message.transcript);
            break;
          case 'final':
            this.callbacks?.onFinal(message.transcript);
            break;
          case 'error':
            this.callbacks?.onError(message.code, message.message);
            if (message.code === 'UNAUTHORIZED') {
              this.intentionallyClosed = true;
              ws.close();
              reject(new Error(message.message));
            }
            break;
          default:
            break;
        }
      };

      ws.onerror = () => {
        const error = new Error('WebSocket connection failed');
        if (this.reconnectAttempts === 0) {
          reject(error);
        }
        this.callbacks?.onError('WS_ERROR', error.message);
      };

      ws.onclose = () => {
        this.ws = null;

        if (this.intentionallyClosed) {
          this.callbacks?.onClose();
          return;
        }

        if (this.reconnectAttempts < STT_MAX_RECONNECT_ATTEMPTS) {
          this.reconnectAttempts += 1;
          const delay = RECONNECT_BASE_MS * 2 ** (this.reconnectAttempts - 1);
          setTimeout(() => {
            if (!this.intentionallyClosed && this.callbacks) {
              this.openConnection().catch(() => {
                this.callbacks?.onClose();
              });
            }
          }, delay);
          return;
        }

        this.callbacks?.onError(
          'WS_DISCONNECTED',
          'Speech connection lost. Please try again.',
        );
        this.callbacks?.onClose();
      };
    });
  }
}
