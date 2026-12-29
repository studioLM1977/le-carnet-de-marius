let audioCtx: AudioContext | null = null;
let soundsEnabledFlag = true;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as Window & { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) return null;

  try {
    const nav = navigator as Navigator & { audioSession?: { type: string } };
    if (nav.audioSession) {
      nav.audioSession.type = 'playback';
    }
  } catch {
    // Ignore on browsers without navigator.audioSession
  }

  if (!audioCtx) {
    try {
      audioCtx = new Ctx();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function setSoundsEnabled(enabled: boolean): void {
  soundsEnabledFlag = Boolean(enabled);
}

export function isSoundsEnabled(): boolean {
  return soundsEnabledFlag;
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startOffsetSec: number,
  durationSec: number,
  volume: number,
  type: OscillatorType = 'sine',
  endFreq?: number
): void {
  const now = ctx.currentTime + startOffsetSec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const boostedVol = Math.min(0.28, volume * 1.5);
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq && endFreq > 0) {
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + durationSec);
  }

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(boostedVol, now + Math.min(0.018, durationSec * 0.25));
  gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + durationSec + 0.02);
}

function playNoiseBurst(
  ctx: AudioContext,
  startOffsetSec: number,
  durationSec: number,
  volume: number,
  centerFreq: number,
  q = 1.4
): void {
  const sampleRate = ctx.sampleRate;
  const frameCount = Math.max(1, Math.floor(sampleRate * durationSec));
  const buffer = ctx.createBuffer(1, frameCount, sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frameCount; i += 1) {
    data[i] = Math.random() * 2 - 1;
  }

  const now = ctx.currentTime + startOffsetSec;
  const source = ctx.createBufferSource();
  source.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(centerFreq, now);
  filter.Q.setValueAtTime(q, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(volume, now + durationSec * 0.22);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

  source.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  source.start(now);
  source.stop(now + durationSec + 0.02);
}

/**
 * Plays a soft muffled tap suitable for tab navigation and chip toggles.
 */
export function playTap(): void {
  if (!soundsEnabledFlag) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  playTone(ctx, 520, 0, 0.045, 0.045, 'sine', 410);
}

/**
 * Plays a gentle paper rustle when turning pages in the Storybook reader.
 */
export function playPageTurn(): void {
  if (!soundsEnabledFlag) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  playNoiseBurst(ctx, 0, 0.12, 0.045, 1900, 1.3);
  playNoiseBurst(ctx, 0.03, 0.09, 0.025, 2900, 1.8);
}

/**
 * Plays a warm 2-note celesta chime when saving an entry (C5 -> G5).
 */
export function playSaveChime(): void {
  if (!soundsEnabledFlag) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  playTone(ctx, 523.25, 0, 0.26, 0.08, 'sine');
  playTone(ctx, 1046.5, 0, 0.22, 0.025, 'sine');
  playTone(ctx, 783.99, 0.085, 0.36, 0.085, 'sine');
  playTone(ctx, 1567.98, 0.085, 0.26, 0.022, 'sine');
}

/**
 * Plays a joyful 4-note music-box arpeggio (C5 -> E5 -> G5 -> C6) for milestones & monthiversaries.
 */
export function playMilestoneFanfare(): void {
  if (!soundsEnabledFlag) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, idx) => {
    const offset = idx * 0.095;
    playTone(ctx, freq, offset, 0.52, 0.09, 'sine');
    playTone(ctx, freq * 2, offset, 0.35, 0.028, 'sine');
  });
}

/**
 * Plays a subtle paper rustle + warm golden interval when revealing a sealed 18th-birthday letter.
 */
export function playEnvelopeOpen(): void {
  if (!soundsEnabledFlag) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  playNoiseBurst(ctx, 0, 0.14, 0.04, 1500, 1.2);
  playTone(ctx, 659.25, 0.04, 0.36, 0.075, 'sine');
  playTone(ctx, 880.0, 0.14, 0.48, 0.08, 'sine');
}

/**
 * Plays the soft reverse cue when sealing back a letter for Marius's 18th birthday.
 */
export function playEnvelopeSeal(): void {
  if (!soundsEnabledFlag) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  playTone(ctx, 880.0, 0, 0.24, 0.06, 'sine');
  playTone(ctx, 659.25, 0.07, 0.3, 0.06, 'sine');
  playNoiseBurst(ctx, 0.04, 0.1, 0.03, 1200, 1.4);
}

/**
 * Plays a pearly crystalline pop when marking a baby tooth on the chart.
 */
export function playToothPop(): void {
  if (!soundsEnabledFlag) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  playTone(ctx, 783.99, 0, 0.2, 0.08, 'sine', 987.77);
  playTone(ctx, 1567.98, 0.02, 0.24, 0.03, 'sine');
}

/**
 * Plays a light stationery shutter cue when downloading or sharing a Monthiversary card PNG.
 */
export function playCameraShutter(): void {
  if (!soundsEnabledFlag) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  playNoiseBurst(ctx, 0, 0.045, 0.06, 2600, 2.2);
  playNoiseBurst(ctx, 0.045, 0.035, 0.04, 1800, 1.8);
  playTone(ctx, 1046.5, 0.07, 0.22, 0.04, 'sine');
}
