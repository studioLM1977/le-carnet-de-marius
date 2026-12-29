import { renderTrackToWavBlob } from './lullabyRenderer';

export interface MelodyNote {
  /** Main melody frequency in Hz (0 for rest) */
  freq: number;
  /** Relative duration in beats */
  beats: number;
  /** Optional soft bass root in Hz */
  bass?: number;
  /** Optional arpeggiated warm chord accompaniment in Hz (low -> high) */
  chord?: number[];
  /** Optional soft sustained pad notes in Hz */
  pad?: number[];
  /** Expressive dynamics multiplier (0.45–1.15, default 0.85) */
  velocity?: number;
}

export type LullabyInstrument = 'felt-piano' | 'harp-celesta' | 'music-box';

export interface LullabyTrack {
  id: string;
  kind: 'lullaby';
  title: string;
  subtitle: string;
  emoji: string;
  bpm: number;
  instrument?: LullabyInstrument;
  notes: MelodyNote[];
}

export interface AmbienceTrack {
  id: string;
  kind: 'ambience';
  title: string;
  subtitle: string;
  emoji: string;
  mode: 'pink-noise' | 'rain' | 'ocean' | 'heartbeat';
}

export type MusicTrack = LullabyTrack | AmbienceTrack;

export const DEFAULT_WELCOME_TRACK_ID = 'berceuse-marius';

// Standard equal-temperament frequencies (A4 = 440 Hz)
const N = {
  R: 0,
  F2: 87.31,
  G2: 98.0,
  A2: 110.0,
  Bb2: 116.54,
  C3: 130.81,
  D3: 146.83,
  E3: 164.81,
  F3: 174.61,
  G3: 196.0,
  A3: 220.0,
  Bb3: 233.08,
  B3: 246.94,
  C4: 261.63,
  D4: 293.66,
  Eb4: 311.13,
  E4: 329.63,
  F4: 349.23,
  Fs4: 369.99,
  G4: 392.0,
  A4: 440.0,
  Bb4: 466.16,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
  A5: 880.0,
  Bb5: 932.33,
  C6: 1046.5,
};

