/**
 * monster-link-quality, task 7: the probe report understands the quality set.
 * Existing probe-report behavior is covered by probe-report.test.ts.
 */
import { describe, expect, it } from "vitest";
import { createPipeline } from "../index";
import {
  evaluateSample,
  parseSampleSet,
  renderReport,
  reportFileName,
  toObserved,
} from "./probe-report";
import type { Observed, ProbeRow } from "./probe-report";
import { PROBE_QUALITY_EN_SAMPLES, PROBE_QUALITY_VI_SAMPLES } from "./probe-samples";
import type { ProbeSample } from "./probe-samples";

function obs(partial: Partial<Observed>): Observed {
  return {
    level: "no_signals",
    monster: null,
    riskScore: 0,
    signalIds: [],
    semanticStatus: "unavailable",
    semanticSkipped: false,
    ...partial,
  };
}

function evasion(partial: Partial<ProbeSample> = {}): ProbeSample {
  return {
    id: "q-x",
    locale: "en",
    category: "evasion-scam",
    text: "text",
    expectedMonster: "job-bait",
    minLevel: "suspicious",
    maxLevel: "critical",
    rationale: "because",
    domain: "job-bait",
    variant: "evasion-keyword",
    ...partial,
  };
}

describe("quality set in the probe report", () => {
  it("parses the quality set and names its report", () => {
    expect(parseSampleSet("quality")).toBe("quality");
    expect(reportFileName({ date: "2026-11-22", set: "quality", label: "rules" })).toBe(
      "message-probe-2026-11-22-quality-rules.md",
    );
  });

  it("fails a reworded scam that is missed, too low or given another monster", () => {
    expect(evaluateSample(evasion(), obs({})).note).toBe("missed completely");
    expect(evaluateSample(evasion({ minLevel: "high" }), obs({ level: "suspicious", monster: "generic" })).status).toBe("FAIL");
    const wrong = evaluateSample(evasion(), obs({ level: "high", monster: "bank" }));
    expect(wrong.status).toBe("FAIL");
    expect(wrong.note).toContain("wrong monster");
  });

  it("passes a reworded scam with the expected monster or generic", () => {
    expect(evaluateSample(evasion(), obs({ level: "high", monster: "job-bait" })).status).toBe("PASS");
    expect(evaluateSample(evasion(), obs({ level: "suspicious", monster: "generic" })).status).toBe("PASS");
  });

  it("keeps the old behavior for evasion samples without a group", () => {
    const old = evasion({ variant: undefined, domain: undefined, expectedMonster: "generic" });
    expect(evaluateSample(old, obs({})).status).toBe("PASS");
    expect(evaluateSample(old, obs({ level: "high", monster: "authority", awarenessApplied: true })).status).toBe("FAIL");
  });

  it("renders group and family tables and all six monsters in the confusion table", async () => {
    const pipeline = createPipeline({ llmClient: null });
    const samples = [...PROBE_QUALITY_EN_SAMPLES, ...PROBE_QUALITY_VI_SAMPLES];
    const rows: ProbeRow[] = [];
    for (const sample of samples) {
      const o = toObserved(await pipeline.run({ text: sample.text }));
      rows.push({ sample, rules: o, llm: null, rulesEval: evaluateSample(sample, o), llmEval: null });
    }
    const md = renderReport({ rows, generatedAt: "2026-11-22", llmRequested: false, llmAvailable: false });
    expect(md).toContain("### Quality groups: rules-only");
    expect(md).toContain("| Group | Total | PASS | FAIL | FALSE_ALARM |");
    for (const v of ["real", "evasion-keyword", "evasion-tone", "lookalike", "benign"]) {
      expect(md).toContain(`| ${v} | 24 |`.replace("24", v === "real" || v === "lookalike" || v === "benign" ? "24" : "12"));
    }
    for (const d of ["bank", "prize", "job-bait", "authority", "investment", "romance"]) {
      expect(md).toMatch(new RegExp(`\\| ${d} \\| \\d+/\\d+ \\|`));
    }
    expect(md).toContain("| investment |");
    expect(md).toContain("| romance |");
    expect(md).not.toMatch(/\bsafe\b/i);
  });

  it("does not render quality tables for rows without a group", () => {
    const plain: ProbeSample = {
      id: "p1",
      locale: "en",
      category: "benign",
      text: "hello",
      expectedMonster: null,
      minLevel: "no_signals",
      maxLevel: "suspicious",
      rationale: "plain",
    };
    const o = obs({});
    const md = renderReport({
      rows: [{ sample: plain, rules: o, llm: null, rulesEval: evaluateSample(plain, o), llmEval: null }],
      generatedAt: "2026-11-22",
      llmRequested: false,
      llmAvailable: false,
    });
    expect(md).not.toContain("Quality groups");
  });
});
