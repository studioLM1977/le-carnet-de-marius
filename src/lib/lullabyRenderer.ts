import type { AmbienceTrack, LullabyTrack, MusicTrack } from './musicBox';

export interface RenderedAudioPcm {
  left: Float32Array;
  right: Float32Array;
  sampleRate: number;
  durationSec: number;
}

const TWO_PI = Math.PI * 2;

// Precomputed 4096-entry sine lookup table: zero Math.sin/cos in inner sample loops
const TABLE_SIZE = 4096;
const TABLE_MASK = TABLE_SIZE - 1;
const SINE_TABLE = new Float32Array(TABLE_SIZE);
for (let i = 0; i < TABLE_SIZE; i += 1) {
  SINE_TABLE[i] = Math.sin((TWO_PI * i) / TABLE_SIZE);
}

/** Simple deterministic PRNG (Mulberry32) so rendered audio is reproducible and testable. */
function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function getPanGains(pan: number): [number, number] {
  const clamped = Math.max(-0.45, Math.min(0.45, pan));
  const angle = ((clamped + 1) * Math.PI) / 4;
  return [Math.cos(angle), Math.sin(angle)];
}

function pitchToPan(freq: number): number {
  const norm = (freq - 140) / 760;
  return Math.max(-0.25, Math.min(0.25, (norm - 0.5) * 0.5));
}

function mixFeltPianoNote(
  left: Float32Array,
  right: Float32Array,
  sampleRate: number,
  freq: number,
  startSec: number,
  durationSec: number,
  velocity: number,
  pan: number,
  rng: () => number
): void {
  const startIdx = Math.max(0, Math.floor(startSec * sampleRate));
  const length = Math.max(1, Math.floor(Math.max(0.65, durationSec) * sampleRate));
  const endIdx = Math.min(left.length, startIdx + length);
  if (startIdx >= endIdx) return;

  const [panL, panR] = getPanGains(pan);
  const attackSamples = Math.max(1, Math.floor(0.014 * sampleRate));
  const invAttack = 1 / attackSamples;
  const feltSamples = Math.max(1, Math.floor(0.015 * sampleRate));
  const invFelt = 1 / feltSamples;

  const freqDamp = 0.72 + Math.min(1.2, freq / 520) * 0.42;
  const rate = (2.85 / Math.max(0.6, durationSec)) * freqDamp;
  const amp = 0.28 * Math.max(0.2, Math.min(1.2, velocity));
  const ampL = amp * panL;
  const ampR = amp * panR;

  const stepBase = (freq * TABLE_SIZE) / sampleRate;
  const s1L = stepBase * 0.9994;
  const s1R = stepBase * 1.0006;
  const s2 = stepBase * 2;
  const s3 = stepBase * 3;
  const s4 = stepBase * 4;
  const s5 = stepBase * 5;
  const sFelt = (280 * TABLE_SIZE) / sampleRate;

  let p1L = 0;
  let p1R = 0;
  let p2 = 0;
  let p3 = 0;
  let p4 = 0;
  let p5 = 0;
  let pFelt = 0;

  const d1 = Math.exp(-rate / sampleRate);
  const d2 = Math.exp((-rate * 1.7) / sampleRate);
  const d3 = Math.exp((-rate * 2.6) / sampleRate);
  const d4 = Math.exp((-rate * 3.8) / sampleRate);
  const d5 = Math.exp((-rate * 5.2) / sampleRate);

  let e1 = 1;
  let e2 = 0.38;
  let e3 = 0.14;
  let e4 = 0.055;
  let e5 = 0.02;
  let feltLp = 0;

  for (let i = startIdx; i < endIdx; i += 1) {
    const n = i - startIdx;
    if (n >= attackSamples && e1 < 0.0006) break;

    const attack = n < attackSamples ? n * invAttack : 1;
    const harmonics =
      SINE_TABLE[(p2 | 0) & TABLE_MASK] * e2 +
      SINE_TABLE[(p3 | 0) & TABLE_MASK] * e3 +
      SINE_TABLE[(p4 | 0) & TABLE_MASK] * e4 +
      SINE_TABLE[(p5 | 0) & TABLE_MASK] * e5;

    let felt = 0;
    if (n < feltSamples) {
      const x = n * invFelt;
      const fEnv = x < 0.5 ? x * 2 : (1 - x) * 2;
      const raw = (rng() * 2 - 1) * 0.45 + SINE_TABLE[(pFelt | 0) & TABLE_MASK] * 0.55;
      feltLp = feltLp * 0.72 + raw * 0.28;
      felt = feltLp * fEnv * 0.08;
      pFelt += sFelt;
    }

    const common = harmonics + felt;
    const g = attack;
    left[i] += (SINE_TABLE[(p1L | 0) & TABLE_MASK] * e1 + common) * g * ampL;
    right[i] += (SINE_TABLE[(p1R | 0) & TABLE_MASK] * e1 + common) * g * ampR;

    p1L += s1L;
    p1R += s1R;
    p2 += s2;
    p3 += s3;
    p4 += s4;
    p5 += s5;
    e1 *= d1;
    e2 *= d2;
    e3 *= d3;
    e4 *= d4;
    e5 *= d5;
  }
}

