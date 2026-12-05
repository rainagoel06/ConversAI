"use client";

import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import ConversationRow from "@/components/app/ConversationRow";
import { Conversation } from "@/lib/types";
import { deleteConversation, getConversations, toggleFavorite } from "@/lib/chat";

export default function HistoryPage() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [query, setQuery] = useState("");

  useEffect(() => {
    function syncData() {
      setConversations(getConversations());
    }

    syncData();

    window.addEventListener("conversai_auth_change", syncData);
    window.addEventListener("storage", syncData);
    return () => {
      window.removeEventListener("conversai_auth_change", syncData);
      window.removeEventListener("storage", syncData);
    };
  }, []);

  function handleFavorite(id: string) {
    toggleFavorite(id);
    setConversations(getConversations());
  }

  function handleDelete(id: string) {
    deleteConversation(id);
    setConversations(getConversations());
  }

  const filtered = conversations.filter((c) =>
    c.title.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="mx-auto max-w-4xl px-6 py-10 sm:px-10">
      <h1 className="font-display text-2xl font-semibold tracking-tight text-[#33202C] sm:text-3xl">
        Chat history
      </h1>
      <p className="mt-1 text-sm text-[#887581]">
        Every conversation you&apos;ve started, most recent first.
      </p>

      <div className="mt-6 flex items-center gap-2.5 rounded-xl border border-[#E8D8DB] bg-[#FAF2F2] px-4 py-2.5 shadow-2xs">
        <Search size={16} className="text-[#887581]" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search conversations..."
          className="w-full bg-transparent text-sm text-[#33202C] placeholder:text-[#887581]/60 focus:outline-none"
        />
      </div>

      <div className="mt-6 rounded-2xl border border-[#E8D8DB] bg-[#FAF2F2] p-3 shadow-2xs">
        {filtered.length === 0 ? (
          <div className="px-4 py-14 text-center">
            <p className="text-sm text-[#887581]">
              {conversations.length === 0
                ? "No conversations yet. Start one from the sidebar."
                : "No conversations match your search."}
            </p>
          </div>
        ) : (
          filtered.map((c) => (
            <ConversationRow
              key={c.id}
              conversation={c}
              onToggleFavorite={handleFavorite}
              onDelete={handleDelete}
            />
          ))
        )}
      </div>
    </div>
  );
}
