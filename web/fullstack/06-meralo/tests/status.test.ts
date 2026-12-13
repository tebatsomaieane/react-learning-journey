import { describe, expect, it } from "vitest";
import { addDays, effectiveStatus, formatDate, toDateInput } from "@/lib/status";

describe("toDateInput", () => {
  it("formats a local date as YYYY-MM-DD", () => {
    expect(toDateInput(new Date(2026, 0, 5))).toBe("2026-01-05");
    expect(toDateInput(new Date(2026, 11, 31))).toBe("2026-12-31");
  });
});

describe("addDays", () => {
  it("adds days across month and year boundaries", () => {
    expect(addDays("2026-01-30", 3)).toBe("2026-02-02");
    expect(addDays("2026-12-30", 3)).toBe("2027-01-02");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
  });
});

describe("formatDate", () => {
  it("formats dates for display", () => {
    expect(formatDate("2026-07-14")).toBe("14 Jul 2026");
    expect(formatDate("")).toBe("");
  });
});

describe("effectiveStatus", () => {
  it("expires draft and sent quotations after the validity date", () => {
    expect(effectiveStatus("sent", "2026-01-01", "2026-01-02")).toBe("expired");
    expect(effectiveStatus("draft", "2026-01-01", "2026-01-02")).toBe("expired");
  });

  it("keeps open quotations open on the validity date", () => {
    expect(effectiveStatus("sent", "2026-01-02", "2026-01-02")).toBe("sent");
  });

  it("does not override accepted or rejected quotations", () => {
    expect(effectiveStatus("accepted", "2026-01-01", "2026-02-01")).toBe("accepted");
    expect(effectiveStatus("rejected", "2026-01-01", "2026-02-01")).toBe("rejected");
  });
});
