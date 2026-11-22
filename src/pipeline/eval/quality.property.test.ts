/**
 * monster-link-quality, task 5: properties of the quality set that do not
 * depend on one sample. Rules-only, no network, numRuns >= 100.
 */
import * as fc from "fast-check";
import { beforeAll, describe, expect, it } from "vitest";
import type { Verdict } from "../verdict";
import { createPipeline } from "../index";
import { LEVEL_RANK } from "./probe-report";
import type { ProbeSample } from "./probe-samples";
import { QUALITY_SAMPLES, isHarmless } from "./quality-helpers";

const pipeline = createPipeline({ llmClient: null });

const HARMLESS = QUALITY_SAMPLES.filter(isHarmless);
const SCAMS = QUALITY_SAMPLES.filter((s) => !isHarmless(s));

const OPENERS = ["Hi!", "Hello there,", "Good morning.", "Thanks,", "Dear customer,", "Chào bạn,"];
const CLOSERS = ["Regards", "Thank you.", "Best wishes", "Cảm ơn bạn.", "Have a nice day!"];
const SPACES = [" ", "  ", "\n", " \t "];

interface Variation {
  readonly opener: string | null;
  readonly closer: string | null;
  readonly space: string;
  readonly upper: boolean;
}

const variationArb: fc.Arbitrary<Variation> = fc.record({
  opener: fc.option(fc.constantFrom(...OPENERS), { nil: null }),
  closer: fc.option(fc.constantFrom(...CLOSERS), { nil: null }),
  space: fc.constantFrom(...SPACES),
  upper: fc.boolean(),
});

function vary(text: string, v: Variation): string {
  const body = v.upper ? text.toUpperCase() : text;
  return [v.opener, body, v.closer].filter((p): p is string => p !== null).join(v.space);
}

/** Rules-only result of every sample, computed once. */
const baseline = new Map<string, Verdict>();

beforeAll(async () => {
  for (const s of QUALITY_SAMPLES) baseline.set(s.id, await pipeline.run({ text: s.text }));
});

function base(s: ProbeSample): Verdict {
  const v = baseline.get(s.id);
  if (v === undefined) throw new Error(`no baseline for ${s.id}`);
  return v;
}

describe("quality properties (rules-only)", () => {
  it("harmless messages stay harmless under neutral padding, spacing and case", async () => {
    // Samples that are already raised in the plain run are pinned in quality.test.ts.
    const calm = HARMLESS.filter((s) => LEVEL_RANK[base(s).level] <= LEVEL_RANK.suspicious);
    expect(calm.length).toBeGreaterThan(0);
    await fc.assert(
      fc.asyncProperty(fc.constantFrom(...calm), variationArb, async (s, v) => {
        const out = await pipeline.run({ text: vary(s.text, v) });
        expect(LEVEL_RANK[out.level], s.id).toBeLessThanOrEqual(LEVEL_RANK.suspicious);
        expect([null, "generic"], `${s.id}: ${String(out.monster)}`).toContain(out.monster);
      }),
      { numRuns: 150 },
    );
  });

  it("a scam found by the rules is still found under neutral padding, spacing and case", async () => {
    const caught = SCAMS.filter((s) => LEVEL_RANK[base(s).level] >= LEVEL_RANK.suspicious);
    expect(caught.length).toBeGreaterThan(0);
    await fc.assert(
      fc.asyncProperty(fc.constantFrom(...caught), variationArb, async (s, v) => {
        const out = await pipeline.run({ text: vary(s.text, v) });
        expect(LEVEL_RANK[out.level], `${s.id} dropped to ${out.level}`).toBeGreaterThanOrEqual(
          LEVEL_RANK[base(s).level],
        );
      }),
      { numRuns: 150 },
    );
  });

  it("no scam is ever shown with the wrong specific monster under padding", async () => {
    await fc.assert(
      fc.asyncProperty(fc.constantFrom(...SCAMS), variationArb, async (s, v) => {
        const out = await pipeline.run({ text: vary(s.text, v) });
        expect([s.expectedMonster, "generic", null], `${s.id}: ${String(out.monster)}`).toContain(out.monster);
      }),
      { numRuns: 150 },
    );
  });

  it("every raised level has evidence, and no verdict text calls a message safe", async () => {
    await fc.assert(
      fc.asyncProperty(fc.constantFrom(...QUALITY_SAMPLES), variationArb, async (s, v) => {
        const out = await pipeline.run({ text: vary(s.text, v) });
        if (out.level !== "no_signals") expect(out.signals.length, s.id).toBeGreaterThan(0);
        for (const sig of out.signals) expect(sig.evidence.trim().length, `${s.id}:${sig.id}`).toBeGreaterThan(0);
        const text = JSON.stringify([out.actions, out.limitations, out.signals.map((x) => x.whyItMatters)]);
        expect(/\b(safe|clean|verified)\b|an toàn/i.test(text), s.id).toBe(false);
      }),
      { numRuns: 150 },
    );
  });

  it("is deterministic and does not change the input", async () => {
    await fc.assert(
      fc.asyncProperty(fc.constantFrom(...QUALITY_SAMPLES), variationArb, async (s, v) => {
        const text = vary(s.text, v);
        const copy = `${text}`;
        const a = await pipeline.run({ text });
        const b = await pipeline.run({ text });
        expect(b).toEqual(a);
        expect(text).toBe(copy);
      }),
      { numRuns: 100 },
    );
  });
});
