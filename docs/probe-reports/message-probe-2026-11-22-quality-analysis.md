# Quality set: findings (2026-11-22)

Set: 96 messages (48 English, 48 Vietnamese) for 6 monster families, 4 groups
each (real, reworded to dodge the rules, softened, harmless lookalike, ordinary),
plus 80 messages with one link for the 7 link creatures. All synthetic.

Run it again:

```
npx tsx scripts/run-message-probe.ts --mode rules --set quality --label rules
npx tsx --env-file=.env.local scripts/run-message-probe.ts --mode both --set quality --label llm
```

The CI tests pin the rules-only and fake-AI results. The real-LLM run is manual
and is not asserted anywhere (its answers vary between runs).

## Monster verdicts

| Group | Total | Rules only (pass) | Rules + real LLM (pass) |
|---|---|---|---|
| real scam | 24 | 7 | 17 |
| reworded to dodge the rules | 12 | 3 | 9 |
| softened tone | 12 | 0 | 10 |
| lookalike, harmless | 24 | 23 | 21 (3 raised) |
| ordinary | 24 | 24 | 24 |

By family with the real LLM, the weak spots are `bank` (1 of 4 real scams, 0 of 2
reworded) and `job-bait` (0 of 2 softened).
Rules + LLM, scam groups together (48 messages): 36 pass, 12 fail (one run, so
treat small differences as noise). Rules only: 10 pass.

## Findings

1. **Rules alone miss most scams that are reworded or softened.** 0 of 12
   softened messages and 3 of 12 reworded ones are noticed without the AI layer.
   This matches the design (recall belongs to the AI layer), and the set now
   measures it.
2. **A bank scam seen only through the AI layer is shown as `authority`.** With
   only `semantic.impersonation-tone` and `semantic.pressure-escalation`,
   `authority` totals 2 and `bank` totals 1. Reproduced with a fake client
   (7 of 8 bank scams, pinned in `quality.fake-llm.test.ts`) and with the real
   LLM (5 of 8). Cause: `monsters.config.ts` gives `impersonation-tone` to both
   monsters and `pressure-escalation` only to `authority`.
3. **A genuine one-time-code message is raised by the real LLM.**
   `q-bank-en-look-1` ("Your ... one-time code is 482913 ... Do not share it")
   ends at `high` / `authority`. Rules only it stays at `no_signals`.
4. **Job scams are sometimes shown as `investment` or `romance`** by the real
   LLM (4 of 8), and one police scam as `job-bait`.
5. **A prize scam with no prize wording stays `generic`** (`prize` needs
   `text.prize-reward`).
6. **Known rules-only false alarm:** `q-prize-en-look-1` ("you won a bag of
   oranges ... no payment needed") reaches `high` / `prize` because of
   `text.prize-reward`. The real LLM adds a second raised message
   (`q-prize-vi-look-1`, a Vietnamese raffle notice, `high` / `generic`).

## Link creatures

80 messages, 63 match what a reader should be told. The 17 that do not are
pinned in `src/ui/link-creatures.quality.test.ts`.

Evasion that works (8, creature not reported):

- A name three edits from a brand (the check stops at two).
- A punycode host written without `https://` (not taken as a link).
- A shortener that is not on the list of 12 (for example `rb.gy`).
- Credential words in the query string (the check reads the path only).

Legitimate links that are flagged (9):

- A non-Latin host such as `münchen.example` is `critical`, the strongest
  result in the set.
- A home router address (`192.168.1.1`), and country second levels such as
  `co.uk` or `com.vn` (four parts), are `high`.
- A real login page, and an article with "password" in the path, give the
  Wisp at `suspicious`.

Checked and fine: decimal-written IPs, an `@` inside a path or query, the real
brand domain, `youtu.be`, `bitly.com` itself, brand names as a sub-part, and
that padding around a message never changes the creature list or the level.

## Not changed

No file in `src/core`, `src/analyzers`, the rules or the monster weights was
edited. Each finding above needs its own spec before a fix. Suggested order:
finding 2 (monster weights), then the link false alarms (`co.uk`, non-Latin
hosts), then the shortener list.
