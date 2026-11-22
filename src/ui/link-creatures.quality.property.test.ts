/**
 * monster-link-quality, task 5: properties of the link creature list over the
 * link quality set. Rules only, no network, numRuns >= 100.
 */
import * as fc from "fast-check";
import { describe, expect, it } from "vitest";
import { createPipeline } from "../pipeline";
import {
  LINK_EN_SAMPLES,
  LINK_VI_SAMPLES,
} from "../pipeline/eval/link-probe-samples";
import { LINK_CREATURES } from "./link-creatures";
import { LEVEL_PRESENTATION } from "./theme/levels";
import { buildResultView } from "./view/result-view";

const SAMPLES = [...LINK_EN_SAMPLES, ...LINK_VI_SAMPLES];
const pipeline = createPipeline({ llmClient: null });

const OPENERS = ["Hi!", "Hello there,", "Good morning.", "Chào bạn,", "Dear customer,"];
const CLOSERS = ["Regards", "Thank you.", "Cảm ơn bạn.", "Have a nice day!"];
const SPACES = [" ", "  ", "\n", " \t "];

const variationArb = fc.record({
  opener: fc.option(fc.constantFrom(...OPENERS), { nil: null }),
  closer: fc.option(fc.constantFrom(...CLOSERS), { nil: null }),
  space: fc.constantFrom(...SPACES),
});

function vary(text: string, v: { opener: string | null; closer: string | null; space: string }): string {
  return [v.opener, text, v.closer].filter((p): p is string => p !== null).join(v.space);
}

async function creatureIds(text: string, locale: "en" | "vi") {
  const verdict = await pipeline.run({ text });
  const view = buildResultView(verdict, text, locale);
  if (view.kind !== "ready") throw new Error("expected a ready view");
  return { verdict, list: view.linkCreatures };
}

describe("link creature properties", () => {
  it("neutral padding and spacing around the message never change the creature list", async () => {
    await fc.assert(
      fc.asyncProperty(fc.constantFrom(...SAMPLES), variationArb, async (s, v) => {
        const plain = await creatureIds(s.text, s.locale);
        const padded = await creatureIds(vary(s.text, v), s.locale);
        expect(padded.list.map((c) => c.id), s.id).toEqual(plain.list.map((c) => c.id));
      }),
      { numRuns: 150 },
    );
  });

  it("lists each creature at most once, only table ids, sorted by severity then table order", async () => {
    const order = new Map(LINK_CREATURES.map((c, i) => [c.id, i]));
    await fc.assert(
      fc.asyncProperty(fc.constantFrom(...SAMPLES), async (s) => {
        const { verdict, list } = await creatureIds(s.text, s.locale);
        const ids = list.map((c) => c.id);
        expect(new Set(ids).size, s.id).toBe(ids.length);
        for (const id of ids) expect(order.has(id), `${s.id}: ${id}`).toBe(true);
        const severity = (signalId: string) =>
          Math.max(0, ...verdict.signals.filter((x) => x.id === signalId).map((x) => x.severity));
        for (let i = 1; i < list.length; i++) {
          const a = list[i - 1];
          const b = list[i];
          const sa = severity(a.signalIds[0] ?? "");
          const sb = severity(b.signalIds[0] ?? "");
          expect(sa > sb || (sa === sb && (order.get(a.id) ?? 0) < (order.get(b.id) ?? 0)), `${s.id}: order`).toBe(true);
        }
      }),
      { numRuns: 100 },
    );
  });

  it("every listed creature is backed by a url signal with evidence, and none appears without one", async () => {
    await fc.assert(
      fc.asyncProperty(fc.constantFrom(...SAMPLES), async (s) => {
        const { verdict, list } = await creatureIds(s.text, s.locale);
        const urlIds = new Set(verdict.signals.filter((x) => x.source === "url").map((x) => x.id));
        for (const c of list) {
          expect(c.signalIds.length, `${s.id}: ${c.id}`).toBeGreaterThan(0);
          for (const id of c.signalIds) expect(urlIds.has(id), `${s.id}: ${id}`).toBe(true);
          expect(c.evidence.trim().length, `${s.id}: ${c.id}`).toBeGreaterThan(0);
        }
        if (urlIds.size === 0) expect(list, s.id).toEqual([]);
      }),
      { numRuns: 100 },
    );
  });

  it("a creature never changes the level: the shown level is the verdict level", async () => {
    await fc.assert(
      fc.asyncProperty(fc.constantFrom(...SAMPLES), async (s) => {
        const { verdict } = await creatureIds(s.text, s.locale);
        const view = buildResultView(verdict, s.text, s.locale);
        if (view.kind !== "ready") throw new Error("expected a ready view");
        expect(view.levelKey, s.id).toBe(LEVEL_PRESENTATION[verdict.level].labelKey);
      }),
      { numRuns: 100 },
    );
  });
});
