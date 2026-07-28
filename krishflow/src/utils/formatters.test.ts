import { describe, it, expect } from "vitest";
import { formatTimestamp, formatDuration, formatBytes, truncateText, generateId } from "../utils/formatters";

describe("formatTimestamp", () => {
  it("returns relative time for recent timestamps", () => {
    const now = Date.now();
    const result = formatTimestamp(now - 60000); // 1 minute ago
    expect(result).toContain("minute");
  });

  it("returns absolute date for older timestamps", () => {
    const old = new Date("2024-01-15").getTime();
    const result = formatTimestamp(old);
    expect(result).toContain("2024");
  });
});

describe("formatDuration", () => {
  it("formats seconds only", () => {
    expect(formatDuration(5000)).toBe("5s");
  });

  it("formats minutes and seconds", () => {
    expect(formatDuration(125000)).toBe("2m 5s");
  });
});

describe("formatBytes", () => {
  it("formats zero", () => {
    expect(formatBytes(0)).toBe("0 B");
  });

  it("formats KB", () => {
    expect(formatBytes(2048)).toContain("KB");
  });

  it("formats MB", () => {
    expect(formatBytes(1048576 * 5)).toContain("MB");
  });
});

describe("truncateText", () => {
  it("returns short text as-is", () => {
    expect(truncateText("hello", 10)).toBe("hello");
  });

  it("truncates long text", () => {
    expect(truncateText("hello world this is long", 10)).toContain("...");
  });
});

describe("generateId", () => {
  it("generates unique IDs", () => {
    const id1 = generateId();
    const id2 = generateId();
    expect(id1).not.toBe(id2);
  });
});
