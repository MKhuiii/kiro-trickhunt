import { describe, expect, it } from "vitest";
import { sceneFor } from "../../ui/view/scene";
import { musicPlan } from "../../ui/view/music-plan";
import { MAX_VOICES, sfxCue } from "../../ui/view/sfx-plan";
import { MAX_GAIN, soundPlan } from "../../ui/view/sound-plan";
import { createAudioHost } from "./audio-host";
import type {
  AudioContextLike,
  AudioHostDeps,
  AudioParamLike,
  BufferLike,
  FilterNodeLike,
  GainNodeLike,
  OscillatorLike,
} from "./audio-host";

class FakeParam implements AudioParamLike {
  value = 0;
  ramps: number[] = [];
  setValueAtTime(value: number): void {
    this.value = value;
  }
  linearRampToValueAtTime(value: number): void {
    this.ramps.push(value);
  }
  cancelScheduledValues(): void {}
}

class FakeNode {
  connected: unknown[] = [];
  connect(dest: unknown): void {
    this.connected.push(dest);
  }
  disconnect(): void {}
}

class FakeGain extends FakeNode implements GainNodeLike {
  gain = new FakeParam();
}

class FakeFilter extends FakeNode implements FilterNodeLike {
  type = "";
  frequency = new FakeParam();
  Q = new FakeParam();
}

class FakeOsc extends FakeNode implements OscillatorLike {
  type = "";
  frequency = new FakeParam();
  started = false;
  stopped = false;
  onended: (() => void) | null = null;
  start(): void {
    this.started = true;
  }
  stop(): void {
    this.stopped = true;
  }
}

class FakeCtx implements AudioContextLike {
  currentTime = 0;
  sampleRate = 8000;
  destination = {};
  gains: FakeGain[] = [];
  oscs: FakeOsc[] = [];
  sources: { started: boolean; loop: boolean }[] = [];
  state: "running" | "suspended" | "closed" = "running";
  calls: string[] = [];
  createGain(): GainNodeLike {
    const g = new FakeGain();
    this.gains.push(g);
    return g;
  }
  createBiquadFilter(): FilterNodeLike {
    return new FakeFilter();
  }
  createOscillator(): OscillatorLike {
    const o = new FakeOsc();
    this.oscs.push(o);
    return o;
  }
  createBuffer(_c: number, length: number): BufferLike {
    const data = new Float32Array(length);
    return { getChannelData: () => data };
  }
  createBufferSource() {
    const s = Object.assign(new FakeNode(), {
      buffer: null as unknown,
      loop: false,
      started: false,
      start(): void {
        s.started = true;
      },
      stop(): void {},
    });
    this.sources.push(s);
    return s;
  }
  async resume(): Promise<void> {
    this.calls.push("resume");
    this.state = "running";
  }
  async suspend(): Promise<void> {
    this.calls.push("suspend");
    this.state = "suspended";
  }
  async close(): Promise<void> {
    this.calls.push("close");
    this.state = "closed";
  }
}

interface Harness {
  deps: AudioHostDeps;
  created: FakeCtx[];
  vis: { hidden: boolean; listeners: Set<() => void> };
  timers: { active: Set<unknown> };
}

function harness(noAudio = false): Harness {
  const created: FakeCtx[] = [];
  const vis = { hidden: false, listeners: new Set<() => void>() };
  const timers = { active: new Set<unknown>() };
  let id = 0;
  const deps: AudioHostDeps = {
    createContext: () => {
      if (noAudio) return null;
      const c = new FakeCtx();
      created.push(c);
      return c;
    },
    visibility: {
      isHidden: () => vis.hidden,
      onChange: (fn) => {
        vis.listeners.add(fn);
        return () => vis.listeners.delete(fn);
      },
    },
    timers: {
      setInterval: () => {
        id += 1;
        timers.active.add(id);
        return id;
      },
      clearInterval: (x) => {
        timers.active.delete(x);
      },
    },
    random: () => 0.5,
  };
  return { deps, created, vis, timers };
}

const ON = { sound: true };
const plan = (input: Parameters<typeof sceneFor>[0]) => soundPlan(sceneFor(input), ON);

