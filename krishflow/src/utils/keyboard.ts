export function formatHotkeyDisplay(hotkey: string): string {
  return hotkey
    .replace(/Ctrl/g, "\u2303")
    .replace(/Shift/g, "\u21E7")
    .replace(/Alt/g, "\u2325")
    .replace(/Cmd/g, "\u2318")
    .replace(/Meta/g, "\u2318")
    .replace(/\+/g, " + ");
}

export function parseHotkey(hotkey: string): {
  modifiers: string[];
  key: string;
} {
  const parts = hotkey.split("+");
  const key = parts.pop() || "";
  const modifiers = parts;
  return { modifiers, key };
}

export function isValidHotkey(hotkey: string): boolean {
  const pattern = /^(Ctrl|Alt|Shift|Cmd|Meta|Super)(\+(Ctrl|Alt|Shift|Cmd|Meta|Super))*\+[A-Za-z0-9]+$/;
  return pattern.test(hotkey) && hotkey.split("+").length >= 2;
}
