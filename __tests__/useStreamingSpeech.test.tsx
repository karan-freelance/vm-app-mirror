import React from 'react';
import TestRenderer, {act} from 'react-test-renderer';

import {useStreamingSpeech} from '../src/features/speechToText/hooks/useStreamingSpeech';
import {
  END_GRACE_MS,
  INITIAL_SILENCE_TIMEOUT_MS,
  STOP_DELAY_MS,
} from '../src/features/speechToText/constants';

const mockConnect = jest.fn();
const mockSendAudio = jest.fn();
const mockSendEnd = jest.fn();
const mockClose = jest.fn();
const mockAudioStart = jest.fn();
const mockAudioStop = jest.fn();

let wsCallbacks: {
  onReady: () => void;
  onInterim: (transcript: string) => void;
  onFinal: (transcript: string) => void;
  onError: (code: string, message: string) => void;
  onClose: () => void;
} | null = null;

jest.mock('../src/features/speechToText/network/SpeechWebSocketClient', () => ({
  SpeechWebSocketClient: jest.fn().mockImplementation(() => ({
    connect: (...args: unknown[]) => {
      wsCallbacks = args[1] as typeof wsCallbacks;
      return mockConnect(...args);
    },
    sendAudio: (...args: unknown[]) => mockSendAudio(...args),
    sendEnd: (...args: unknown[]) => mockSendEnd(...args),
    close: (...args: unknown[]) => mockClose(...args),
  })),
}));

jest.mock('../src/features/speechToText/audio/AudioCaptureService', () => ({
  AudioCaptureService: jest.fn().mockImplementation(() => ({
    start: (...args: unknown[]) => mockAudioStart(...args),
    stop: (...args: unknown[]) => mockAudioStop(...args),
  })),
}));

type HookState = ReturnType<typeof useStreamingSpeech>;

function renderSpeechHook(
  token: string,
  onError?: (message: string) => void,
): {state: HookState} {
  const state = {} as HookState;

  function Harness() {
    const hook = useStreamingSpeech(token, {onError});
    Object.assign(state, hook);
    return null;
  }

  TestRenderer.create(<Harness />);
  return {state};
}

describe('useStreamingSpeech', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    wsCallbacks = null;
    mockConnect.mockImplementation(async () => undefined);
  });

  it('starts listening after websocket ready and streams audio chunks', async () => {
    const {state} = renderSpeechHook('token-123');

    await act(async () => {
      await state.start();
    });

    expect(mockConnect).toHaveBeenCalled();

    act(() => {
      wsCallbacks?.onReady();
    });

    expect(mockAudioStart).toHaveBeenCalled();
    expect(state.isListening).toBe(true);

    act(() => {
      wsCallbacks?.onInterim('hello');
    });

    expect(state.transcript).toBe('hello');
  });

  it('auto-stops after initial silence timeout', async () => {
    jest.useFakeTimers();
    const {state} = renderSpeechHook('token-123');

    await act(async () => {
      await state.start();
    });

    act(() => {
      wsCallbacks?.onReady();
    });

    act(() => {
      jest.advanceTimersByTime(INITIAL_SILENCE_TIMEOUT_MS + STOP_DELAY_MS);
    });

    act(() => {
      jest.advanceTimersByTime(END_GRACE_MS);
    });

    expect(mockSendEnd).toHaveBeenCalled();
    expect(mockAudioStop).toHaveBeenCalled();
    expect(state.isListening).toBe(false);

    jest.useRealTimers();
  });

  it('stops manually and flushes final transcript', async () => {
    jest.useFakeTimers();
    const {state} = renderSpeechHook('token-123');

    await act(async () => {
      await state.start();
    });

    act(() => {
      wsCallbacks?.onReady();
      wsCallbacks?.onInterim('book appointment');
    });

    act(() => {
      state.stop();
    });

    act(() => {
      wsCallbacks?.onFinal('book appointment tomorrow');
      jest.advanceTimersByTime(STOP_DELAY_MS + END_GRACE_MS);
    });

    expect(state.transcript).toBe('book appointment tomorrow');
    expect(state.isListening).toBe(false);
    expect(mockSendEnd).toHaveBeenCalled();

    jest.useRealTimers();
  });

  it('surfaces websocket errors and resets listening state', async () => {
    const onError = jest.fn();
    const {state} = renderSpeechHook('token-123', onError);

    await act(async () => {
      await state.start();
    });

    act(() => {
      wsCallbacks?.onError('WS_ERROR', 'Speech connection lost');
    });

    expect(onError).toHaveBeenCalledWith('Speech connection lost');
    expect(state.isListening).toBe(false);
    expect(mockAudioStop).toHaveBeenCalled();
  });
});
