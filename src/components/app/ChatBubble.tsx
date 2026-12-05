"use client";

import { useState } from "react";
import clsx from "clsx";
import { Check, Copy, FileText, RefreshCw, User, Volume2, VolumeX } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import Logo from "@/components/ui/Logo";
import { Message } from "@/lib/types";

function formatTime(ts: number) {
  return new Date(ts).toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function ChatBubble({
  message,
  onRegenerate,
}: {
  message: Message;
  onRegenerate?: () => void;
}) {
  const isUser = message.role === "user";
  const [copied, setCopied] = useState(false);
  const [isPlayingVoice, setIsPlayingVoice] = useState(false);

  function handleCopy() {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleToggleSpeech() {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

    if (isPlayingVoice) {
      window.speechSynthesis.cancel();
      setIsPlayingVoice(false);
    } else {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(message.content);
      utterance.rate = 1.0;
      utterance.onend = () => setIsPlayingVoice(false);
      utterance.onerror = () => setIsPlayingVoice(false);
      setIsPlayingVoice(true);
      window.speechSynthesis.speak(utterance);
    }
  }

  return (
    <div
      className={clsx(
        "group flex animate-fade-in gap-3",
        isUser ? "flex-row-reverse" : "flex-row"
      )}
    >
      {/* Avatar */}
      <div className="shrink-0 pt-0.5">
        {isUser ? (
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#523145] text-white shadow-sm">
            <User size={16} />
          </div>
        ) : (
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#3B2232] text-white shadow-sm">
            <Logo markOnly variant="light" className="scale-75" />
          </div>
        )}
      </div>

      {/* Bubble Content */}
      <div className={clsx("flex max-w-[88%] flex-col sm:max-w-[82%]", isUser ? "items-end" : "items-start")}>
        {/* Render Attachments if any */}
        {message.attachments && message.attachments.length > 0 && (
          <div className={clsx("flex flex-wrap gap-2 mb-2", isUser ? "justify-end" : "justify-start")}>
            {message.attachments.map((att) => (
              <div key={att.id} className="overflow-hidden rounded-xl border border-[#ECDCDD] bg-white shadow-2xs">
                {att.type === "image" ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={att.data}
                    alt={att.name || "Attachment"}
                    className="max-h-48 max-w-full object-cover rounded-xl"
                  />
                ) : (
                  <div className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-[#33202C]">
                    <FileText size={16} className="text-[#834760]" />
                    <span className="truncate max-w-[160px]">{att.name}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Message Bubble */}
        <div
          className={clsx(
            "break-words rounded-2xl px-5 py-3.5 text-[14.5px] leading-relaxed shadow-sm transition-all w-full",
            isUser
              ? "rounded-tr-sm bg-[#834760] text-white whitespace-pre-wrap"
              : "rounded-tl-sm border border-[#ECDCDD] bg-[#F6EAEB] text-[#33202C]"
          )}
        >
          {isUser ? (
            message.content
          ) : (
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                h1: ({ children }) => (
                  <h1 className="text-base font-bold text-[#33202C] mt-3 mb-2 font-display">{children}</h1>
                ),
                h2: ({ children }) => (
                  <h2 className="text-[15px] font-semibold text-[#33202C] mt-2.5 mb-1.5 font-display">
                    {children}
                  </h2>
                ),
                h3: ({ children }) => (
                  <h3 className="text-sm font-semibold text-[#834760] mt-2 mb-1">{children}</h3>
                ),
                p: ({ children }) => <p className="mb-2.5 last:mb-0 leading-relaxed text-[#33202C]">{children}</p>,
                ul: ({ children }) => (
                  <ul className="my-2 ml-4 list-disc space-y-1 text-[#33202C]">{children}</ul>
                ),
                ol: ({ children }) => (
                  <ol className="my-2 ml-4 list-decimal space-y-1 text-[#33202C]">{children}</ol>
                ),
                li: ({ children }) => <li className="leading-relaxed pl-1">{children}</li>,
                strong: ({ children }) => (
                  <strong className="font-semibold text-[#33202C]">{children}</strong>
                ),
                blockquote: ({ children }) => (
                  <blockquote className="my-2.5 border-l-3 border-[#834760] bg-white/70 py-2 pl-3.5 pr-3 text-xs italic text-[#523145] rounded-r-xl shadow-2xs">
                    {children}
                  </blockquote>
                ),
                table: ({ children }) => (
                  <div className="my-3 overflow-x-auto rounded-xl border border-[#ECDCDD] bg-white shadow-2xs">
                    <table className="min-w-full divide-y divide-[#ECDCDD] text-xs text-[#33202C]">
                      {children}
                    </table>
                  </div>
                ),
                thead: ({ children }) => (
                  <thead className="bg-[#FAF2F2] font-semibold text-[#834760]">{children}</thead>
                ),
                th: ({ children }) => <th className="px-3 py-2 text-left font-semibold">{children}</th>,
                td: ({ children }) => <td className="px-3 py-2 border-t border-[#ECDCDD]/50">{children}</td>,
                code: ({ className, children, ...props }: any) => {
                  const match = /language-(\w+)/.exec(className || "");
                  return match ? (
                    <div className="my-3 overflow-hidden rounded-xl border border-[#33202C]/20 bg-[#2D1B28] text-white shadow-sm text-xs">
                      <div className="flex items-center justify-between px-3 py-1.5 bg-[#21131D] text-[11px] font-mono text-[#E8D8DB]/80 border-b border-[#33202C]">
                        <span>{match[1]}</span>
                      </div>
                      <pre className="p-3 overflow-x-auto font-mono text-xs text-[#F0D7DC] leading-relaxed">
                        <code>{children}</code>
                      </pre>
                    </div>
                  ) : (
                    <code className="rounded bg-[#E8D8DB]/60 px-1.5 py-0.5 font-mono text-xs font-semibold text-[#834760]">
                      {children}
                    </code>
                  );
                },
              }}
            >
              {message.content}
            </ReactMarkdown>
          )}
        </div>

        {/* Action Controls Bar */}
        <div className="mt-1 flex items-center gap-2 px-1 text-[11px] font-medium text-[#887581]">
          <span>{formatTime(message.timestamp)}</span>

          {/* Copy Button */}
          <button
            onClick={handleCopy}
            className="flex items-center gap-1 text-[#887581] hover:text-[#834760] transition-colors"
            title="Copy message"
          >
            {copied ? (
              <>
                <Check size={13} className="text-[#834760]" />
                <span className="text-[#834760] font-semibold">Copied</span>
              </>
            ) : (
              <Copy size={13} />
            )}
          </button>

          {/* Speech Read-Aloud Button (for Assistant) */}
          {!isUser && (
            <button
              onClick={handleToggleSpeech}
              className={clsx(
                "flex items-center gap-1 transition-colors",
                isPlayingVoice ? "text-[#834760] font-semibold animate-pulse" : "text-[#887581] hover:text-[#834760]"
              )}
              title={isPlayingVoice ? "Stop voice" : "Read aloud"}
            >
              {isPlayingVoice ? <VolumeX size={13} /> : <Volume2 size={13} />}
              <span>{isPlayingVoice ? "Speaking..." : "Voice"}</span>
            </button>
          )}

          {/* Regenerate Button (for Assistant) */}
          {!isUser && onRegenerate && (
            <button
              onClick={onRegenerate}
              className="flex items-center gap-1 text-[#887581] hover:text-[#834760] transition-colors"
              title="Regenerate response"
            >
              <RefreshCw size={13} />
              <span>Retry</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
