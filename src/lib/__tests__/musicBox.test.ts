// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  encodeStereoWavBlob,
  renderTrackToStereoPcm,
} from '../lullabyRenderer';
import {
  ALL_MUSIC_TRACKS,
  AMBIENCE_TRACKS,
  DEFAULT_WELCOME_TRACK_ID,
  getMelodyDurationSec,
  getTrackById,
  LULLABY_TRACKS,
  musicBoxEngine,
} from '../musicBox';
import {
  isSoundsEnabled,
  playCameraShutter,
  playEnvelopeOpen,
  playEnvelopeSeal,
  playMilestoneFanfare,
  playPageTurn,
  playSaveChime,
  playTap,
  playToothPop,
  setSoundsEnabled,
} from '../soundEngine';

function computeAudioStats(left: Float32Array, right: Float32Array) {
  let peak = 0;
  let sumSq = 0;
  let stereoDiff = 0;
  let hasInvalid = false;

  for (let i = 0; i < left.length; i += 1) {
    const l = left[i];
    const r = right[i];
    if (!Number.isFinite(l) || !Number.isFinite(r)) {
      hasInvalid = true;
      break;
    }
    const al = Math.abs(l);
    const ar = Math.abs(r);
    if (al > peak) peak = al;
    if (ar > peak) peak = ar;
    sumSq += (l * l + r * r) * 0.5;
    stereoDiff += Math.abs(l - r);
  }

  return {
    peak,
    rms: Math.sqrt(sumSq / Math.max(1, left.length)),
    avgStereoDiff: stereoDiff / Math.max(1, left.length),
    hasInvalid,
  };
}

describe('music box catalog', () => {
  it('defines La Berceuse de Marius as the flagship welcome lullaby', () => {
    expect(DEFAULT_WELCOME_TRACK_ID).toBe('berceuse-marius');
    expect(LULLABY_TRACKS[0].id).toBe('berceuse-marius');
    expect(LULLABY_TRACKS[0].instrument).toBe('felt-piano');
    expect(getMelodyDurationSec(LULLABY_TRACKS[0])).toBeGreaterThan(25);
    expect(
      LULLABY_TRACKS[0].notes.some((n) => Array.isArray(n.chord) && n.chord.length >= 3)
    ).toBe(true);
  });

  it('defines 6 valid lullabies with positive melody durations, chords, and pads', () => {
    expect(LULLABY_TRACKS).toHaveLength(6);
    const ids = new Set(LULLABY_TRACKS.map((t) => t.id));
    expect(ids.size).toBe(6);

    for (const track of LULLABY_TRACKS) {
      expect(track.notes.length).toBeGreaterThan(8);
      for (const n of track.notes) {
        expect(n.freq).toBeGreaterThanOrEqual(0);
        expect(n.beats).toBeGreaterThan(0);
        if (n.bass !== undefined) {
          expect(n.bass).toBeGreaterThan(0);
        }
        if (n.chord) {
          for (const f of n.chord) {
            expect(f).toBeGreaterThan(0);
          }
        }
        if (n.pad) {
          for (const f of n.pad) {
            expect(f).toBeGreaterThan(0);
          }
        }
      }
      expect(getMelodyDurationSec(track)).toBeGreaterThan(4);
    }
  });

  it('defines 4 sleep ambience tracks and resolves all 10 tracks by id', () => {
    expect(AMBIENCE_TRACKS).toHaveLength(4);
    expect(ALL_MUSIC_TRACKS).toHaveLength(10);

    for (const track of ALL_MUSIC_TRACKS) {
      expect(getTrackById(track.id)?.title).toBe(track.title);
    }
    expect(getTrackById('unknown-track')).toBeUndefined();
    expect(getTrackById(null)).toBeUndefined();
  });

  it('handles playTrack and tryStartWelcome safely without HTML audio', async () => {
    await expect(musicBoxEngine.playTrack(DEFAULT_WELCOME_TRACK_ID, 0.72)).resolves.toBe(
      false
    );
    await expect(musicBoxEngine.playTrack('unknown-track', 0.72)).resolves.toBe(false);
    await expect(
      musicBoxEngine.tryStartWelcome(DEFAULT_WELCOME_TRACK_ID, 0.72, 1.6)
    ).resolves.toBe('unavailable');
  });
});

describe('stereo WAV lullaby renderer DSP', () => {
  it('renders La Berceuse de Marius with clear audible stereo PCM and valid WAV header', async () => {
    const startMs = Date.now();
    const pcm = renderTrackToStereoPcm(LULLABY_TRACKS[0], 16000);
    const elapsedMs = Date.now() - startMs;

    expect(pcm.left.length).toBe(pcm.right.length);
    expect(pcm.durationSec).toBeGreaterThan(25);
    expect(elapsedMs).toBeLessThan(1000);

    const stats = computeAudioStats(pcm.left, pcm.right);
    expect(stats.hasInvalid).toBe(false);
    expect(stats.peak).toBeGreaterThanOrEqual(0.65);
    expect(stats.peak).toBeLessThanOrEqual(0.85);
    expect(stats.rms).toBeGreaterThanOrEqual(0.05);
    expect(stats.avgStereoDiff).toBeGreaterThan(0.001);

    const blob = encodeStereoWavBlob(pcm.left, pcm.right, pcm.sampleRate);
    expect(blob.type).toBe('audio/wav');
    expect(blob.size).toBeGreaterThan(100_000);

    const header = await blob.slice(0, 44).arrayBuffer();
    const view = new DataView(header);
    const readStr = (offset: number, len: number) =>
      String.fromCharCode(...new Uint8Array(header, offset, len));

    expect(readStr(0, 4)).toBe('RIFF');
    expect(readStr(8, 4)).toBe('WAVE');
    expect(view.getUint16(22, true)).toBe(2); // Stereo
    expect(view.getUint32(24, true)).toBe(16000);
    expect(view.getUint16(34, true)).toBe(16); // 16-bit PCM
  });

  it('renders sleep ambience (ocean) with clean audible stereo output', () => {
    const ocean = AMBIENCE_TRACKS.find((t) => t.id === 'ocean');
    expect(ocean).toBeDefined();
    const pcm = renderTrackToStereoPcm(ocean!, 16000);
    const stats = computeAudioStats(pcm.left, pcm.right);

    expect(stats.hasInvalid).toBe(false);
    expect(stats.peak).toBeGreaterThanOrEqual(0.4);
    expect(stats.rms).toBeGreaterThanOrEqual(0.04);
    expect(stats.avgStereoDiff).toBeGreaterThan(0.001);
  });
});

describe('soundEngine safety in headless environment', () => {
  it('respects setSoundsEnabled toggle and never throws without Web Audio', () => {
    setSoundsEnabled(false);
    expect(isSoundsEnabled()).toBe(false);
    expect(() => playTap()).not.toThrow();

    setSoundsEnabled(true);
    expect(isSoundsEnabled()).toBe(true);
    expect(() => playTap()).not.toThrow();
    expect(() => playPageTurn()).not.toThrow();
    expect(() => playSaveChime()).not.toThrow();
    expect(() => playMilestoneFanfare()).not.toThrow();
    expect(() => playEnvelopeOpen()).not.toThrow();
    expect(() => playEnvelopeSeal()).not.toThrow();
    expect(() => playToothPop()).not.toThrow();
    expect(() => playCameraShutter()).not.toThrow();
  });
});