function mixHarpNote(
  left: Float32Array,
  right: Float32Array,
  sampleRate: number,
  freq: number,
  startSec: number,
  durationSec: number,
  velocity: number,
  pan: number
): void {
  const startIdx = Math.max(0, Math.floor(startSec * sampleRate));
  const safeDur = Math.max(0.75, durationSec * 1.35);
  const length = Math.max(1, Math.floor(safeDur * sampleRate));
  const endIdx = Math.min(left.length, startIdx + length);
  if (startIdx >= endIdx) return;

  const [panL, panR] = getPanGains(pan);
  const attackSamples = Math.max(1, Math.floor(0.008 * sampleRate));
  const invAttack = 1 / attackSamples;
  const rate = 3.1 / safeDur;
  const amp = 0.2 * Math.max(0.2, Math.min(1.2, velocity));
  const ampL = amp * panL;
  const ampR = amp * panR;

  const s1 = (freq * TABLE_SIZE) / sampleRate;
  const s2 = s1 * 2;
  const s3 = s1 * 3;
  const s4 = s1 * 4;

  let p1 = 0;
  let p2 = 0;
  let p3 = 0;
  let p4 = 0;

  const d1 = Math.exp(-rate / sampleRate);
  const d2 = Math.exp((-rate * 1.4) / sampleRate);
  const d3 = Math.exp((-rate * 2.3) / sampleRate);
  const d4 = Math.exp((-rate * 3.5) / sampleRate);

  let e1 = 1;
  let e2 = 0.34;
  let e3 = 0.12;
  let e4 = 0.04;

  for (let i = startIdx; i < endIdx; i += 1) {
    const n = i - startIdx;
    if (n >= attackSamples && e1 < 0.0006) break;

    const attack = n < attackSamples ? n * invAttack : 1;
    const sig =
      (SINE_TABLE[(p1 | 0) & TABLE_MASK] * e1 +
        SINE_TABLE[(p2 | 0) & TABLE_MASK] * e2 +
        SINE_TABLE[(p3 | 0) & TABLE_MASK] * e3 +
        SINE_TABLE[(p4 | 0) & TABLE_MASK] * e4) *
      attack;

    left[i] += sig * ampL;
    right[i] += sig * ampR;

    p1 += s1;
    p2 += s2;
    p3 += s3;
    p4 += s4;
    e1 *= d1;
    e2 *= d2;
    e3 *= d3;
    e4 *= d4;
  }
}

