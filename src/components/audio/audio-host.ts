/**
 * Optional ambient sound (design R2-E, REQ-HUNT-74 to REQ-HUNT-76).
 *
 * Everything is made from noise and oscillators with the Web Audio API: no
 * file, no network. The `AudioContext` is created only after a user gesture
 * (`unlock`), through a factory that is a parameter, so tests can pass a fake.
 * Sound never carries information that is not also on screen.
 */

import type { SoundCue, SoundPlan } from "../../ui/view/sound-plan";
import { MAX_GAIN, MIN_FADE_S } from "../../ui/view/sound-plan";
import type { SfxCue, SfxNoiseFilter } from "../../ui/view/sfx-plan";
import { MAX_VOICES, MIN_EDGE_S } from "../../ui/view/sfx-plan";
import type { MusicCue } from "../../ui/view/music-plan";
import { nextMelodyIndex } from "../../ui/view/music-plan";

/* ---------- The small part of Web Audio the host uses ---------- */

export interface AudioParamLike {
  value: number;
  setValueAtTime(value: number, time: number): unknown;
  linearRampToValueAtTime(value: number, time: number): unknown;
  cancelScheduledValues(time: number): unknown;
}

export interface AudioNodeLike {
  connect(destination: unknown): unknown;
  disconnect(): void;
}

export interface GainNodeLike extends AudioNodeLike {
  readonly gain: AudioParamLike;
}

export interface FilterNodeLike extends AudioNodeLike {
  type: string;
  readonly frequency: AudioParamLike;
  readonly Q: AudioParamLike;
}

export interface OscillatorLike extends AudioNodeLike {
  type: string;
  readonly frequency: AudioParamLike;
  start(when?: number): void;
  stop(when?: number): void;
  /** Called when the oscillator has ended. Optional so small fakes need not have it. */
  onended?: (() => void) | null;
}

export interface BufferLike {
  getChannelData(channel: number): Float32Array;
}

export interface BufferSourceLike extends AudioNodeLike {
  buffer: unknown;
  loop: boolean;
  start(when?: number): void;
  stop(when?: number): void;
}

export interface AudioContextLike {
  readonly currentTime: number;
  readonly sampleRate: number;
  readonly destination: unknown;
  createGain(): GainNodeLike;
  createBiquadFilter(): FilterNodeLike;
  createOscillator(): OscillatorLike;
  createBuffer(channels: number, length: number, sampleRate: number): BufferLike;
  createBufferSource(): BufferSourceLike;
  resume(): Promise<void>;
  suspend(): Promise<void>;
  close(): Promise<void>;
}

export interface TimersLike {
  setInterval(fn: () => void, ms: number): unknown;
  clearInterval(id: unknown): void;
}

export interface AudioVisibilityLike {
  isHidden(): boolean;
  onChange(listener: () => void): () => void;
}

export interface AudioHostDeps {
  /** Returns null when the browser has no Web Audio. */
  readonly createContext: () => AudioContextLike | null;
  readonly visibility: AudioVisibilityLike;
  readonly timers: TimersLike;
  readonly random: () => number;
}

export interface AudioHost {
  /** Remember what should play. Nothing is created before `unlock`. */
  apply(plan: SoundPlan): void;
  /** Call from a user gesture (pointer or key). Creates the context once. */
  unlock(): void;
  /**
   * Play one short effect. Does nothing before `unlock`, while no sound plan is
   * active (sound off), after `dispose`, or when too many effects are sounding.
   */
  play(cue: SfxCue): void;
  /**
   * Set the music, or null for none. A new mood fades the old music out and
   * the new one in. Nothing is created before `unlock`.
   */
  setMusic(cue: MusicCue | null): void;
  dispose(): void;
}

interface Running {
  readonly cue: SoundCue;
  readonly gain: GainNodeLike;
  /** Stops the sources and clears timers. */
  readonly stop: (at: number) => void;
}

const HEARTBEAT_LOOKAHEAD_S = 8;
const HEARTBEAT_PERIOD_S = 1;

