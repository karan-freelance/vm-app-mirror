export const STT_SAMPLE_RATE = 16_000;
export const STT_CHUNK_MS = 100;
export const STT_BUFFER_SAMPLES = (STT_SAMPLE_RATE * STT_CHUNK_MS) / 1000;

/** Update after deploying stt-gateway */
// export const STT_WS_URL = __DEV__
//   ? 'ws://192.168.1.4:8080/v1/speech/stream'
//   : 'wss://your-stt-gateway-host/v1/speech/stream';

// ⁠https://95jsgqqv-8080.inc1.devtunnels.ms/

// wss://backed-sharing-earnings-cage.trycloudflare.com/v1/speech/stream
// https://chat-dev.ayushmanager.com/
export const STT_WS_URL = 'wss://chat-dev.ayushmanager.com/v1/speech/stream';

export const STT_LANGUAGE = 'en-US';

/** Auto-stop if the user never speaks after tapping the mic. */
export const INITIAL_SILENCE_TIMEOUT_MS = 10000;
/** Brief delay before stop so the last partial results can flush. */
export const STOP_DELAY_MS = 350;
/** Wait for late final results before leaving listening UI. */
export const END_GRACE_MS = 450;

export const STT_MAX_RECONNECT_ATTEMPTS = 3;
