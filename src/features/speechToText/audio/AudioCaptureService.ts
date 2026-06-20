import {AudioContext, AudioRecorder} from 'react-native-audio-api';

import {STT_BUFFER_SAMPLES, STT_SAMPLE_RATE} from '../constants';
import {float32ToInt16Pcm} from './pcmUtils';

type AudioChunkHandler = (pcm: ArrayBuffer) => void;

export class AudioCaptureService {
  private context: AudioContext | null = null;
  private recorder: AudioRecorder | null = null;
  private onChunk: AudioChunkHandler | null = null;

  start(onChunk: AudioChunkHandler): void {
    this.onChunk = onChunk;
    this.context = new AudioContext({sampleRate: STT_SAMPLE_RATE});
    const adapter = this.context.createRecorderAdapter();

    this.recorder = new AudioRecorder({
      sampleRate: STT_SAMPLE_RATE,
      bufferLengthInSamples: STT_BUFFER_SAMPLES,
    });

    this.recorder.onAudioReady(({buffer, numFrames}) => {
      const channel = buffer.getChannelData(0);
      const frames = channel.subarray(0, numFrames);
      this.onChunk?.(float32ToInt16Pcm(frames));
    });

    this.recorder.connect(adapter);
    this.recorder.start();
  }

  stop(): void {
    try {
      this.recorder?.stop();
      this.recorder?.disconnect();
    } catch (error) {
      console.error('AudioCaptureService stop error:', error);
    }
    this.recorder = null;
    try {
      this.context?.close();
    } catch (error) {
      console.error('AudioCaptureService context close error:', error);
    }
    this.context = null;
    this.onChunk = null;
  }
}