function mixMusicBoxNote(
  left: Float32Array,
  right: Float32Array,
  sampleRate: number,
  freq: number,
  startSec: number,
  durationSec: number,
  velocity: number,
  pan: number
): void {
  const startIdx = Math.max(0, Math.floor(startSec * sampleRate));
  const safeDur = Math.max(0.85, durationSec * 1.4);
  const length = Math.max(1, Math.floor(safeDur * sampleRate));
  const endIdx = Math.min(left.length, startIdx + length);
  if (startIdx >= endIdx) return;

  const [panL, panR] = getPanGains(pan);
  const attackSamples = Math.max(1, Math.floor(0.006 * sampleRate));
  const invAttack = 1 / attackSamples;
  const rate = 3.2 / safeDur;
  const amp = 0.22 * Math.max(0.2, Math.min(1.2, velocity));
  const ampL = amp * panL;
  const ampR = amp * panR;

  const s1 = (freq * TABLE_SIZE) / sampleRate;
  const s2 = s1 * 2;
  const s3 = s1 * 3;
  const sSpark = s1 * 5.4;
  const sparkEnd = Math.floor(0.09 * sampleRate);

  let p1 = 0;
  let p2 = 0;
  let p3 = 0;
  let pSpark = 0;

  const d1 = Math.exp(-rate / sampleRate);
  const d2 = Math.exp((-rate * 1.8) / sampleRate);
  const d3 = Math.exp((-rate * 3.2) / sampleRate);
  const dSpark = Math.exp(-36 / sampleRate);

  let e1 = 1;
  let e2 = 0.28;
  let e3 = 0.09;
  let eSpark = 0.025;

  for (let i = startIdx; i < endIdx; i += 1) {
    const n = i - startIdx;
    if (n >= attackSamples && e1 < 0.0006) break;

    const attack = n < attackSamples ? n * invAttack : 1;
    let sig =
      SINE_TABLE[(p1 | 0) & TABLE_MASK] * e1 +
      SINE_TABLE[(p2 | 0) & TABLE_MASK] * e2 +
      SINE_TABLE[(p3 | 0) & TABLE_MASK] * e3;

    if (n < sparkEnd) {
      sig += SINE_TABLE[(pSpark | 0) & TABLE_MASK] * eSpark;
      pSpark += sSpark;
      eSpark *= dSpark;
    }

    sig *= attack;
    left[i] += sig * ampL;
    right[i] += sig * ampR;

    p1 += s1;
    p2 += s2;
    p3 += s3;
    e1 *= d1;
    e2 *= d2;
    e3 *= d3;
  }
}

function mixWarmPadChord(
  left: Float32Array,
  right: Float32Array,
  sampleRate: number,
  freqs: number[],
  startSec: number,
  durationSec: number,
  velocity: number
): void {
  if (freqs.length === 0) return;
  const sustainDur = Math.max(1.8, durationSec);
  const totalSec = sustainDur + 1.0;
  const startIdx = Math.max(0, Math.floor(startSec * sampleRate));
  const length = Math.max(1, Math.floor(totalSec * sampleRate));
  const endIdx = Math.min(left.length, startIdx + length);
  if (startIdx >= endIdx) return;

  const attackSamples = Math.max(1, Math.floor(0.65 * sampleRate));
  const invAttack = 1 / attackSamples;
  const releaseStart = Math.max(attackSamples, Math.floor(sustainDur * sampleRate));
  const releaseSamples = Math.max(1, length - releaseStart);
  const invRelease = 1 / releaseSamples;
  const perVoiceAmp = (0.048 * Math.max(0.25, velocity)) / Math.sqrt(freqs.length);

  for (let fi = 0; fi < freqs.length; fi += 1) {
    const f = freqs[fi];
    if (f <= 0) continue;

    const s1L = ((f - 0.25) * TABLE_SIZE) / sampleRate;
    const s1R = ((f + 0.25) * TABLE_SIZE) / sampleRate;
    const s2 = (f * 2 * TABLE_SIZE) / sampleRate;

    let p1L = 0;
    let p1R = 0;
    let p2 = 0;

    for (let i = startIdx; i < endIdx; i += 1) {
      const n = i - startIdx;
      let env = 1;
      if (n < attackSamples) {
        env = n * invAttack;
      } else if (n >= releaseStart) {
        env = 1 - (n - releaseStart) * invRelease;
        if (env < 0) env = 0;
      }

      const h2 = SINE_TABLE[(p2 | 0) & TABLE_MASK] * 0.14;
      const g = env * perVoiceAmp;
      left[i] += (SINE_TABLE[(p1L | 0) & TABLE_MASK] + h2) * g;
      right[i] += (SINE_TABLE[(p1R | 0) & TABLE_MASK] + h2) * g;

      p1L += s1L;
      p1R += s1R;
      p2 += s2;
    }
  }
}