describe("createAudioHost", () => {
  it("creates no context before a user gesture", () => {
    const h = harness();
    const host = createAudioHost(h.deps);
    host.apply(plan({ step: "home" }));
    expect(h.created).toHaveLength(0);
  });

  it("creates the context at the gesture when there is something to play", () => {
    const h = harness();
    const host = createAudioHost(h.deps);
    host.apply(plan({ step: "home" }));
    host.unlock();
    expect(h.created).toHaveLength(1);
    expect(h.created[0].sources.length).toBe(1);
  });

  it("creates nothing when sound is off, even after a gesture", () => {
    const h = harness();
    const host = createAudioHost(h.deps);
    host.apply(soundPlan(sceneFor({ step: "home" }), { sound: false }));
    host.unlock();
    expect(h.created).toHaveLength(0);
  });

  it("starts the context when sound is turned on after the gesture", () => {
    const h = harness();
    const host = createAudioHost(h.deps);
    host.unlock();
    host.apply(plan({ step: "home" }));
    expect(h.created).toHaveLength(1);
  });

  it("never sets a gain above the maximum and fades in", () => {
    const h = harness();
    const host = createAudioHost(h.deps);
    host.unlock();
    for (const input of [
      { step: "home" },
      { step: "bag" },
      { step: "hunting", leg: "forest" },
      { step: "revealed", monster: "bank" },
    ] as const) {
      host.apply(plan(input));
    }
    const ctx = h.created[0];
    expect(ctx.gains.length).toBeGreaterThan(0);
    // The gain nodes that feed the speakers carry the level. Inner envelopes only shape it.
    const output = ctx.gains.filter((g) => g.connected.includes(ctx.destination));
    expect(output.length).toBeGreaterThan(0);
    for (const g of output) {
      for (const peak of g.gain.ramps) expect(peak).toBeLessThanOrEqual(MAX_GAIN);
    }
  });

  it("plays one-shot cues once per scene and the heartbeat while hunting", () => {
    const h = harness();
    const host = createAudioHost(h.deps);
    host.unlock();
    host.apply(plan({ step: "bag" }));
    const ctx = h.created[0];
    const afterBag = ctx.oscs.length;
    host.apply(plan({ step: "bag" }));
    expect(ctx.oscs.length).toBe(afterBag);
    host.apply(plan({ step: "hunting", leg: "swamp" }));
    // Heartbeat, footsteps and whispers each keep one timer.
    expect(h.timers.active.size).toBe(3);
    host.apply(plan({ step: "home" }));
    expect(h.timers.active.size).toBe(0);
  });

  it("suspends in a hidden tab and resumes when visible", () => {
    const h = harness();
    const host = createAudioHost(h.deps);
    host.unlock();
    host.apply(plan({ step: "home" }));
    const ctx = h.created[0];
    h.vis.hidden = true;
    for (const fn of h.vis.listeners) fn();
    expect(ctx.calls).toContain("suspend");
    h.vis.hidden = false;
    for (const fn of h.vis.listeners) fn();
    expect(ctx.calls.at(-1)).toBe("resume");
  });

  it("suspends when the plan becomes empty", () => {
    const h = harness();
    const host = createAudioHost(h.deps);
    host.unlock();
    host.apply(plan({ step: "home" }));
    host.apply(soundPlan(sceneFor({ step: "home" }), { sound: false }));
    expect(h.created[0].calls).toContain("suspend");
  });

  it("disposes once: closes the context, clears timers and listeners", () => {
    const h = harness();
    const host = createAudioHost(h.deps);
    host.unlock();
    host.apply(plan({ step: "hunting", leg: "ruins" }));
    host.dispose();
    host.dispose();
    const ctx = h.created[0];
    expect(ctx.calls.filter((c) => c === "close")).toHaveLength(1);
    expect(h.timers.active.size).toBe(0);
    expect(h.vis.listeners.size).toBe(0);
    host.apply(plan({ step: "home" }));
    host.unlock();
    expect(h.created).toHaveLength(1);
  });

  it("stays silent and does not throw when the browser has no Web Audio", () => {
    const h = harness(true);
    const host = createAudioHost(h.deps);
    host.unlock();
    expect(() => host.apply(plan({ step: "home" }))).not.toThrow();
    expect(() => host.apply(plan({ step: "bag" }))).not.toThrow();
  });
});

