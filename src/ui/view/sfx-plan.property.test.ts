import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { MAX_GAIN } from "./sound-plan";
import {
  MIN_EDGE_S,
  MIN_GAP_MS,
  SFX_ATTRIBUTE_KINDS,
  SFX_LEVELS,
  SFX_MONSTERS,
  sfxCue,
  shouldPlay,
} from "./sfx-plan";
import type { SfxEvent, SfxKind } from "./sfx-plan";

const KINDS: readonly SfxKind[] = [...SFX_ATTRIBUTE_KINDS, "reveal"];

const validEvent: fc.Arbitrary<SfxEvent> = fc.oneof(
  fc.constantFrom(...SFX_ATTRIBUTE_KINDS).map((kind): SfxEvent => ({ kind })),
  fc
    .record({ level: fc.constantFrom(...SFX_LEVELS), monster: fc.constantFrom(...SFX_MONSTERS) })
    .map((r): SfxEvent => ({ kind: "reveal", ...r })),
);

describe("sfx-plan properties", () => {
  it("never throws, whatever the input", () => {
    fc.assert(
      fc.property(fc.anything(), fc.anything(), (event, prefs) => {
        expect(() => sfxCue(event as never, prefs as never)).not.toThrow();
      }),
      { numRuns: 200 },
    );
  });

  it("keeps every cue inside the limits", () => {
    fc.assert(
      fc.property(validEvent, (event) => {
        const cue = sfxCue(event, { sound: true });
        expect(cue).not.toBeNull();
        expect(cue!.gain).toBeGreaterThanOrEqual(0);
        expect(cue!.gain).toBeLessThanOrEqual(MAX_GAIN);
        expect(cue!.attackS).toBeGreaterThanOrEqual(MIN_EDGE_S);
        expect(cue!.releaseS).toBeGreaterThanOrEqual(MIN_EDGE_S);
        expect(cue!.durationS).toBeGreaterThanOrEqual(cue!.attackS + cue!.releaseS);
        expect(cue!.notes.length + cue!.noise.length).toBeGreaterThan(0);
        for (const hz of cue!.notes) expect(hz).toBeGreaterThanOrEqual(110);
        expect(cue!.glide).toBeGreaterThan(0);
        expect(cue!.glide).toBeLessThanOrEqual(1);
        for (const n of cue!.noise) {
          expect(n.gain).toBeGreaterThanOrEqual(0);
          expect(n.gain).toBeLessThanOrEqual(MAX_GAIN);
          expect(n.attackS).toBeGreaterThanOrEqual(MIN_EDGE_S);
          expect(n.releaseS).toBeGreaterThanOrEqual(MIN_EDGE_S);
          expect(n.durationS).toBeGreaterThanOrEqual(n.attackS + n.releaseS);
          expect(n.durationS).toBeLessThanOrEqual(1.5);
        }
      }),
      { numRuns: 200 },
    );
  });

  it("is silent whenever sound is off", () => {
    fc.assert(
      fc.property(validEvent, (event) => {
        expect(sfxCue(event, { sound: false })).toBeNull();
      }),
      { numRuns: 100 },
    );
  });

  it("never lets two plays of one kind through inside the minimum gap", () => {
    fc.assert(
      fc.property(
        fc.constantFrom(...KINDS),
        fc.integer({ min: 0, max: 1_000_000 }),
        fc.integer({ min: 0, max: 2000 }),
        (kind, last, delta) => {
          const allowed = shouldPlay(kind, last + delta, last);
          if (delta < MIN_GAP_MS[kind]) expect(allowed).toBe(false);
          else expect(allowed).toBe(true);
        },
      ),
      { numRuns: 300 },
    );
  });
});
