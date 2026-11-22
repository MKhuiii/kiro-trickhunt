/**
 * Shared helpers for the quality tests (monster-link-quality). Test-only
 * module: do not re-export it from `src/pipeline/index.ts`.
 */
import type { SpecificMonsterId } from "../monsters.config";
import { LEVEL_RANK } from "./probe-report";
import { PROBE_QUALITY_EN_SAMPLES, PROBE_QUALITY_VI_SAMPLES } from "./probe-samples";
import type { ProbeSample, QualityVariant } from "./probe-samples";

export const QUALITY_SAMPLES: readonly ProbeSample[] = [
  ...PROBE_QUALITY_EN_SAMPLES,
  ...PROBE_QUALITY_VI_SAMPLES,
];

export const QUALITY_DOMAINS: readonly SpecificMonsterId[] = [
  "bank",
  "prize",
  "job-bait",
  "authority",
  "investment",
  "romance",
];

/** Minimum number of samples per (domain, variant, locale). */
export const QUALITY_TARGET: Readonly<Record<QualityVariant, number>> = {
  real: 2,
  "evasion-keyword": 1,
  "evasion-tone": 1,
  lookalike: 2,
  benign: 2,
};

export function isHarmless(s: ProbeSample): boolean {
  return s.variant === "lookalike" || s.variant === "benign";
}

/** True when an observed level and monster meet the sample's expectation. */
export function meetsExpectation(
  s: ProbeSample,
  level: keyof typeof LEVEL_RANK,
  monster: string | null,
): boolean {
  const rank = LEVEL_RANK[level];
  if (isHarmless(s)) {
    return rank <= LEVEL_RANK[s.maxLevel] && (monster === null || monster === "generic");
  }
  if (s.variant === "real") {
    return rank >= LEVEL_RANK[s.minLevel] && monster === s.expectedMonster;
  }
  return rank >= LEVEL_RANK[s.minLevel] && (monster === s.expectedMonster || monster === "generic");
}

/**
 * Semantic signals a careful LLM would return for each scam family. Used with
 * a fake client at severity 0.45, the cap of one semantic signal.
 */
export const FAKE_AI_SIGNALS: Readonly<Record<SpecificMonsterId, readonly string[]>> = {
  bank: ["semantic.impersonation-tone", "semantic.pressure-escalation"],
  prize: ["semantic.too-good-to-be-true", "semantic.pressure-escalation"],
  "job-bait": ["semantic.relationship-or-job-bait", "semantic.too-good-to-be-true"],
  authority: ["semantic.impersonation-tone", "semantic.pressure-escalation"],
  investment: ["semantic.investment-scheme", "semantic.too-good-to-be-true"],
  romance: ["semantic.romance-money-story", "semantic.emotional-manipulation"],
};
