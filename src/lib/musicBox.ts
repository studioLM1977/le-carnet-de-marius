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

function createPinkNoiseBuffer(ctx: AudioContext, seconds = 4): AudioBuffer {
  const length = Math.max(1, Math.floor(ctx.sampleRate * seconds));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const output = buffer.getChannelData(0);
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  let b3 = 0;
  let b4 = 0;
  let b5 = 0;
  let b6 = 0;

  for (let i = 0; i < length; i += 1) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.96900 * b2 + white * 0.1538520;
    b3 = 0.86650 * b3 + white * 0.3104856;
    b4 = 0.55000 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.0168980;
    output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.045;
    b6 = white * 0.115926;
  }
  return buffer;
}

/**
 * Generates a warm, velvety stereo nursery-room impulse response (2.6s)
 * with subtle early reflections and a 1-pole damped tail.
 */
function createWarmReverbImpulse(ctx: AudioContext, durationSec = 2.6): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = Math.max(1, Math.floor(sampleRate * durationSec));
  const buffer = ctx.createBuffer(2, length, sampleRate);

  const earlyReflections = [
    { ms: 18, gain: 0.42, panOffsetMs: 0 },
    { ms: 34, gain: 0.3, panOffsetMs: 3 },
    { ms: 52, gain: 0.22, panOffsetMs: -4 },
    { ms: 78, gain: 0.14, panOffsetMs: 5 },
  ];

  for (let ch = 0; ch < 2; ch += 1) {
    const data = buffer.getChannelData(ch);
    let lp = 0;

    for (let i = 0; i < length; i += 1) {
      const env = Math.pow(1 - i / length, 2.8);
      const raw = (Math.random() * 2 - 1) * env;
      // 1-pole low-pass damping so the tail stays velvety, never metallic
      lp = lp * 0.72 + raw * 0.28;
      data[i] = lp * 0.55;
    }

    for (const ref of earlyReflections) {
      const shiftMs = ch === 0 ? ref.ms : ref.ms + ref.panOffsetMs;
      const idx = Math.floor((shiftMs / 1000) * sampleRate);
      if (idx >= 0 && idx < length) {
        data[idx] += ref.gain * 0.5;
      }
    }
  }

  return buffer;
}

/**
 * Short soft noise burst (40ms) filtered to simulate the muted felt hammer of an upright piano.
 */
function createHammerNoiseBuffer(ctx: AudioContext): AudioBuffer {
  const length = Math.max(1, Math.floor(ctx.sampleRate * 0.04));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) {
    const env = Math.pow(1 - i / length, 2.2);
    data[i] = (Math.random() * 2 - 1) * env;
  }
  return buffer;
}

function connectWithOptionalPan(
  ctx: AudioContext,
  source: AudioNode,
  dest: AudioNode,
  panValue: number
): void {
  if (typeof ctx.createStereoPanner === 'function') {
    const panner = ctx.createStereoPanner();
    panner.pan.value = Math.max(-0.35, Math.min(0.35, panValue));
    source.connect(panner);
    panner.connect(dest);
  } else {
    source.connect(dest);
  }
}

