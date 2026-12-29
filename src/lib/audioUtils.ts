export function formatDuration(seconds: number): string {
  const safe = Number.isFinite(seconds) && seconds > 0 ? Math.round(seconds) : 0;
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function writeAscii(view: DataView, offset: number, str: string): void {
  for (let i = 0; i < str.length; i += 1) {
    view.setUint8(offset + i, str.charCodeAt(i));
  }
}

/**
 * Generates a gentle ~3.2s mono 16-bit PCM WAV lullaby (music box arpeggio in C major)
 * purely client-side for demo discovery of the Boîte à voix feature.
 */
export function createDemoLullabyWavBlob(): { blob: Blob; durationSec: number } {
  const sampleRate = 22050;
  const notesHz = [523.25, 659.25, 783.99, 659.25, 880.0, 783.99]; // C5 E5 G5 E5 A5 G5
  const noteDuration = 0.52;
  const durationSec = Number((notesHz.length * noteDuration + 0.15).toFixed(2));
  const numSamples = Math.floor(sampleRate * durationSec);
  const dataSize = numSamples * 2;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  // RIFF header
  writeAscii(view, 0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeAscii(view, 8, 'WAVE');
  writeAscii(view, 12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // Linear PCM
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true); // byte rate
  view.setUint16(32, 2, true); // block align
  view.setUint16(34, 16, true); // bits per sample
  writeAscii(view, 36, 'data');
  view.setUint32(40, dataSize, true);

  for (let i = 0; i < numSamples; i += 1) {
    const t = i / sampleRate;
    const noteIndex = Math.min(
      notesHz.length - 1,
      Math.floor(t / noteDuration)
    );
    const localT = t - noteIndex * noteDuration;
    const freq = notesHz[noteIndex];

    // Gentle music-box bell envelope (fast soft attack, warm exponential decay)
    const attack = Math.min(1, localT / 0.018);
    const decay = Math.exp(-localT * 4.2);
    const globalFade = t > durationSec - 0.18 ? Math.max(0, (durationSec - t) / 0.18) : 1;
    const wave =
      Math.sin(2 * Math.PI * freq * localT) * 0.72 +
      Math.sin(2 * Math.PI * freq * 2 * localT) * 0.2 +
      Math.sin(2 * Math.PI * freq * 3 * localT) * 0.08;

    const sample = Math.max(-1, Math.min(1, wave * attack * decay * globalFade * 0.35));
    view.setInt16(44 + i * 2, Math.round(sample * 32767), true);
  }

  return {
    blob: new Blob([buffer], { type: 'audio/wav' }),
    durationSec,
  };
}

export function pickSupportedAudioMimeType(): string | undefined {
  if (typeof MediaRecorder === 'undefined') return undefined;
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/ogg;codecs=opus',
  ];
  for (const mime of candidates) {
    if (
      typeof MediaRecorder.isTypeSupported === 'function' &&
      MediaRecorder.isTypeSupported(mime)
    ) {
      return mime;
    }
  }
  return undefined;
}
