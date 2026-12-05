"use client";

import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import ConversationRow from "@/components/app/ConversationRow";
import { Conversation } from "@/lib/types";
import { deleteConversation, getConversations, toggleFavorite } from "@/lib/chat";

export default function FavoritesPage() {
  const [conversations, setConversations] = useState<Conversation[]>([]);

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

  const favorites = conversations.filter((c) => c.favorite);

  return (
    <div className="mx-auto max-w-4xl px-6 py-10 sm:px-10">
      <h1 className="font-display text-2xl font-semibold tracking-tight text-[#33202C] sm:text-3xl">
        Favorites
      </h1>
      <p className="mt-1 text-sm text-[#887581]">
        Conversations you&apos;ve pinned for quick access.
      </p>

      <div className="mt-6 rounded-2xl border border-[#E8D8DB] bg-[#FAF2F2] p-3 shadow-2xs">
        {favorites.length === 0 ? (
          <div className="flex flex-col items-center gap-3 px-4 py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F0D7DC] text-[#834760]">
              <Star size={20} className="fill-[#834760]" />
            </div>
            <p className="max-w-xs text-sm text-[#887581]">
              Star a conversation from history or the chat window to pin it
              here.
            </p>
          </div>
        ) : (
          favorites.map((c) => (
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
