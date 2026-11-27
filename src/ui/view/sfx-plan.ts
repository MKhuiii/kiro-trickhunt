/**
 * Plan for short interaction sounds (spec `interaction-sound`, REQ-SND-04 to 07).
 * Pure and total. It only describes a sound; the audio host makes it.
 */

import type { MonsterId, RiskLevel } from "../../pipeline";
import { MAX_GAIN } from "./sound-plan";

export type SfxKind =
  | "press"
  | "toggle"
  | "open"
  | "close"
  | "submit"
  | "upload"
  | "error"
  | "language"
  | "hover"
  | "focus"
  | "type"
  | "page"
  | "bag"
  | "reveal";

/** Kinds that an element can ask for with `data-sfx`. `reveal` needs a level and a monster. */
export type SfxAttributeKind = Exclude<SfxKind, "reveal">;

export type SfxEvent =
  | { readonly kind: SfxAttributeKind }
  | { readonly kind: "reveal"; readonly level: RiskLevel; readonly monster: MonsterId };

export type SfxWave = "sine" | "triangle" | "sawtooth";

export type SfxNoiseFilter = "lowpass" | "bandpass" | "highpass";

/** A burst of filtered noise: paper, cloth, breath, a coin, a footstep. */
export interface SfxNoise {
  readonly filter: SfxNoiseFilter;
  /** The filter centre moves from `fromHz` to `toHz` over the burst. */
  readonly fromHz: number;
  readonly toHz: number;
  readonly q: number;
  /** Seconds after the start of the effect. */
  readonly delayS: number;
  readonly durationS: number;
  readonly attackS: number;
  readonly releaseS: number;
  /** Peak gain, at most `MAX_GAIN`. */
  readonly gain: number;
}

export interface SfxCue {
  readonly kind: SfxKind;
  readonly wave: SfxWave;
  /** Frequencies in Hz, played one after another. May be empty when `noise` is not. */
  readonly notes: readonly number[];
  /** End pitch divided by start pitch for each note. 1 keeps the pitch; below 1 sinks, like a moan. */
  readonly glide: number;
  /** Low-pass cut-off in Hz that darkens the tone, or 0 for none. */
  readonly lowpassHz: number;
  /** Speed in Hz of a slow pitch wobble (a wail), or 0 for none. */
  readonly wobbleHz: number;
  /** Noise bursts layered with the notes. */
  readonly noise: readonly SfxNoise[];
  /** Seconds between the starts of two notes. */
  readonly stepS: number;
  /** Seconds each note lasts, at least attack plus release. */
  readonly durationS: number;
  readonly attackS: number;
  readonly releaseS: number;
  /** Peak gain, at most `MAX_GAIN`. */
  readonly gain: number;
}

/** At most this many effects sound at the same time. */
export const MAX_VOICES = 4;
/** Shortest attack and release, so an effect never clicks. */
export const MIN_EDGE_S = 0.01;

export const SFX_ATTRIBUTE_KINDS: readonly SfxAttributeKind[] = [
  "press",
  "toggle",
  "open",
  "close",
  "submit",
  "upload",
  "error",
  "language",
  "hover",
  "focus",
  "type",
  "page",
  "bag",
];

export const SFX_LEVELS: readonly RiskLevel[] = ["no_signals", "suspicious", "high", "critical"];

export const SFX_MONSTERS: readonly MonsterId[] = [
  "generic",
  "bank",
  "prize",
  "job-bait",
  "authority",
  "investment",
  "romance",
];

/** Smallest time between two effects of the same kind, in milliseconds. */
export const MIN_GAP_MS: Readonly<Record<SfxKind, number>> = {
  press: 40,
  toggle: 80,
  open: 150,
  close: 150,
  submit: 300,
  upload: 300,
  error: 400,
  language: 200,
  hover: 120,
  focus: 150,
  type: 70,
  page: 200,
  bag: 400,
  reveal: 500,
};

interface Shape {
  readonly wave: SfxWave;
  readonly notes: readonly number[];
  readonly stepS: number;
  readonly durationS: number;
  readonly gain: number;
  readonly attackS?: number;
  readonly releaseS?: number;
  readonly glide?: number;
  readonly lowpassHz?: number;
  readonly wobbleHz?: number;
  readonly noise?: readonly SfxNoise[];
}

/** A noise burst. The edges are shaped from its length and never shorter than `MIN_EDGE_S`. */
function burst(
  filter: SfxNoiseFilter,
  fromHz: number,
  toHz: number,
  q: number,
  delayS: number,
  durationS: number,
  gain: number,
): SfxNoise {
  const length = Math.max(2 * MIN_EDGE_S, durationS);
  return {
    filter,
    fromHz,
    toHz,
    q,
    delayS: Math.max(0, delayS),
    durationS: length,
    attackS: Math.max(MIN_EDGE_S, length * 0.25),
    releaseS: Math.max(MIN_EDGE_S, length * 0.6),
    gain: Math.min(MAX_GAIN, Math.max(0, gain)),
  };
}