export const LULLABY_TRACKS: LullabyTrack[] = [
  {
    id: 'berceuse-marius',
    kind: 'lullaby',
    title: 'La Berceuse de Marius',
    subtitle: 'Piano feutré & harpe douce · thème d’accueil',
    emoji: '🎹',
    bpm: 64,
    instrument: 'felt-piano',
    notes: [
      // M1 — Fmaj7
      {
        freq: N.A4,
        beats: 1,
        bass: N.F2,
        chord: [N.C3, N.F3, N.A3, N.E4],
        pad: [N.F3, N.A3, N.C4, N.E4],
        velocity: 0.78,
      },
      { freq: N.C5, beats: 1, velocity: 0.86 },
      { freq: N.E5, beats: 1, velocity: 0.82 },
      // M2 — Dm9
      {
        freq: N.D5,
        beats: 1.5,
        bass: N.D3,
        chord: [N.A3, N.E4, N.F4],
        pad: [N.D3, N.F3, N.A3, N.E4],
        velocity: 0.84,
      },
      { freq: N.C5, beats: 0.5, velocity: 0.72 },
      { freq: N.A4, beats: 1, velocity: 0.74 },
      // M3 — Bbmaj7
      {
        freq: N.D5,
        beats: 1,
        bass: N.Bb2,
        chord: [N.F3, N.A3, N.D4],
        pad: [N.Bb2, N.F3, N.A3, N.D4],
        velocity: 0.82,
      },
      { freq: N.F5, beats: 1, velocity: 0.92 },
      { freq: N.D5, beats: 1, velocity: 0.78 },
      // M4 — C9sus4
      {
        freq: N.C5,
        beats: 2,
        bass: N.C3,
        chord: [N.G3, N.Bb3, N.D4, N.F4],
        pad: [N.C3, N.G3, N.Bb3, N.D4],
        velocity: 0.76,
      },
      { freq: N.G4, beats: 1, velocity: 0.68 },
      // M5 — Fmaj7
      {
        freq: N.A4,
        beats: 1,
        bass: N.F2,
        chord: [N.C3, N.F3, N.A3, N.E4],
        pad: [N.F3, N.A3, N.C4, N.E4],
        velocity: 0.8,
      },
      { freq: N.C5, beats: 1, velocity: 0.88 },
      { freq: N.F5, beats: 1, velocity: 0.94 },
      // M6 — Am7
      {
        freq: N.E5,
        beats: 1.5,
        bass: N.A2,
        chord: [N.E3, N.G3, N.C4],
        pad: [N.A2, N.E3, N.G3, N.C4],
        velocity: 0.86,
      },
      { freq: N.D5, beats: 0.5, velocity: 0.72 },
      { freq: N.C5, beats: 1, velocity: 0.76 },
      // M7 — Gm7
      {
        freq: N.D5,
        beats: 1,
        bass: N.G2,
        chord: [N.D3, N.F3, N.Bb3],
        pad: [N.G2, N.D3, N.F3, N.Bb3],
        velocity: 0.8,
      },
      { freq: N.Bb4, beats: 1, velocity: 0.74 },
      { freq: N.G4, beats: 1, velocity: 0.66 },
      // M8 — C7sus4
      {
        freq: N.C5,
        beats: 2,
        bass: N.C3,
        chord: [N.G3, N.Bb3, N.F4],
        pad: [N.C3, N.G3, N.Bb3, N.F4],
        velocity: 0.78,
      },
      { freq: N.A4, beats: 0.5, velocity: 0.7 },
      { freq: N.Bb4, beats: 0.5, velocity: 0.76 },
      // M9 — Bbmaj7 (B section, tender swell)
      {
        freq: N.D5,
        beats: 1.5,
        bass: N.Bb2,
        chord: [N.F3, N.A3, N.D4],
        pad: [N.Bb2, N.F3, N.A3, N.D4],
        velocity: 0.9,
      },
      { freq: N.E5, beats: 0.5, velocity: 0.84 },
      { freq: N.F5, beats: 1, velocity: 0.96 },
      // M10 — F/A
      {
        freq: N.C5,
        beats: 1.5,
        bass: N.A2,
        chord: [N.F3, N.A3, N.C4],
        pad: [N.A2, N.F3, N.A3, N.C4],
        velocity: 0.84,
      },
      { freq: N.Bb4, beats: 0.5, velocity: 0.74 },
      { freq: N.A4, beats: 1, velocity: 0.76 },
      // M11 — Gm7
      {
        freq: N.Bb4,
        beats: 1,
        bass: N.G2,
        chord: [N.D3, N.F3, N.Bb3],
        pad: [N.G2, N.D3, N.F3, N.Bb3],
        velocity: 0.76,
      },
      { freq: N.C5, beats: 1, velocity: 0.84 },
      { freq: N.D5, beats: 1, velocity: 0.9 },
      // M12 — C7
      {
        freq: N.E5,
        beats: 2,
        bass: N.C3,
        chord: [N.G3, N.Bb3, N.E4],
        pad: [N.C3, N.G3, N.Bb3, N.E4],
        velocity: 0.86,
      },
      { freq: N.D5, beats: 0.5, velocity: 0.72 },
      { freq: N.C5, beats: 0.5, velocity: 0.74 },
      // M13 — Dm7
      {
        freq: N.F5,
        beats: 1,
        bass: N.D3,
        chord: [N.A3, N.C4, N.F4],
        pad: [N.D3, N.A3, N.C4, N.F4],
        velocity: 0.88,
      },
      { freq: N.E5, beats: 1, velocity: 0.82 },
      { freq: N.D5, beats: 1, velocity: 0.76 },
      // M14 — Bbmaj7
      {
        freq: N.C5,
        beats: 1.5,
        bass: N.Bb2,
        chord: [N.F3, N.A3, N.D4],
        pad: [N.Bb2, N.F3, N.A3, N.D4],
        velocity: 0.78,
      },
      { freq: N.Bb4, beats: 0.5, velocity: 0.68 },
      { freq: N.A4, beats: 1, velocity: 0.7 },
      // M15 — Gm7/C
      {
        freq: N.Bb4,
        beats: 1,
        bass: N.C3,
        chord: [N.G3, N.Bb3, N.D4],
        pad: [N.C3, N.G3, N.Bb3, N.D4],
        velocity: 0.72,
      },
      { freq: N.G4, beats: 1, velocity: 0.66 },
      { freq: N.A4, beats: 1, velocity: 0.68 },
      // M16 — Fmaj7 resolution
      {
        freq: N.F4,
        beats: 2.5,
        bass: N.F2,
        chord: [N.C3, N.F3, N.A3, N.C4, N.E4],
        pad: [N.F3, N.A3, N.C4, N.E4],
        velocity: 0.74,
      },
      { freq: N.R, beats: 0.5 },
    ],
  },
  {
    id: 'brahms',
    kind: 'lullaby',
    title: 'Berceuse de Brahms',
    subtitle: 'Bonsoir, bonne nuit · piano feutré',
    emoji: '🌙',
    bpm: 74,
    instrument: 'felt-piano',
    notes: [
      {
        freq: N.E4,
        beats: 0.5,
        bass: N.C3,
        chord: [N.G3, N.C4, N.E4],
        pad: [N.C3, N.G3, N.E4],
        velocity: 0.72,
      },
      { freq: N.E4, beats: 0.5, velocity: 0.76 },
      { freq: N.G4, beats: 1.5, bass: N.G3, chord: [N.C4, N.E4], velocity: 0.88 },
      { freq: N.E4, beats: 0.5, velocity: 0.72 },
      { freq: N.E4, beats: 0.5, bass: N.C3, chord: [N.G3, N.C4], velocity: 0.74 },
      { freq: N.G4, beats: 1.5, velocity: 0.88 },
      { freq: N.E4, beats: 0.5, velocity: 0.7 },
      {
        freq: N.G4,
        beats: 0.5,
        bass: N.C3,
        chord: [N.G3, N.C4, N.E4],
        pad: [N.C3, N.E3, N.G3, N.C4],
        velocity: 0.8,
      },
      { freq: N.C5, beats: 1, velocity: 0.94 },
      {
        freq: N.B4,
        beats: 1.5,
        bass: N.G2,
        chord: [N.D3, N.G3, N.B3],
        pad: [N.G2, N.D3, N.G3, N.B3],
        velocity: 0.86,
      },
      { freq: N.A4, beats: 0.5, velocity: 0.78 },
      {
        freq: N.A4,
        beats: 0.5,
        bass: N.F2,
        chord: [N.C3, N.F3, N.A3],
        pad: [N.F2, N.C3, N.F3, N.A3],
        velocity: 0.78,
      },
      { freq: N.G4, beats: 1.5, velocity: 0.82 },
      { freq: N.D4, beats: 0.5, velocity: 0.68 },
      { freq: N.E4, beats: 0.5, bass: N.G2, chord: [N.D3, N.G3, N.B3], velocity: 0.72 },
      { freq: N.F4, beats: 1, velocity: 0.8 },
      { freq: N.D4, beats: 1, velocity: 0.7 },
      { freq: N.D4, beats: 0.5, bass: N.G2, chord: [N.D3, N.F3, N.B3], velocity: 0.72 },
      { freq: N.E4, beats: 0.5, velocity: 0.76 },
      { freq: N.F4, beats: 1, velocity: 0.84 },
      { freq: N.D4, beats: 0.5, velocity: 0.72 },
      { freq: N.F4, beats: 0.5, bass: N.G2, chord: [N.D3, N.F3, N.B3], velocity: 0.78 },
      { freq: N.B4, beats: 0.5, velocity: 0.88 },
      { freq: N.A4, beats: 0.5, velocity: 0.82 },
      {
        freq: N.G4,
        beats: 1,
        bass: N.C3,
        chord: [N.G3, N.C4, N.E4],
        pad: [N.C3, N.G3, N.C4],
        velocity: 0.8,
      },
      { freq: N.B4, beats: 1, velocity: 0.86 },
      {
        freq: N.C5,
        beats: 2,
        bass: N.C3,
        chord: [N.G3, N.C4, N.E4, N.G4],
        pad: [N.C3, N.E3, N.G3, N.C4],
        velocity: 0.88,
      },
      { freq: N.R, beats: 1 },
    ],
  },
  {
    id: 'twinkle',
    kind: 'lullaby',
    title: 'Ah ! Vous dirai-je, Maman',
    subtitle: 'Petite étoile · harpe & célesta doux',
    emoji: '⭐',
    bpm: 78,
    instrument: 'harp-celesta',
    notes: [
      {
        freq: N.C5,
        beats: 1,
        bass: N.C3,
        chord: [N.G3, N.C4, N.E4],
        pad: [N.C3, N.G3, N.E4],
        velocity: 0.8,
      },
      { freq: N.C5, beats: 1, velocity: 0.76 },
      { freq: N.G5, beats: 1, bass: N.C3, chord: [N.E3, N.G3, N.C4], velocity: 0.9 },
      { freq: N.G5, beats: 1, velocity: 0.84 },
      {
        freq: N.A5,
        beats: 1,
        bass: N.F2,
        chord: [N.C3, N.F3, N.A3],
        pad: [N.F2, N.C3, N.F3, N.A3],
        velocity: 0.88,
      },
      { freq: N.A5, beats: 1, velocity: 0.82 },
      {
        freq: N.G5,
        beats: 2,
        bass: N.C3,
        chord: [N.G3, N.C4, N.E4],
        velocity: 0.84,
      },
      {
        freq: N.F5,
        beats: 1,
        bass: N.F2,
        chord: [N.C3, N.F3, N.A3],
        pad: [N.F2, N.C3, N.F3, N.A3],
        velocity: 0.82,
      },
      { freq: N.F5, beats: 1, velocity: 0.78 },
      { freq: N.E5, beats: 1, bass: N.C3, chord: [N.G3, N.C4, N.E4], velocity: 0.8 },
      { freq: N.E5, beats: 1, velocity: 0.76 },
      {
        freq: N.D5,
        beats: 1,
        bass: N.G2,
        chord: [N.D3, N.G3, N.B3],
        pad: [N.G2, N.D3, N.G3, N.B3],
        velocity: 0.78,
      },
      { freq: N.D5, beats: 1, velocity: 0.74 },
      {
        freq: N.C5,
        beats: 2,
        bass: N.C3,
        chord: [N.G3, N.C4, N.E4],
        pad: [N.C3, N.G3, N.E4],
        velocity: 0.82,
      },
      { freq: N.G5, beats: 1, bass: N.C3, chord: [N.E3, N.G3, N.C4], velocity: 0.88 },
      { freq: N.G5, beats: 1, velocity: 0.82 },
      {
        freq: N.F5,
        beats: 1,
        bass: N.F2,
        chord: [N.C3, N.F3, N.A3],
        pad: [N.F2, N.C3, N.A3],
        velocity: 0.82,
      },
      { freq: N.F5, beats: 1, velocity: 0.78 },
      { freq: N.E5, beats: 1, bass: N.C3, chord: [N.G3, N.C4, N.E4], velocity: 0.8 },
      { freq: N.E5, beats: 1, velocity: 0.74 },
      {
        freq: N.D5,
        beats: 2,
        bass: N.G2,
        chord: [N.D3, N.G3, N.B3],
        pad: [N.G2, N.D3, N.B3],
        velocity: 0.76,
      },
      { freq: N.R, beats: 1 },
    ],
  },
  {
    id: 'clair-de-lune',
    kind: 'lullaby',
    title: 'Au clair de la lune',
    subtitle: 'Mélodie nocturne · piano feutré',
    emoji: '✨',
    bpm: 72,
    instrument: 'felt-piano',
    notes: [
      {
        freq: N.C5,
        beats: 1,
        bass: N.C3,
        chord: [N.G3, N.C4, N.E4],
        pad: [N.C3, N.G3, N.C4, N.E4],
        velocity: 0.78,
      },
      { freq: N.C5, beats: 1, velocity: 0.76 },
      { freq: N.C5, beats: 1, velocity: 0.8 },
      { freq: N.D5, beats: 1, velocity: 0.84 },
      { freq: N.E5, beats: 2, bass: N.C3, chord: [N.G3, N.C4, N.E4], velocity: 0.9 },
      {
        freq: N.D5,
        beats: 2,
        bass: N.G2,
        chord: [N.D3, N.G3, N.B3],
        pad: [N.G2, N.D3, N.G3, N.B3],
        velocity: 0.82,
      },
      {
        freq: N.C5,
        beats: 1,
        bass: N.C3,
        chord: [N.G3, N.C4, N.E4],
        pad: [N.C3, N.G3, N.E4],
        velocity: 0.78,
      },
      { freq: N.E5, beats: 1, velocity: 0.88 },
      { freq: N.D5, beats: 1, bass: N.G2, chord: [N.D3, N.G3, N.B3], velocity: 0.82 },
      { freq: N.D5, beats: 1, velocity: 0.76 },
      {
        freq: N.C5,
        beats: 3,
        bass: N.C3,
        chord: [N.G3, N.C4, N.E4],
        pad: [N.C3, N.G3, N.C4],
        velocity: 0.84,
      },
      { freq: N.R, beats: 1 },
      {
        freq: N.D5,
        beats: 1,
        bass: N.G2,
        chord: [N.D3, N.G3, N.B3],
        pad: [N.G2, N.D3, N.G3, N.B3],
        velocity: 0.8,
      },
      { freq: N.D5, beats: 1, velocity: 0.76 },
      { freq: N.D5, beats: 1, velocity: 0.8 },
      { freq: N.D5, beats: 1, velocity: 0.84 },
      {
        freq: N.A4,
        beats: 2,
        bass: N.F2,
        chord: [N.C3, N.F3, N.A3],
        pad: [N.F2, N.C3, N.F3, N.A3],
        velocity: 0.82,
      },
      { freq: N.A4, beats: 2, velocity: 0.74 },
      { freq: N.D5, beats: 1, bass: N.G2, chord: [N.D3, N.G3, N.B3], velocity: 0.84 },
      { freq: N.C5, beats: 1, velocity: 0.8 },
      { freq: N.B4, beats: 1, velocity: 0.76 },
      { freq: N.A4, beats: 1, velocity: 0.72 },
      {
        freq: N.G4,
        beats: 3,
        bass: N.G2,
        chord: [N.D3, N.G3, N.B3],
        pad: [N.G2, N.D3, N.B3],
        velocity: 0.76,
      },
      { freq: N.R, beats: 1 },
    ],
  },
  {
    id: 'dodo',
    kind: 'lullaby',
    title: 'Fais dodo, Colas',
    subtitle: 'Berceuse française · harpe & célesta',
    emoji: '🐑',
    bpm: 76,
    instrument: 'harp-celesta',
    notes: [
      {
        freq: N.E5,
        beats: 1,
        bass: N.C3,
        chord: [N.G3, N.C4, N.E4],
        pad: [N.C3, N.G3, N.C4, N.E4],
        velocity: 0.82,
      },
      { freq: N.C5, beats: 2, velocity: 0.76 },
      { freq: N.E5, beats: 1, bass: N.C3, chord: [N.G3, N.C4, N.E4], velocity: 0.84 },
      { freq: N.C5, beats: 2, velocity: 0.76 },
      {
        freq: N.C5,
        beats: 1,
        bass: N.G2,
        chord: [N.D3, N.G3, N.B3],
        pad: [N.G2, N.D3, N.G3, N.B3],
        velocity: 0.78,
      },
      { freq: N.D5, beats: 1, velocity: 0.82 },
      { freq: N.E5, beats: 1, velocity: 0.88 },
      {
        freq: N.F5,
        beats: 1,
        bass: N.F2,
        chord: [N.C3, N.F3, N.A3],
        pad: [N.F2, N.C3, N.F3, N.A3],
        velocity: 0.9,
      },
      { freq: N.D5, beats: 2, bass: N.G2, chord: [N.D3, N.F3, N.B3], velocity: 0.8 },
      {
        freq: N.E5,
        beats: 1,
        bass: N.C3,
        chord: [N.G3, N.C4, N.E4],
        pad: [N.C3, N.G3, N.E4],
        velocity: 0.82,
      },
      { freq: N.C5, beats: 2, velocity: 0.74 },
      { freq: N.E5, beats: 1, bass: N.C3, chord: [N.G3, N.C4, N.E4], velocity: 0.82 },
      { freq: N.C5, beats: 2, velocity: 0.72 },
      {
        freq: N.G4,
        beats: 1,
        bass: N.G2,
        chord: [N.D3, N.G3, N.B3],
        pad: [N.G2, N.D3, N.G3, N.B3],
        velocity: 0.74,
      },
      { freq: N.A4, beats: 1, velocity: 0.78 },
      { freq: N.B4, beats: 1, velocity: 0.82 },
      {
        freq: N.C5,
        beats: 3,
        bass: N.C3,
        chord: [N.G3, N.C4, N.E4],
        pad: [N.C3, N.G3, N.C4],
        velocity: 0.84,
      },
      { freq: N.R, beats: 1 },
    ],
  },
  {
    id: 'frere-jacques',
    kind: 'lullaby',
    title: 'Frère Jacques',
    subtitle: 'Boîte à musique lente & feutrée',
    emoji: '🔔',
    bpm: 68,
    instrument: 'music-box',
    notes: [
      {
        freq: N.C5,
        beats: 1,
        bass: N.C3,
        chord: [N.G3, N.C4, N.E4],
        pad: [N.C3, N.G3, N.E4],
        velocity: 0.78,
      },
      { freq: N.D5, beats: 1, velocity: 0.8 },
      { freq: N.E5, beats: 1, velocity: 0.84 },
      { freq: N.C5, beats: 1, velocity: 0.76 },
      { freq: N.C5, beats: 1, bass: N.C3, chord: [N.G3, N.C4, N.E4], velocity: 0.78 },
      { freq: N.D5, beats: 1, velocity: 0.8 },
      { freq: N.E5, beats: 1, velocity: 0.84 },
      { freq: N.C5, beats: 1, velocity: 0.76 },
      {
        freq: N.E5,
        beats: 1,
        bass: N.C3,
        chord: [N.G3, N.C4, N.E4],
        pad: [N.C3, N.G3, N.C4],
        velocity: 0.84,
      },
      { freq: N.F5, beats: 1, velocity: 0.88 },
      { freq: N.G5, beats: 2, bass: N.G2, chord: [N.D3, N.G3, N.B3], velocity: 0.9 },
      { freq: N.E5, beats: 1, bass: N.C3, chord: [N.G3, N.C4, N.E4], velocity: 0.82 },
      { freq: N.F5, beats: 1, velocity: 0.86 },
      { freq: N.G5, beats: 2, bass: N.G2, chord: [N.D3, N.G3, N.B3], velocity: 0.88 },
      {
        freq: N.G5,
        beats: 0.5,
        bass: N.C3,
        chord: [N.G3, N.C4, N.E4],
        pad: [N.C3, N.G3, N.E4],
        velocity: 0.82,
      },
      { freq: N.A5, beats: 0.5, velocity: 0.86 },
      { freq: N.G5, beats: 0.5, velocity: 0.82 },
      { freq: N.F5, beats: 0.5, velocity: 0.78 },
      { freq: N.E5, beats: 1, velocity: 0.8 },
      { freq: N.C5, beats: 1, velocity: 0.74 },
      { freq: N.C5, beats: 1, bass: N.G2, chord: [N.D3, N.G3, N.B3], velocity: 0.76 },
      { freq: N.G4, beats: 1, velocity: 0.7 },
      {
        freq: N.C5,
        beats: 2,
        bass: N.C3,
        chord: [N.G3, N.C4, N.E4],
        pad: [N.C3, N.G3, N.C4],
        velocity: 0.82,
      },
      { freq: N.R, beats: 1 },
    ],
  },
];

