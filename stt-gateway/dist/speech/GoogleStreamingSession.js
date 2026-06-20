"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GoogleStreamingSession = void 0;
const speech_1 = require("@google-cloud/speech");
const env_1 = require("../config/env");
const logger_1 = require("../utils/logger");
const phraseHints_1 = require("./phraseHints");
const STREAM_RESTART_MS = 4 * 60 * 1000;
class GoogleStreamingSession {
    stream = null;
    client;
    restartTimer = null;
    language;
    committedTranscript = '';
    onInterim;
    onFinal;
    onStreamError;
    constructor(onInterim, onFinal, onStreamError) {
        this.client = new speech_1.v2.SpeechClient({
            apiEndpoint: `${env_1.env.gcpLocation}-speech.googleapis.com`,
        });
        this.onInterim = onInterim;
        this.onFinal = onFinal;
        this.onStreamError = onStreamError;
        this.language = env_1.env.sttLanguage;
    }
    start(language) {
        if (language) {
            this.language = language;
        }
        this.openStream();
        this.scheduleRestart();
    }
    writeAudio(chunk) {
        if (!this.stream) {
            return;
        }
        this.stream.write({ audio: chunk });
    }
    end() {
        this.clearRestartTimer();
        if (this.stream) {
            this.stream.end();
            this.stream = null;
        }
    }
    recognizerPath() {
        return `projects/${env_1.env.gcpProjectId}/locations/${env_1.env.gcpLocation}/recognizers/_`;
    }
    openStream() {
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
                    model: env_1.env.sttModel,
                    features: {
                        enableAutomaticPunctuation: true,
                    },
                    adaptation: {
                        phraseSets: [
                            {
                                phrases: phraseHints_1.MEDICAL_PHRASES.map(phrase => ({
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
            }
            else {
                const display = this.committedTranscript
                    ? `${this.committedTranscript} ${transcript}`.trim()
                    : transcript;
                this.onInterim(display);
            }
        });
        this.stream.on('error', (error) => {
            logger_1.logger.error({ error }, 'Google STT stream error');
            this.onStreamError(error);
        });
    }
    scheduleRestart() {
        this.clearRestartTimer();
        this.restartTimer = setTimeout(() => {
            logger_1.logger.info('Restarting Google STT stream before session limit');
            const oldStream = this.stream;
            this.stream = null;
            oldStream?.end();
            this.openStream();
            this.scheduleRestart();
        }, STREAM_RESTART_MS);
    }
    clearRestartTimer() {
        if (this.restartTimer) {
            clearTimeout(this.restartTimer);
            this.restartTimer = null;
        }
    }
}
exports.GoogleStreamingSession = GoogleStreamingSession;
//# sourceMappingURL=GoogleStreamingSession.js.map