function applyWarmStereoReverb(
  left: Float32Array,
  right: Float32Array,
  sampleRate: number
): void {
  const scale = sampleRate / 22050;
  const feedback = 0.78;
  const damp = 0.42;
  const invDamp = 1 - damp;
  const apGain = 0.5;

  const dL0 = Math.max(8, Math.round(558 * scale));
  const dL1 = Math.max(8, Math.round(594 * scale));
  const dL2 = Math.max(8, Math.round(639 * scale));
  const dL3 = Math.max(8, Math.round(678 * scale));

  const dR0 = Math.max(8, Math.round(569 * scale));
  const dR1 = Math.max(8, Math.round(605 * scale));
  const dR2 = Math.max(8, Math.round(650 * scale));
  const dR3 = Math.max(8, Math.round(689 * scale));

  const aD0 = Math.max(4, Math.round(113 * scale));
  const aD1 = Math.max(4, Math.round(278 * scale));

  const cL0 = new Float32Array(dL0);
  const cL1 = new Float32Array(dL1);
  const cL2 = new Float32Array(dL2);
  const cL3 = new Float32Array(dL3);

  const cR0 = new Float32Array(dR0);
  const cR1 = new Float32Array(dR1);
  const cR2 = new Float32Array(dR2);
  const cR3 = new Float32Array(dR3);

  const apL0 = new Float32Array(aD0);
  const apL1 = new Float32Array(aD1);
  const apR0 = new Float32Array(aD0);
  const apR1 = new Float32Array(aD1);

  let iL0 = 0;
  let iL1 = 0;
  let iL2 = 0;
  let iL3 = 0;
  let iR0 = 0;
  let iR1 = 0;
  let iR2 = 0;
  let iR3 = 0;
  let ai0 = 0;
  let ai1 = 0;

  let sL0 = 0;
  let sL1 = 0;
  let sL2 = 0;
  let sL3 = 0;
  let sR0 = 0;
  let sR1 = 0;
  let sR2 = 0;
  let sR3 = 0;

  const len = left.length;
  for (let i = 0; i < len; i += 1) {
    const dryL = left[i];
    const dryR = right[i];
    const inL = (dryL * 0.8 + dryR * 0.2) * 0.35;
    const inR = (dryR * 0.8 + dryL * 0.2) * 0.35;

    const oL0 = cL0[iL0];
    sL0 = oL0 * invDamp + sL0 * damp;
    cL0[iL0] = inL + sL0 * feedback;
    if (++iL0 >= dL0) iL0 = 0;

    const oL1 = cL1[iL1];
    sL1 = oL1 * invDamp + sL1 * damp;
    cL1[iL1] = inL + sL1 * feedback;
    if (++iL1 >= dL1) iL1 = 0;

    const oL2 = cL2[iL2];
    sL2 = oL2 * invDamp + sL2 * damp;
    cL2[iL2] = inL + sL2 * feedback;
    if (++iL2 >= dL2) iL2 = 0;

    const oL3 = cL3[iL3];
    sL3 = oL3 * invDamp + sL3 * damp;
    cL3[iL3] = inL + sL3 * feedback;
    if (++iL3 >= dL3) iL3 = 0;

    const oR0 = cR0[iR0];
    sR0 = oR0 * invDamp + sR0 * damp;
    cR0[iR0] = inR + sR0 * feedback;
    if (++iR0 >= dR0) iR0 = 0;

    const oR1 = cR1[iR1];
    sR1 = oR1 * invDamp + sR1 * damp;
    cR1[iR1] = inR + sR1 * feedback;
    if (++iR1 >= dR1) iR1 = 0;

    const oR2 = cR2[iR2];
    sR2 = oR2 * invDamp + sR2 * damp;
    cR2[iR2] = inR + sR2 * feedback;
    if (++iR2 >= dR2) iR2 = 0;

    const oR3 = cR3[iR3];
    sR3 = oR3 * invDamp + sR3 * damp;
    cR3[iR3] = inR + sR3 * feedback;
    if (++iR3 >= dR3) iR3 = 0;

    let wetL = oL0 + oL1 + oL2 + oL3;
    let wetR = oR0 + oR1 + oR2 + oR3;

    const bL0 = apL0[ai0];
    const vL0 = wetL + bL0 * apGain;
    apL0[ai0] = vL0;
    wetL = bL0 - wetL;

    const bR0 = apR0[ai0];
    const vR0 = wetR + bR0 * apGain;
    apR0[ai0] = vR0;
    wetR = bR0 - wetR;
    if (++ai0 >= aD0) ai0 = 0;

    const bL1 = apL1[ai1];
    const vL1 = wetL + bL1 * apGain;
    apL1[ai1] = vL1;
    wetL = bL1 - wetL;

    const bR1 = apR1[ai1];
    const vR1 = wetR + bR1 * apGain;
    apR1[ai1] = vR1;
    wetR = bR1 - wetR;
    if (++ai1 >= aD1) ai1 = 0;

    left[i] = dryL * 0.76 + wetL * 0.32;
    right[i] = dryR * 0.76 + wetR * 0.32;
  }
}