export const AMBIENCE_TRACKS: AmbienceTrack[] = [
  {
    id: 'pink-noise',
    kind: 'ambience',
    title: 'Bruit rose doux',
    subtitle: 'Cocon sonore apaisant et rond',
    emoji: '☁️',
    mode: 'pink-noise',
  },
  {
    id: 'rain',
    kind: 'ambience',
    title: 'Pluie légère',
    subtitle: 'Gouttes feutrées sur la fenêtre',
    emoji: '🌧️',
    mode: 'rain',
  },
  {
    id: 'ocean',
    kind: 'ambience',
    title: 'Vagues de Méditerranée',
    subtitle: 'Respiration lente du bord de mer',
    emoji: '🌊',
    mode: 'ocean',
  },
  {
    id: 'heartbeat',
    kind: 'ambience',
    title: 'Battement de cœur',
    subtitle: 'Rythme rassurant · 62 bpm',
    emoji: '🤍',
    mode: 'heartbeat',
  },
];

export const ALL_MUSIC_TRACKS: MusicTrack[] = [
  ...LULLABY_TRACKS,
  ...AMBIENCE_TRACKS,
];

export function getTrackById(id: string | null | undefined): MusicTrack | undefined {
  if (!id) return undefined;
  return ALL_MUSIC_TRACKS.find((t) => t.id === id);
}

