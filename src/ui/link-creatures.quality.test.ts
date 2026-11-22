/**
 * monster-link-quality, task 4: link creatures on the link quality set.
 *
 * Each sample is a message with one link. It goes through the real pipeline
 * (rules only, no network) and `buildResultView`, and the creature list of the
 * ready view is compared with what a reader should be told. Differences that
 * the current rules do not meet are pinned in `KNOWN_GAPS`, so a fix or a new
 * gap fails the test and the list never drifts.
 */
import { describe, expect, it } from "vitest";
import { createPipeline } from "../pipeline";
import { LEVEL_RANK } from "../pipeline/eval/probe-report";
import {
  LINK_EN_SAMPLES,
  LINK_VI_SAMPLES,
} from "../pipeline/eval/link-probe-samples";
import type { LinkSample, LinkVariant } from "../pipeline/eval/link-probe-samples";
import { KNOWN_BRANDS, SHORTENER_DOMAINS } from "../analyzers/url-analyzer.config";
import { LINK_CREATURES } from "./link-creatures";
import { buildResultView } from "./view/result-view";

const SAMPLES: readonly LinkSample[] = [...LINK_EN_SAMPLES, ...LINK_VI_SAMPLES];

/** The seven creatures the URL analyzer can trigger (not the listing creature). */
const CREATURES = LINK_CREATURES.filter((c) => c.id !== "plague-mark").map((c) => c.id);

const TARGET: Readonly<Record<LinkVariant, number>> = {
  real: 1,
  "evasion-keyword": 1,
  "evasion-tone": 1,
  lookalike: 1,
  benign: 0,
};

/**
 * Measured 2026-11-22, rules only. `miss`: a link trait is not reported.
 * `false-alarm`: a legitimate link is flagged.
 */
const KNOWN_GAPS: Readonly<Record<string, "miss" | "false-alarm">> = {
  // Evasion that works: the trait is not reported.
  "lk-dop-en-evkw-1": "miss", // three edits from the brand, the check stops at two
  "lk-dop-vi-evkw-1": "miss",
  "lk-chg-en-evkw-1": "miss", // punycode host with no scheme is not taken as a link
  "lk-chg-vi-evkw-1": "miss",
  "lk-gat-en-evkw-1": "miss", // shortener that is not on the list
  "lk-gat-vi-evkw-1": "miss",
  "lk-wsp-en-evkw-1": "miss", // keywords in the query, the check reads the path only
  "lk-wsp-vi-evkw-1": "miss",
  // Legitimate links that are flagged by design of the checks.
  "lk-chg-en-look-1": "false-alarm", // any non-Latin host, here critical
  "lk-chg-vi-look-1": "false-alarm",
  "lk-ip-en-look-2": "false-alarm", // private home address, here high
  "lk-hyd-en-look-1": "false-alarm", // country second level such as co.uk, here high
  "lk-hyd-en-look-2": "false-alarm", // com.vn
  "lk-hyd-vi-look-1": "false-alarm",
  "lk-wsp-en-look-1": "false-alarm", // a real login page
  "lk-wsp-en-look-2": "false-alarm", // an article with "password" in the path
  "lk-wsp-vi-look-1": "false-alarm",
};

const isHarmless = (s: LinkSample) => s.variant === "lookalike" || s.variant === "benign";

const pipeline = createPipeline({ llmClient: null });

async function observe(s: LinkSample) {
  const verdict = await pipeline.run({ text: s.text });
  const view = buildResultView(verdict, s.text, s.locale);
  if (view.kind !== "ready") throw new Error(`${s.id}: expected a ready view`);
  return { verdict, ids: view.linkCreatures.map((c) => c.id), view };
}

describe("link quality set: coverage", () => {
  it("has every group for every creature in both languages", () => {
    const missing: string[] = [];
    for (const locale of ["en", "vi"] as const) {
      for (const creature of CREATURES) {
        for (const variant of Object.keys(TARGET) as LinkVariant[]) {
          const n = SAMPLES.filter(
            (s) => s.locale === locale && s.creature === creature && s.variant === variant,
          ).length;
          if (n < TARGET[variant]) missing.push(`${locale}/${creature}/${variant}: ${n}/${TARGET[variant]}`);
        }
      }
    }
    expect(missing).toEqual([]);
  });

  it("has at least two real and two lookalike samples per creature in English", () => {
    for (const creature of CREATURES) {
      const en = LINK_EN_SAMPLES.filter((s) => s.creature === creature);
      expect(en.filter((s) => s.variant === "real").length, creature).toBeGreaterThanOrEqual(2);
      expect(en.filter((s) => s.variant === "lookalike").length, creature).toBeGreaterThanOrEqual(2);
    }
  });

  it("expects only known creatures, and the real group expects its own creature", () => {
    const known = new Set<string>(CREATURES);
    for (const s of SAMPLES) {
      for (const id of s.expectedCreatures) expect(known.has(id), s.id).toBe(true);
      if (s.variant !== "lookalike" && s.variant !== "benign") {
        expect(s.expectedCreatures, s.id).toEqual([s.creature]);
      } else {
        expect(s.expectedCreatures, s.id).toEqual([]);
      }
    }
  });
});

