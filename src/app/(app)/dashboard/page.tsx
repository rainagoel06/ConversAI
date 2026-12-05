"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { MessageSquare, Sparkles, Star, Clock, ArrowRight } from "lucide-react";
import StatBox from "@/components/app/StatBox";
import ConversationRow from "@/components/app/ConversationRow";
import Button from "@/components/ui/Button";
import MountainBanner from "@/components/ui/MountainBanner";
import { AuthUser, Conversation } from "@/lib/types";
import { getSession } from "@/lib/auth";
import {
  SUGGESTED_PROMPTS,
  createConversation,
  getConversations,
  makeMessage,
  titleFromMessage,
  toggleFavorite,
  upsertConversation,
} from "@/lib/chat";

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);

  useEffect(() => {
    function syncData() {
      setUser(getSession());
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

  function startWithPrompt(prompt: string) {
    const conversation = createConversation();
    conversation.title = titleFromMessage(prompt);
    conversation.messages = [makeMessage("user", prompt)];
    upsertConversation(conversation);
    router.push(`/chat?id=${conversation.id}&auto=1`);
  }

  const totalMessages = conversations.reduce(
    (sum, c) => sum + c.messages.length,
    0
  );
  const favoriteCount = conversations.filter((c) => c.favorite).length;
  const firstName = user?.name?.split(" ")[0] ?? "there";

  return (
    <div className="mx-auto max-w-5xl px-6 py-8 sm:px-10">
      {/* Top Banner Card */}
      <div className="relative overflow-hidden rounded-3xl bg-[#3B2232] text-white p-6 sm:p-8 shadow-md">
        <div className="relative z-10 max-w-xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#5A374C] px-3 py-1 text-xs font-medium text-[#F0D7DC]">
            <Sparkles size={13} />
            ConversAI Workspace
          </span>
          <h1 className="mt-3 font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Welcome back, {firstName}.
          </h1>
          <p className="mt-2 text-sm text-[#D8C2C9] leading-relaxed">
            Here&apos;s your conversational overview. Start a new thread or dive into recent ideas.
          </p>
          <div className="mt-5 flex items-center gap-3">
            <Button
              onClick={() => router.push("/chat")}
              className="bg-[#834760] text-white hover:bg-[#6F3A50]"
            >
              Start New Chat
              <ArrowRight size={16} />
            </Button>
          </div>
        </div>
        <div className="absolute right-0 top-0 hidden h-full w-1/3 opacity-20 sm:block pointer-events-none">
          <MountainBanner className="h-full w-full" />
        </div>
      </div>

      {/* Stats Grid */}
      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatBox
          icon={MessageSquare}
          label="Conversations"
          value={String(conversations.length)}
          hint="Total threads started"
        />
        <StatBox
          icon={Sparkles}
          label="Messages exchanged"
          value={String(totalMessages)}
          hint="Across all conversations"
        />
        <StatBox
          icon={Star}
          label="Favorites"
          value={String(favoriteCount)}
          hint="Pinned for quick access"
        />
        <StatBox
          icon={Clock}
          label="Last active"
          value={
            conversations[0]
              ? new Date(conversations[0].updatedAt).toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                })
              : "—"
          }
          hint="Most recent session"
        />
      </div>

      {/* Recent & Prompts Grid */}
      <div className="mt-8 grid gap-8 lg:grid-cols-[1.3fr_1fr]">
        <div className="rounded-2xl border border-[#E8D8DB] bg-[#FAF2F2] shadow-2xs">
          <div className="flex items-center justify-between border-b border-[#E8D8DB] px-6 py-4">
            <h2 className="font-display text-base font-semibold text-[#33202C]">
              Recent conversations
            </h2>
            <a href="/history" className="text-xs font-semibold text-[#834760] hover:underline">
              View all
            </a>
          </div>
          <div className="p-3">
            {conversations.length === 0 ? (
              <div className="px-4 py-10 text-center">
                <p className="text-sm text-[#887581]">
                  No conversations yet — click New chat to get started.
                </p>
              </div>
            ) : (
              conversations
                .slice(0, 3)
                .map((c) => (
                  <ConversationRow
                    key={c.id}
                    conversation={c}
                    onToggleFavorite={handleFavorite}
                  />
                ))
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-[#E8D8DB] bg-[#FAF2F2] p-6 shadow-2xs">
          <h2 className="font-display text-base font-semibold text-[#33202C]">
            Quick prompts
          </h2>
          <p className="mt-1 text-xs text-[#887581]">
            Jump straight into a common task.
          </p>
          <div className="mt-4 flex flex-col gap-2.5">
            {SUGGESTED_PROMPTS.slice(0, 5).map((prompt) => (
              <button
                key={prompt}
                onClick={() => startWithPrompt(prompt)}
                className="rounded-xl border border-[#ECDCDD] bg-white px-4 py-3 text-left text-xs font-medium text-[#33202C] shadow-2xs transition-all hover:bg-[#F0D7DC] hover:border-[#834760]/30 hover:shadow-xs active:scale-[0.99]"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
