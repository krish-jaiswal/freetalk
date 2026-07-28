import { useState } from "react";
import { Plus, Trash2, Copy, Check } from "lucide-react";
import { Button } from "@/components/common/Button";
import { Input } from "@/components/common/Input";
import { Modal } from "@/components/common/Modal";
import { generateId } from "@/utils/formatters";

interface PromptTemplate {
  id: string;
  name: string;
  prompt: string;
  category: string;
}

const defaultPrompts: PromptTemplate[] = [
  {
    id: "1",
    name: "Clean up grammar",
    prompt: "Fix grammar, spelling, and punctuation in the following text. Keep the tone and style:\n\n{{text}}",
    category: "cleanup",
  },
  {
    id: "2",
    name: "Professional email",
    prompt: "Rewrite the following text as a professional email:\n\n{{text}}",
    category: "format",
  },
  {
    id: "3",
    name: "Meeting notes",
    prompt: "Format the following transcript as meeting notes with bullet points:\n\n{{text}}",
    category: "format",
  },
  {
    id: "4",
    name: "Summarize",
    prompt: "Summarize the following text in 3-5 bullet points:\n\n{{text}}",
    category: "summary",
  },
  {
    id: "5",
    name: "Code comment",
    prompt: "Write a helpful code comment describing what this does:\n\n{{text}}",
    category: "code",
  },
];

export function Prompts() {
  const [prompts, setPrompts] = useState<PromptTemplate[]>(defaultPrompts);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPrompt, setEditingPrompt] = useState<PromptTemplate | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleSave = (prompt: PromptTemplate) => {
    if (editingPrompt) {
      setPrompts((prev) => prev.map((p) => (p.id === prompt.id ? prompt : p)));
    } else {
      setPrompts((prev) => [...prev, { ...prompt, id: generateId() }]);
    }
    setIsModalOpen(false);
    setEditingPrompt(null);
  };

  const handleDelete = (id: string) => {
    setPrompts((prev) => prev.filter((p) => p.id !== id));
  };

  const handleCopy = (prompt: string) => {
    navigator.clipboard.writeText(prompt);
    setCopiedId(prompt);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const categories = [
    { value: "cleanup", label: "Text Cleanup" },
    { value: "format", label: "Formatting" },
    { value: "summary", label: "Summarization" },
    { value: "code", label: "Code" },
    { value: "custom", label: "Custom" },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">Prompt Templates</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Create reusable AI prompts for text cleanup and formatting
          </p>
        </div>
        <Button onClick={() => { setEditingPrompt(null); setIsModalOpen(true); }}>
          <Plus className="w-4 h-4 mr-1" />
          New Template
        </Button>
      </div>

      <div className="grid gap-4">
        {prompts.map((prompt) => (
          <div key={prompt.id} className="card p-4">
            <div className="flex items-start justify-between mb-2">
              <div>
                <h3 className="font-medium text-gray-900 dark:text-gray-100">{prompt.name}</h3>
                <span className="text-xs text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-950 px-2 py-0.5 rounded">
                  {categories.find((c) => c.value === prompt.category)?.label || prompt.category}
                </span>
              </div>
              <div className="flex gap-1">
                <button
                  onClick={() => handleCopy(prompt.prompt)}
                  className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  {copiedId === prompt.prompt ? (
                    <Check className="w-4 h-4 text-green-500" />
                  ) : (
                    <Copy className="w-4 h-4 text-gray-400" />
                  )}
                </button>
                <button
                  onClick={() => handleDelete(prompt.id)}
                  className="p-1.5 rounded hover:bg-red-50 dark:hover:bg-red-950"
                >
                  <Trash2 className="w-4 h-4 text-red-400" />
                </button>
              </div>
            </div>
            <pre className="text-xs text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-900 p-3 rounded-lg overflow-x-auto whitespace-pre-wrap">
              {prompt.prompt}
            </pre>
          </div>
        ))}
      </div>

      <PromptModal
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setEditingPrompt(null); }}
        onSave={handleSave}
        prompt={editingPrompt}
      />
    </div>
  );
}

function PromptModal({
  isOpen,
  onClose,
  onSave,
  prompt,
}: {
  isOpen: boolean;
  onClose: () => void;
  onSave: (prompt: PromptTemplate) => void;
  prompt: PromptTemplate | null;
}) {
  const [name, setName] = useState(prompt?.name || "");
  const [text, setText] = useState(prompt?.prompt || "");
  const [category, setCategory] = useState(prompt?.category || "custom");

  const handleSubmit = () => {
    if (!name.trim() || !text.trim()) return;
    onSave({
      id: prompt?.id || "",
      name: name.trim(),
      prompt: text.trim(),
      category,
    });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={prompt ? "Edit Template" : "New Template"}>
      <div className="space-y-4">
        <Input label="Name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Template name" />
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="input-field"
          >
            <option value="cleanup">Text Cleanup</option>
            <option value="format">Formatting</option>
            <option value="summary">Summarization</option>
            <option value="code">Code</option>
            <option value="custom">Custom</option>
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Prompt</label>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={6}
            className="input-field resize-none"
            placeholder="Write your prompt template. Use {{text}} as placeholder for transcribed text."
          />
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSubmit}>Save</Button>
        </div>
      </div>
    </Modal>
  );
}
