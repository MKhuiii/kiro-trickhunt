import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { MUSIC_MOODS, musicPlan, nextMelodyIndex } from "./music-plan";
import { MAX_GAIN, MIN_FADE_S } from "./sound-plan";

describe("music-plan properties", () => {
  it("never throws, whatever the input", () => {
    fc.assert(
      fc.property(fc.anything(), fc.anything(), (scene, prefs) => {
        expect(() => musicPlan(scene as never, prefs as never)).not.toThrow();
      }),
      { numRuns: 200 },
    );
  });

  it("is silent unless sound is exactly true", () => {
    fc.assert(
      fc.property(fc.constantFrom(...MUSIC_MOODS), fc.anything(), (phase, prefs) => {
        const sound = (prefs as { sound?: unknown } | null)?.sound;
        if (sound === true) return;
        expect(musicPlan({ phase } as never, prefs as never)).toBeNull();
      }),
      { numRuns: 200 },
    );
  });

  it("keeps every cue inside the gain and fade limits", () => {
    fc.assert(
      fc.property(fc.constantFrom(...MUSIC_MOODS), (phase) => {
        const cue = musicPlan({ phase } as never, { sound: true });
        expect(cue).not.toBeNull();
        expect(cue!.gain).toBeLessThanOrEqual(MAX_GAIN);
        expect(cue!.fadeInS).toBeGreaterThanOrEqual(MIN_FADE_S);
        expect(cue!.fadeOutS).toBeGreaterThanOrEqual(MIN_FADE_S);
      }),
      { numRuns: 50 },
    );
  });

  it("walks the scale with small steps and never leaves it", () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 20 }),
        fc.double({ min: 0, max: 1, noNaN: true, maxExcluded: true }),
        fc.integer({ min: 0, max: 19 }),
        (length, r, start) => {
          const index = Math.min(start, length - 1);
          const next = nextMelodyIndex(index, length, r);
          expect(next).toBeGreaterThanOrEqual(0);
          expect(next).toBeLessThan(length);
          expect(Math.abs(next - index)).toBeLessThanOrEqual(2);
        },
      ),
      { numRuns: 300 },
    );
  });
});
