"use client";

import Link from "next/link";
import { Edit3, MessageSquare, Star, Trash2 } from "lucide-react";
import clsx from "clsx";
import { Conversation } from "@/lib/types";

function formatDate(ts: number) {
  const date = new Date(ts);
  const now = new Date();
  const sameDay = date.toDateString() === now.toDateString();
  if (sameDay) {
    const diffHours = Math.round((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    if (diffHours < 1) return "Just now";
    if (diffHours < 24) return `${diffHours}h ago`;
  }
  const diffDays = Math.round((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays <= 7) return `${Math.max(1, diffDays)}d ago`;

  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export default function ConversationRow({
  conversation,
  isActive = false,
  onToggleFavorite,
  onRename,
  onDelete,
}: {
  conversation: Conversation;
  isActive?: boolean;
  onToggleFavorite?: (id: string) => void;
  onRename?: (conversation: Conversation) => void;
  onDelete?: (id: string) => void;
}) {
  return (
    <div
      className={clsx(
        "group flex items-center gap-3 rounded-xl px-3.5 py-3 transition-all",
        isActive
          ? "bg-[#F0D7DC] font-medium text-[#33202C] shadow-xs"
          : "text-[#33202C] hover:bg-[#F4ECEB]"
      )}
    >
      <div
        className={clsx(
          "flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors",
          isActive
            ? "bg-[#834760] text-white"
            : "bg-[#F4ECEB] text-[#887581] group-hover:bg-[#E8D8DB]"
        )}
      >
        <MessageSquare size={15} />
      </div>

      <Link href={`/chat?id=${conversation.id}`} className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-[#33202C]">
          {conversation.title}
        </p>
      </Link>

      <span
        className={clsx(
          "shrink-0 text-xs",
          isActive ? "text-[#6E4256] font-medium" : "text-[#887581]"
        )}
      >
        {formatDate(conversation.updatedAt)}
      </span>

      <div className="flex shrink-0 items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
        {onRename && (
          <button
            onClick={(e) => {
              e.preventDefault();
              onRename(conversation);
            }}
            className="rounded-md p-1.5 text-[#887581] hover:bg-[#E8D8DB] hover:text-[#834760]"
            aria-label="Rename conversation"
            title="Rename"
          >
            <Edit3 size={14} />
          </button>
        )}
        {onToggleFavorite && (
          <button
            onClick={(e) => {
              e.preventDefault();
              onToggleFavorite(conversation.id);
            }}
            className="rounded-md p-1.5 text-[#887581] hover:bg-[#E8D8DB] hover:text-[#834760]"
            aria-label={conversation.favorite ? "Remove from favorites" : "Add to favorites"}
            title={conversation.favorite ? "Unpin" : "Pin to favorites"}
          >
            <Star
              size={14}
              className={clsx(conversation.favorite && "fill-[#834760] text-[#834760]")}
            />
          </button>
        )}
        {onDelete && (
          <button
            onClick={(e) => {
              e.preventDefault();
              onDelete(conversation.id);
            }}
            className="rounded-md p-1.5 text-[#887581] hover:bg-[#E8D8DB] hover:text-[#834760]"
            aria-label="Delete conversation"
            title="Delete"
          >
            <Trash2 size={14} />
          </button>
        )}
      </div>
    </div>
  );
}
