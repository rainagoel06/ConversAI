"use client";

import { useEffect, useState } from "react";
import { Edit3, X } from "lucide-react";
import Button from "@/components/ui/Button";

export default function RenameModal({
  isOpen,
  initialTitle,
  onClose,
  onSave,
}: {
  isOpen: boolean;
  initialTitle: string;
  onClose: () => void;
  onSave: (newTitle: string) => void;
}) {
  const [title, setTitle] = useState(initialTitle);

  useEffect(() => {
    setTitle(initialTitle);
  }, [initialTitle, isOpen]);

  if (!isOpen) return null;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (title.trim()) {
      onSave(title.trim());
      onClose();
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#3B2232]/80 backdrop-blur-sm p-4 animate-fade-in">
      <div className="relative w-full max-w-md rounded-3xl border border-[#E8D8DB] bg-[#FAF2F2] p-5 shadow-xl">
        <div className="flex items-center justify-between border-b border-[#E8D8DB] pb-3 mb-4">
          <div className="flex items-center gap-2 text-[#33202C]">
            <Edit3 size={18} className="text-[#834760]" />
            <h3 className="font-display text-base font-semibold">Rename Conversation</h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#887581] hover:bg-[#E8D8DB] hover:text-[#33202C]"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-medium text-[#887581] mb-1.5 block">
              Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Conversation title"
              autoFocus
              className="w-full rounded-xl border border-[#E8D8DB] bg-white px-4 py-2.5 text-sm text-[#33202C] focus:outline-none focus:ring-2 focus:ring-[#834760]/40 focus:border-[#834760]"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <Button variant="outline" type="button" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={!title.trim()}>
              Save Title
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