const MUSIC_LOOKAHEAD_S = 6;
const MUSIC_TIMER_MS = 1000;
/** Level of one melody note inside the music. Several notes ring at once. */
const MUSIC_NOTE_LEVEL = 0.35;
const MUSIC_NOTE_RING_S = 1.4;
const MUSIC_TOLL_RING_S = 4;
/** Make-up gain for filtered noise, which is much quieter than the raw noise. */
const NOISE_MAKEUP: Readonly<Record<SfxNoiseFilter, number>> = {
  highpass: 1.2,
  bandpass: 2,
  lowpass: 2.5,
};
/** Overtones of a bell as [ratio to the base note, relative level]. */
const TOLL_PARTIALS: readonly (readonly [number, number])[] = [
  [1, 1],
  [2, 0.5],
  [2.76, 0.4],
  [5.4, 0.15],
];

interface RunningMusic {
  readonly cue: MusicCue;
  readonly gain: GainNodeLike;
  readonly stop: (at: number) => void;
}

export function createAudioHost(deps: AudioHostDeps): AudioHost {
  let ctx: AudioContextLike | null = null;
  let plan: SoundPlan = { cues: [] };
  let disposed = false;
  let gestured = false;
  let createFailed = false;
  const running = new Map<SoundCue["id"], Running>();
  const playedOnce = new Set<SoundCue["id"]>();
  let music: MusicCue | null = null;
  let runningMusic: RunningMusic | null = null;
  let noise: BufferLike | null = null;

  const peak = (cue: SoundCue): number => Math.min(MAX_GAIN, Math.max(0, cue.gain));

  const noiseBuffer = (c: AudioContextLike): BufferLike => {
    if (noise !== null) return noise;
    const length = Math.floor(c.sampleRate * 2);
    const buffer = c.createBuffer(1, length, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = deps.random() * 2 - 1;
    noise = buffer;
    return buffer;
  };

  const fadeIn = (g: GainNodeLike, c: AudioContextLike, cue: SoundCue): void => {
    const now = c.currentTime;
    g.gain.cancelScheduledValues(now);
    g.gain.setValueAtTime(0, now);
    g.gain.linearRampToValueAtTime(peak(cue), now + cue.fadeInS);
  };

  const fadeOut = (g: GainNodeLike, c: AudioContextLike, seconds: number): number => {
    const now = c.currentTime;
    g.gain.cancelScheduledValues(now);
    g.gain.setValueAtTime(g.gain.value, now);
    g.gain.linearRampToValueAtTime(0, now + seconds);
    return now + seconds;
  };

  /**
   * Level note: the sources below are normalized to a healthy level on their own
   * (noise through a band-pass loses most of its power, so it gets make-up gain).
   * The node that feeds the speakers is always the cue's `gain`, at most `MAX_GAIN`.
   */
  const startWind = (c: AudioContextLike, cue: SoundCue): Running => {
    const source = c.createBufferSource();
    source.buffer = noiseBuffer(c);
    source.loop = true;
    const filter = c.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 450;
    filter.Q.value = 0.5;
    const makeup = c.createGain();
    makeup.gain.value = 3;
    // A slow swell of the wind: the filter centre drifts up and down.
    const lfo = c.createOscillator();
    lfo.type = "sine";
    lfo.frequency.value = 0.08;
    const depth = c.createGain();
    depth.gain.value = 200;
    lfo.connect(depth);
    depth.connect(filter.frequency);
    const gain = c.createGain();
    source.connect(filter);
    filter.connect(makeup);
    makeup.connect(gain);
    gain.connect(c.destination);
    fadeIn(gain, c, cue);
    source.start();
    lfo.start();
    return {
      cue,
      gain,
      stop: (at) => {
        source.stop(at);
        lfo.stop(at);
      },
    };
  };

  const startHeartbeat = (c: AudioContextLike, cue: SoundCue): Running => {
    // A thump that falls in pitch, with a higher partial so small speakers can play it.
    const body = c.createOscillator();
    body.type = "sine";
    body.frequency.value = 90;
    const partial = c.createOscillator();
    partial.type = "sine";
    partial.frequency.value = 180;
    const bodyLevel = c.createGain();
    bodyLevel.gain.value = 0.7;
    const partialLevel = c.createGain();
    partialLevel.gain.value = 0.3;
    const env = c.createGain();
    env.gain.value = 0;
    const gain = c.createGain();
    body.connect(bodyLevel);
    partial.connect(partialLevel);
    bodyLevel.connect(env);
    partialLevel.connect(env);
    env.connect(gain);
    gain.connect(c.destination);
    fadeIn(gain, c, cue);
    body.start();
    partial.start();
    let scheduledUntil = c.currentTime;
    const schedule = (): void => {
      const from = Math.max(scheduledUntil, c.currentTime);
      for (let t = from; t < c.currentTime + HEARTBEAT_LOOKAHEAD_S; t += HEARTBEAT_PERIOD_S) {
        // lub-dub: a firm thump, then a softer one.
        body.frequency.setValueAtTime(110, t);
        body.frequency.linearRampToValueAtTime(60, t + 0.16);
        partial.frequency.setValueAtTime(220, t);
        partial.frequency.linearRampToValueAtTime(120, t + 0.16);
        env.gain.setValueAtTime(0, t);
        env.gain.linearRampToValueAtTime(1, t + 0.03);
        env.gain.linearRampToValueAtTime(0, t + 0.22);
        body.frequency.setValueAtTime(100, t + 0.3);
        body.frequency.linearRampToValueAtTime(58, t + 0.46);
        partial.frequency.setValueAtTime(200, t + 0.3);
        partial.frequency.linearRampToValueAtTime(116, t + 0.46);
        env.gain.setValueAtTime(0, t + 0.3);
        env.gain.linearRampToValueAtTime(0.6, t + 0.33);
        env.gain.linearRampToValueAtTime(0, t + 0.5);
        scheduledUntil = t + HEARTBEAT_PERIOD_S;
      }
    };
    schedule();
    const timer = deps.timers.setInterval(schedule, 4000);
    return {
      cue,
      gain,
      stop: (at) => {
        deps.timers.clearInterval(timer);
        body.stop(at);
        partial.stop(at);
      },
    };
  };

  const startCreak = (c: AudioContextLike, cue: SoundCue): Running => {
    // A door hinge: a sawtooth that rises and falls, with a sharp resonance.
    const osc = c.createOscillator();
    osc.type = "sawtooth";
    const now = c.currentTime;
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.linearRampToValueAtTime(190, now + 0.45);
    osc.frequency.linearRampToValueAtTime(100, now + 0.95);
    const filter = c.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 700;
    filter.Q.value = 6;
    const makeup = c.createGain();
    makeup.gain.value = 2.5;
    const gain = c.createGain();
    osc.connect(filter);
    filter.connect(makeup);
    makeup.connect(gain);
    gain.connect(c.destination);
    fadeIn(gain, c, cue);
    osc.start();
    // A one-shot: fade out after the rise and stop a little later.
    gain.gain.linearRampToValueAtTime(0, now + cue.fadeInS + cue.fadeOutS);
    osc.stop(now + cue.fadeInS + cue.fadeOutS + 0.1);
    return { cue, gain, stop: (at) => osc.stop(at) };
  };

  const startSwell = (c: AudioContextLike, cue: SoundCue): Running => {
    // A low, dark chord that rises and fades. Notes above 100 Hz so phones can play them.
    const a = c.createOscillator();
    const b = c.createOscillator();
    a.type = "triangle";
    b.type = "triangle";
    a.frequency.value = 110;
    b.frequency.value = 164.8;
    const levelA = c.createGain();
    levelA.gain.value = 0.55;
    const levelB = c.createGain();
    levelB.gain.value = 0.45;
    const gain = c.createGain();
    a.connect(levelA);
    b.connect(levelB);
    levelA.connect(gain);
    levelB.connect(gain);
    gain.connect(c.destination);
    fadeIn(gain, c, cue);
    a.start();
    b.start();
    const end = c.currentTime + cue.fadeInS + cue.fadeOutS;
    gain.gain.linearRampToValueAtTime(0, end);
    a.stop(end + 0.1);
    b.stop(end + 0.1);
    return {
      cue,
      gain,
      stop: (at) => {
        a.stop(at);
        b.stop(at);
      },
    };
  };
  /** A noise source that loops, run through one filter and one envelope into `out`. */
  const noiseLayer = (
    c: AudioContextLike,
    out: GainNodeLike,
    type: string,
    hz: number,
    q: number,
    makeup: number,
  ): { filter: FilterNodeLike; env: GainNodeLike; source: BufferSourceLike } => {
    const source = c.createBufferSource();
    source.buffer = noiseBuffer(c);
    source.loop = true;
    const filter = c.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = hz;
    filter.Q.value = q;
    const boost = c.createGain();
    boost.gain.value = makeup;
    const env = c.createGain();
    env.gain.value = 0;
    source.connect(filter);
    filter.connect(boost);
    boost.connect(env);
    env.connect(out);
    source.start();
    return { filter, env, source };
  };

  const startFootsteps = (c: AudioContextLike, cue: SoundCue): Running => {
    // Steps on dry leaves: a low thud and a dry crunch. The walker stops now and then to listen.
    const gain = c.createGain();
    gain.connect(c.destination);
    fadeIn(gain, c, cue);
    const thud = noiseLayer(c, gain, "lowpass", 260, 0.7, 6);
    const crunch = noiseLayer(c, gain, "bandpass", 2400, 0.8, 2);
    let scheduledUntil = c.currentTime;
    const schedule = (): void => {
      let t = Math.max(scheduledUntil, c.currentTime);
      const horizon = c.currentTime + HEARTBEAT_LOOKAHEAD_S;
      while (t < horizon) {
        // The weight of the step changes a little each time.
        const weight = 0.7 + deps.random() * 0.3;
        thud.env.gain.setValueAtTime(0, t);
        thud.env.gain.linearRampToValueAtTime(weight, t + 0.02);
        thud.env.gain.linearRampToValueAtTime(0, t + 0.16);
        crunch.env.gain.setValueAtTime(0, t + 0.01);
        crunch.env.gain.linearRampToValueAtTime(0.35 * weight, t + 0.03);
        crunch.env.gain.linearRampToValueAtTime(0, t + 0.12);
        t += 0.55 + deps.random() * 0.2;
        // Sometimes the steps stop for a few seconds.
        if (deps.random() < 0.06) t += 2.5 + deps.random() * 1.5;
      }
      scheduledUntil = t;
    };
    schedule();
    const timer = deps.timers.setInterval(schedule, 4000);
    return {
      cue,
      gain,
      stop: (at) => {
        deps.timers.clearInterval(timer);
        thud.source.stop(at);
        crunch.source.stop(at);
      },
    };
  };

  const startWhispers = (c: AudioContextLike, cue: SoundCue): Running => {
    // Breath through a narrow band that slides up and down. No words, only air.
    const gain = c.createGain();
    gain.connect(c.destination);
    fadeIn(gain, c, cue);
    const breath = noiseLayer(c, gain, "bandpass", 2600, 5, 8);
    let scheduledUntil = c.currentTime;
    const schedule = (): void => {
      let t = Math.max(scheduledUntil, c.currentTime) + 1 + deps.random() * 3;
      const horizon = c.currentTime + 10;
      while (t < horizon) {
        const length = 0.5 + deps.random() * 0.7;
        const from = 1800 + deps.random() * 1200;
        const to = from + (deps.random() * 2 - 1) * 900;
        breath.filter.frequency.setValueAtTime(from, t);
        breath.filter.frequency.linearRampToValueAtTime(to, t + length);
        breath.env.gain.setValueAtTime(0, t);
        breath.env.gain.linearRampToValueAtTime(1, t + length * 0.4);
        breath.env.gain.linearRampToValueAtTime(0, t + length);
        t += length + 2.5 + deps.random() * 4;
      }
      scheduledUntil = t;
    };
    schedule();
    const timer = deps.timers.setInterval(schedule, 4000);
    return {
      cue,
      gain,
      stop: (at) => {
        deps.timers.clearInterval(timer);
        breath.source.stop(at);
      },
    };
  };

  const startToll = (c: AudioContextLike, cue: SoundCue): Running => {
    // A far bell that tolls twice. The overtones are not whole multiples, so it sounds cold.
    const gain = c.createGain();
    gain.connect(c.destination);
    fadeIn(gain, c, cue);
    const oscs: OscillatorLike[] = [];
    const strike = (when: number, base: number, level: number): void => {
      for (const [ratio, part] of TOLL_PARTIALS) {
        const osc = c.createOscillator();
        osc.type = "sine";
        osc.frequency.value = base * ratio;
        const env = c.createGain();
        env.gain.setValueAtTime(0, when);
        env.gain.linearRampToValueAtTime(level * part, when + 0.02);
        env.gain.linearRampToValueAtTime(0, when + 3.2 / (1 + ratio * 0.15));
        osc.connect(env);
        env.connect(gain);
        osc.start(when);
        osc.stop(when + 3.3);
        oscs.push(osc);
      }
    };
    const now = c.currentTime;
    strike(now, 130.81, 0.6);
    strike(now + 2.6, 123.47, 0.45);
    return {
      cue,
      gain,
      stop: (at) => {
        for (const osc of oscs) osc.stop(at);
      },
    };
  };

  /**
   * Music: a music-box melody on a scale over a low drone. The melody is a
   * random walk on the scale, scheduled a few seconds ahead by a timer. The
   * node that feeds the speakers is `master`, at most `MAX_GAIN`.
   */
  const startMusic = (c: AudioContextLike, cue: MusicCue): RunningMusic => {
    const master = c.createGain();
    master.connect(c.destination);
    const now = c.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(0, now);
    master.gain.linearRampToValueAtTime(
      Math.min(MAX_GAIN, Math.max(0, cue.gain)),
      now + Math.max(MIN_FADE_S, cue.fadeInS),
    );

    const droneLevel = Math.min(1, Math.max(0, cue.droneLevel)) / Math.max(1, cue.drone.length);
    const beat = Math.max(0, cue.beatHz);
    const drones: OscillatorLike[] = [];
    for (const hz of cue.drone) {
      // A twin a little higher makes the pair beat slowly, which feels uneasy.
      const pitches = beat > 0 ? [hz, hz + beat] : [hz];
      for (const pitch of pitches) {
        const osc = c.createOscillator();
        osc.type = "sine";
        osc.frequency.value = pitch;
        const level = c.createGain();
        level.gain.value = droneLevel / pitches.length;
        osc.connect(level);
        level.connect(master);
        osc.start();
        drones.push(osc);
      }
    }

    // Dread: long notes that rub against the drone and swell and fade very slowly.
    const dreadLevel = Math.min(1, Math.max(0, cue.dreadLevel)) / Math.max(1, cue.dread.length);
    cue.dread.forEach((hz, i) => {
      const osc = c.createOscillator();
      osc.type = "triangle";
      osc.frequency.value = hz;
      const swell = c.createGain();
      swell.gain.value = dreadLevel * 0.55;
      const lfo = c.createOscillator();
      lfo.type = "sine";
      // Each note breathes at its own slow speed (about one breath every 6 to 10 seconds).
      lfo.frequency.value = 0.1 + 0.04 * i;
      const depth = c.createGain();
      depth.gain.value = dreadLevel * 0.45;
      lfo.connect(depth);
      depth.connect(swell.gain);
      osc.connect(swell);
      swell.connect(master);
      osc.start();
      lfo.start();
      drones.push(osc, lfo);
    });

    const ring = (hz: number, t: number, level: number, length: number): void => {
      const osc = c.createOscillator();
      osc.type = "sine";
      osc.frequency.value = hz;
      const env = c.createGain();
      env.gain.setValueAtTime(0, t);
      env.gain.linearRampToValueAtTime(level, t + 0.01);
      env.gain.linearRampToValueAtTime(level * 0.3, t + 0.25);
      env.gain.linearRampToValueAtTime(0, t + length);
      osc.connect(env);
      env.connect(master);
      osc.onended = () => {
        try {
          osc.disconnect();
          env.disconnect();
        } catch {
          // Already disconnected.
        }
      };
      osc.start(t);
      osc.stop(t + length + 0.02);
    };

    const step = Math.max(0.05, cue.stepS);
    let index = Math.floor(deps.random() * cue.scale.length);
    let scheduledUntil = c.currentTime;
    const schedule = (): void => {
      const horizon = c.currentTime + MUSIC_LOOKAHEAD_S;
      let t = Math.max(scheduledUntil, c.currentTime);
      while (t < horizon) {
        if (deps.random() >= cue.restChance) {
          index = nextMelodyIndex(index, cue.scale.length, deps.random());
          // A worn music box: each note is a little out of tune.
          const cents = (deps.random() * 2 - 1) * Math.max(0, cue.detuneCents);
          const hz = cue.scale[index] * Math.pow(2, cents / 1200);
          // A bell-like note: the pitch and a soft, shorter note an octave above.
          ring(hz, t, MUSIC_NOTE_LEVEL, MUSIC_NOTE_RING_S);
          ring(hz * 2, t, MUSIC_NOTE_LEVEL * 0.25, MUSIC_NOTE_RING_S * 0.3);
        }
        // Now and then a far, low bell. Its overtones are not whole multiples, so it sounds cold.
        if (deps.random() < cue.tollChance) {
          for (const [ratio, level] of TOLL_PARTIALS) {
            ring(cue.tollHz * ratio, t, MUSIC_NOTE_LEVEL * level, MUSIC_TOLL_RING_S);
          }
        }
        t += step;
      }
      scheduledUntil = t;
    };
    schedule();
    const timer = deps.timers.setInterval(schedule, MUSIC_TIMER_MS);
    return {
      cue,
      gain: master,
      stop: (at) => {
        deps.timers.clearInterval(timer);
        for (const osc of drones) osc.stop(at);
      },
    };
  };

  const retireMusic = (): void => {
    const c = ctx;
    const r = runningMusic;
    if (r === null) return;
    runningMusic = null;
    if (c === null) return;
    try {
      r.stop(fadeOut(r.gain, c, Math.max(MIN_FADE_S, r.cue.fadeOutS)) + 0.05);
    } catch {
      // A source that already stopped is fine.
    }
  };

  const start = (c: AudioContextLike, cue: SoundCue): Running => {
    switch (cue.id) {
      case "wind":
        return startWind(c, cue);
      case "heartbeat":
        return startHeartbeat(c, cue);
      case "creak":
        return startCreak(c, cue);
      case "footsteps":
        return startFootsteps(c, cue);
      case "whispers":
        return startWhispers(c, cue);
      case "toll":
        return startToll(c, cue);
      default:
        return startSwell(c, cue);
    }
  };

  const retire = (id: SoundCue["id"]): void => {
    const c = ctx;
    const r = running.get(id);
    if (c === null || r === undefined) return;
    running.delete(id);
    try {
      r.stop(fadeOut(r.gain, c, Math.max(0.5, r.cue.fadeOutS)) + 0.05);
    } catch {
      // A source that already stopped is fine.
    }
  };

  const sync = (): void => {
    if (disposed) return;
    // The context is made only after a user gesture, and only when something should play.
    if (ctx === null && gestured && !createFailed && (plan.cues.length > 0 || music !== null)) {
      try {
        ctx = deps.createContext();
      } catch {
        ctx = null;
      }
      if (ctx === null) createFailed = true;
    }
    const c = ctx;
    if (c === null) return;
    const wanted = new Map(plan.cues.map((cue) => [cue.id, cue] as const));
    for (const id of [...running.keys()]) {
      if (!wanted.has(id)) retire(id);
    }
    for (const id of [...playedOnce]) {
      if (!wanted.has(id)) playedOnce.delete(id);
    }
    for (const cue of plan.cues) {
      if (cue.loop) {
        if (!running.has(cue.id)) running.set(cue.id, start(c, cue));
      } else if (!playedOnce.has(cue.id)) {
        playedOnce.add(cue.id);
        running.set(cue.id, start(c, cue));
      }
    }
    // The music changes when its mood changes, and ends when it is turned off.
    if (runningMusic !== null && (music === null || runningMusic.cue.mood !== music.mood)) {
      retireMusic();
    }
    if (runningMusic === null && music !== null) runningMusic = startMusic(c, music);
    if (plan.cues.length === 0 && running.size === 0 && runningMusic === null) {
      void c.suspend().catch(() => undefined);
    } else if (!deps.visibility.isHidden()) {
      void c.resume().catch(() => undefined);
    }
  };

  /** End times (context seconds) of the effects that are still sounding. */
  let voiceEnds: number[] = [];

  const playEffect = (c: AudioContextLike, cue: SfxCue): void => {
    const now = c.currentTime;
    voiceEnds = voiceEnds.filter((end) => end > now);
    if (voiceEnds.length >= MAX_VOICES) return;
    const peakGain = Math.min(MAX_GAIN, Math.max(0, cue.gain));
    const attack = Math.max(MIN_EDGE_S, cue.attackS);
    const release = Math.max(MIN_EDGE_S, cue.releaseS);
    const length = Math.max(attack + release, cue.durationS);
    let end = now;
    cue.notes.forEach((hz, i) => {
      const t = now + i * Math.max(0, cue.stepS);
      const osc = c.createOscillator();
      osc.type = cue.wave;
      osc.frequency.value = hz;
      if (cue.glide !== 1) {
        // The pitch slides over the length of the note.
        osc.frequency.setValueAtTime(hz, t);
        osc.frequency.linearRampToValueAtTime(hz * cue.glide, t + length);
      }
      const gain = c.createGain();
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(peakGain, t + attack);
      gain.gain.setValueAtTime(peakGain, t + length - release);
      gain.gain.linearRampToValueAtTime(0, t + length);
      const nodes: AudioNodeLike[] = [osc, gain];
      // An optional low-pass filter takes the harsh overtones off a sawtooth.
      if (cue.lowpassHz > 0) {
        const filter = c.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.value = cue.lowpassHz;
        filter.Q.value = 0.7;
        osc.connect(filter);
        filter.connect(gain);
        nodes.push(filter);
      } else {
        osc.connect(gain);
      }
      gain.connect(c.destination);
      // An optional slow wobble in the pitch makes a wail.
      let lfo: OscillatorLike | null = null;
      if (cue.wobbleHz > 0) {
        lfo = c.createOscillator();
        lfo.type = "sine";
        lfo.frequency.value = cue.wobbleHz;
        const depth = c.createGain();
        depth.gain.value = hz * 0.03;
        lfo.connect(depth);
        depth.connect(osc.frequency);
        nodes.push(lfo, depth);
        lfo.start(t);
        lfo.stop(t + length + 0.02);
      }
      osc.onended = () => {
        try {
          for (const node of nodes) node.disconnect();
        } catch {
          // Already disconnected.
        }
      };
      osc.start(t);
      osc.stop(t + length + 0.02);
      end = Math.max(end, t + length + 0.02);
    });
    // Noise bursts: paper, cloth, breath, a coin, a heavy knock.
    for (const layer of cue.noise) {
      const t = now + Math.max(0, layer.delayS);
      const attackN = Math.max(MIN_EDGE_S, layer.attackS);
      const releaseN = Math.max(MIN_EDGE_S, layer.releaseS);
      const lengthN = Math.max(attackN + releaseN, layer.durationS);
      const peakN = Math.min(MAX_GAIN, Math.max(0, layer.gain));
      const source = c.createBufferSource();
      source.buffer = noiseBuffer(c);
      source.loop = false;
      const filter = c.createBiquadFilter();
      filter.type = layer.filter;
      filter.Q.value = layer.q;
      filter.frequency.setValueAtTime(layer.fromHz, t);
      filter.frequency.linearRampToValueAtTime(layer.toHz, t + lengthN);
      // Filtered noise is much quieter than the raw noise, so it gets make-up gain
      // before the envelope. The node that feeds the speakers still stops at `peakN`.
      const boost = c.createGain();
      boost.gain.value = NOISE_MAKEUP[layer.filter];
      const gain = c.createGain();
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(peakN, t + attackN);
      gain.gain.setValueAtTime(peakN, t + lengthN - releaseN);
      gain.gain.linearRampToValueAtTime(0, t + lengthN);
      source.connect(filter);
      filter.connect(boost);
      boost.connect(gain);
      gain.connect(c.destination);
      source.start(t);
      source.stop(t + lengthN + 0.02);
      end = Math.max(end, t + lengthN + 0.02);
    }
    voiceEnds.push(end);
  };

  const stopWatching = deps.visibility.onChange(() => {
    const c = ctx;
    if (c === null || disposed) return;
    if (deps.visibility.isHidden()) void c.suspend().catch(() => undefined);
    else if (running.size > 0 || runningMusic !== null) void c.resume().catch(() => undefined);
  });

  return {
    apply(next: SoundPlan): void {
      if (disposed) return;
      plan = next;
      sync();
    },
    unlock(): void {
      if (disposed) return;
      gestured = true;
      sync();
    },
    setMusic(cue: MusicCue | null): void {
      if (disposed) return;
      music = cue;
      sync();
    },
    play(cue: SfxCue): void {
      const c = ctx;
      if (disposed || !gestured || c === null || plan.cues.length === 0) return;
      if (deps.visibility.isHidden()) return;
      try {
        playEffect(c, cue);
      } catch {
        // A failed effect must never break the page.
      }
    },
    dispose(): void {
      if (disposed) return;
      disposed = true;
      voiceEnds = [];
      stopWatching();
      const c = ctx;
      if (c === null) return;
      for (const r of running.values()) {
        try {
          r.stop(c.currentTime);
        } catch {
          // Already stopped.
        }
      }
      running.clear();
      if (runningMusic !== null) {
        try {
          runningMusic.stop(c.currentTime);
        } catch {
          // Already stopped.
        }
        runningMusic = null;
      }
      void c.close().catch(() => undefined);
      ctx = null;
    },
  };
}