function masterAndNormalize(
  left: Float32Array,
  right: Float32Array,
  targetPeak: number,
  warmDrive = true
): void {
  const len = left.length;
  if (len === 0) return;

  let sumL = 0;
  let sumR = 0;
  for (let i = 0; i < len; i += 1) {
    sumL += left[i];
    sumR += right[i];
  }
  const dcL = sumL / len;
  const dcR = sumR / len;

  let peak = 0;
  for (let i = 0; i < len; i += 1) {
    let l = left[i] - dcL;
    let r = right[i] - dcR;
    if (warmDrive) {
      l = l / (1 + Math.abs(l) * 0.22);
      r = r / (1 + Math.abs(r) * 0.22);
    }
    left[i] = l;
    right[i] = r;
    const absL = Math.abs(l);
    const absR = Math.abs(r);
    if (absL > peak) peak = absL;
    if (absR > peak) peak = absR;
  }

  if (peak > 1e-5) {
    const gain = targetPeak / peak;
    for (let i = 0; i < len; i += 1) {
      left[i] = Math.max(-0.99, Math.min(0.99, left[i] * gain));
      right[i] = Math.max(-0.99, Math.min(0.99, right[i] * gain));
    }
  }
}

function applySeamlessCrossfade(
  left: Float32Array,
  right: Float32Array,
  sampleRate: number,
  crossfadeSec = 1.0
): { left: Float32Array; right: Float32Array } {
  const fadeSamples = Math.min(
    Math.floor(left.length / 4),
    Math.floor(crossfadeSec * sampleRate)
  );
  const outLen = left.length - fadeSamples;
  const outL = new Float32Array(outLen);
  const outR = new Float32Array(outLen);

  for (let i = 0; i < outLen; i += 1) {
    if (i < fadeSamples) {
      const p = i / fadeSamples;
      const gHead = Math.sin(p * Math.PI * 0.5);
      const gTail = Math.cos(p * Math.PI * 0.5);
      outL[i] = left[i] * gHead + left[outLen + i] * gTail;
      outR[i] = right[i] * gHead + right[outLen + i] * gTail;
    } else {
      outL[i] = left[i];
      outR[i] = right[i];
    }
  }

  return { left: outL, right: outR };
}

