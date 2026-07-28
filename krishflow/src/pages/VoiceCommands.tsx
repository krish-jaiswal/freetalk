import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/common/Button";
import { Input } from "@/components/common/Input";
import { generateId } from "@/utils/formatters";

interface VoiceCommand {
  id: string;
  phrase: string;
  action: string;
  description: string;
  enabled: boolean;
}

const defaultCommands: VoiceCommand[] = [
  { id: "1", phrase: "new line", action: "newline", description: "Insert a new line", enabled: true },
  { id: "2", phrase: "new paragraph", action: "newparagraph", description: "Insert a new paragraph", enabled: true },
  { id: "3", phrase: "delete that", action: "delete", description: "Delete last transcribed text", enabled: true },
  { id: "4", phrase: "select all", action: "selectall", description: "Select all text", enabled: true },
  { id: "5", phrase: "undo that", action: "undo", description: "Undo last action", enabled: true },
  { id: "6", phrase: "capitalize that", action: "capitalize", description: "Capitalize last word", enabled: false },
  { id: "7", phrase: "uppercase that", action: "uppercase", description: "Make last phrase uppercase", enabled: false },
  { id: "8", phrase: "lowercase that", action: "lowercase", description: "Make last phrase lowercase", enabled: false },
  { id: "9", phrase: "scratch that", action: "scratch", description: "Delete last sentence", enabled: true },
  { id: "10", phrase: "stop recording", action: "stop", description: "Stop recording immediately", enabled: true },
];

const actionLabels: Record<string, string> = {
  newline: "New line",
  newparagraph: "New paragraph",
  delete: "Delete last text",
  selectall: "Select all",
  undo: "Undo",
  capitalize: "Capitalize",
  uppercase: "Uppercase",
  lowercase: "Lowercase",
  scratch: "Delete sentence",
  stop: "Stop recording",
};

export function VoiceCommands() {
  const [commands, setCommands] = useState<VoiceCommand[]>(defaultCommands);
  const [newPhrase, setNewPhrase] = useState("");
  const [newAction, setNewAction] = useState("");
  const [newDescription, setNewDescription] = useState("");

  const toggleCommand = (id: string) => {
    setCommands((prev) =>
      prev.map((c) => (c.id === id ? { ...c, enabled: !c.enabled } : c))
    );
  };

  const deleteCommand = (id: string) => {
    setCommands((prev) => prev.filter((c) => c.id !== id));
  };

  const addCommand = () => {
    if (!newPhrase.trim() || !newAction.trim()) return;
    setCommands((prev) => [
      ...prev,
      {
        id: generateId(),
        phrase: newPhrase.trim().toLowerCase(),
        action: newAction.trim().toLowerCase(),
        description: newDescription.trim(),
        enabled: true,
      },
    ]);
    setNewPhrase("");
    setNewAction("");
    setNewDescription("");
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">Voice Commands</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Configure spoken commands that trigger actions during dictation
        </p>
      </div>

      <div className="card p-4">
        <div className="grid grid-cols-12 gap-3 mb-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase px-2">
          <span className="col-span-1">On</span>
          <span className="col-span-3">Phrase</span>
          <span className="col-span-3">Action</span>
          <span className="col-span-4">Description</span>
          <span className="col-span-1"></span>
        </div>

        <div className="space-y-1">
          {commands.map((cmd) => (
            <div
              key={cmd.id}
              className="grid grid-cols-12 gap-3 items-center px-2 py-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800"
            >
              <div className="col-span-1">
                <input
                  type="checkbox"
                  checked={cmd.enabled}
                  onChange={() => toggleCommand(cmd.id)}
                  className="w-4 h-4 rounded border-gray-300 text-brand-600 focus:ring-brand-500"
                />
              </div>
              <span className="col-span-3 text-sm font-mono text-gray-900 dark:text-gray-100">
                &ldquo;{cmd.phrase}&rdquo;
              </span>
              <span className="col-span-3 text-sm text-gray-600 dark:text-gray-400">
                {actionLabels[cmd.action] || cmd.action}
              </span>
              <span className="col-span-4 text-sm text-gray-500 dark:text-gray-500">
                {cmd.description}
              </span>
              <div className="col-span-1 flex justify-end">
                <button
                  onClick={() => deleteCommand(cmd.id)}
                  className="p-1 rounded hover:bg-red-50 dark:hover:bg-red-950"
                >
                  <Trash2 className="w-3.5 h-3.5 text-red-400" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card p-4">
        <h3 className="font-medium text-gray-900 dark:text-gray-100 mb-3">Add New Command</h3>
        <div className="grid grid-cols-3 gap-3 mb-3">
          <Input placeholder="e.g. new line" value={newPhrase} onChange={(e) => setNewPhrase(e.target.value)} label="Phrase" />
          <Input placeholder="e.g. newline" value={newAction} onChange={(e) => setNewAction(e.target.value)} label="Action" />
          <Input placeholder="Description" value={newDescription} onChange={(e) => setNewDescription(e.target.value)} label="Description" />
        </div>
        <Button onClick={addCommand} disabled={!newPhrase.trim() || !newAction.trim()}>
          <Plus className="w-4 h-4 mr-1" />
          Add Command
        </Button>
      </div>
    </div>
  );
}
