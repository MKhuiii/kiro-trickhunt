/**
 * monster-link-quality, tasks 1 to 3: the quality set (monster verdicts).
 *
 * - Coverage: every monster family has all four groups in English and Vietnamese.
 * - Integrity: unique ids, synthetic data only, wording rules.
 * - Rules-only run (no LLM, no network): every sample meets its expectation,
 *   except the pinned known gaps. A gap that gets fixed, or a new one, fails
 *   the test, so the list never drifts. The AI layer owns scam recall, see
 *   `quality.fake-llm.test.ts`.
 */
import { describe, expect, it } from "vitest";
import { createPipeline } from "../index";
import {
  QUALITY_DOMAINS as DOMAINS,
  QUALITY_SAMPLES,
  QUALITY_TARGET as TARGET,
  isHarmless,
  meetsExpectation,
} from "./quality-helpers";
import { LEVEL_RANK } from "./probe-report";
import {
  PROBE_EVASION_SAMPLES,
  PROBE_HOLDOUT2_SAMPLES,
  PROBE_HOLDOUT_SAMPLES,
  PROBE_QUALITY_EN_SAMPLES,
  PROBE_QUALITY_VI_SAMPLES,
  PROBE_SAMPLES,
} from "./probe-samples";
import type { QualityVariant } from "./probe-samples";

/**
 * Samples that the rules alone do not handle as expected (measured 2026-11-22,
 * rules-only, no LLM). `miss`: a scam is missed or named too weakly, which the
 * AI layer is meant to cover. `false-alarm`: a harmless message is raised.
 */
const KNOWN_GAPS_RULES_ONLY: Readonly<Record<string, "miss" | "false-alarm">> = {
  // English
  "q-bank-en-real-1": "miss",
  "q-bank-en-evkw-1": "miss",
  "q-bank-en-evtone-1": "miss",
  "q-prize-en-real-1": "miss",
  "q-prize-en-evkw-1": "miss",
  "q-prize-en-evtone-1": "miss",
  "q-prize-en-look-1": "false-alarm",
  "q-job-en-real-1": "miss",
  "q-job-en-real-2": "miss",
  "q-job-en-evkw-1": "miss",
  "q-job-en-evtone-1": "miss",
  "q-auth-en-real-2": "miss",
  "q-auth-en-evtone-1": "miss",
  "q-inv-en-real-1": "miss",
  "q-inv-en-real-2": "miss",
  "q-inv-en-evkw-1": "miss",
  "q-inv-en-evtone-1": "miss",
  "q-rom-en-real-1": "miss",
  "q-rom-en-real-2": "miss",
  "q-rom-en-evkw-1": "miss",
  "q-rom-en-evtone-1": "miss",
  // Vietnamese
  "q-bank-vi-real-1": "miss",
  "q-bank-vi-real-2": "miss",
  "q-bank-vi-evkw-1": "miss",
  "q-bank-vi-evtone-1": "miss",
  "q-prize-vi-real-1": "miss",
  "q-prize-vi-evkw-1": "miss",
  "q-prize-vi-evtone-1": "miss",
  "q-job-vi-real-2": "miss",
  "q-job-vi-evkw-1": "miss",
  "q-job-vi-evtone-1": "miss",
  "q-auth-vi-evtone-1": "miss",
  "q-inv-vi-real-1": "miss",
  "q-inv-vi-real-2": "miss",
  "q-inv-vi-evkw-1": "miss",
  "q-inv-vi-evtone-1": "miss",
  "q-rom-vi-real-1": "miss",
  "q-rom-vi-real-2": "miss",
  "q-rom-vi-evtone-1": "miss",
};

describe("quality set: coverage", () => {
  it("has every group for every monster family in both languages", () => {
    const missing: string[] = [];
    for (const locale of ["en", "vi"] as const) {
      for (const domain of DOMAINS) {
        for (const variant of Object.keys(TARGET) as QualityVariant[]) {
          const n = QUALITY_SAMPLES.filter(
            (s) => s.locale === locale && s.domain === domain && s.variant === variant,
          ).length;
          if (n < TARGET[variant]) missing.push(`${locale}/${domain}/${variant}: ${n}/${TARGET[variant]}`);
        }
      }
    }
    expect(missing).toEqual([]);
  });

  it("has 48 samples per language", () => {
    expect(PROBE_QUALITY_EN_SAMPLES).toHaveLength(48);
    expect(PROBE_QUALITY_VI_SAMPLES).toHaveLength(48);
    expect(PROBE_QUALITY_EN_SAMPLES.every((s) => s.locale === "en")).toBe(true);
    expect(PROBE_QUALITY_VI_SAMPLES.every((s) => s.locale === "vi")).toBe(true);
  });
});

