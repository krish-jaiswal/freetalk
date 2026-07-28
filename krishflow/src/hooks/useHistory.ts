import { useCallback } from "react";
import { invoke } from "@tauri-apps/api/core";
import { useHistoryStore } from "@/store/historyStore";
import type { TranscriptionRecord } from "@/types";

export function useHistory() {
  const { records, setRecords, removeRecord, clearRecords } = useHistoryStore();

  const fetchHistory = useCallback(async (limit = 50, offset = 0) => {
    try {
      const result = await invoke<TranscriptionRecord[]>("get_history", { limit, offset });
      setRecords(result);
      return result;
    } catch (error) {
      console.error("Failed to fetch history:", error);
      return [];
    }
  }, [setRecords]);

  const searchHistory = useCallback(async (query: string) => {
    try {
      const result = await invoke<TranscriptionRecord[]>("search_history", { query });
      setRecords(result);
      return result;
    } catch (error) {
      console.error("Failed to search history:", error);
      return [];
    }
  }, [setRecords]);

  const deleteRecord = useCallback(async (id: string) => {
    try {
      await invoke("delete_history_item", { id });
      removeRecord(id);
    } catch (error) {
      console.error("Failed to delete record:", error);
    }
  }, [removeRecord]);

  const clearAllHistory = useCallback(async () => {
    try {
      await invoke("clear_history");
      clearRecords();
    } catch (error) {
      console.error("Failed to clear history:", error);
    }
  }, [clearRecords]);

  const exportHistory = useCallback(async (format: "json" | "csv" = "json") => {
    try {
      return await invoke<string>("export_history", { format });
    } catch (error) {
      console.error("Failed to export history:", error);
      return "";
    }
  }, []);

  const getRecord = useCallback(async (id: string) => {
    try {
      return await invoke<TranscriptionRecord>("get_history_item", { id });
    } catch (error) {
      console.error("Failed to get record:", error);
      return null;
    }
  }, []);

  return {
    records,
    fetchHistory,
    searchHistory,
    deleteRecord,
    clearAllHistory,
    exportHistory,
    getRecord,
  };
}
