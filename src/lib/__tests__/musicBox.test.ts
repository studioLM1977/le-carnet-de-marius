import { describe, expect, it } from 'vitest';
import {
  ALL_MUSIC_TRACKS,
  AMBIENCE_TRACKS,
  getMelodyDurationSec,
  getTrackById,
  LULLABY_TRACKS,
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
  it('defines 5 valid public-domain lullabies with positive melody durations', () => {
    expect(LULLABY_TRACKS).toHaveLength(5);
    const ids = new Set(LULLABY_TRACKS.map((t) => t.id));
    expect(ids.size).toBe(5);

    for (const track of LULLABY_TRACKS) {
      expect(track.notes.length).toBeGreaterThan(8);
      for (const n of track.notes) {
        expect(n.freq).toBeGreaterThanOrEqual(0);
        expect(n.beats).toBeGreaterThan(0);
      }
      expect(getMelodyDurationSec(track)).toBeGreaterThan(4);
    }
  });

  it('defines 4 sleep ambience tracks and resolves all tracks by id', () => {
    expect(AMBIENCE_TRACKS).toHaveLength(4);
    expect(ALL_MUSIC_TRACKS).toHaveLength(9);

    for (const track of ALL_MUSIC_TRACKS) {
      expect(getTrackById(track.id)?.title).toBe(track.title);
    }
    expect(getTrackById('unknown-track')).toBeUndefined();
    expect(getTrackById(null)).toBeUndefined();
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
