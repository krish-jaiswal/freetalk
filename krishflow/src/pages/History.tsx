import { useEffect, useState } from "react";
import { Search, Trash2, Download, Copy } from "lucide-react";
import { Input } from "@/components/common/Input";
import { Button } from "@/components/common/Button";
import { useHistory } from "@/hooks/useHistory";
import { useAppStore } from "@/store/appStore";
import { copyToClipboard } from "@/services/api";
import { formatTimestamp, formatDuration, truncateText } from "@/utils/formatters";
import type { TranscriptionRecord } from "@/types";

export function History() {
  const { records, fetchHistory, searchHistory, deleteRecord, clearAllHistory, exportHistory } =
    useHistory();
  const [searchQuery, setSearchQuery] = useState("");
  const [selected, setSelected] = useState<TranscriptionRecord | null>(null);
  const showToast = useAppStore((s) => s.showToast);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const handleSearch = async () => {
    if (searchQuery.trim()) {
      await searchHistory(searchQuery);
    } else {
      await fetchHistory();
    }
  };

  const handleCopy = async (text: string) => {
    await copyToClipboard(text);
    showToast("Copied to clipboard", "success");
  };

  const handleExport = async () => {
    const data = await exportHistory("json");
    if (data) {
      await copyToClipboard(data);
      showToast("History exported to clipboard as JSON", "success");
    }
  };

  const handleDelete = async (id: string) => {
    await deleteRecord(id);
    if (selected?.id === id) setSelected(null);
    showToast("Record deleted", "info");
  };

  return (
    <div className="flex gap-6 h-[calc(100vh-120px)]">
      <div className="w-80 flex flex-col gap-3 shrink-0">
        <div className="flex gap-2">
          <Input
            placeholder="Search history..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          />
          <Button variant="secondary" size="sm" onClick={handleSearch}>
            <Search className="w-4 h-4" />
          </Button>
        </div>

        <div className="flex gap-2">
          <Button variant="secondary" size="sm" className="flex-1" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" />
            Export
          </Button>
          <Button variant="danger" size="sm" className="flex-1" onClick={clearAllHistory}>
            <Trash2 className="w-4 h-4 mr-1" />
            Clear
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto space-y-1">
          {records.length === 0 ? (
            <p className="text-sm text-gray-400 dark:text-gray-500 text-center py-8">
              No transcriptions yet
            </p>
          ) : (
            records.map((record) => (
              <button
                key={record.id}
                onClick={() => setSelected(record)}
                className={`w-full text-left p-3 rounded-lg transition-colors ${
                  selected?.id === record.id
                    ? "bg-brand-50 dark:bg-brand-950"
                    : "hover:bg-gray-50 dark:hover:bg-gray-800"
                }`}
              >
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100 line-clamp-2">
                  {truncateText(record.text, 60)}
                </p>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                  {formatTimestamp(record.timestamp)}
                </p>
              </button>
            ))
          )}
        </div>
      </div>

      <div className="flex-1 card p-6 overflow-y-auto">
        {selected ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-400 dark:text-gray-500">
                  {formatTimestamp(selected.timestamp)} - {selected.engine} - {selected.model}
                </p>
                {selected.application && (
                  <p className="text-xs text-gray-400 dark:text-gray-500">
                    App: {selected.application}
                  </p>
                )}
              </div>
              <div className="flex gap-1">
                <button
                  onClick={() => handleCopy(selected.text)}
                  className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <Copy className="w-4 h-4 text-gray-500" />
                </button>
                <button
                  onClick={() => handleDelete(selected.id)}
                  className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-950"
                >
                  <Trash2 className="w-4 h-4 text-red-500" />
                </button>
              </div>
            </div>

            <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
              <p className="text-gray-900 dark:text-gray-100 whitespace-pre-wrap leading-relaxed">
                {selected.text}
              </p>
            </div>

            {selected.raw_text && selected.raw_text !== selected.text && (
              <div>
                <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Raw transcription:</p>
                <p className="text-sm text-gray-600 dark:text-gray-500 bg-gray-50 dark:bg-gray-900 p-3 rounded-lg">
                  {selected.raw_text}
                </p>
              </div>
            )}

            <div className="flex gap-2 text-xs text-gray-400 dark:text-gray-500">
              <span>Duration: {formatDuration(selected.duration_ms)}</span>
              <span>Language: {selected.language}</span>
              {selected.tags.length > 0 && (
                <span>Tags: {selected.tags.join(", ")}</span>
              )}
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center h-full">
            <p className="text-gray-400 dark:text-gray-500">Select a transcription to view</p>
          </div>
        )}
      </div>
    </div>
  );
}