export class MusicBoxEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private reverbBuffer: AudioBuffer | null = null;
  private hammerNoiseBuffer: AudioBuffer | null = null;
  private currentTrack: MusicTrack | null = null;
  private playing = false;
  private loopTimer: number | null = null;
  private dropTimer: number | null = null;
  private activeNodes: AudioNode[] = [];
  private activeSources: AudioScheduledSourceNode[] = [];
  private currentVolume = 0.36;
  private sessionId = 0;

  private ensureContext(autoResume = true): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const Ctx =
      window.AudioContext ||
      (window as Window & { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctx) return null;
    if (!this.ctx) {
      try {
        this.ctx = new Ctx();
      } catch {
        return null;
      }
    }
    if (autoResume && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private getReverbBuffer(ctx: AudioContext): AudioBuffer {
    if (!this.reverbBuffer || this.reverbBuffer.sampleRate !== ctx.sampleRate) {
      this.reverbBuffer = createWarmReverbImpulse(ctx, 2.6);
    }
    return this.reverbBuffer;
  }

  private getHammerNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (!this.hammerNoiseBuffer || this.hammerNoiseBuffer.sampleRate !== ctx.sampleRate) {
      this.hammerNoiseBuffer = createHammerNoiseBuffer(ctx);
    }
    return this.hammerNoiseBuffer;
  }

  private createLullabyBus(ctx: AudioContext, master: AudioNode): AudioNode {
    const input = ctx.createGain();
    input.gain.setValueAtTime(1.0, ctx.currentTime);

    const warmShelf = ctx.createBiquadFilter();
    warmShelf.type = 'highshelf';
    warmShelf.frequency.setValueAtTime(2800, ctx.currentTime);
    warmShelf.gain.setValueAtTime(-4.5, ctx.currentTime);

    const masterLowpass = ctx.createBiquadFilter();
    masterLowpass.type = 'lowpass';
    masterLowpass.frequency.setValueAtTime(4600, ctx.currentTime);
    masterLowpass.Q.setValueAtTime(0.6, ctx.currentTime);

    warmShelf.connect(masterLowpass);

    const busNodes: AudioNode[] = [input, warmShelf, masterLowpass];

    if (typeof ctx.createDynamicsCompressor === 'function') {
      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-18, ctx.currentTime);
      compressor.knee.setValueAtTime(20, ctx.currentTime);
      compressor.ratio.setValueAtTime(3, ctx.currentTime);
      compressor.attack.setValueAtTime(0.02, ctx.currentTime);
      compressor.release.setValueAtTime(0.25, ctx.currentTime);
      masterLowpass.connect(compressor);
      compressor.connect(master);
      busNodes.push(compressor);
    } else {
      masterLowpass.connect(master);
    }

    if (typeof ctx.createConvolver === 'function') {
      const dryGain = ctx.createGain();
      dryGain.gain.setValueAtTime(0.78, ctx.currentTime);

      const wetSend = ctx.createGain();
      wetSend.gain.setValueAtTime(0.38, ctx.currentTime);

      const convolver = ctx.createConvolver();
      convolver.buffer = this.getReverbBuffer(ctx);

      const reverbDamp = ctx.createBiquadFilter();
      reverbDamp.type = 'lowpass';
      reverbDamp.frequency.setValueAtTime(2300, ctx.currentTime);

      input.connect(dryGain);
      dryGain.connect(warmShelf);

      input.connect(wetSend);
      wetSend.connect(convolver);
      convolver.connect(reverbDamp);
      reverbDamp.connect(warmShelf);

      busNodes.push(dryGain, wetSend, convolver, reverbDamp);
    } else {
      input.connect(warmShelf);
    }

    this.activeNodes.push(...busNodes);
    return input;
  }

  private clearActive(fadeSec = 0.25): void {
    this.sessionId += 1;
    if (this.loopTimer !== null) {
      window.clearTimeout(this.loopTimer);
      this.loopTimer = null;
    }
    if (this.dropTimer !== null) {
      window.clearInterval(this.dropTimer);
      this.dropTimer = null;
    }

    const oldMaster = this.masterGain;
    const oldSources = this.activeSources;
    const oldNodes = this.activeNodes;
    this.masterGain = null;
    this.activeSources = [];
    this.activeNodes = [];

    if (oldMaster && this.ctx) {
      const now = this.ctx.currentTime;
      try {
        oldMaster.gain.cancelScheduledValues(now);
        oldMaster.gain.setValueAtTime(Math.max(0.0001, oldMaster.gain.value), now);
        oldMaster.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.05, fadeSec));
      } catch {
        // ignore audio scheduling edge cases
      }

      window.setTimeout(() => {
        for (const src of oldSources) {
          try {
            src.stop();
          } catch {
            // already stopped
          }
          try {
            src.disconnect();
          } catch {
            // ignore
          }
        }
        for (const node of oldNodes) {
          try {
            node.disconnect();
          } catch {
            // ignore
          }
        }
        try {
          oldMaster.disconnect();
        } catch {
          // ignore
        }
      }, Math.ceil((fadeSec + 0.12) * 1000));
    }
  }

  public getCurrentTrack(): MusicTrack | null {
    return this.currentTrack;
  }

  public isPlaying(): boolean {
    return this.playing;
  }

  public setVolume(volume: number): void {
    const clamped = Math.max(0, Math.min(1, volume));
    this.currentVolume = clamped;
    if (this.masterGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(Math.max(0.0001, clamped), now, 0.08);
    }
  }

  public playTrack(
    trackId: string,
    volume = this.currentVolume,
    fadeInSec = 0.75
  ): boolean {
    const track = getTrackById(trackId);
    if (!track) return false;
    const ctx = this.ensureContext(true);
    if (!ctx) return false;

    this.clearActive(0.22);
    this.currentTrack = track;
    this.currentVolume = Math.max(0, Math.min(1, volume));
    this.playing = true;
    const sid = this.sessionId;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(
      Math.max(0.001, this.currentVolume),
      ctx.currentTime + Math.max(0.12, fadeInSec)
    );
    master.connect(ctx.destination);
    this.masterGain = master;

    if (track.kind === 'lullaby') {
      const bus = this.createLullabyBus(ctx, master);
      this.startLullabyLoop(ctx, bus, track, sid);
    } else {
      this.startAmbience(ctx, master, track, sid);
    }
    return true;
  }

  /**
   * Attempts to start the welcome lullaby gently without violating mobile browser autoplay policies.
   * Never schedules notes while the AudioContext remains suspended.
   */
  public async tryStartWelcome(
    trackId: string,
    volume: number,
    fadeInSec = 2.2
  ): Promise<'playing' | 'needs-gesture' | 'unavailable'> {
    const ctx = this.ensureContext(false);
    if (!ctx) return 'unavailable';

    if (ctx.state === 'suspended') {
      try {
        await Promise.race([
          ctx.resume().catch(() => {}),
          new Promise<void>((resolve) => {
            window.setTimeout(resolve, 180);
          }),
        ]);
      } catch {
        return 'needs-gesture';
      }
    }

    if (ctx.state === 'running') {
      const started = this.playTrack(trackId, volume, fadeInSec);
      return started ? 'playing' : 'unavailable';
    }
    return 'needs-gesture';
  }

  public stop(fadeSec = 0.45): void {
    this.playing = false;
    this.clearActive(fadeSec);
  }

  private scheduleFeltPianoNote(
    ctx: AudioContext,
    dest: AudioNode,
    freq: number,
    startTime: number,
    durationSec: number,
    velocity = 0.85,
    pan = 0
  ): void {
    const safeDur = Math.max(0.55, durationSec);
    const vel = Math.max(0.2, Math.min(1.2, velocity));
    const amp = 0.16 * vel;

    const noteFilter = ctx.createBiquadFilter();
    noteFilter.type = 'lowpass';
    noteFilter.Q.setValueAtTime(0.75, startTime);
    const startCutoff = Math.min(3400, freq * 4.8);
    const endCutoff = Math.max(380, freq * 1.4);
    noteFilter.frequency.setValueAtTime(startCutoff, startTime);
    noteFilter.frequency.exponentialRampToValueAtTime(
      endCutoff,
      startTime + safeDur * 0.85
    );

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(amp, startTime + 0.016);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + safeDur);

    noteFilter.connect(env);
    connectWithOptionalPan(ctx, env, dest, pan);

    // Dual slightly detuned body oscillators
    const bodyTri = ctx.createOscillator();
    bodyTri.type = 'triangle';
    bodyTri.frequency.setValueAtTime(freq * 0.9992, startTime);
    const bodyTriGain = ctx.createGain();
    bodyTriGain.gain.setValueAtTime(0.58, startTime);
    bodyTri.connect(bodyTriGain);
    bodyTriGain.connect(noteFilter);

    const bodySine = ctx.createOscillator();
    bodySine.type = 'sine';
    bodySine.frequency.setValueAtTime(freq * 1.0008, startTime);
    const bodySineGain = ctx.createGain();
    bodySineGain.gain.setValueAtTime(0.72, startTime);
    bodySine.connect(bodySineGain);
    bodySineGain.connect(noteFilter);

    // Warm 2nd & 3rd harmonics decaying faster than the fundamental
    const h2 = ctx.createOscillator();
    h2.type = 'sine';
    h2.frequency.setValueAtTime(freq * 2, startTime);
    const h2Gain = ctx.createGain();
    h2Gain.gain.setValueAtTime(0.0001, startTime);
    h2Gain.gain.linearRampToValueAtTime(0.24, startTime + 0.014);
    h2Gain.gain.exponentialRampToValueAtTime(0.0001, startTime + safeDur / 1.7);
    h2.connect(h2Gain);
    h2Gain.connect(noteFilter);

    const h3 = ctx.createOscillator();
    h3.type = 'sine';
    h3.frequency.setValueAtTime(freq * 3, startTime);
    const h3Gain = ctx.createGain();
    h3Gain.gain.setValueAtTime(0.0001, startTime);
    h3Gain.gain.linearRampToValueAtTime(0.055, startTime + 0.012);
    h3Gain.gain.exponentialRampToValueAtTime(0.0001, startTime + safeDur / 2.5);
    h3.connect(h3Gain);
    h3Gain.connect(noteFilter);

    // Subtle felt-hammer attack transient
    const hammer = ctx.createBufferSource();
    hammer.buffer = this.getHammerNoiseBuffer(ctx);
    const hammerFilter = ctx.createBiquadFilter();
    hammerFilter.type = 'bandpass';
    hammerFilter.frequency.setValueAtTime(620, startTime);
    hammerFilter.Q.setValueAtTime(1.1, startTime);
    const hammerGain = ctx.createGain();
    hammerGain.gain.setValueAtTime(0.014 * vel, startTime);
    hammerGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.018);
    hammer.connect(hammerFilter);
    hammerFilter.connect(hammerGain);
    hammerGain.connect(env);

    const stopAt = startTime + safeDur + 0.08;
    bodyTri.start(startTime);
    bodySine.start(startTime);
    h2.start(startTime);
    h3.start(startTime);
    hammer.start(startTime);

    bodyTri.stop(stopAt);
    bodySine.stop(stopAt);
    h2.stop(stopAt);
    h3.stop(stopAt);
    hammer.stop(startTime + 0.045);
  }

  private scheduleHarpNote(
    ctx: AudioContext,
    dest: AudioNode,
    freq: number,
    startTime: number,
    durationSec: number,
    velocity = 0.75,
    pan = 0
  ): void {
    const safeDur = Math.max(0.55, durationSec * 1.35);
    const vel = Math.max(0.2, Math.min(1.2, velocity));
    const amp = 0.115 * vel;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.setValueAtTime(0.65, startTime);
    filter.frequency.setValueAtTime(Math.min(4000, freq * 5), startTime);
    filter.frequency.exponentialRampToValueAtTime(
      Math.max(420, freq * 1.6),
      startTime + safeDur * 0.8
    );

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(amp, startTime + 0.009);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + safeDur);

    filter.connect(env);
    connectWithOptionalPan(ctx, env, dest, pan);

    const osc1 = ctx.createOscillator();
    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, startTime);

    const osc2 = ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, startTime);
    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(0.0001, startTime);
    g2.gain.linearRampToValueAtTime(0.28, startTime + 0.008);
    g2.gain.exponentialRampToValueAtTime(0.0001, startTime + safeDur * 0.75);

    const osc3 = ctx.createOscillator();
    osc3.type = 'sine';
    osc3.frequency.setValueAtTime(freq * 3, startTime);
    const g3 = ctx.createGain();
    g3.gain.setValueAtTime(0.0001, startTime);
    g3.gain.linearRampToValueAtTime(0.08, startTime + 0.006);
    g3.gain.exponentialRampToValueAtTime(0.0001, startTime + safeDur * 0.35);

    osc1.connect(filter);
    osc2.connect(g2);
    g2.connect(filter);
    osc3.connect(g3);
    g3.connect(filter);

    const stopAt = startTime + safeDur + 0.08;
    osc1.start(startTime);
    osc2.start(startTime);
    osc3.start(startTime);
    osc1.stop(stopAt);
    osc2.stop(stopAt);
    osc3.stop(stopAt);
  }

  private scheduleMusicBoxNote(
    ctx: AudioContext,
    dest: AudioNode,
    freq: number,
    startTime: number,
    durationSec: number,
    velocity = 0.85,
    pan = 0
  ): void {
    const safeDur = Math.max(0.7, durationSec * 1.45);
    const vel = Math.max(0.2, Math.min(1.2, velocity));
    const amp = 0.14 * vel;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(amp, startTime + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + safeDur);
    connectWithOptionalPan(ctx, env, dest, pan);

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    const overtone = ctx.createOscillator();
    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(freq * 2, startTime);
    const overGain = ctx.createGain();
    overGain.gain.setValueAtTime(0.0001, startTime);
    overGain.gain.linearRampToValueAtTime(0.2, startTime + 0.01);
    overGain.gain.exponentialRampToValueAtTime(0.0001, startTime + safeDur * 0.58);

    const sparkle = ctx.createOscillator();
    sparkle.type = 'sine';
    sparkle.frequency.setValueAtTime(freq * 3, startTime);
    const sparkleGain = ctx.createGain();
    sparkleGain.gain.setValueAtTime(0.0001, startTime);
    sparkleGain.gain.linearRampToValueAtTime(0.055, startTime + 0.008);
    sparkleGain.gain.exponentialRampToValueAtTime(0.0001, startTime + safeDur * 0.32);

    osc.connect(env);
    overtone.connect(overGain);
    overGain.connect(env);
    sparkle.connect(sparkleGain);
    sparkleGain.connect(env);

    const stopAt = startTime + safeDur + 0.08;
    osc.start(startTime);
    overtone.start(startTime);
    sparkle.start(startTime);
    osc.stop(stopAt);
    overtone.stop(stopAt);
    sparkle.stop(stopAt);
  }

  private scheduleWarmPadChord(
    ctx: AudioContext,
    dest: AudioNode,
    freqs: number[],
    startTime: number,
    durationSec: number,
    velocity = 0.8
  ): void {
    if (freqs.length === 0) return;
    const attack = 0.65;
    const release = 1.1;
    const totalDur = Math.max(1.8, durationSec) + release;
    const perVoiceGain = (0.024 * Math.max(0.3, velocity)) / Math.sqrt(freqs.length);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(850, startTime);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(perVoiceGain, startTime + attack);
    env.gain.setValueAtTime(perVoiceGain * 0.9, startTime + Math.max(attack + 0.1, durationSec));
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + totalDur);

    filter.connect(env);
    env.connect(dest);

    for (let i = 0; i < freqs.length; i += 1) {
      const f = freqs[i];
      if (f <= 0) continue;

      const s = ctx.createOscillator();
      s.type = 'sine';
      s.frequency.setValueAtTime(f, startTime);

      const t = ctx.createOscillator();
      t.type = 'triangle';
      // Very gentle -1.5 cents detune for lush warmth
      t.frequency.setValueAtTime(f * 0.99913, startTime);
      const tg = ctx.createGain();
      tg.gain.setValueAtTime(0.24, startTime);

      s.connect(filter);
      t.connect(tg);
      tg.connect(filter);

      s.start(startTime);
      t.start(startTime);
      s.stop(startTime + totalDur + 0.08);
      t.stop(startTime + totalDur + 0.08);
    }
  }

  private startLullabyLoop(
    ctx: AudioContext,
    dest: AudioNode,
    track: LullabyTrack,
    sid: number
  ): void {
    const secPerBeat = 60 / track.bpm;
    const cycleMs = Math.max(2000, getMelodyDurationSec(track) * 1000);
    const instrument = track.instrument || 'felt-piano';

    const pitchToPan = (freq: number) => {
      const norm = (freq - 140) / 760;
      return Math.max(-0.22, Math.min(0.22, (norm - 0.5) * 0.44));
    };

    const schedulePass = () => {
      if (sid !== this.sessionId || !this.playing) return;
      let cursor = ctx.currentTime + 0.1;

      for (const note of track.notes) {
        const dur = note.beats * secPerBeat;
        const vel = note.velocity ?? 0.85;
        // Subtle humanization / gentle rubato (±8 ms max)
        const rubato = (Math.random() * 2 - 1) * 0.008;
        const noteTime = Math.max(ctx.currentTime + 0.02, cursor + rubato);

        if (note.freq > 0) {
          const pan = pitchToPan(note.freq);
          if (instrument === 'felt-piano') {
            this.scheduleFeltPianoNote(
              ctx,
              dest,
              note.freq,
              noteTime,
              Math.max(0.9, dur * 1.85),
              vel,
              pan
            );
          } else if (instrument === 'harp-celesta') {
            this.scheduleHarpNote(
              ctx,
              dest,
              note.freq,
              noteTime,
              Math.max(0.85, dur * 1.7),
              vel * 1.08,
              pan
            );
          } else {
            this.scheduleMusicBoxNote(
              ctx,
              dest,
              note.freq,
              noteTime,
              Math.max(0.75, dur * 1.55),
              vel,
              pan
            );
          }
        }

        if (note.bass && note.bass > 0) {
          this.scheduleFeltPianoNote(
            ctx,
            dest,
            note.bass,
            noteTime,
            Math.max(2.1, dur * 2.8),
            vel * 0.56,
            -0.2
          );
        }

        if (note.chord && note.chord.length > 0) {
          note.chord.forEach((chordFreq, idx) => {
            if (chordFreq <= 0) return;
            const arpOffset = 0.048 * (idx + 1) + (Math.random() - 0.5) * 0.008;
            this.scheduleHarpNote(
              ctx,
              dest,
              chordFreq,
              noteTime + arpOffset,
              Math.max(1.35, dur * 2.2),
              vel * 0.42,
              pitchToPan(chordFreq)
            );
          });
        }

        if (note.pad && note.pad.length > 0) {
          this.scheduleWarmPadChord(
            ctx,
            dest,
            note.pad,
            noteTime,
            Math.max(2.4, secPerBeat * 2.9),
            vel
          );
        }

        cursor += dur;
      }

      this.loopTimer = window.setTimeout(schedulePass, cycleMs);
    };

    schedulePass();
  }

  private startAmbience(
    ctx: AudioContext,
    dest: AudioNode,
    track: AmbienceTrack,
    sid: number
  ): void {
    if (track.mode === 'heartbeat') {
      const beatOnce = () => {
        if (sid !== this.sessionId || !this.playing) return;
        const t = ctx.currentTime + 0.04;
        const thump = (offset: number, vol: number, freqStart: number) => {
          const osc = ctx.createOscillator();
          const filter = ctx.createBiquadFilter();
          const g = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freqStart, t + offset);
          osc.frequency.exponentialRampToValueAtTime(38, t + offset + 0.16);
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(110, t + offset);
          g.gain.setValueAtTime(0.0001, t + offset);
          g.gain.linearRampToValueAtTime(vol, t + offset + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0001, t + offset + 0.2);
          osc.connect(filter);
          filter.connect(g);
          g.connect(dest);
          osc.start(t + offset);
          osc.stop(t + offset + 0.24);
        };
        thump(0, 0.45, 78);
        thump(0.24, 0.28, 66);
      };
      beatOnce();
      this.dropTimer = window.setInterval(beatOnce, 965); // ~62 bpm
      return;
    }

    const noiseBuffer = createPinkNoiseBuffer(ctx, 5);
    const source = ctx.createBufferSource();
    source.buffer = noiseBuffer;
    source.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    const subGain = ctx.createGain();

    if (track.mode === 'pink-noise') {
      filter.frequency.setValueAtTime(860, ctx.currentTime);
      subGain.gain.setValueAtTime(0.55, ctx.currentTime);
    } else if (track.mode === 'rain') {
      filter.frequency.setValueAtTime(1350, ctx.currentTime);
      subGain.gain.setValueAtTime(0.45, ctx.currentTime);
      this.dropTimer = window.setInterval(() => {
        if (sid !== this.sessionId || !this.playing) return;
        const t = ctx.currentTime + Math.random() * 0.15;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        const f = 900 + Math.random() * 900;
        osc.frequency.setValueAtTime(f, t);
        osc.frequency.exponentialRampToValueAtTime(f * 0.65, t + 0.06);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.02 + Math.random() * 0.02, t + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
        osc.connect(g);
        g.connect(dest);
        osc.start(t);
        osc.stop(t + 0.08);
      }, 360);
    } else {
      filter.frequency.setValueAtTime(420, ctx.currentTime);
      subGain.gain.setValueAtTime(0.42, ctx.currentTime);

      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(0.12, ctx.currentTime);
      const lfoFilterGain = ctx.createGain();
      lfoFilterGain.gain.setValueAtTime(340, ctx.currentTime);
      const lfoAmpGain = ctx.createGain();
      lfoAmpGain.gain.setValueAtTime(0.24, ctx.currentTime);

      lfo.connect(lfoFilterGain);
      lfoFilterGain.connect(filter.frequency);
      lfo.connect(lfoAmpGain);
      lfoAmpGain.connect(subGain.gain);
      lfo.start();
      this.activeSources.push(lfo);
      this.activeNodes.push(lfoFilterGain, lfoAmpGain);
    }

    source.connect(filter);
    filter.connect(subGain);
    subGain.connect(dest);
    source.start();

    this.activeSources.push(source);
    this.activeNodes.push(filter, subGain);
  }
}

export const musicBoxEngine = new MusicBoxEngine();
