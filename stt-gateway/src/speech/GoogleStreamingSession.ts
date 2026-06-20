import {v2} from '@google-cloud/speech';
import {env} from '../config/env';
import {logger} from '../utils/logger';
import {MEDICAL_PHRASES} from './phraseHints';

const STREAM_RESTART_MS = 4 * 60 * 1000;

type TranscriptHandler = (transcript: string) => void;
type Stream = ReturnType<v2.SpeechClient['_streamingRecognize']>;

export class GoogleStreamingSession {
  private stream: Stream | null = null;
  private client: v2.SpeechClient;
  private restartTimer: ReturnType<typeof setTimeout> | null = null;
  private language: string;
  private committedTranscript = '';
  private readonly onInterim: TranscriptHandler;
  private readonly onFinal: TranscriptHandler;
  private readonly onStreamError: (error: Error) => void;

  constructor(
    onInterim: TranscriptHandler,
    onFinal: TranscriptHandler,
    onStreamError: (error: Error) => void,
  ) {
    this.client = new v2.SpeechClient({
      apiEndpoint: `${env.gcpLocation}-speech.googleapis.com`,
    });
    this.onInterim = onInterim;
    this.onFinal = onFinal;
    this.onStreamError = onStreamError;
    this.language = env.sttLanguage;
  }

  start(language?: string): void {
    if (language) {
      this.language = language;
    }
    this.openStream();
    this.scheduleRestart();
  }

  writeAudio(chunk: Buffer): void {
    if (!this.stream) {
      return;
    }
    this.stream.write({audio: chunk});
  }

  end(): void {
    this.clearRestartTimer();
    if (this.stream) {
      this.stream.end();
      this.stream = null;
    }
  }

  private recognizerPath(): string {
    return `projects/${env.gcpProjectId}/locations/${env.gcpLocation}/recognizers/_`;
  }

  private openStream(): void {
    this.stream = this.client._streamingRecognize();

    this.stream.write({
      recognizer: this.recognizerPath(),
      streamingConfig: {
        config: {
          explicitDecodingConfig: {
            encoding: 'LINEAR16',
            sampleRateHertz: 16000,
            audioChannelCount: 1,
          },
          languageCodes: [this.language],
          model: env.sttModel,
          features: {
            enableAutomaticPunctuation: true,
          },
          adaptation: {
            phraseSets: [
              {
                phrases: MEDICAL_PHRASES.map(phrase => ({
                  value: phrase.value,
                  boost: phrase.boost,
                })),
              },
            ],
          },
        },
        streamingFeatures: {
          interimResults: true,
        },
      },
    });

    this.stream.on('data', response => {
      const result = response.results?.[0];
      if (!result) {
        return;
      }

      const transcript = result.alternatives?.[0]?.transcript?.trim() ?? '';
      if (!transcript) {
        return;
      }

      if (result.isFinal) {
        this.committedTranscript = this.committedTranscript
          ? `${this.committedTranscript} ${transcript}`.trim()
          : transcript;
        this.onFinal(this.committedTranscript);
      } else {
        const display = this.committedTranscript
          ? `${this.committedTranscript} ${transcript}`.trim()
          : transcript;
        this.onInterim(display);
      }
    });

    this.stream.on('error', (error: Error) => {
      logger.error({error}, 'Google STT stream error');
      this.onStreamError(error);
    });
  }

  private scheduleRestart(): void {
    this.clearRestartTimer();
    this.restartTimer = setTimeout(() => {
      logger.info('Restarting Google STT stream before session limit');
      const oldStream = this.stream;
      this.stream = null;
      oldStream?.end();
      this.openStream();
      this.scheduleRestart();
    }, STREAM_RESTART_MS);
  }

  private clearRestartTimer(): void {
    if (this.restartTimer) {
      clearTimeout(this.restartTimer);
      this.restartTimer = null;
    }
  }
}
