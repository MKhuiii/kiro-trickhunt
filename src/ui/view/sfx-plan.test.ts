import { describe, expect, it } from "vitest";
import {
  MIN_GAP_MS,
  SFX_ATTRIBUTE_KINDS,
  SFX_LEVELS,
  SFX_MONSTERS,
  sfxCue,
  sfxKindFromAttribute,
  shouldPlay,
} from "./sfx-plan";
import type { SfxEvent } from "./sfx-plan";

const ON = { sound: true } as const;
const OFF = { sound: false } as const;

describe("sfxCue", () => {
  it("is silent when sound is off or the preferences are missing", () => {
    for (const kind of SFX_ATTRIBUTE_KINDS) {
      expect(sfxCue({ kind }, OFF)).toBeNull();
      expect(sfxCue({ kind }, null)).toBeNull();
      expect(sfxCue({ kind }, undefined)).toBeNull();
    }
    expect(sfxCue({ kind: "reveal", level: "high", monster: "bank" }, OFF)).toBeNull();
  });

  it("gives a cue for every attribute kind", () => {
    for (const kind of SFX_ATTRIBUTE_KINDS) {
      const cue = sfxCue({ kind }, ON);
      expect(cue, kind).not.toBeNull();
      expect(cue?.kind).toBe(kind);
      expect((cue?.notes.length ?? 0) + (cue?.noise.length ?? 0)).toBeGreaterThan(0);
    }
  });

  it("returns null for garbage", () => {
    expect(sfxCue(null, ON)).toBeNull();
    expect(sfxCue(undefined, ON)).toBeNull();
    expect(sfxCue({ kind: "boom" } as unknown as SfxEvent, ON)).toBeNull();
    expect(sfxCue({ kind: "reveal" } as unknown as SfxEvent, ON)).toBeNull();
    expect(
      sfxCue({ kind: "reveal", level: "safe", monster: "bank" } as unknown as SfxEvent, ON),
    ).toBeNull();
    expect(
      sfxCue({ kind: "reveal", level: "high", monster: "ghost" } as unknown as SfxEvent, ON),
    ).toBeNull();
  });

  it("covers every monster at every level", () => {
    expect(SFX_MONSTERS).toHaveLength(7);
    expect(SFX_LEVELS).toHaveLength(4);
    for (const monster of SFX_MONSTERS) {
      for (const level of SFX_LEVELS) {
        const cue = sfxCue({ kind: "reveal", level, monster }, ON);
        expect(cue, `${monster}/${level}`).not.toBeNull();
      }
    }
  });

  it("gives each monster its own sound at a warning level", () => {
    const shapes = SFX_MONSTERS.map((monster) => {
      const cue = sfxCue({ kind: "reveal", level: "high", monster }, ON);
      return JSON.stringify([cue?.wave, cue?.notes, cue?.stepS]);
    });
    expect(new Set(shapes).size).toBe(SFX_MONSTERS.length);
  });

  it("gets louder and longer as the level rises", () => {
    for (const monster of SFX_MONSTERS) {
      const s = sfxCue({ kind: "reveal", level: "suspicious", monster }, ON);
      const h = sfxCue({ kind: "reveal", level: "high", monster }, ON);
      const c = sfxCue({ kind: "reveal", level: "critical", monster }, ON);
      expect(s!.gain).toBeLessThan(h!.gain);
      expect(h!.gain).toBeLessThan(c!.gain);
      expect(s!.durationS).toBeLessThan(c!.durationS);
    }
  });

  it("uses one quiet, low, flat tone for no_signals, whatever the monster", () => {
    const first = sfxCue({ kind: "reveal", level: "no_signals", monster: "generic" }, ON);
    for (const monster of SFX_MONSTERS) {
      const cue = sfxCue({ kind: "reveal", level: "no_signals", monster }, ON);
      expect(cue).toEqual(first);
      expect(cue!.wave).toBe("sine");
      expect(cue!.notes).toHaveLength(1);
      expect(cue!.notes[0]).toBeLessThanOrEqual(330);
      expect(cue!.gain).toBeLessThanOrEqual(0.08);
    }
  });

  it("keeps hover, focus and typing very quiet", () => {
    for (const kind of ["hover", "focus", "type"] as const) {
      expect(sfxCue({ kind }, ON)!.gain, kind).toBeLessThanOrEqual(0.05);
    }
  });
});

describe("sfxKindFromAttribute", () => {
  it("accepts only the closed set", () => {
    for (const kind of SFX_ATTRIBUTE_KINDS) expect(sfxKindFromAttribute(kind)).toBe(kind);
    expect(sfxKindFromAttribute("reveal")).toBeNull();
    expect(sfxKindFromAttribute("")).toBeNull();
    expect(sfxKindFromAttribute(null)).toBeNull();
    expect(sfxKindFromAttribute(7)).toBeNull();
  });
});

describe("shouldPlay", () => {
  it("allows the first play and blocks one inside the gap", () => {
    expect(shouldPlay("hover", 1000, null)).toBe(true);
    expect(shouldPlay("hover", 1000 + MIN_GAP_MS.hover - 1, 1000)).toBe(false);
    expect(shouldPlay("hover", 1000 + MIN_GAP_MS.hover, 1000)).toBe(true);
  });

  it("rejects bad input", () => {
    expect(shouldPlay("hover", Number.NaN, 0)).toBe(false);
    expect(shouldPlay("boom" as never, 10, null)).toBe(false);
  });
});

describe("page, bag and monster sounds", () => {
  it("makes a page turn from paper noise only", () => {
    const cue = sfxCue({ kind: "page" }, ON)!;
    expect(cue.notes).toHaveLength(0);
    expect(cue.noise.length).toBeGreaterThanOrEqual(2);
    expect(cue.noise.some((n) => n.filter === "highpass")).toBe(true);
  });

  it("makes the bag open with cloth noise, a creak and a click", () => {
    const cue = sfxCue({ kind: "bag" }, ON)!;
    expect(cue.wave).toBe("sawtooth");
    expect(cue.glide).toBeLessThan(1);
    expect(cue.lowpassHz).toBeGreaterThan(0);
    expect(cue.noise.length).toBeGreaterThanOrEqual(2);
  });

  it("keeps the page and the bag audible over the music", () => {
    for (const kind of ["page", "bag"] as const) {
      expect(sfxCue({ kind }, ON)!.gain, kind).toBeGreaterThanOrEqual(0.08);
    }
  });

  it("gives each monster its own growl, wail or hiss, not only a pitch", () => {
    const textures = SFX_MONSTERS.map((monster) => {
      const cue = sfxCue({ kind: "reveal", level: "high", monster }, ON)!;
      return JSON.stringify([cue.wave, cue.glide, cue.lowpassHz, cue.wobbleHz, cue.noise.length]);
    });
    expect(new Set(textures).size).toBeGreaterThanOrEqual(5);
  });

  it("scales the noise of a monster with the level", () => {
    for (const monster of SFX_MONSTERS) {
      const high = sfxCue({ kind: "reveal", level: "high", monster }, ON)!;
      const critical = sfxCue({ kind: "reveal", level: "critical", monster }, ON)!;
      high.noise.forEach((n, i) => expect(critical.noise[i].gain).toBeGreaterThan(n.gain));
    }
  });

  it("keeps the no_signals tone plain: no noise, no wobble, no slide", () => {
    const cue = sfxCue({ kind: "reveal", level: "no_signals", monster: "bank" }, ON)!;
    expect(cue.noise).toHaveLength(0);
    expect(cue.wobbleHz).toBe(0);
    expect(cue.glide).toBe(1);
  });
});
