import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { SFX_ATTRIBUTE_KINDS } from "../ui/view/sfx-plan";

// Every `data-sfx` in the components is a plain string from the closed set (REQ-SND-05).

const DIR = resolve(__dirname);

function sources(): string[] {
  return readdirSync(DIR).filter((f) => /\.tsx$/.test(f));
}

describe("data-sfx attributes", () => {
  it("only use values from the closed set, written as plain strings", () => {
    let total = 0;
    for (const f of sources()) {
      const code = readFileSync(join(DIR, f), "utf8");
      for (const m of code.matchAll(/data-sfx=(\S+)/g)) {
        total += 1;
        const value = /^"([a-z]+)"/.exec(m[1]);
        expect(value, `${f}: ${m[0]}`).not.toBeNull();
        expect(SFX_ATTRIBUTE_KINDS as readonly string[], `${f}: ${m[0]}`).toContain(value![1]);
      }
    }
    expect(total).toBeGreaterThan(10);
  });

  it("are set on the controls that open, close, toggle, type and submit", () => {
    const read = (f: string): string => readFileSync(join(DIR, f), "utf8");
    expect(read("HunterButton.tsx")).toContain('data-sfx="bag"');
    expect(read("BestiaryPanel.tsx")).toContain('data-sfx="page"');
    expect(read("JournalSheet.tsx")).toContain('data-sfx="page"');
    expect(read("BagPanel.tsx")).toContain('data-sfx="type"');
    expect(read("BagPanel.tsx")).toContain('data-sfx="submit"');
    expect(read("BagPanel.tsx")).toContain('data-sfx="close"');
    expect(read("BestiaryButton.tsx")).toContain('data-sfx="open"');
    expect(read("BestiaryPanel.tsx")).toContain('data-sfx="close"');
    expect(read("TopControls.tsx")).toContain('data-sfx="language"');
    expect(read("SettingsPanel.tsx")).toContain('data-sfx="language"');
  });
});
