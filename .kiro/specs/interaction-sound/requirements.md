# Requirements: Interaction sound and Halloween music

## Introduction

Extend the optional generated sound (spec `hunter-ui`, REQ-HUNT-74 to 76) with
Halloween music and short sound effects for user interactions.

## Requirements

- **REQ-SND-01** All music and effects are generated with Web Audio. No audio
  file, no network request, no new dependency.
- **REQ-SND-02** One toggle, the existing "Spooky sound" (`prefs.sound`, off by
  default), controls music, ambient sound and effects. No new preference key.
- **REQ-SND-03** The `AudioContext` is created only after a user gesture and
  only through the `createContext` factory. Audio is suspended when the tab is
  hidden. Nothing plays when the toggle is off.
- **REQ-SND-04** Peak gain is at most 0.2 for every cue. Music and ambient cues
  fade for at least 0.5 s. Effects use attack and release of at least 0.01 s.
- **REQ-SND-05** Effects exist for: press, toggle, open, close, submit, upload,
  error, language switch, hover, focus, typing and result reveal.
- **REQ-SND-06** The reveal effect depends on the risk level and on the monster
  (generic, bank, prize, job-bait, authority, investment, romance). The
  `no_signals` level uses a neutral tone, never a bright or "all clear" sound.
- **REQ-SND-07** Hover, focus and typing are very quiet and rate limited. Hover
  plays only with a fine pointer. Typing makes no sound during IME composition.
  The number of simultaneous effect voices is capped.
- **REQ-SND-08** Music is a generated music-box melody in a minor scale over a
  low drone, with a variant for each phase (home, bag, hunting, revealed, lost).
- **REQ-SND-09** Sound never carries information that is not also on screen.
- **REQ-SND-10** The setting hint is in both dictionaries with identical keys
  and passes the voice tier rules (`settings.sound.*` is tier B).
- **REQ-SND-11** Page turns (journal page, notebook contents, bestiary pages) use
  the `page` effect, made of filtered noise. Opening the bag uses the `bag`
  effect: cloth noise, a leather creak and a buckle click.
- **REQ-SND-12** Each monster's reveal effect has its own texture (moan, vault
  clank, giggle, hiss, growl, cackle, wail), made with a slide, a low-pass
  filter, a pitch wobble or noise. Noise grows with the risk level. `no_signals`
  stays one plain tone.
- **REQ-SND-13** While hunting, the ambient sound adds slow footsteps that stop
  now and then, and faint breath-like whispers. When the hunt is lost, a far
  bell tolls twice. Sounds carry no words.
- **REQ-SND-14** The music is out of tune by a small random amount per note, uses
  a flat second (and a tritone while hunting), a drone whose notes beat against
  a twin, slow dread notes that swell, and an occasional far bell. The master
  gain limit and fades are unchanged.