describe("createAudioHost play()", () => {
  const press = sfxCue({ kind: "press" }, ON)!;
  const home = (): ReturnType<typeof plan> => plan({ step: "home" });

  it("does nothing before the first gesture", () => {
    const h = harness();
    const host = createAudioHost(h.deps);
    host.apply(home());
    host.play(press);
    expect(h.created).toHaveLength(0);
  });

  it("does nothing while no plan is active (sound off)", () => {
    const h = harness();
    const host = createAudioHost(h.deps);
    host.unlock();
    host.apply(soundPlan(sceneFor({ step: "home" }), { sound: false }));
    host.play(press);
    expect(h.created).toHaveLength(0);
  });

  it("makes one oscillator per note, below the maximum gain, with soft edges", () => {
    const h = harness();
    const host = createAudioHost(h.deps);
    host.unlock();
    host.apply(home());
    const ctx = h.created[0];
    const before = ctx.oscs.length;
    const gainsBefore = ctx.gains.length;
    host.play(press);
    expect(ctx.oscs.length - before).toBe(press.notes.length);
    const mine = ctx.gains.slice(gainsBefore);
    expect(mine).toHaveLength(press.notes.length);
    for (const g of mine) {
      expect(g.connected).toContain(ctx.destination);
      for (const peak of g.gain.ramps) expect(peak).toBeLessThanOrEqual(MAX_GAIN);
    }
    for (const o of ctx.oscs.slice(before)) {
      expect(o.started).toBe(true);
      expect(typeof o.onended).toBe("function");
    }
  });

  it("limits the number of effects sounding at once and frees voices over time", () => {
    const h = harness();
    const host = createAudioHost(h.deps);
    host.unlock();
    host.apply(home());
    const ctx = h.created[0];
    const before = ctx.oscs.length;
    for (let i = 0; i < MAX_VOICES + 3; i += 1) host.play(press);
    expect(ctx.oscs.length - before).toBe(MAX_VOICES * press.notes.length);
    ctx.currentTime += 5;
    host.play(press);
    expect(ctx.oscs.length - before).toBe((MAX_VOICES + 1) * press.notes.length);
  });

  it("is silent in a hidden tab and after dispose", () => {
    const h = harness();
    const host = createAudioHost(h.deps);
    host.unlock();
    host.apply(home());
    const ctx = h.created[0];
    const before = ctx.oscs.length;
    h.vis.hidden = true;
    host.play(press);
    expect(ctx.oscs.length).toBe(before);
    h.vis.hidden = false;
    host.dispose();
    host.play(press);
    expect(ctx.oscs.length).toBe(before);
  });

  it("does not throw when the browser has no Web Audio", () => {
    const h = harness(true);
    const host = createAudioHost(h.deps);
    host.unlock();
    host.apply(home());
    expect(() => host.play(press)).not.toThrow();
  });
});

describe("createAudioHost setMusic()", () => {
  const mood = (step: Parameters<typeof sceneFor>[0]) => musicPlan(sceneFor(step), ON)!;

  it("makes nothing before the first gesture", () => {
    const h = harness();
    const host = createAudioHost(h.deps);
    host.setMusic(mood({ step: "home" }));
    expect(h.created).toHaveLength(0);
    expect(h.timers.active.size).toBe(0);
  });

  it("starts a drone, a melody and one timer after the gesture, below the maximum gain", () => {
    const h = harness();
    const host = createAudioHost(h.deps);
    host.unlock();
    host.apply(plan({ step: "home" }));
    const oscsBefore = h.created[0].oscs.length;
    const gainsBefore = h.created[0].gains.length;
    host.setMusic(mood({ step: "home" }));
    const ctx = h.created[0];
    expect(h.timers.active.size).toBe(1);
    const cue = mood({ step: "home" });
    expect(ctx.oscs.length - oscsBefore).toBeGreaterThan(cue.drone.length);
    const master = ctx.gains[gainsBefore];
    expect(master.connected).toContain(ctx.destination);
    for (const peak of master.gain.ramps) expect(peak).toBeLessThanOrEqual(MAX_GAIN);
  });

  it("does not restart the music for the same mood", () => {
    const h = harness();
    const host = createAudioHost(h.deps);
    host.unlock();
    host.apply(plan({ step: "home" }));
    host.setMusic(mood({ step: "home" }));
    const count = h.created[0].oscs.length;
    host.setMusic(mood({ step: "home" }));
    expect(h.created[0].oscs.length).toBe(count);
    expect(h.timers.active.size).toBe(1);
  });

  it("fades one mood out and starts the next, leaving one timer", () => {
    const h = harness();
    const host = createAudioHost(h.deps);
    host.unlock();
    host.apply(plan({ step: "home" }));
    host.setMusic(mood({ step: "home" }));
    const count = h.created[0].oscs.length;
    host.setMusic(mood({ step: "hunting", leg: "forest" }));
    expect(h.created[0].oscs.length).toBeGreaterThan(count);
    expect(h.timers.active.size).toBe(1);
  });

  it("stops the timer and suspends when the music and the plan are turned off", () => {
    const h = harness();
    const host = createAudioHost(h.deps);
    host.unlock();
    host.apply(plan({ step: "home" }));
    host.setMusic(mood({ step: "home" }));
    host.apply(soundPlan(sceneFor({ step: "home" }), { sound: false }));
    host.setMusic(null);
    expect(h.timers.active.size).toBe(0);
    expect(h.created[0].calls).toContain("suspend");
  });

  it("clears the music timer on dispose and ignores later calls", () => {
    const h = harness();
    const host = createAudioHost(h.deps);
    host.unlock();
    host.apply(plan({ step: "bag" }));
    host.setMusic(mood({ step: "bag" }));
    host.dispose();
    expect(h.timers.active.size).toBe(0);
    const count = h.created[0].oscs.length;
    host.setMusic(mood({ step: "home" }));
    expect(h.created[0].oscs.length).toBe(count);
  });

  it("does not throw when the browser has no Web Audio", () => {
    const h = harness(true);
    const host = createAudioHost(h.deps);
    host.unlock();
    expect(() => host.setMusic(mood({ step: "home" }))).not.toThrow();
  });
});

