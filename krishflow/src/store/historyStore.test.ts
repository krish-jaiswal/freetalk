import { describe, it, expect, beforeEach } from "vitest";
import { useHistoryStore } from "../store/historyStore";

describe("useHistoryStore", () => {
  beforeEach(() => {
    useHistoryStore.setState({
      records: [],
      searchQuery: "",
      isSearching: false,
      selectedId: null,
    });
  });

  it("adds a record to the beginning", () => {
    const record = {
      id: "test-1",
      text: "Hello world",
      raw_text: null,
      timestamp: Date.now(),
      duration_ms: 3000,
      engine: "offline" as const,
      model: "base.en",
      language: "en",
      application: null,
      tags: [],
      is_favorite: false,
    };

    useHistoryStore.getState().addRecord(record);
    const records = useHistoryStore.getState().records;
    expect(records.length).toBe(1);
    expect(records[0].text).toBe("Hello world");
  });

  it("removes a record by id", () => {
    const record = {
      id: "test-1",
      text: "Hello",
      raw_text: null,
      timestamp: Date.now(),
      duration_ms: 2000,
      engine: "offline" as const,
      model: "base.en",
      language: "en",
      application: null,
      tags: [],
      is_favorite: false,
    };

    useHistoryStore.getState().addRecord(record);
    useHistoryStore.getState().removeRecord("test-1");
    expect(useHistoryStore.getState().records.length).toBe(0);
  });

  it("sets search query", () => {
    useHistoryStore.getState().setSearchQuery("test");
    expect(useHistoryStore.getState().searchQuery).toBe("test");
    expect(useHistoryStore.getState().isSearching).toBe(true);
  });

  it("clears all records", () => {
    const record = {
      id: "test-1",
      text: "Hello",
      raw_text: null,
      timestamp: Date.now(),
      duration_ms: 2000,
      engine: "offline" as const,
      model: "base.en",
      language: "en",
      application: null,
      tags: [],
      is_favorite: false,
    };

    useHistoryStore.getState().addRecord(record);
    useHistoryStore.getState().clearRecords();
    expect(useHistoryStore.getState().records.length).toBe(0);
  });
});
