// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { createDemoLullabyWavBlob, formatDuration } from '../audioUtils';

describe('audio utilities', () => {
  it('formats durations as mm:ss', () => {
    expect(formatDuration(0)).toBe('00:00');
    expect(formatDuration(5)).toBe('00:05');
    expect(formatDuration(65)).toBe('01:05');
    expect(formatDuration(-4)).toBe('00:00');
  });

  it('generates a valid PCM RIFF/WAVE demo lullaby blob', async () => {
    const { blob, durationSec } = createDemoLullabyWavBlob();
    expect(durationSec).toBeGreaterThan(2);
    expect(blob.type).toBe('audio/wav');
    expect(blob.size).toBeGreaterThan(44);

    const header = new Uint8Array(await blob.slice(0, 12).arrayBuffer());
    const riff = String.fromCharCode(...header.slice(0, 4));
    const wave = String.fromCharCode(...header.slice(8, 12));
    expect(riff).toBe('RIFF');
    expect(wave).toBe('WAVE');
  });
});
