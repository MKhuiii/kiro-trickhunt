"use client";

import { useCallback, useEffect, useRef } from "react";
import { musicPlan, sfxCue, sfxKindFromAttribute, shouldPlay, soundPlan } from "../../ui";
import type { ScenePhase, SfxAttributeKind, SfxEvent, SfxKind } from "../../ui";
import { createAudioHost } from "./audio-host";
import type { AudioContextLike, AudioHost } from "./audio-host";

interface AudioWindow {
  AudioContext?: new () => unknown;
  webkitAudioContext?: new () => unknown;
}

function createContext(): AudioContextLike | null {
  const w = window as unknown as AudioWindow;
  const Ctor = w.AudioContext ?? w.webkitAudioContext;
  return Ctor === undefined ? null : (new Ctor() as AudioContextLike);
}

/** The nearest element that asked for a sound, and what it asked for. */
function sfxTarget(node: EventTarget | null): { el: Element; kind: SfxAttributeKind } | null {
  if (!(node instanceof Element)) return null;
  const el = node.closest("[data-sfx]");
  if (el === null) return null;
  const kind = sfxKindFromAttribute(el.getAttribute("data-sfx"));
  return kind === null ? null : { el, kind };
}

/** Hover is for devices that can really hover. */
function canHover(): boolean {
  try {
    return window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  } catch {
    return false;
  }
}

function isKeyboardFocus(el: Element): boolean {
  try {
    return el.matches(":focus-visible");
  } catch {
    return false;
  }
}

/**
 * Optional sound: ambient sound and effects. Off unless `enabled`. The audio
 * context is created only after the user's first pointer or key press, never
 * before. Everything is generated; nothing is downloaded.
 *
 * Elements ask for an effect with `data-sfx="press|toggle|open|close|..."`.
 * One listener on the document reads it. Code that has no element calls the
 * returned `play`.
 */
export function useSound(phase: ScenePhase, enabled: boolean): (event: SfxEvent) => void {
  const hostRef = useRef<AudioHost | null>(null);
  const enabledRef = useRef(enabled);
  const lastRef = useRef<Map<SfxKind, number>>(new Map());

  useEffect(() => {
    enabledRef.current = enabled;
  }, [enabled]);

  const play = useCallback((event: SfxEvent): void => {
    const cue = sfxCue(event, { sound: enabledRef.current });
    if (cue === null) return;
    const now = performance.now();
    if (!shouldPlay(cue.kind, now, lastRef.current.get(cue.kind))) return;
    lastRef.current.set(cue.kind, now);
    hostRef.current?.play(cue);
  }, []);

  useEffect(() => {
    const host = createAudioHost({
      createContext,
      visibility: {
        isHidden: () => document.hidden,
        onChange: (listener) => {
          document.addEventListener("visibilitychange", listener);
          return () => document.removeEventListener("visibilitychange", listener);
        },
      },
      timers: {
        setInterval: (fn, ms) => window.setInterval(fn, ms),
        clearInterval: (id) => window.clearInterval(id as number),
      },
      random: Math.random,
    });
    hostRef.current = host;
    const unlock = (): void => host.unlock();

    const onClick = (e: Event): void => {
      const hit = sfxTarget(e.target);
      if (hit === null || hit.kind === "type" || hit.kind === "hover" || hit.kind === "focus") return;
      // A drop-down makes its sound when the choice changes, not when it opens.
      if (hit.el instanceof HTMLSelectElement) return;
      play({ kind: hit.kind });
    };
    const onChange = (e: Event): void => {
      const hit = sfxTarget(e.target);
      if (hit === null || !(hit.el instanceof HTMLSelectElement)) return;
      if (hit.kind === "type" || hit.kind === "hover" || hit.kind === "focus") return;
      play({ kind: hit.kind });
    };
    const onPointerOver = (e: Event): void => {
      const pe = e as PointerEvent;
      if (pe.pointerType === "touch" || !canHover()) return;
      const hit = sfxTarget(e.target);
      if (hit === null || hit.kind === "type") return;
      // Moving between children of the same control is not a new hover.
      const from = sfxTarget(pe.relatedTarget);
      if (from !== null && from.el === hit.el) return;
      play({ kind: "hover" });
    };
    const onFocusIn = (e: Event): void => {
      const hit = sfxTarget(e.target);
      if (hit === null || hit.kind === "type" || !isKeyboardFocus(hit.el)) return;
      play({ kind: "focus" });
    };
    const onInput = (e: Event): void => {
      const hit = sfxTarget(e.target);
      if (hit === null || hit.kind !== "type") return;
      const ie = e as InputEvent;
      if (ie.isComposing) return;
      if (typeof ie.inputType === "string" && !ie.inputType.startsWith("insert")) return;
      play({ kind: "type" });
    };

    document.addEventListener("pointerdown", unlock);
    document.addEventListener("keydown", unlock);
    document.addEventListener("click", onClick);
    document.addEventListener("pointerover", onPointerOver);
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("input", onInput);
    document.addEventListener("change", onChange);
    return () => {
      document.removeEventListener("change", onChange);
      document.removeEventListener("pointerdown", unlock);
      document.removeEventListener("keydown", unlock);
      document.removeEventListener("click", onClick);
      document.removeEventListener("pointerover", onPointerOver);
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("input", onInput);
      host.dispose();
      hostRef.current = null;
    };
  }, [play]);

  useEffect(() => {
    hostRef.current?.apply(soundPlan({ phase }, { sound: enabled }));
    hostRef.current?.setMusic(musicPlan({ phase }, { sound: enabled }));
  }, [phase, enabled]);

  return play;
}
