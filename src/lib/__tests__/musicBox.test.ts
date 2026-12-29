import { describe, expect, it } from 'vitest';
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

  it('handles playTrack and tryStartWelcome safely without Web Audio', async () => {
    expect(() => musicBoxEngine.playTrack(DEFAULT_WELCOME_TRACK_ID, 0.35)).not.toThrow();
    expect(musicBoxEngine.playTrack(DEFAULT_WELCOME_TRACK_ID, 0.35)).toBe(false);
    expect(musicBoxEngine.playTrack('unknown-track', 0.35)).toBe(false);
    await expect(
      musicBoxEngine.tryStartWelcome(DEFAULT_WELCOME_TRACK_ID, 0.35, 2.2)
    ).resolves.toBe('unavailable');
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
