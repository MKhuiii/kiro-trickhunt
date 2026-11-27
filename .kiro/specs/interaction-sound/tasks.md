# Implementation Plan: Interaction sound and Halloween music

## Environment

- OS: Windows, shell: PowerShell. Do not chain with `&&`.
- Run tests with `vitest run` (single pass). E2E: `npx playwright test --project=desktop`.

## Tasks

- [x] 1. Spec, rule amendment and hint wording (REQ-SND-10)
- [x] 2. Pure `sfx-plan` with unit and property tests (REQ-SND-04, 05, 06, 07)
- [x] 3. Host `play()` and the press effect, `useSound` hook (REQ-SND-01, 03)
- [x] 4. Full interaction coverage with `data-sfx` (REQ-SND-05, 07)
- [x] 5. Reveal sounds by level and monster (REQ-SND-06)
- [x] 6. Halloween music: pure `music-plan` and the host `setMusic` (REQ-SND-08)
  - Music is a separate pure module (`music-plan.ts`), so `soundPlan` and its
    exact-list tests stay unchanged.
- [x] 7. Boundary tests, e2e and final tuning (REQ-SND-01, 03, 09)
  - Manual listening pass on desktop and phone is still to be done by a person:
    balance of music against effects, nothing harsh, silence when the toggle is
    off, and a hidden tab suspends audio.