function make(kind: SfxKind, shape: Shape): SfxCue {
  const attackS = Math.max(MIN_EDGE_S, shape.attackS ?? 0.015);
  const releaseS = Math.max(MIN_EDGE_S, shape.releaseS ?? 0.08);
  return {
    kind,
    wave: shape.wave,
    notes: shape.notes,
    glide: shape.glide ?? 1,
    lowpassHz: shape.lowpassHz ?? 0,
    wobbleHz: shape.wobbleHz ?? 0,
    noise: shape.noise ?? [],
    stepS: Math.max(0, shape.stepS),
    durationS: Math.max(attackS + releaseS, shape.durationS),
    attackS,
    releaseS,
    gain: Math.min(MAX_GAIN, Math.max(0, shape.gain)),
  };
}

// Tones are at or above 110 Hz. Low notes are sawtooth waves with many overtones,
// so small speakers still play them.
const A3 = 220;
const C4 = 261.63;
const D4 = 293.66;
const E4 = 329.63;
const F4 = 349.23;
const G4 = 392;
const A4 = 440;
const C5 = 523.25;
const G5 = 783.99;

const BASIC: Readonly<Record<SfxAttributeKind, Shape>> = {
  press: { wave: "triangle", notes: [A3, E4], stepS: 0.04, durationS: 0.12, gain: 0.1 },
  toggle: { wave: "sine", notes: [C4, E4], stepS: 0.07, durationS: 0.14, gain: 0.09 },
  open: { wave: "triangle", notes: [196, C4, E4], stepS: 0.08, durationS: 0.18, gain: 0.09 },
  close: { wave: "triangle", notes: [E4, C4, 196], stepS: 0.08, durationS: 0.18, gain: 0.09 },
  submit: { wave: "triangle", notes: [A3, D4, G4], stepS: 0.1, durationS: 0.25, gain: 0.11 },
  upload: { wave: "sine", notes: [G4, C5], stepS: 0.08, durationS: 0.2, gain: 0.09 },
  error: { wave: "triangle", notes: [233.08, A3], stepS: 0.12, durationS: 0.3, gain: 0.12 },
  language: { wave: "sine", notes: [G4, A4], stepS: 0.09, durationS: 0.16, gain: 0.08 },
  hover: { wave: "sine", notes: [C5], stepS: 0, durationS: 0.06, gain: 0.03 },
  focus: { wave: "sine", notes: [A4], stepS: 0, durationS: 0.07, gain: 0.04 },
  type: { wave: "triangle", notes: [E4], stepS: 0, durationS: 0.04, gain: 0.025 },
  // Turning a page: a dry swish of paper, then the page landing.
  page: {
    wave: "sine",
    notes: [],
    stepS: 0,
    durationS: 0.3,
    gain: 0.09,
    noise: [
      burst("highpass", 1200, 4500, 0.7, 0, 0.22, 0.07),
      burst("bandpass", 3200, 2200, 1.5, 0.05, 0.12, 0.03),
      burst("lowpass", 1400, 500, 0.7, 0.17, 0.1, 0.05),
    ],
  },
  // Opening the bag: cloth rustles, leather creaks, a buckle clicks.
  bag: {
    wave: "sawtooth",
    notes: [123.47, 146.83],
    stepS: 0.14,
    durationS: 0.22,
    gain: 0.08,
    glide: 0.8,
    lowpassHz: 500,
    noise: [
      burst("bandpass", 250, 1100, 0.9, 0, 0.38, 0.09),
      burst("bandpass", 900, 600, 3, 0.1, 0.2, 0.05),
      burst("highpass", 2800, 4200, 5, 0.36, 0.06, 0.07),
    ],
  },
};

