import { describe, expect, it } from "vitest";
import { MUSIC_MOODS, musicPlan, nextMelodyIndex } from "./music-plan";
import { sceneFor } from "./scene";
import { MAX_GAIN, MIN_FADE_S } from "./sound-plan";
import { SFX_ATTRIBUTE_KINDS, sfxCue } from "./sfx-plan";

const ON = { sound: true };
const OFF = { sound: false };

const SCENES = [
  { step: "home" },
  { step: "bag" },
  { step: "hunting", leg: "forest" },
  { step: "revealed", monster: "bank" },
  { step: "lost" },
] as const;

describe("musicPlan", () => {
  it("is silent when sound is off or missing", () => {
    for (const input of SCENES) {
      expect(musicPlan(sceneFor(input), OFF)).toBeNull();
      expect(musicPlan(sceneFor(input), null)).toBeNull();
    }
  });

  it("gives each phase its own mood", () => {
    const moods = SCENES.map((input) => musicPlan(sceneFor(input), ON)?.mood);
    expect(moods).toEqual(["home", "bag", "hunting", "revealed", "lost"]);
    expect([...MUSIC_MOODS].sort()).toEqual([...(moods as string[])].sort());
  });

  it("returns null for a malformed scene", () => {
    expect(musicPlan(null, ON)).toBeNull();
    expect(musicPlan({ phase: "nope" } as never, ON)).toBeNull();
  });

  it("keeps gain, fades and notes inside the limits", () => {
    for (const input of SCENES) {
      const cue = musicPlan(sceneFor(input), ON)!;
      expect(cue.gain).toBeGreaterThan(0);
      expect(cue.gain).toBeLessThanOrEqual(MAX_GAIN);
      expect(cue.fadeInS).toBeGreaterThanOrEqual(MIN_FADE_S);
      expect(cue.fadeOutS).toBeGreaterThanOrEqual(MIN_FADE_S);
      expect(cue.scale.length).toBeGreaterThan(1);
      for (const hz of cue.scale) expect(hz).toBeGreaterThanOrEqual(190);
      for (const hz of cue.drone) expect(hz).toBeGreaterThanOrEqual(100);
      expect(cue.stepS).toBeGreaterThan(0);
      expect(cue.restChance).toBeGreaterThanOrEqual(0);
      expect(cue.restChance).toBeLessThan(1);
      expect(cue.droneLevel).toBeGreaterThanOrEqual(0);
      expect(cue.droneLevel).toBeLessThanOrEqual(1);
    }
  });

  it("keeps the scale rising, so the melody walks a real scale", () => {
    for (const input of SCENES) {
      const { scale } = musicPlan(sceneFor(input), ON)!;
      for (let i = 1; i < scale.length; i += 1) expect(scale[i]).toBeGreaterThan(scale[i - 1]);
    }
  });

  it("sits below the effects, so effects stay audible over the music", () => {
    const quietestEffect = Math.min(
      ...SFX_ATTRIBUTE_KINDS.filter((k) => !["hover", "focus", "type"].includes(k)).map(
        (kind) => sfxCue({ kind }, ON)!.gain,
      ),
    );
    for (const input of SCENES) {
      expect(musicPlan(sceneFor(input), ON)!.gain).toBeLessThan(quietestEffect);
    }
  });

  it("is slower and sparser at home than while hunting", () => {
    const home = musicPlan(sceneFor({ step: "home" }), ON)!;
    const hunting = musicPlan(sceneFor({ step: "hunting", leg: "forest" }), ON)!;
    expect(home.stepS).toBeGreaterThan(hunting.stepS);
    expect(home.restChance).toBeGreaterThan(hunting.restChance);
  });

  it("is slowest when the hunt is lost", () => {
    const lost = musicPlan(sceneFor({ step: "lost" }), ON)!;
    for (const input of SCENES) {
      expect(lost.stepS).toBeGreaterThanOrEqual(musicPlan(sceneFor(input), ON)!.stepS);
    }
  });
});

describe("nextMelodyIndex", () => {
  it("moves at most two steps and stays inside the scale", () => {
    for (let index = 0; index < 5; index += 1) {
      for (const r of [0, 0.19, 0.2, 0.5, 0.79, 0.999]) {
        const next = nextMelodyIndex(index, 5, r);
        expect(next).toBeGreaterThanOrEqual(0);
        expect(next).toBeLessThanOrEqual(4);
        expect(Math.abs(next - index)).toBeLessThanOrEqual(2);
      }
    }
  });

  it("survives bad numbers", () => {
    expect(nextMelodyIndex(Number.NaN, 5, 0.5)).toBe(0);
    expect(nextMelodyIndex(2, 5, Number.NaN)).toBe(0);
    expect(nextMelodyIndex(2, 0, 0.5)).toBe(0);
  });
});

describe("scarier music", () => {
  const cues = SCENES.map((input) => musicPlan(sceneFor(input), ON)!);

  it("keeps the new notes in range", () => {
    for (const cue of cues) {
      for (const hz of cue.dread) expect(hz).toBeGreaterThanOrEqual(100);
      expect(cue.tollHz).toBeGreaterThanOrEqual(100);
      expect(cue.dread.length).toBeGreaterThan(0);
      expect(cue.dreadLevel).toBeGreaterThan(0);
      expect(cue.dreadLevel).toBeLessThanOrEqual(1);
      expect(cue.tollChance).toBeGreaterThanOrEqual(0);
      expect(cue.tollChance).toBeLessThan(1);
      expect(cue.detuneCents).toBeGreaterThan(0);
      expect(cue.detuneCents).toBeLessThanOrEqual(50);
      expect(cue.beatHz).toBeGreaterThan(0);
      expect(cue.beatHz).toBeLessThanOrEqual(2);
    }
  });

  it("puts a half-step clash in every melody", () => {
    for (const cue of cues) {
      const clash = cue.scale.some((hz, i) => i > 0 && hz / cue.scale[i - 1] < 1.07);
      expect(clash).toBe(true);
    }
  });

  it("adds the tritone while hunting", () => {
    const hunting = cues[2];
    const root = hunting.scale[0];
    expect(hunting.scale.some((hz) => Math.abs(hz / root - Math.SQRT2) < 0.05)).toBe(true);
  });

  it("is most uneasy while hunting and when the hunt is lost", () => {
    const home = cues[0];
    expect(cues[2].dreadLevel).toBeGreaterThan(home.dreadLevel);
    expect(cues[2].beatHz).toBeGreaterThan(home.beatHz);
    expect(cues[4].tollChance).toBeGreaterThan(home.tollChance);
  });
});
