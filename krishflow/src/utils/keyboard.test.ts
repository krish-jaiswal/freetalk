import { describe, it, expect } from "vitest";
import { isValidHotkey, parseHotkey, formatHotkeyDisplay } from "../utils/keyboard";

describe("isValidHotkey", () => {
  it("accepts valid hotkeys", () => {
    expect(isValidHotkey("Ctrl+Shift+R")).toBe(true);
    expect(isValidHotkey("Alt+Space")).toBe(true);
    expect(isValidHotkey("Cmd+K")).toBe(true);
  });

  it("rejects invalid hotkeys", () => {
    expect(isValidHotkey("R")).toBe(false);
    expect(isValidHotkey("")).toBe(false);
    expect(isValidHotkey("Ctrl+")).toBe(false);
  });
});

describe("parseHotkey", () => {
  it("parses modifiers and key", () => {
    const result = parseHotkey("Ctrl+Shift+A");
    expect(result.modifiers).toEqual(["Ctrl", "Shift"]);
    expect(result.key).toBe("A");
  });

  it("parses single modifier", () => {
    const result = parseHotkey("Alt+Tab");
    expect(result.modifiers).toEqual(["Alt"]);
    expect(result.key).toBe("Tab");
  });
});

describe("formatHotkeyDisplay", () => {
  it("converts modifier names to symbols", () => {
    const result = formatHotkeyDisplay("Ctrl+C");
    expect(result).toContain("+");
  });
});