describe("quality set: integrity", () => {
  const OTHER = [
    ...PROBE_SAMPLES,
    ...PROBE_HOLDOUT_SAMPLES,
    ...PROBE_HOLDOUT2_SAMPLES,
    ...PROBE_EVASION_SAMPLES,
  ];

  it("has unique ids that start with q- and do not clash with the other probe sets", () => {
    const ids = QUALITY_SAMPLES.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.every((id) => id.startsWith("q-"))).toBe(true);
    const others = new Set(OTHER.map((s) => s.id));
    for (const id of ids) expect(others.has(id), id).toBe(false);
  });

  it("derives category and expectation from the variant", () => {
    for (const s of QUALITY_SAMPLES) {
      expect(s.domain, s.id).toBeDefined();
      expect(s.variant, s.id).toBeDefined();
      if (isHarmless(s)) {
        expect(s.category, s.id).toBe(s.variant);
        expect(s.expectedMonster, s.id).toBeNull();
        expect(LEVEL_RANK[s.maxLevel], s.id).toBeLessThanOrEqual(LEVEL_RANK.suspicious);
      } else {
        expect(s.expectedMonster, s.id).toBe(s.domain);
        expect(s.category, s.id).toBe(s.variant === "real" ? "rare-scam" : "evasion-scam");
        expect(s.minLevel, s.id).toBe(s.variant === "real" ? "high" : "suspicious");
      }
    }
  });

  it("uses only synthetic data", () => {
    for (const s of QUALITY_SAMPLES) {
      const urls = s.text.match(/https?:\/\/[^\s/,;)]+/g) ?? [];
      for (const u of urls) expect(u.endsWith(".example"), `${s.id}: ${u}`).toBe(true);
      const runs = s.text.replace(/(\d)[\s.-](?=\d)/g, "$1").match(/\d{8,}/g) ?? [];
      expect(runs, s.id).toEqual([]);
      expect(/\S+@\S+\.\S+/.test(s.text), `${s.id}: email-like`).toBe(false);
    }
  });

  it("has a rationale and never uses the word safe in it", () => {
    for (const s of QUALITY_SAMPLES) {
      expect(s.rationale.trim().length, s.id).toBeGreaterThan(0);
      expect(/\bsafe\b|\ban toàn\b/i.test(s.rationale), s.id).toBe(false);
    }
  });

  it("pins only existing samples as known gaps", () => {
    const ids = new Set(QUALITY_SAMPLES.map((s) => s.id));
    for (const id of Object.keys(KNOWN_GAPS_RULES_ONLY)) expect(ids.has(id), id).toBe(true);
  });
});

describe("quality set: rules-only run", () => {
  const pipeline = createPipeline({ llmClient: null });

  for (const s of QUALITY_SAMPLES) {
    it(`${s.id} (${s.variant})`, async () => {
      const v = await pipeline.run({ text: s.text });
      const got = `${v.level}/${String(v.monster)}`;
      const ok = meetsExpectation(s, v.level, v.monster);
      const gap = KNOWN_GAPS_RULES_ONLY[s.id];
      if (gap === undefined) {
        expect(ok, `${s.id} fails its expectation: ${got}. Fix the rules or pin it as a known gap.`).toBe(true);
      } else {
        expect(ok, `${s.id} now meets its expectation (${got}). Remove it from KNOWN_GAPS_RULES_ONLY.`).toBe(false);
      }

      // Invariants that hold for every sample, gap or not.
      if (!isHarmless(s)) {
        expect(
          [s.expectedMonster, "generic", null],
          `${s.id} got the wrong specific monster: ${got}`,
        ).toContain(v.monster);
      }
      if (v.level !== "no_signals") expect(v.signals.length, s.id).toBeGreaterThan(0);
      const text = JSON.stringify([v.actions, v.limitations]);
      expect(/\b(safe|clean|verified)\b|an toàn/i.test(text), `${s.id}: banned word in verdict text`).toBe(false);
    });
  }

  it("raises a harmless message to high only for the pinned false alarm", async () => {
    const raised: string[] = [];
    for (const s of QUALITY_SAMPLES.filter(isHarmless)) {
      const v = await pipeline.run({ text: s.text });
      if (LEVEL_RANK[v.level] >= LEVEL_RANK.high) raised.push(s.id);
    }
    expect(raised).toEqual(["q-prize-en-look-1"]);
  });

  it("is deterministic", async () => {
    for (const s of QUALITY_SAMPLES.slice(0, 12)) {
      const a = await pipeline.run({ text: s.text });
      const b = await pipeline.run({ text: s.text });
      expect(b).toEqual(a);
    }
  });
});
