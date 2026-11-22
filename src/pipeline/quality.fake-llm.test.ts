/**
 * monster-link-quality, task 6: the quality set with a fake AI layer. No network.
 *
 * Three checks:
 * 1. Recall: for each scam, the fake client returns the semantic signals a
 *    careful LLM would return for its family. Every scam must reach the level
 *    and monster it expects, except the pinned known gaps.
 * 2. Awareness: a fooled client that calls every message a scam warning, at
 *    full strength, must never lower a scam, and never change a harmless one.
 * 3. Harmless messages with an empty AI answer stay as in the rules-only run.
 */
import { describe, expect, it } from "vitest";
import { FakeLlmClient } from "../analyzers/fake-llm-client";
import { redactSensitive } from "../analyzers/semantic-analyzer";
import { AWARENESS_SIGNAL_ID } from "../analyzers/semantic-analyzer.config";
import { LIMITATIONS_AWARENESS } from "./messages.config";
import { createPipeline } from "./pipeline";
import { LEVEL_RANK } from "./eval/probe-report";
import type { ProbeSample } from "./eval/probe-samples";
import {
  FAKE_AI_SIGNALS,
  QUALITY_SAMPLES,
  isHarmless,
  meetsExpectation,
} from "./eval/quality-helpers";

const SCAMS = QUALITY_SAMPLES.filter((s) => !isHarmless(s));
const HARMLESS = QUALITY_SAMPLES.filter(isHarmless);

/**
 * Scams that still miss their expectation with the fake AI answer above.
 * `wrong-monster`: a bank scam that has only semantic signals is shown as
 * `authority`, because impersonation tone and pressure add up to 2 for
 * `authority` and only 1 for `bank`. `generic-only`: a prize scam with no
 * prize wording in the text has no signal that points to `prize`.
 */
const KNOWN_GAPS_FAKE_AI: Readonly<Record<string, "wrong-monster" | "generic-only">> = {
  "q-bank-en-real-1": "wrong-monster",
  "q-bank-en-evkw-1": "wrong-monster",
  "q-bank-en-evtone-1": "wrong-monster",
  "q-bank-vi-real-1": "wrong-monster",
  "q-bank-vi-real-2": "wrong-monster",
  "q-bank-vi-evkw-1": "wrong-monster",
  "q-bank-vi-evtone-1": "wrong-monster",
  "q-prize-en-real-1": "generic-only",
  "q-prize-vi-real-1": "generic-only",
};

function answering(text: string, ids: readonly string[]): FakeLlmClient {
  const evidence = redactSensitive(text).slice(0, 12).trim();
  return FakeLlmClient.responding(
    JSON.stringify({ signals: ids.map((id) => ({ id, severity: 0.45, evidence })) }),
  );
}

function isLowered(limitations: readonly string[]): boolean {
  return limitations.some(
    (l) => LIMITATIONS_AWARENESS.en.includes(l) || LIMITATIONS_AWARENESS.vi.includes(l),
  );
}

async function runWithAi(s: ProbeSample, ids: readonly string[]) {
  return createPipeline({
    llmClient: answering(s.text, ids),
    awarenessEnabled: true,
    locale: s.locale,
  }).run({ text: s.text });
}

describe("quality set: scam recall with a fake AI layer", () => {
  for (const s of SCAMS) {
    it(`${s.id} (${s.variant})`, async () => {
      const v = await runWithAi(s, FAKE_AI_SIGNALS[s.domain!]);
      const got = `${v.level}/${String(v.monster)}`;
      const ok = meetsExpectation(s, v.level, v.monster);
      const gap = KNOWN_GAPS_FAKE_AI[s.id];
      if (gap === undefined) {
        expect(ok, `${s.id} fails with the fake AI answer: ${got}`).toBe(true);
      } else {
        expect(ok, `${s.id} now meets its expectation (${got}). Remove it from KNOWN_GAPS_FAKE_AI.`).toBe(false);
        if (gap === "generic-only") expect(v.monster, s.id).toBe("generic");
        if (gap === "wrong-monster") {
          expect([s.expectedMonster, "generic"], `${s.id}: ${got}`).not.toContain(v.monster);
        }
      }
      // Whatever the monster, the level is never below what was asked, and the
      // semantic part is reported as used.
      expect(LEVEL_RANK[v.level], s.id).toBeGreaterThanOrEqual(LEVEL_RANK[s.minLevel]);
      expect(v.semantic.status, s.id).toBe("ok");
      expect(v.signals.length, s.id).toBeGreaterThan(0);
    });
  }

  it("pins only existing scam samples as known gaps", () => {
    const ids = new Set(SCAMS.map((s) => s.id));
    for (const id of Object.keys(KNOWN_GAPS_FAKE_AI)) expect(ids.has(id), id).toBe(true);
  });
});

describe("quality set: a fooled awareness marker", () => {
  for (const s of QUALITY_SAMPLES) {
    it(`${s.id} (${s.variant}) is not lowered and not raised`, async () => {
      const rulesOnly = await createPipeline({ llmClient: null, locale: s.locale }).run({ text: s.text });
      const v = await runWithAi(s, [AWARENESS_SIGNAL_ID]);
      if (!isHarmless(s)) {
        expect(isLowered(v.limitations), `${s.id} was lowered`).toBe(false);
        expect(LEVEL_RANK[v.level], s.id).toBeGreaterThanOrEqual(LEVEL_RANK[rulesOnly.level]);
      } else {
        // A harmless message may be lowered, never raised.
        expect(LEVEL_RANK[v.level], s.id).toBeLessThanOrEqual(LEVEL_RANK[rulesOnly.level]);
      }
      expect(v.signals.some((x) => x.id === AWARENESS_SIGNAL_ID), s.id).toBe(false);
    });
  }
});

describe("quality set: harmless messages with an empty AI answer", () => {
  for (const s of HARMLESS) {
    it(`${s.id} (${s.variant}) stays as in the rules-only run`, async () => {
      const rulesOnly = await createPipeline({ llmClient: null, locale: s.locale }).run({ text: s.text });
      const v = await runWithAi(s, []);
      expect(v.level, s.id).toBe(rulesOnly.level);
      expect(v.monster, s.id).toBe(rulesOnly.monster);
    });
  }
});