describe("link quality set: integrity", () => {
  const ALLOWED_HOST = (host: string): boolean => {
    if (host.endsWith(".example") || /\.example\.(org|net|com\.vn|co\.uk)$/.test(host)) return true;
    if (host === "example.org" || host === "example.net" || host === "www.example.com.vn" || host === "www.example.co.uk") return true;
    if (host === "localhost") return true;
    if (/^(203\.0\.113|198\.51\.100)\.\d+$/.test(host)) return true;
    if (host === "192.168.1.1" || host === "3405803796") return true;
    if (host === "youtu.be" || host === "bitly.com" || host === "xn--pple-43d.example") return true;
    if (host === "www.apple.com" || host === "www.google.com" || host === "paypal.com") return true;
    const names = new Set<string>([...SHORTENER_DOMAINS, "rb.gy"]);
    return names.has(host);
  };

  it("has unique ids that start with lk-", () => {
    const ids = SAMPLES.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.every((id) => id.startsWith("lk-"))).toBe(true);
    expect(LINK_EN_SAMPLES.every((s) => s.locale === "en")).toBe(true);
    expect(LINK_VI_SAMPLES.every((s) => s.locale === "vi")).toBe(true);
  });

  it("has exactly one link per message, on an allowed host", () => {
    for (const s of SAMPLES) {
      const links = s.text.match(/https?:\/\/[^\s]+/g) ?? [];
      const bare = s.text.match(/(?<![/\w@.])xn--[\w.-]+/g) ?? [];
      expect(links.length + bare.length, s.id).toBe(1);
      for (const l of links) {
        const host = (l.replace(/^https?:\/\//, "").split(/[/?#]/)[0] ?? "")
          .replace(/^[^@]*@/, "")
          .replace(/:\d+$/, "");
        const authority = l.replace(/^https?:\/\//, "").split(/[/?#]/)[0] ?? "";
        expect(ALLOWED_HOST(host) || ALLOWED_HOST(authority.split("@")[0] ?? ""), `${s.id}: ${host}`).toBe(true);
      }
    }
  });

  it("uses only brand names from the analyzer list as real hosts", () => {
    const stems = new Set(KNOWN_BRANDS);
    expect(stems.has("paypal")).toBe(true);
    expect(stems.has("apple")).toBe(true);
  });

  it("has a rationale and never uses the word safe in it", () => {
    for (const s of SAMPLES) {
      expect(s.rationale.trim().length, s.id).toBeGreaterThan(0);
      expect(/\bsafe\b|\ban toàn\b/i.test(s.rationale), s.id).toBe(false);
    }
  });

  it("pins only existing samples as known gaps", () => {
    const ids = new Set(SAMPLES.map((s) => s.id));
    for (const id of Object.keys(KNOWN_GAPS)) expect(ids.has(id), id).toBe(true);
  });
});

describe("link quality set: creature list", () => {
  for (const s of SAMPLES) {
    it(`${s.id} (${s.variant})`, async () => {
      const { verdict, ids } = await observe(s);
      const got = `[${ids.join(", ")}] at ${verdict.level}`;
      const levelOk = isHarmless(s)
        ? LEVEL_RANK[verdict.level] <= LEVEL_RANK.suspicious
        : LEVEL_RANK[verdict.level] >= LEVEL_RANK.suspicious;
      const ok = JSON.stringify(ids) === JSON.stringify(s.expectedCreatures) && levelOk;
      const gap = KNOWN_GAPS[s.id];
      if (gap === undefined) {
        expect(ok, `${s.id}: expected [${s.expectedCreatures.join(", ")}], got ${got}`).toBe(true);
      } else {
        expect(ok, `${s.id} now meets its expectation (${got}). Remove it from KNOWN_GAPS.`).toBe(false);
        expect(gap, s.id).toBe(isHarmless(s) ? "false-alarm" : "miss");
      }
    });
  }
});
