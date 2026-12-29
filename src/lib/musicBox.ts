export interface MelodyNote {
  /** Frequency in Hz (0 for rest) */
  freq: number;
  /** Relative duration in beats */
  beats: number;
  /** Optional subtle bass harmony note in Hz */
  bass?: number;
}

export interface LullabyTrack {
  id: string;
  kind: 'lullaby';
  title: string;
  subtitle: string;
  emoji: string;
  bpm: number;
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

// Standard equal-temperament frequencies
const N = {
  R: 0,
  C3: 130.81,
  F3: 174.61,
  G3: 196.0,
  A3: 220.0,
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
  A5: 880.0,
};

export const LULLABY_TRACKS: LullabyTrack[] = [
  {
    id: 'brahms',
    kind: 'lullaby',
    title: 'Berceuse de Brahms',
    subtitle: 'Bonsoir, bonne nuit · boîte à musique',
    emoji: '🌙',
    bpm: 78,
    notes: [
      { freq: N.E4, beats: 0.5, bass: N.C3 },
      { freq: N.E4, beats: 0.5 },
      { freq: N.G4, beats: 1.5, bass: N.G3 },
      { freq: N.E4, beats: 0.5 },
      { freq: N.E4, beats: 0.5, bass: N.C3 },
      { freq: N.G4, beats: 1.5 },
      { freq: N.E4, beats: 0.5 },
      { freq: N.G4, beats: 0.5, bass: N.C3 },
      { freq: N.C5, beats: 1 },
      { freq: N.B4, beats: 1.5, bass: N.G3 },
      { freq: N.A4, beats: 0.5 },
      { freq: N.A4, beats: 0.5, bass: N.F3 },
      { freq: N.G4, beats: 1.5 },
      { freq: N.D4, beats: 0.5 },
      { freq: N.E4, beats: 0.5, bass: N.G3 },
      { freq: N.F4, beats: 1 },
      { freq: N.D4, beats: 1 },
      { freq: N.D4, beats: 0.5, bass: N.G3 },
      { freq: N.E4, beats: 0.5 },
      { freq: N.F4, beats: 1 },
      { freq: N.D4, beats: 0.5 },
      { freq: N.F4, beats: 0.5, bass: N.G3 },
      { freq: N.B4, beats: 0.5 },
      { freq: N.A4, beats: 0.5 },
      { freq: N.G4, beats: 1, bass: N.C3 },
      { freq: N.B4, beats: 1 },
      { freq: N.C5, beats: 2, bass: N.C3 },
      { freq: N.R, beats: 1 },
    ],
  },
  {
    id: 'twinkle',
    kind: 'lullaby',
    title: 'Ah ! Vous dirai-je, Maman',
    subtitle: 'Petite étoile · célesta doux',
    emoji: '⭐',
    bpm: 84,
    notes: [
      { freq: N.C5, beats: 1, bass: N.C3 },
      { freq: N.C5, beats: 1 },
      { freq: N.G5, beats: 1, bass: N.C3 },
      { freq: N.G5, beats: 1 },
      { freq: N.A5, beats: 1, bass: N.F3 },
      { freq: N.A5, beats: 1 },
      { freq: N.G5, beats: 2, bass: N.C3 },
      { freq: N.F5, beats: 1, bass: N.F3 },
      { freq: N.F5, beats: 1 },
      { freq: N.E5, beats: 1, bass: N.C3 },
      { freq: N.E5, beats: 1 },
      { freq: N.D5, beats: 1, bass: N.G3 },
      { freq: N.D5, beats: 1 },
      { freq: N.C5, beats: 2, bass: N.C3 },
      { freq: N.G5, beats: 1, bass: N.C3 },
      { freq: N.G5, beats: 1 },
      { freq: N.F5, beats: 1, bass: N.F3 },
      { freq: N.F5, beats: 1 },
      { freq: N.E5, beats: 1, bass: N.C3 },
      { freq: N.E5, beats: 1 },
      { freq: N.D5, beats: 2, bass: N.G3 },
      { freq: N.R, beats: 1 },
    ],
  },
  {
    id: 'clair-de-lune',
    kind: 'lullaby',
    title: 'Au clair de la lune',
    subtitle: 'Mélodie nocturne paisible',
    emoji: '✨',
    bpm: 76,
    notes: [
      { freq: N.C5, beats: 1, bass: N.C3 },
      { freq: N.C5, beats: 1 },
      { freq: N.C5, beats: 1 },
      { freq: N.D5, beats: 1 },
      { freq: N.E5, beats: 2, bass: N.C3 },
      { freq: N.D5, beats: 2, bass: N.G3 },
      { freq: N.C5, beats: 1, bass: N.C3 },
      { freq: N.E5, beats: 1 },
      { freq: N.D5, beats: 1, bass: N.G3 },
      { freq: N.D5, beats: 1 },
      { freq: N.C5, beats: 3, bass: N.C3 },
      { freq: N.R, beats: 1 },
      { freq: N.D5, beats: 1, bass: N.G3 },
      { freq: N.D5, beats: 1 },
      { freq: N.D5, beats: 1 },
      { freq: N.D5, beats: 1 },
      { freq: N.A4, beats: 2, bass: N.F3 },
      { freq: N.A4, beats: 2 },
      { freq: N.D5, beats: 1, bass: N.G3 },
      { freq: N.C5, beats: 1 },
      { freq: N.B4, beats: 1 },
      { freq: N.A4, beats: 1 },
      { freq: N.G4, beats: 3, bass: N.G3 },
      { freq: N.R, beats: 1 },
    ],
  },
  {
    id: 'dodo',
    kind: 'lullaby',
    title: 'Fais dodo, Colas',
    subtitle: 'Berceuse traditionnelle française',
    emoji: '🐑',
    bpm: 82,
    notes: [
      { freq: N.E5, beats: 1, bass: N.C3 },
      { freq: N.C5, beats: 2 },
      { freq: N.E5, beats: 1, bass: N.C3 },
      { freq: N.C5, beats: 2 },
      { freq: N.C5, beats: 1, bass: N.G3 },
      { freq: N.D5, beats: 1 },
      { freq: N.E5, beats: 1 },
      { freq: N.F5, beats: 1, bass: N.F3 },
      { freq: N.D5, beats: 2, bass: N.G3 },
      { freq: N.E5, beats: 1, bass: N.C3 },
      { freq: N.C5, beats: 2 },
      { freq: N.E5, beats: 1, bass: N.C3 },
      { freq: N.C5, beats: 2 },
      { freq: N.G4, beats: 1, bass: N.G3 },
      { freq: N.A4, beats: 1 },
      { freq: N.B4, beats: 1 },
      { freq: N.C5, beats: 3, bass: N.C3 },
      { freq: N.R, beats: 1 },
    ],
  },
  {
    id: 'frere-jacques',
    kind: 'lullaby',
    title: 'Frère Jacques',
    subtitle: 'Version lente & cristalline',
    emoji: '🔔',
    bpm: 72,
    notes: [
      { freq: N.C5, beats: 1, bass: N.C3 },
      { freq: N.D5, beats: 1 },
      { freq: N.E5, beats: 1 },
      { freq: N.C5, beats: 1 },
      { freq: N.C5, beats: 1, bass: N.C3 },
      { freq: N.D5, beats: 1 },
      { freq: N.E5, beats: 1 },
      { freq: N.C5, beats: 1 },
      { freq: N.E5, beats: 1, bass: N.C3 },
      { freq: N.F5, beats: 1 },
      { freq: N.G5, beats: 2, bass: N.G3 },
      { freq: N.E5, beats: 1, bass: N.C3 },
      { freq: N.F5, beats: 1 },
      { freq: N.G5, beats: 2, bass: N.G3 },
      { freq: N.G5, beats: 0.5, bass: N.C3 },
      { freq: N.A5, beats: 0.5 },
      { freq: N.G5, beats: 0.5 },
      { freq: N.F5, beats: 0.5 },
      { freq: N.E5, beats: 1 },
      { freq: N.C5, beats: 1 },
      { freq: N.C5, beats: 1, bass: N.G3 },
      { freq: N.G4, beats: 1 },
      { freq: N.C5, beats: 2, bass: N.C3 },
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

export class MusicBoxEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private currentTrack: MusicTrack | null = null;
  private playing = false;
  private loopTimer: number | null = null;
  private dropTimer: number | null = null;
  private activeNodes: AudioNode[] = [];
  private activeSources: AudioScheduledSourceNode[] = [];
  private currentVolume = 0.45;
  private sessionId = 0;

  private ensureContext(): AudioContext | null {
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
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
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

  public playTrack(trackId: string, volume = this.currentVolume): void {
    const track = getTrackById(trackId);
    if (!track) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.clearActive(0.2);
    this.currentTrack = track;
    this.currentVolume = Math.max(0, Math.min(1, volume));
    this.playing = true;
    const sid = this.sessionId;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(
      Math.max(0.001, this.currentVolume),
      ctx.currentTime + 0.55
    );
    master.connect(ctx.destination);
    this.masterGain = master;

    if (track.kind === 'lullaby') {
      this.startLullabyLoop(ctx, master, track, sid);
    } else {
      this.startAmbience(ctx, master, track, sid);
    }
  }

  public stop(fadeSec = 0.45): void {
    this.playing = false;
    this.clearActive(fadeSec);
  }

  private scheduleBellNote(
    ctx: AudioContext,
    dest: AudioNode,
    freq: number,
    startTime: number,
    durationSec: number,
    gainLevel: number
  ): void {
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const gain = ctx.createGain();
    const overGain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);
    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(freq * 2, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(gainLevel, startTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec);

    overGain.gain.setValueAtTime(0.0001, startTime);
    overGain.gain.linearRampToValueAtTime(gainLevel * 0.22, startTime + 0.015);
    overGain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec * 0.6);

    osc.connect(gain);
    overtone.connect(overGain);
    overGain.connect(gain);
    gain.connect(dest);

    osc.start(startTime);
    overtone.start(startTime);
    osc.stop(startTime + durationSec + 0.05);
    overtone.stop(startTime + durationSec + 0.05);
  }

  private startLullabyLoop(
    ctx: AudioContext,
    dest: AudioNode,
    track: LullabyTrack,
    sid: number
  ): void {
    const secPerBeat = 60 / track.bpm;
    const cycleMs = Math.max(2000, getMelodyDurationSec(track) * 1000);

    const schedulePass = () => {
      if (sid !== this.sessionId || !this.playing) return;
      let cursor = ctx.currentTime + 0.08;

      for (const note of track.notes) {
        const dur = note.beats * secPerBeat;
        if (note.freq > 0) {
          this.scheduleBellNote(ctx, dest, note.freq, cursor, Math.max(0.65, dur * 1.45), 0.22);
        }
        if (note.bass && note.bass > 0) {
          this.scheduleBellNote(ctx, dest, note.bass, cursor, Math.max(1.2, dur * 2.4), 0.085);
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
      // Add subtle soft rain droplets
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
      // ocean waves: gentle breathing LFO modulating filter & gain
      filter.frequency.setValueAtTime(420, ctx.currentTime);
      subGain.gain.setValueAtTime(0.42, ctx.currentTime);

      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(0.12, ctx.currentTime); // ~8.3s wave cycle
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
