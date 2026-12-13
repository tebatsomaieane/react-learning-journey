import { describe, expect, it } from "vitest";
import { en, st } from "@/lib/i18n";

describe("dictionaries", () => {
  it("have the same keys", () => {
    expect(Object.keys(st).sort()).toEqual(Object.keys(en).sort());
  });

  it("do not contain empty copy", () => {
    expect(Object.values(en).every((value) => value.trim().length > 0)).toBe(true);
    expect(Object.values(st).every((value) => value.trim().length > 0)).toBe(true);
  });
});