function renderLullabyToPcm(
  track: LullabyTrack,
  sampleRate: number
): RenderedAudioPcm {
  const secPerBeat = 60 / track.bpm;
  const totalBeats = track.notes.reduce((sum, n) => sum + n.beats, 0);
  const durationSec = Math.max(4, totalBeats * secPerBeat);
  const loopSamples = Math.floor(durationSec * sampleRate);
  const tailSamples = Math.floor(2.4 * sampleRate);
  const workLen = loopSamples + tailSamples;

  const workL = new Float32Array(workLen);
  const workR = new Float32Array(workLen);
  const rng = createSeededRandom(track.id.length * 1337 + track.bpm * 17);
  const instrument = track.instrument || 'felt-piano';

  let cursor = 0.08;
  for (let idx = 0; idx < track.notes.length; idx += 1) {
    const note = track.notes[idx];
    const dur = note.beats * secPerBeat;
    const vel = note.velocity ?? 0.85;
    const rubato = Math.sin(idx * 1.7) * 0.006;
    const noteStart = Math.max(0.01, cursor + rubato);

    if (note.freq > 0) {
      const pan = pitchToPan(note.freq);
      if (instrument === 'felt-piano') {
        mixFeltPianoNote(
          workL,
          workR,
          sampleRate,
          note.freq,
          noteStart,
          Math.max(0.95, dur * 1.9),
          vel,
          pan,
          rng
        );
      } else if (instrument === 'harp-celesta') {
        mixHarpNote(
          workL,
          workR,
          sampleRate,
          note.freq,
          noteStart,
          Math.max(0.9, dur * 1.7),
          vel * 1.05,
          pan
        );
      } else {
        mixMusicBoxNote(
          workL,
          workR,
          sampleRate,
          note.freq,
          noteStart,
          Math.max(0.85, dur * 1.55),
          vel,
          pan
        );
      }
    }

    if (note.bass && note.bass > 0) {
      mixFeltPianoNote(
        workL,
        workR,
        sampleRate,
        note.bass,
        noteStart,
        Math.max(2.2, dur * 2.8),
        vel * 0.58,
        -0.22,
        rng
      );
    }

    if (note.chord && note.chord.length > 0) {
      for (let c = 0; c < note.chord.length; c += 1) {
        const cf = note.chord[c];
        if (cf <= 0) continue;
        const arpStart = noteStart + 0.048 * (c + 1);
        mixHarpNote(
          workL,
          workR,
          sampleRate,
          cf,
          arpStart,
          Math.max(1.4, dur * 2.2),
          vel * 0.44,
          pitchToPan(cf)
        );
      }
    }

    if (note.pad && note.pad.length > 0) {
      mixWarmPadChord(
        workL,
        workR,
        sampleRate,
        note.pad,
        noteStart,
        Math.max(2.4, secPerBeat * 2.9),
        vel
      );
    }

    cursor += dur;
  }

  applyWarmStereoReverb(workL, workR, sampleRate);

  const outL = new Float32Array(loopSamples);
  const outR = new Float32Array(loopSamples);
  for (let i = 0; i < loopSamples; i += 1) {
    outL[i] = workL[i];
    outR[i] = workR[i];
  }
  const wrapLen = Math.min(tailSamples, loopSamples);
  for (let i = 0; i < wrapLen; i += 1) {
    outL[i] += workL[loopSamples + i];
    outR[i] += workR[loopSamples + i];
  }

  const edge = Math.min(64, Math.floor(loopSamples / 4));
  for (let i = 0; i < edge; i += 1) {
    const g = i / edge;
    outL[i] *= g;
    outR[i] *= g;
  }

  masterAndNormalize(outL, outR, 0.76, true);

  return {
    left: outL,
    right: outR,
    sampleRate,
    durationSec: Number((loopSamples / sampleRate).toFixed(2)),
  };
}

