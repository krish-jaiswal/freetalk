import { invoke } from "@tauri-apps/api/core";

export async function pasteText(text: string): Promise<void> {
  await invoke("paste_text", { text });
}

export async function copyToClipboard(text: string): Promise<void> {
  await invoke("copy_to_clipboard", { text });
}

export async function setHotkey(hotkey: string): Promise<void> {
  await invoke("set_hotkey", { hotkey });
}

export async function getHotkey(): Promise<string> {
  return invoke<string>("get_hotkey");
}

export async function cleanupRecordings(): Promise<number> {
  return invoke<number>("cleanup_old_recordings");
}

export async function getStorageStats() {
  return invoke("get_storage_stats");
}
