/**
 * Plan for the generated music (spec `interaction-sound`, REQ-SND-08).
 * Pure and total. It describes the mood, scale, tempo and levels. The audio
 * host plays a music-box melody over a low drone from this data.
 */

import type { ScenePhase, SceneView } from "./scene";
import { MAX_GAIN, MIN_FADE_S } from "./sound-plan";

export type MusicMood = "home" | "bag" | "hunting" | "revealed" | "lost";

export interface MusicCue {
  readonly mood: MusicMood;
  /** Peak gain of the whole music, at most `MAX_GAIN`. */
  readonly gain: number;
  /** Seconds, at least `MIN_FADE_S`. */
  readonly fadeInS: number;
  readonly fadeOutS: number;
  /** Melody notes in Hz, lowest first, all at least 190 Hz. */
  readonly scale: readonly number[];
  /** Seconds between two melody steps. */
  readonly stepS: number;
  /** Chance (0 to 1) that a step stays silent. */
  readonly restChance: number;
  /** Drone notes in Hz, all at least 100 Hz so phone speakers can play them. */
  readonly drone: readonly number[];
  /** Level of the drone inside the music, 0 to 1. */
  readonly droneLevel: number;
  /** Largest random pitch error of a melody note, in cents. The music box is out of tune. */
  readonly detuneCents: number;
  /** Each drone note gets a twin this many Hz higher, so the pair beats and unsettles. */
  readonly beatHz: number;
  /** Notes in Hz, at least 100, that rub against the drone and swell slowly. */
  readonly dread: readonly number[];
  /** Level of the dread notes inside the music, 0 to 1. */
  readonly dreadLevel: number;
  /** Chance (0 to 1) per melody step of a far, low bell hit. */
  readonly tollChance: number;
  /** Pitch in Hz, at least 100, of the bell hit. */
  readonly tollHz: number;
}

// A minor with a flat second (Phrygian) and, while hunting, a flat fifth (the tritone), in Hz.
const A3 = 220;
const BB3 = 233.08;
const C4 = 261.63;
const DB4 = 277.18;
const D4 = 293.66;
const EB4 = 311.13;
const E4 = 329.63;
const F4 = 349.23;
const AB4 = 415.3;
const A4 = 440;
const BB4 = 466.16;
const C5 = 523.25;
const EB5 = 622.25;

const A2 = 110;
const BB2 = 116.54;
const DB3 = 138.59;
const E3 = 164.81;
const EB3 = 155.56;
const C3 = 130.81;

const MUSIC_GAIN = 0.07;

const MOODS: Readonly<Record<MusicMood, MusicCue>> = {
  // Slow and sparse, a music box that is out of tune, in an empty room.
  home: {
    mood: "home",
    gain: MUSIC_GAIN,
    fadeInS: 3,
    fadeOutS: 2,
    scale: [A3, BB3, C4, D4, E4, F4, A4],
    stepS: 0.9,
    restChance: 0.45,
    drone: [A2, E3],
    droneLevel: 0.5,
    detuneCents: 18,
    beatHz: 0.4,
    dread: [BB2],
    dreadLevel: 0.25,
    tollChance: 0.03,
    tollHz: C3,
  },
  // Softer and a little closer, with a cold flat second.
  bag: {
    mood: "bag",
    gain: MUSIC_GAIN * 0.85,
    fadeInS: 2,
    fadeOutS: 2,
    scale: [A3, C4, DB4, E4, F4, A4, BB4],
    stepS: 0.7,
    restChance: 0.3,
    drone: [A2, E3],
    droneLevel: 0.4,
    detuneCents: 22,
    beatHz: 0.5,
    dread: [BB2],
    dreadLevel: 0.3,
    tollChance: 0.02,
    tollHz: C3,
  },
  // Faster and tense: the tritone, close notes that rub, a heavier dread pad.
  hunting: {
    mood: "hunting",
    gain: MUSIC_GAIN,
    fadeInS: 2,
    fadeOutS: 2,
    scale: [A3, BB3, C4, EB4, E4, F4, AB4, A4],
    stepS: 0.45,
    restChance: 0.2,
    drone: [A2, BB2],
    droneLevel: 0.6,
    detuneCents: 30,
    beatHz: 0.9,
    dread: [BB2, EB3],
    dreadLevel: 0.55,
    tollChance: 0.04,
    tollHz: A2,
  },
  // A fuller, rising phrase that ends on a sharp, wrong note.
  revealed: {
    mood: "revealed",
    gain: MUSIC_GAIN,
    fadeInS: 2,
    fadeOutS: 3,
    scale: [A3, C4, D4, EB4, E4, F4, A4, C5, EB5],
    stepS: 0.6,
    restChance: 0.25,
    drone: [A2, E3],
    droneLevel: 0.6,
    detuneCents: 26,
    beatHz: 0.7,
    dread: [BB2, EB3],
    dreadLevel: 0.45,
    tollChance: 0.03,
    tollHz: A2,
  },
  // Low, slow and sad, with a far bell.
  lost: {
    mood: "lost",
    gain: MUSIC_GAIN * 0.9,
    fadeInS: 3,
    fadeOutS: 3,
    scale: [A3, BB3, C4, EB4, F4],
    stepS: 1.1,
    restChance: 0.5,
    drone: [A2],
    droneLevel: 0.5,
    detuneCents: 35,
    beatHz: 0.3,
    dread: [BB2, DB3],
    dreadLevel: 0.45,
    tollChance: 0.08,
    tollHz: A2,
  },
};
const PHASES: readonly ScenePhase[] = ["home", "bag", "hunting", "revealed", "lost"];

export const MUSIC_MOODS: readonly MusicMood[] = ["home", "bag", "hunting", "revealed", "lost"];

/** The music for a scene, or null when sound is off or the scene is unknown. */
export function musicPlan(
  scene: Pick<SceneView, "phase"> | null | undefined,
  prefs: { readonly sound: boolean } | null | undefined,
): MusicCue | null {
  try {
    if (prefs?.sound !== true) return null;
    const rawPhase: unknown = scene?.phase;
    if (typeof rawPhase !== "string" || !(PHASES as readonly string[]).includes(rawPhase)) {
      return null;
    }
    const cue = MOODS[rawPhase as MusicMood];
    return {
      ...cue,
      gain: Math.min(MAX_GAIN, cue.gain),
      fadeInS: Math.max(MIN_FADE_S, cue.fadeInS),
      fadeOutS: Math.max(MIN_FADE_S, cue.fadeOutS),
    };
  } catch {
    return null;
  }
}

/**
 * The next melody position: a small step up or down the scale, never outside it.
 * `r` is a random number in [0, 1).
 */
export function nextMelodyIndex(index: number, length: number, r: number): number {
  const last = Math.max(0, Math.floor(length) - 1);
  const from = Number.isFinite(index) ? Math.min(last, Math.max(0, Math.floor(index))) : 0;
  const unit = Number.isFinite(r) ? Math.min(0.999999, Math.max(0, r)) : 0;
  const delta = Math.floor(unit * 5) - 2;
  return Math.min(last, Math.max(0, from + delta));
}