/** One short signature for each monster. `noise` gains are for a "high" level. */
const SIGNATURE: Readonly<Record<MonsterId, Omit<Shape, "gain">>> = {
  // A ghost moan that sinks and wavers.
  generic: {
    wave: "sawtooth",
    notes: [146.83, 110],
    stepS: 0.22,
    durationS: 0.55,
    glide: 0.9,
    lowpassHz: 650,
    wobbleHz: 5,
    noise: [burst("lowpass", 700, 300, 0.7, 0, 0.5, 0.05)],
  },
  // A cold vault: a metal clank, then a high ring.
  bank: {
    wave: "sine",
    notes: [C5, G5],
    stepS: 0.12,
    durationS: 0.5,
    noise: [burst("bandpass", 2500, 2500, 6, 0, 0.12, 0.09)],
  },
  // A thin music-box giggle that wavers.
  prize: {
    wave: "triangle",
    notes: [987.77, 1318.5, 987.77],
    stepS: 0.09,
    durationS: 0.25,
    glide: 0.97,
    wobbleHz: 9,
  },
  // A slithering hiss under a low rasp.
  "job-bait": {
    wave: "sawtooth",
    notes: [130.81, 138.59],
    stepS: 0.18,
    durationS: 0.3,
    lowpassHz: 500,
    noise: [burst("bandpass", 3500, 1800, 2, 0, 0.5, 0.06)],
  },
  // A stern, deep growl with a heavy knock.
  authority: {
    wave: "sawtooth",
    notes: [110, 110],
    stepS: 0.25,
    durationS: 0.35,
    glide: 0.92,
    lowpassHz: 420,
    noise: [burst("lowpass", 220, 120, 0.7, 0, 0.12, 0.1)],
  },
  // A goblin cackle over a clink of coins.
  investment: {
    wave: "triangle",
    notes: [C4, F4, A4],
    stepS: 0.1,
    durationS: 0.3,
    noise: [
      burst("highpass", 6000, 6000, 8, 0, 0.06, 0.05),
      burst("highpass", 6500, 6500, 8, 0.12, 0.06, 0.05),
    ],
  },
  // A wail that falls and trembles.
  romance: {
    wave: "sine",
    notes: [A3, 207.65],
    stepS: 0.3,
    durationS: 0.45,
    glide: 0.8,
    wobbleHz: 5.5,
    noise: [burst("bandpass", 1800, 1200, 3, 0.05, 0.5, 0.03)],
  },
};

/** The `high` level gain. Noise bursts of a monster scale with the level against this. */
const REFERENCE_GAIN = 0.12;

const LEVEL_GAIN: Readonly<Record<Exclude<RiskLevel, "no_signals">, number>> = {
  suspicious: 0.08,
  high: 0.12,
  critical: 0.16,
};

const LEVEL_LENGTH: Readonly<Record<Exclude<RiskLevel, "no_signals">, number>> = {
  suspicious: 1,
  high: 1.25,
  critical: 1.5,
};

/** A quiet, low, single tone. It never rises and never sounds like a reward. */
const NEUTRAL: Shape = { wave: "sine", notes: [A3], stepS: 0, durationS: 0.6, gain: 0.06 };

function isKind(value: unknown): value is SfxKind {
  return value === "reveal" || (SFX_ATTRIBUTE_KINDS as readonly unknown[]).includes(value);
}

/** Reads a `data-sfx` value. Anything outside the closed set gives null. */
export function sfxKindFromAttribute(raw: unknown): SfxAttributeKind | null {
  return (SFX_ATTRIBUTE_KINDS as readonly unknown[]).includes(raw) ? (raw as SfxAttributeKind) : null;
}

export function sfxCue(
  event: SfxEvent | null | undefined,
  prefs: { readonly sound: boolean } | null | undefined,
): SfxCue | null {
  try {
    if (prefs?.sound !== true) return null;
    if (event === null || event === undefined) return null;
    const kind: unknown = event.kind;
    if (!isKind(kind)) return null;
    if (kind !== "reveal") return make(kind, BASIC[kind as SfxAttributeKind]);
    const level: unknown = (event as { level?: unknown }).level;
    const monster: unknown = (event as { monster?: unknown }).monster;
    if (!(SFX_LEVELS as readonly unknown[]).includes(level)) return null;
    if (!(SFX_MONSTERS as readonly unknown[]).includes(monster)) return null;
    if (level === "no_signals") return make("reveal", NEUTRAL);
    const lv = level as Exclude<RiskLevel, "no_signals">;
    const sig = SIGNATURE[monster as MonsterId];
    const scale = LEVEL_GAIN[lv] / REFERENCE_GAIN;
    return make("reveal", {
      ...sig,
      durationS: sig.durationS * LEVEL_LENGTH[lv],
      gain: LEVEL_GAIN[lv],
      noise: (sig.noise ?? []).map((n) => ({ ...n, gain: Math.min(MAX_GAIN, n.gain * scale) })),
    });
  } catch {
    return null;
  }
}

/**
 * Throttle. True when an effect of this kind may play now.
 * `lastMs` is the time of the previous play of the same kind, or null for none.
 */
export function shouldPlay(kind: SfxKind, nowMs: number, lastMs: number | null | undefined): boolean {
  try {
    if (!isKind(kind)) return false;
    if (typeof nowMs !== "number" || !Number.isFinite(nowMs)) return false;
    if (lastMs === null || lastMs === undefined) return true;
    if (typeof lastMs !== "number" || !Number.isFinite(lastMs)) return true;
    return nowMs - lastMs >= MIN_GAP_MS[kind];
  } catch {
    return false;
  }
}