export function getMelodyDurationSec(track: LullabyTrack): number {
  const secPerBeat = 60 / track.bpm;
  const totalBeats = track.notes.reduce((sum, n) => sum + n.beats, 0);
  return Number((totalBeats * secPerBeat).toFixed(2));
}

function setMediaAudioSession(): void {
  try {
    const nav = navigator as Navigator & { audioSession?: { type: string } };
    if (nav.audioSession) {
      nav.audioSession.type = 'playback';
    }
  } catch {
    // Ignore on browsers without navigator.audioSession
  }
}

export class MusicBoxEngine {
  private audioEl: HTMLAudioElement | null = null;
  private trackUrlCache = new Map<string, string>();
  private currentTrack: MusicTrack | null = null;
  private playing = false;
  private currentVolume = 0.72;
  private fadeTimer: number | null = null;
  private sessionId = 0;

  private canUseHtmlAudio(): boolean {
    return (
      typeof window !== 'undefined' &&
      typeof document !== 'undefined' &&
      typeof URL !== 'undefined' &&
      typeof URL.createObjectURL === 'function'
    );
  }

  private ensureAudioElement(): HTMLAudioElement | null {
    if (!this.canUseHtmlAudio()) return null;
    if (!this.audioEl) {
      const el = document.createElement('audio');
      el.setAttribute('playsinline', '');
      el.setAttribute('webkit-playsinline', '');
      el.setAttribute('data-music-box-player', 'true');
      el.loop = true;
      el.preload = 'auto';
      el.style.display = 'none';
      document.body.appendChild(el);
      this.audioEl = el;
    }
    return this.audioEl;
  }