describe("createAudioHost richer sounds", () => {
  it("plays paper noise for a page turn with no oscillator", () => {
    const h = harness();
    const host = createAudioHost(h.deps);
    host.unlock();
    host.apply(plan({ step: "home" }));
    const ctx = h.created[0];
    const oscs = ctx.oscs.length;
    const sources = ctx.sources.length;
    const cue = sfxCue({ kind: "page" }, ON)!;
    host.play(cue);
    expect(ctx.oscs.length).toBe(oscs);
    expect(ctx.sources.length - sources).toBe(cue.noise.length);
    expect(ctx.sources.slice(sources).every((s) => s.started && !s.loop)).toBe(true);
  });

  it("adds a filter, a wobble and noise for a monster, and stays under the maximum gain", () => {
    const h = harness();
    const host = createAudioHost(h.deps);
    host.unlock();
    host.apply(plan({ step: "home" }));
    const ctx = h.created[0];
    const oscs = ctx.oscs.length;
    const gains = ctx.gains.length;
    const cue = sfxCue({ kind: "reveal", level: "critical", monster: "generic" }, ON)!;
    expect(cue.wobbleHz).toBeGreaterThan(0);
    host.play(cue);
    // One oscillator per note plus one wobble oscillator per note.
    expect(ctx.oscs.length - oscs).toBe(cue.notes.length * 2);
    const output = ctx.gains.slice(gains).filter((g) => g.connected.includes(ctx.destination));
    expect(output.length).toBe(cue.notes.length + cue.noise.length);
    for (const g of output) for (const peak of g.gain.ramps) expect(peak).toBeLessThanOrEqual(MAX_GAIN);
  });

  it("counts a noise-only effect as one voice", () => {
    const h = harness();
    const host = createAudioHost(h.deps);
    host.unlock();
    host.apply(plan({ step: "home" }));
    const ctx = h.created[0];
    const cue = sfxCue({ kind: "page" }, ON)!;
    const before = ctx.sources.length;
    for (let i = 0; i < MAX_VOICES + 2; i += 1) host.play(cue);
    expect(ctx.sources.length - before).toBe(MAX_VOICES * cue.noise.length);
  });

  it("starts footsteps, whispers and the toll, stays under the maximum gain and cleans up", () => {
    const h = harness();
    const host = createAudioHost(h.deps);
    host.unlock();
    host.apply(plan({ step: "hunting", leg: "forest" }));
    const ctx = h.created[0];
    const output = ctx.gains.filter((g) => g.connected.includes(ctx.destination));
    for (const g of output) for (const peak of g.gain.ramps) expect(peak).toBeLessThanOrEqual(MAX_GAIN);
    // wind + two noise layers for footsteps + one for whispers
    expect(ctx.sources.length).toBe(4);
    host.apply(plan({ step: "lost" }));
    expect(h.timers.active.size).toBe(0);
    const oscs = ctx.oscs.length;
    expect(oscs).toBeGreaterThan(8);
    host.dispose();
    expect(h.timers.active.size).toBe(0);
  });

  it("makes a beating drone and a dread pad for the music", () => {
    const h = harness();
    const host = createAudioHost(h.deps);
    host.unlock();
    host.apply(plan({ step: "hunting", leg: "forest" }));
    const cue = musicPlan(sceneFor({ step: "hunting", leg: "forest" }), ON)!;
    const ctx = h.created[0];
    const before = ctx.oscs.length;
    host.setMusic(cue);
    const made = ctx.oscs.slice(before);
    const drones = cue.drone.length * 2;
    const dread = cue.dread.length * 2;
    const melody = made.length - drones - dread;
    expect(melody).toBeGreaterThanOrEqual(0);
    expect(made.slice(0, drones).map((o) => o.frequency.value)).toContain(cue.drone[0] + cue.beatHz);
  });
});