function generatePinkNoiseChannel(length: number, rng: () => number): Float32Array {
  const out = new Float32Array(length);
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  let b3 = 0;
  let b4 = 0;
  let b5 = 0;
  let b6 = 0;
  for (let i = 0; i < length; i += 1) {
    const white = rng() * 2 - 1;
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.969 * b2 + white * 0.153852;
    b3 = 0.8665 * b3 + white * 0.3104856;
    b4 = 0.55 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.016898;
    out[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.05;
    b6 = white * 0.115926;
  }
  return out;
}

function applyOnePoleLowpass(buf: Float32Array, cutoffHz: number, sampleRate: number): void {
  const alpha = Math.min(1, (TWO_PI * cutoffHz) / (TWO_PI * cutoffHz + sampleRate));
  let y = 0;
  for (let i = 0; i < buf.length; i += 1) {
    y += alpha * (buf[i] - y);
    buf[i] = y;
  }
}

function renderAmbienceToPcm(
  track: AmbienceTrack,
  sampleRate: number
): RenderedAudioPcm {
  if (track.mode === 'heartbeat') {
    const beatPeriodSec = 60 / 62;
    const numBeats = 10;
    const durationSec = beatPeriodSec * numBeats;
    const length = Math.floor(durationSec * sampleRate);
    const left = new Float32Array(length);
    const right = new Float32Array(length);

    const addThump = (startSec: number, amp: number, fStart: number) => {
      const sIdx = Math.floor(startSec * sampleRate);
      const dur = Math.floor(0.2 * sampleRate);
      let phase = 0;
      const decay = Math.exp(-14 / sampleRate);
      let envDecay = 1;
      for (let i = 0; i < dur; i += 1) {
        const idx = (sIdx + i) % length;
        const frac = i / dur;
        const freq = fStart * (1 - frac) + 38 * frac;
        phase += (freq * TABLE_SIZE) / sampleRate;
        const attack = Math.min(1, i / (0.018 * sampleRate));
        const sample = SINE_TABLE[(phase | 0) & TABLE_MASK] * attack * envDecay * amp;
        left[idx] += sample;
        right[idx] += sample;
        envDecay *= decay;
      }
    };

    for (let b = 0; b < numBeats; b += 1) {
      const base = b * beatPeriodSec;
      addThump(base, 0.9, 78);
      addThump(base + 0.24, 0.56, 66);
    }

    applyOnePoleLowpass(left, 130, sampleRate);
    applyOnePoleLowpass(right, 130, sampleRate);
    masterAndNormalize(left, right, 0.62, false);
    return {
      left,
      right,
      sampleRate,
      durationSec: Number((length / sampleRate).toFixed(2)),
    };
  }

  if (track.mode === 'ocean') {
    const durationSec = 16.6;
    const length = Math.floor(durationSec * sampleRate);
    const left = generatePinkNoiseChannel(length, createSeededRandom(4242));
    const right = generatePinkNoiseChannel(length, createSeededRandom(8484));

    let lpL = 0;
    let lpR = 0;
    const waveStep = (2 * TABLE_SIZE) / length;
    let wp = TABLE_SIZE * 0.25; // Start at cosine trough (cos = sin(x + pi/2))
    for (let i = 0; i < length; i += 1) {
      const wave = 0.5 - 0.5 * SINE_TABLE[(wp | 0) & TABLE_MASK];
      wp += waveStep;
      const cutoff = 220 + wave * 680;
      const alpha = Math.min(1, (TWO_PI * cutoff) / (TWO_PI * cutoff + sampleRate));
      lpL += alpha * (left[i] - lpL);
      lpR += alpha * (right[i] - lpR);
      const amp = 0.38 + wave * 0.62;
      left[i] = lpL * amp;
      right[i] = lpR * amp;
    }

    masterAndNormalize(left, right, 0.52, false);
    return {
      left,
      right,
      sampleRate,
      durationSec: Number((length / sampleRate).toFixed(2)),
    };
  }

  if (track.mode === 'rain') {
    const rawLen = Math.floor(13 * sampleRate);
    const left = generatePinkNoiseChannel(rawLen, createSeededRandom(1919));
    const right = generatePinkNoiseChannel(rawLen, createSeededRandom(2828));

    applyOnePoleLowpass(left, 1400, sampleRate);
    applyOnePoleLowpass(right, 1400, sampleRate);

    const dropRng = createSeededRandom(7373);
    const dropDecay = Math.exp(-55 / sampleRate);
    for (let d = 0; d < 42; d += 1) {
      const start = Math.floor(dropRng() * (rawLen - 0.1 * sampleRate));
      const pan = dropRng() * 0.8 - 0.4;
      const [gL, gR] = getPanGains(pan);
      const f0 = 850 + dropRng() * 850;
      const dur = Math.floor(0.055 * sampleRate);
      let phase = 0;
      let envDecay = 1;
      for (let i = 0; i < dur; i += 1) {
        const f = f0 * (1 - 0.3 * (i / dur));
        phase += (f * TABLE_SIZE) / sampleRate;
        const attack = Math.min(1, i / (0.004 * sampleRate));
        const drop = SINE_TABLE[(phase | 0) & TABLE_MASK] * attack * envDecay * 0.014;
        left[start + i] += drop * gL;
        right[start + i] += drop * gR;
        envDecay *= dropDecay;
      }
    }

    const faded = applySeamlessCrossfade(left, right, sampleRate, 1.0);
    masterAndNormalize(faded.left, faded.right, 0.48, false);
    return {
      left: faded.left,
      right: faded.right,
      sampleRate,
      durationSec: Number((faded.left.length / sampleRate).toFixed(2)),
    };
  }

  const rawLen = Math.floor(11 * sampleRate);
  const left = generatePinkNoiseChannel(rawLen, createSeededRandom(1111));
  const right = generatePinkNoiseChannel(rawLen, createSeededRandom(2222));
  applyOnePoleLowpass(left, 850, sampleRate);
  applyOnePoleLowpass(right, 850, sampleRate);

  const faded = applySeamlessCrossfade(left, right, sampleRate, 1.0);
  masterAndNormalize(faded.left, faded.right, 0.45, false);
  return {
    left: faded.left,
    right: faded.right,
    sampleRate,
    durationSec: Number((faded.left.length / sampleRate).toFixed(2)),
  };
}

export function renderTrackToStereoPcm(
  track: MusicTrack,
  sampleRate = 16000
): RenderedAudioPcm {
  if (track.kind === 'lullaby') {
    return renderLullabyToPcm(track, sampleRate);
  }
  return renderAmbienceToPcm(track, sampleRate);
}

function writeAscii(view: DataView, offset: number, text: string): void {
  for (let i = 0; i < text.length; i += 1) {
    view.setUint8(offset + i, text.charCodeAt(i));
  }
}

export function encodeStereoWavBlob(
  left: Float32Array,
  right: Float32Array,
  sampleRate: number
): Blob {
  const numSamples = Math.min(left.length, right.length);
  const numChannels = 2;
  const bitsPerSample = 16;
  const blockAlign = numChannels * (bitsPerSample / 8);
  const dataSize = numSamples * blockAlign;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  writeAscii(view, 0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeAscii(view, 8, 'WAVE');
  writeAscii(view, 12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitsPerSample, true);
  writeAscii(view, 36, 'data');
  view.setUint32(40, dataSize, true);

  let offset = 44;
  for (let i = 0; i < numSamples; i += 1) {
    const l = Math.max(-1, Math.min(1, left[i]));
    const r = Math.max(-1, Math.min(1, right[i]));
    view.setInt16(offset, Math.round(l * 32767), true);
    view.setInt16(offset + 2, Math.round(r * 32767), true);
    offset += 4;
  }

  return new Blob([buffer], { type: 'audio/wav' });
}

export function renderTrackToWavBlob(
  track: MusicTrack,
  sampleRate = 16000
): { blob: Blob; durationSec: number } {
  const pcm = renderTrackToStereoPcm(track, sampleRate);
  return {
    blob: encodeStereoWavBlob(pcm.left, pcm.right, pcm.sampleRate),
    durationSec: pcm.durationSec,
  };
}