  private getOrCreateTrackUrl(track: MusicTrack): string | null {
    if (!this.canUseHtmlAudio()) return null;
    const cached = this.trackUrlCache.get(track.id);
    if (cached) return cached;
    const { blob } = renderTrackToWavBlob(track, 16000);
    const url = URL.createObjectURL(blob);
    this.trackUrlCache.set(track.id, url);
    return url;
  }

  private clearFade(): void {
    if (this.fadeTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.fadeTimer);
      this.fadeTimer = null;
    }
  }

  private safeSetElementVolume(el: HTMLAudioElement, target: number): void {
    try {
      el.volume = Math.max(0, Math.min(1, target));
    } catch {
      // iOS Safari treats HTMLAudioElement.volume as read-only (controlled by hardware buttons)
    }
  }

  /**
   * Pre-renders and caches a track's stereo WAV blob synchronously so the first user tap plays instantaneously.
   */
  public warmTrack(trackId: string): void {
    const track = getTrackById(trackId);
    if (!track) return;
    this.getOrCreateTrackUrl(track);
  }

  public getCurrentTrack(): MusicTrack | null {
    return this.currentTrack;
  }

  public isPlaying(): boolean {
    return this.playing;
  }

  public setVolume(volume: number): void {
    const clamped = Math.max(0.05, Math.min(1, volume));
    this.currentVolume = clamped;
    this.clearFade();
    if (this.audioEl) {
      this.safeSetElementVolume(this.audioEl, clamped);
    }
  }

  /**
   * Plays a rendered stereo WAV loop via native HTML5 <audio> so playback stays audible
   * even when the iPhone hardware silent switch is enabled.
   * Calls el.play() synchronously inside the caller's gesture stack.
   */
  public playTrack(
    trackId: string,
    volume = this.currentVolume,
    fadeInSec = 0.7
  ): Promise<boolean> {
    const track = getTrackById(trackId);
    if (!track || !this.canUseHtmlAudio()) return Promise.resolve(false);

    const el = this.ensureAudioElement();
    const url = this.getOrCreateTrackUrl(track);
    if (!el || !url) return Promise.resolve(false);

    setMediaAudioSession();
    this.clearFade();
    this.sessionId += 1;
    const sid = this.sessionId;

    this.currentTrack = track;
    this.currentVolume = Math.max(0.05, Math.min(1, volume));

    if (el.src !== url) {
      el.src = url;
    }
    el.loop = true;
    try {
      el.currentTime = 0;
    } catch {
      // Ignore seek errors before metadata is ready
    }

    const startVol = fadeInSec > 0.15 ? 0.06 : this.currentVolume;
    this.safeSetElementVolume(el, startVol);

    let playPromise: Promise<void> | undefined;
    try {
      playPromise = el.play();
    } catch {
      this.playing = false;
      return Promise.resolve(false);
    }

    const startFadeIn = () => {
      if (sid !== this.sessionId) return;
      this.playing = true;
      if (fadeInSec <= 0.15 || typeof window === 'undefined') {
        this.safeSetElementVolume(el, this.currentVolume);
        return;
      }
      const steps = Math.max(1, Math.round((fadeInSec * 1000) / 30));
      let step = 0;
      const fromVol = startVol;
      const toVol = this.currentVolume;
      this.fadeTimer = window.setInterval(() => {
        if (sid !== this.sessionId || !this.playing) {
          this.clearFade();
          return;
        }
        step += 1;
        const p = Math.min(1, step / steps);
        this.safeSetElementVolume(el, fromVol + (toVol - fromVol) * p);
        if (p >= 1) {
          this.clearFade();
        }
      }, 30);
    };

    if (playPromise && typeof playPromise.then === 'function') {
      return playPromise
        .then(() => {
          if (sid !== this.sessionId) return false;
          startFadeIn();
          return true;
        })
        .catch(() => {
          if (sid === this.sessionId) {
            this.playing = false;
          }
          return false;
        });
    }

    startFadeIn();
    return Promise.resolve(true);
  }

  /**
   * Attempts to auto-start the welcome lullaby gently without violating mobile autoplay policies.
   */
  public async tryStartWelcome(
    trackId: string,
    volume: number,
    fadeInSec = 1.6
  ): Promise<'playing' | 'needs-gesture' | 'unavailable'> {
    if (!this.canUseHtmlAudio()) return 'unavailable';
    const track = getTrackById(trackId);
    if (!track) return 'unavailable';
    this.warmTrack(trackId);
    const started = await this.playTrack(trackId, volume, fadeInSec);
    return started ? 'playing' : 'needs-gesture';
  }

  public stop(fadeSec = 0.35): void {
    this.playing = false;
    this.clearFade();
    this.sessionId += 1;
    const sid = this.sessionId;
    const el = this.audioEl;
    if (!el) return;

    if (fadeSec <= 0.1 || typeof window === 'undefined' || el.paused) {
      el.pause();
      return;
    }

    let currentVol = this.currentVolume;
    try {
      currentVol = el.volume;
    } catch {
      el.pause();
      return;
    }

    const steps = Math.max(1, Math.round((fadeSec * 1000) / 30));
    let step = 0;
    this.fadeTimer = window.setInterval(() => {
      if (sid !== this.sessionId) {
        this.clearFade();
        return;
      }
      step += 1;
      const p = Math.min(1, step / steps);
      this.safeSetElementVolume(el, Math.max(0.01, currentVol * (1 - p)));
      if (p >= 1) {
        this.clearFade();
        el.pause();
        this.safeSetElementVolume(el, this.currentVolume);
      }
    }, 30);
  }
}

export const musicBoxEngine = new MusicBoxEngine();
