import {float32ToInt16Pcm} from '../src/features/speechToText/audio/pcmUtils';

describe('float32ToInt16Pcm', () => {
  it('converts silence to zero samples', () => {
    const input = new Float32Array([0, 0, 0]);
    const buffer = float32ToInt16Pcm(input);
    const output = new Int16Array(buffer);

    expect(Array.from(output)).toEqual([0, 0, 0]);
  });

  it('clamps and scales positive and negative peaks', () => {
    const input = new Float32Array([1, -1, 0.5, -0.5]);
    const buffer = float32ToInt16Pcm(input);
    const output = new Int16Array(buffer);

    expect(output[0]).toBe(0x7fff);
    expect(output[1]).toBe(-0x8000);
    expect(output[2]).toBe(0x3fff);
    expect(output[3]).toBe(-0x4000);
  });

  it('returns an ArrayBuffer with two bytes per sample', () => {
    const input = new Float32Array(1600);
    const buffer = float32ToInt16Pcm(input);

    expect(buffer.byteLength).toBe(3200);
  });
});
