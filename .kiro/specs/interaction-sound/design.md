# Design: Interaction sound and Halloween music

## Two layers

1. **Looping layer** (ambient and music). Pure `soundPlan(scene, prefs)` in
   `src/ui/view/sound-plan.ts` adds a `music` cue. The host runs it with fades.
2. **Effect layer.** Pure `src/ui/view/sfx-plan.ts` maps an `SfxEvent` to an
   `SfxCue` or `null`, and holds the throttle (`shouldPlay`). The host
   `play(cue)` makes a short sound with a voice cap.

## Wiring

- `src/components/audio/useSound.ts` (replaces `useAmbientSound`) creates the
  host, unlocks on the first pointer or key press, and listens on `document`
  for `click`, `pointerover`, `focusin` and `input`. It reads `data-sfx` from the
  nearest element. The allowed values are a closed set from `sfx-plan.ts`.
- `App.tsx` calls `play()` directly for submit, reveal, error and upload.

## Files

- New: `src/ui/view/sfx-plan.ts` (+ tests), `src/components/audio/useSound.ts`.
- Changed: `sound-plan.ts`, `audio-host.ts`, `audio-boundaries.test.ts`,
  `src/ui/index.ts`, `App.tsx`, components that get `data-sfx`, `en.ts`, `vi.ts`.
