"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import clsx from "clsx";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Atom,
  BookOpen,
  Calculator,
  Camera,
  Clock,
  Code,
  Dna,
  Edit3,
  Eraser,
  FileText,
  FlaskConical,
  Image as ImageIcon,
  ListFilter,
  Mic,
  MicOff,
  Paperclip,
  Plus,
  RefreshCw,
  Search,
  Send,
  Sparkles,
  Star,
  Trash2,
  X,
} from "lucide-react";
import ChatBubble from "@/components/app/ChatBubble";
import TypingIndicator from "@/components/app/TypingIndicator";
import ConversationRow from "@/components/app/ConversationRow";
import CameraModal from "@/components/app/CameraModal";
import RenameModal from "@/components/app/RenameModal";
import Button from "@/components/ui/Button";
import { Attachment, Conversation } from "@/lib/types";
import {
  CBSE_SUBJECTS,
  CBSE_SUBJECT_CHAPTERS,
  CBSE_SUBJECT_PROMPTS,
  Cbsesubject,
  compressImage,
  createConversation,
  deleteConversation,
  fetchGroqStream,
  generateDummyResponse,
  getConversations,
  getLastStudiedSubject,
  makeMessage,
  saveConversations,
  setLastStudiedSubject,
  titleFromMessage,
  toggleFavorite,
  typingDelayFor,
  upsertConversation,
} from "@/lib/chat";

const SUBJECT_ICONS: Record<Cbsesubject, any> = {
  Mathematics: Calculator,
  Physics: Atom,
  Chemistry: FlaskConical,
  Biology: Dna,
  English: BookOpen,
  "Computer Science": Code,
};

function ChatPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const conversationId = searchParams.get("id");
  const shouldAutoRespond = searchParams.get("auto") === "1";

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversation, setActiveConversation] = useState<Conversation | null>(null);
  const [input, setInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [showHistoryDrawer, setShowHistoryDrawer] = useState(false);
  const [activeSubject, setActiveSubject] = useState<Cbsesubject>("Mathematics");

  useEffect(() => {
    setActiveSubject(getLastStudiedSubject());
  }, []);

  function handleSelectSubject(sub: Cbsesubject) {
    setActiveSubject(sub);
    setLastStudiedSubject(sub);
  }

  // Attachment states
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const [showCamera, setShowCamera] = useState(false);

  // Rename modal states
  const [renameTarget, setRenameTarget] = useState<Conversation | null>(null);

  // Speech Recognition (Mic)
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const autoTriggered = useRef(false);

  function refreshList() {
    setConversations(getConversations());
  }

  useEffect(() => {
    function syncData() {
      refreshList();
    }
    window.addEventListener("conversai_auth_change", syncData);
    window.addEventListener("storage", syncData);
    return () => {
      window.removeEventListener("conversai_auth_change", syncData);
      window.removeEventListener("storage", syncData);
    };
  }, []);

  useEffect(() => {
    refreshList();
  }, [conversationId]);

  // Initialize active conversation
  useEffect(() => {
    const list = getConversations();
    setConversations(list);

    if (conversationId) {
      const existing = list.find((c) => c.id === conversationId);
      if (existing) {
        setActiveConversation(existing);
        return;
      }
      if (activeConversation && activeConversation.id === conversationId) {
        return;
      }
    }

    if (list.length > 0) {
      setActiveConversation(list[0]);
      router.replace(`/chat?id=${list[0].id}`);
    } else {
      const fresh = createConversation();
      setActiveConversation(fresh);
      router.replace(`/chat?id=${fresh.id}`);
    }
  }, [conversationId, router]);

  // Ensure Chat History panel stays closed on new chats (0 messages)
  useEffect(() => {
    if (activeConversation && activeConversation.messages.length === 0) {
      setShowHistoryDrawer(false);
    }
  }, [activeConversation?.id, activeConversation?.messages.length]);

  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const lastMessage = activeConversation?.messages[activeConversation.messages.length - 1];
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [activeConversation?.messages.length, activeConversation?.messages[activeConversation?.messages.length - 1]?.content, isTyping]);

  function persist(updated: Conversation) {
    setActiveConversation(updated);
    upsertConversation(updated);
    refreshList();
  }

  // Real Groq API response generation with live SSE streaming
  async function fetchAIResponse(conversationState: Conversation) {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setIsTyping(true);

    const assistantMsg = makeMessage("assistant", "");
    const initialMessages = [...conversationState.messages, assistantMsg];
    let latestConv: Conversation = {
      ...conversationState,
      messages: initialMessages,
      updatedAt: Date.now(),
    };

    setActiveConversation(latestConv);

    try {
      let isFirstChunk = true;
      const fullContent = await fetchGroqStream(
        conversationState.messages,
        (chunkText) => {
          if (isFirstChunk) {
            setIsTyping(false);
            isFirstChunk = false;
          }
          latestConv = {
            ...conversationState,
            messages: [
              ...conversationState.messages,
              { ...assistantMsg, content: chunkText },
            ],
            updatedAt: Date.now(),
          };
          setActiveConversation(latestConv);
        },
        controller.signal
      );

      const finalConv: Conversation = {
        ...conversationState,
        messages: [
          ...conversationState.messages,
          { ...assistantMsg, content: fullContent },
        ],
        updatedAt: Date.now(),
      };
      setIsTyping(false);
      persist(finalConv);
    } catch (err: any) {
      if (err.name === "AbortError") return;
      console.warn("Groq API error, falling back to local response:", err);

      const lastMsg = conversationState.messages[conversationState.messages.length - 1];
      const userText = lastMsg?.content || "";
      const attachments = lastMsg?.attachments;
      const turnIndex = conversationState.messages.filter((m) => m.role === "user").length;

      let replyText = generateDummyResponse(userText, turnIndex, attachments);
      if (!replyText || replyText.trim().length === 0) {
        replyText = "I received your request! Let me know if you would like me to detail or break down any specific aspect of this query.";
      }

      const fallbackConv: Conversation = {
        ...conversationState,
        messages: [
          ...conversationState.messages,
          { ...assistantMsg, content: replyText },
        ],
        updatedAt: Date.now(),
      };
      setIsTyping(false);
      persist(fallbackConv);
    } finally {
      abortControllerRef.current = null;
    }
  }

  useEffect(() => {
    if (
      shouldAutoRespond &&
      activeConversation &&
      activeConversation.messages.length === 1 &&
      !autoTriggered.current
    ) {
      autoTriggered.current = true;
      fetchAIResponse(activeConversation);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shouldAutoRespond, activeConversation?.id]);

  function sendMessage(text: string) {
    const trimmed = text.trim();
    if ((!trimmed && attachments.length === 0) || !activeConversation || isTyping) return;

    const defaultText = attachments.some((a) => a.type === "image")
      ? "Describe this picture"
      : "Analyzed attachment";

    const userMsg = makeMessage("user", trimmed || defaultText);
    if (attachments.length > 0) {
      userMsg.attachments = [...attachments];
    }

    const isFirstMessage = activeConversation.messages.length === 0;
    const updated: Conversation = {
      ...activeConversation,
      title: isFirstMessage
        ? titleFromMessage(trimmed || attachments[0]?.name || "New Chat")
        : activeConversation.title,
      messages: [...activeConversation.messages, userMsg],
      updatedAt: Date.now(),
    };

    try {
      persist(updated);
    } catch (err) {
      console.warn("Storage warning in sendMessage:", err);
    }

    setInput("");
    setAttachments([]);
    setShowAttachMenu(false);
    if (textareaRef.current) textareaRef.current.style.height = "auto";

    fetchAIResponse(updated);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  }

  function handleRegenerate() {
    if (!activeConversation || isTyping) return;

    // Find index of last user message
    const lastUserIdx = [...activeConversation.messages].map((m) => m.role).lastIndexOf("user");
    if (lastUserIdx < 0) return;

    // Remove trailing assistant responses
    const slicedMessages = activeConversation.messages.slice(0, lastUserIdx + 1);
    const updated: Conversation = {
      ...activeConversation,
      messages: slicedMessages,
      updatedAt: Date.now(),
    };

    persist(updated);
    fetchAIResponse(updated);
  }

  function handleClearChat() {
    if (!activeConversation) return;
    const cleared: Conversation = {
      ...activeConversation,
      messages: [],
      updatedAt: Date.now(),
    };
    persist(cleared);
  }

  function handleClearAllHistory() {
    saveConversations([]);
    const fresh = createConversation();
    setActiveConversation(fresh);
    refreshList();
    router.replace(`/chat?id=${fresh.id}`);
  }

  function handleNewChat() {
    const fresh = createConversation();
    setActiveConversation(fresh);
    refreshList();
    setShowHistoryDrawer(false);
    router.push(`/chat?id=${fresh.id}`);
  }

  function handleSaveRename(newTitle: string) {
    if (!renameTarget) return;
    const updated: Conversation = {
      ...renameTarget,
      title: newTitle,
      updatedAt: Date.now(),
    };
    upsertConversation(updated);
    if (activeConversation?.id === updated.id) {
      setActiveConversation(updated);
    }
    refreshList();
  }

  function handleToggleFavorite(id?: string) {
    const targetId = id || activeConversation?.id;
    if (!targetId) return;
    toggleFavorite(targetId);
    refreshList();
    if (activeConversation?.id === targetId) {
      setActiveConversation((prev) =>
        prev ? { ...prev, favorite: !prev.favorite } : null
      );
    }
  }

  // Voice Input (Speech-to-Text) handler
  function toggleVoiceInput() {
    if (typeof window === "undefined") return;

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Speech recognition is not supported in this browser. Try Chrome, Edge, or Safari.");
      return;
    }

    if (isListening) {
      if (recognitionRef.current) recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = "en-US";

      recognition.onstart = () => setIsListening(true);
      recognition.onresult = (event: any) => {
        const transcript = Array.from(event.results)
          .map((result: any) => result[0].transcript)
          .join("");
        setInput(transcript);
      };
      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setIsListening(false);
    }
  }

  // File & Image attachment handlers
  function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = async (evt) => {
        const rawBase64 = evt.target?.result as string;
        const compressedBase64 = await compressImage(rawBase64, 1024, 0.85);
        setAttachments((prev) => [
          ...prev,
          {
            id: `att_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            type: "image",
            name: file.name,
            mimeType: "image/jpeg",
            data: compressedBase64,
            size: compressedBase64.length,
          },
        ]);
      };
      reader.readAsDataURL(file);
    });

    e.target.value = "";
    setShowAttachMenu(false);
  }

  function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = (evt) => {
        const content = evt.target?.result as string;
        setAttachments((prev) => [
          ...prev,
          {
            id: `att_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            type: "file",
            name: file.name,
            mimeType: file.type,
            data: content,
            size: file.size,
          },
        ]);
      };
      reader.readAsText(file);
    });

    e.target.value = "";
    setShowAttachMenu(false);
  }

  function removeAttachment(id: string) {
    setAttachments((prev) => prev.filter((a) => a.id !== id));
  }

  const messages = activeConversation?.messages ?? [];
  const filteredConversations = conversations.filter(
    (c) => c.messages.length > 0 && c.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex h-full w-full overflow-hidden bg-[#F4ECEB]">
      {/* 1. Chat History Panel */}
      <div
        className={`${
          showHistoryDrawer ? "flex" : "hidden"
        } w-80 shrink-0 flex-col border-r border-[#E8D8DB] bg-[#FAF2F2] transition-all max-md:fixed max-md:inset-y-0 max-md:left-0 max-md:z-40`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E8D8DB]">
          <div className="flex items-center gap-2 text-[#33202C]">
            <Clock size={18} className="text-[#834760]" />
            <h2 className="font-display text-base font-semibold">Chat History</h2>
          </div>
          <button
            onClick={() => setShowHistoryDrawer(false)}
            className="md:hidden text-[#887581] hover:text-[#33202C]"
          >
            <X size={18} />
          </button>
        </div>

        {/* Search Bar */}
        <div className="px-4 py-3">
          <div className="flex items-center gap-2 rounded-xl border border-[#E8D8DB] bg-white px-3.5 py-2 shadow-2xs">
            <Search size={16} className="text-[#887581]" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search conversations..."
              className="w-full bg-transparent text-sm text-[#33202C] placeholder:text-[#887581]/60 focus:outline-none"
            />
          </div>
        </div>

        {/* Conversations List */}
        <div className="flex-1 overflow-y-auto px-3 py-2 space-y-1">
          {filteredConversations.length === 0 ? (
            <p className="px-3 py-6 text-center text-xs text-[#887581]">
              No conversations found.
            </p>
          ) : (
            filteredConversations.map((c) => (
              <ConversationRow
                key={c.id}
                conversation={c}
                isActive={c.id === activeConversation?.id}
                onToggleFavorite={(id) => handleToggleFavorite(id)}
                onRename={(conv) => setRenameTarget(conv)}
                onDelete={(id) => {
                  deleteConversation(id);
                  refreshList();
                }}
              />
            ))
          )}
        </div>

        {/* Bottom Clear History Action */}
        <div className="border-t border-[#E8D8DB] p-3">
          <button
            onClick={handleClearAllHistory}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-[#887581] transition-colors hover:bg-[#F0D7DC]/60 hover:text-[#834760]"
          >
            <Trash2 size={15} />
            Clear history
          </button>
        </div>
      </div>

      {/* 2. Main Chat Column */}
      <div className="flex flex-1 flex-col min-w-0 bg-[#FAF4F7]">
        {/* Top Header */}
        <div className="flex items-center justify-between border-b border-[#E8D8DB] bg-[#FAF4F7] px-5 py-3.5 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setShowHistoryDrawer(!showHistoryDrawer)}
              className="rounded-lg p-1.5 text-[#887581] hover:bg-[#E8D8DB] hover:text-[#33202C]"
              title="Toggle history panel"
            >
              <ListFilter size={18} />
            </button>
            <div>
              <h1 className="truncate font-display text-base font-bold text-[#33202C]">
                {activeConversation?.messages.length ? activeConversation.title : "Ask Solvea"}
              </h1>
              {!activeConversation?.messages.length && (
                <p className="text-[11px] text-[#887581]">
                  Your AI study companion for Grade 9 · CBSE
                </p>
              )}
            </div>
            {activeConversation && activeConversation.messages.length > 0 && (
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setRenameTarget(activeConversation)}
                  className="rounded-md p-1.5 text-[#887581] hover:bg-[#E8D8DB] hover:text-[#834760] transition-colors"
                  title="Rename chat"
                >
                  <Edit3 size={15} />
                </button>
                <button
                  onClick={() => handleToggleFavorite(activeConversation.id)}
                  className="rounded-md p-1.5 text-[#887581] hover:bg-[#E8D8DB] hover:text-[#834760] transition-colors"
                  title={activeConversation.favorite ? "Remove from favorites" : "Add to favorites"}
                  aria-label={activeConversation.favorite ? "Remove from favorites" : "Add to favorites"}
                >
                  <Star
                    size={16}
                    className={clsx(
                      activeConversation.favorite
                        ? "fill-[#834760] text-[#834760]"
                        : "text-[#887581]"
                    )}
                  />
                </button>
              </div>
            )}
          </div>
          <div className="flex items-center gap-2">
            {messages.length > 0 && (
              <Button variant="outline" size="sm" onClick={handleRegenerate} disabled={isTyping}>
                <RefreshCw size={14} />
                <span className="hidden sm:inline">Retry</span>
              </Button>
            )}
            <Button size="sm" onClick={handleNewChat}>
              <Plus size={14} />
              <span className="hidden sm:inline">New chat</span>
            </Button>
          </div>
        </div>

        {/* Subject selector tabs bar */}
        {messages.length === 0 && (
          <div className="border-b border-[#E8D8DB]/80 bg-[#FAF4F7] px-4 py-3 sm:px-6">
            <div className="mx-auto flex max-w-3xl items-center gap-2 overflow-x-auto pb-0.5 scrollbar-none">
              {CBSE_SUBJECTS.map((sub) => {
                const Icon = SUBJECT_ICONS[sub];
                const isSelected = activeSubject === sub;
                return (
                  <button
                    key={sub}
                    onClick={() => handleSelectSubject(sub)}
                    className={clsx(
                      "flex items-center gap-2 rounded-2xl px-4 py-2 text-xs font-semibold transition-all shrink-0 border shadow-2xs",
                      isSelected
                        ? "bg-[#33202C] text-white border-[#33202C] shadow-xs"
                        : "bg-white text-[#33202C] border-[#E8D8DB] hover:bg-[#F6EAEB]"
                    )}
                  >
                    <Icon size={14} className={isSelected ? "text-white" : "text-[#834760]"} />
                    {sub}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Chat Messages Scroll Container */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto px-5 py-6 sm:px-8">
          <div className="mx-auto flex max-w-2xl flex-col gap-6">
            {messages.length === 0 ? (
              <div className="pt-2 pb-4 text-center flex flex-col items-center">
                {/* Hero Sparkle Icon Badge */}
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-white border border-[#E8D8DB] shadow-2xs text-[#834760]">
                  <Sparkles size={22} />
                </div>

                {/* Pill Badge */}
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#834760]/10 px-3.5 py-1 text-xs font-medium text-[#834760] border border-[#834760]/20">
                  <Sparkles size={12} />
                  Grade 9 · CBSE AI Study Companion
                </span>

                {/* Title */}
                <h2 className="mt-3 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#33202C]">
                  Ask anything, <span className="text-[#834760]">understand everything.</span>
                </h2>
                <p className="mt-2 text-xs sm:text-sm text-[#887581] max-w-md">
                  Select a subject above or pick a suggested question for <strong className="text-[#33202C]">{activeSubject}</strong> below.
                </p>

                {/* Continue Learning Card */}
                <div className="mt-6 w-full text-left">
                  <p className="text-[11px] font-bold tracking-wider text-[#887581] uppercase mb-2">
                    CONTINUE LEARNING
                  </p>
                  <div className="rounded-2xl border border-[#E8D8DB] bg-white p-5 shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      {/* Circular Progress Meter */}
                      <div className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#FAF4F7] border-2 border-[#E8D8DB]">
                        <span className="text-xs font-bold text-[#33202C]">
                          {CBSE_SUBJECT_CHAPTERS[activeSubject].progress}%
                        </span>
                      </div>
                      <div>
                        <h3 className="font-display text-base font-bold text-[#33202C]">
                          {CBSE_SUBJECT_CHAPTERS[activeSubject].chapter}
                        </h3>
                        <p className="text-xs text-[#887581] mt-0.5">
                          {activeSubject} · Class 9
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() =>
                        sendMessage(
                          `Explain the key concepts of chapter "${CBSE_SUBJECT_CHAPTERS[activeSubject].chapter}" in Class 9 ${activeSubject} step-by-step.`
                        )
                      }
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#281723] hover:bg-[#1C1019] text-white text-xs font-semibold px-5 py-2.5 shadow-2xs transition-all active:scale-[0.98]"
                    >
                      <ArrowRight size={15} />
                      Continue Chapter
                    </button>
                  </div>
                </div>

                {/* Subject Specific Suggested Prompts Grid */}
                <div className="mt-6 w-full text-left">
                  <p className="text-[11px] font-bold tracking-wider text-[#834760] uppercase mb-3">
                    TRY ASKING ABOUT {activeSubject}
                  </p>

                  <div className="grid gap-3 sm:grid-cols-2">
                    {CBSE_SUBJECT_PROMPTS[activeSubject].map((prompt) => (
                      <button
                        key={prompt}
                        onClick={() => sendMessage(prompt)}
                        className="group flex items-center justify-between rounded-2xl border border-[#E8D8DB] bg-white p-4 text-left text-xs font-medium text-[#33202C] shadow-2xs transition-all hover:bg-[#FAF4F6] hover:border-[#834760]/40 hover:shadow-xs active:scale-[0.99]"
                      >
                        <span className="pr-3 leading-relaxed">{prompt}</span>
                        <ArrowRight size={16} className="shrink-0 text-[#887581] transition-transform group-hover:translate-x-0.5 group-hover:text-[#834760]" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              messages.map((message) => (
                <ChatBubble
                  key={message.id}
                  message={message}
                  onRegenerate={
                    message.role === "assistant" && message === messages[messages.length - 1]
                      ? handleRegenerate
                      : undefined
                  }
                />
              ))
            )}

            {isTyping && <TypingIndicator />}
          </div>
        </div>

        {/* Suggested Prompts Pill Row */}
        {messages.length > 0 && (
          <div className="px-5 py-1.5 sm:px-8">
            <div className="mx-auto max-w-2xl">
              <div className="flex flex-wrap gap-2">
                {CBSE_SUBJECT_PROMPTS[activeSubject].slice(0, 3).map((prompt) => (
                  <button
                    key={prompt}
                    onClick={() => sendMessage(prompt)}
                    className="rounded-full border border-[#ECDCDD] bg-[#F6EAEB] px-3.5 py-1 text-xs text-[#33202C] hover:bg-[#F0D7DC] transition-colors"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Attachment Previews Pill Row */}
        {attachments.length > 0 && (
          <div className="px-5 py-2 sm:px-8">
            <div className="mx-auto flex max-w-2xl flex-wrap gap-2.5">
              {attachments.map((att) => (
                <div
                  key={att.id}
                  className="flex items-center gap-2 rounded-xl border border-[#ECDCDD] bg-white px-3 py-1.5 text-xs text-[#33202C] shadow-2xs"
                >
                  {att.type === "image" ? (
                    <ImageIcon size={14} className="text-[#834760]" />
                  ) : (
                    <FileText size={14} className="text-[#834760]" />
                  )}
                  <span className="truncate max-w-[140px] font-medium">{att.name}</span>
                  <button
                    onClick={() => removeAttachment(att.id)}
                    className="text-[#887581] hover:text-[#834760]"
                  >
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Hidden File Inputs */}
        <input
          ref={imageInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={handleImageUpload}
        />
        <input
          ref={fileInputRef}
          type="file"
          accept="text/*,.pdf,.json,.md,.csv,.ts,.js,.py"
          multiple
          className="hidden"
          onChange={handleFileUpload}
        />

        {/* Input Bar Container */}
        <div className="p-4 sm:px-8 sm:pb-6 relative">
          <div className="mx-auto max-w-2xl">
            {/* Attachment Dropdown Popup Menu */}
            {showAttachMenu && (
              <div className="absolute bottom-16 left-4 sm:left-8 z-30 flex flex-col rounded-2xl border border-[#E8D8DB] bg-white p-2 shadow-lg animate-fade-in w-48 space-y-1">
                <button
                  onClick={() => {
                    setShowCamera(true);
                    setShowAttachMenu(false);
                  }}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#33202C] hover:bg-[#F0D7DC]/50"
                >
                  <Camera size={16} className="text-[#834760]" /> Take Photo
                </button>
                <button
                  onClick={() => imageInputRef.current?.click()}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#33202C] hover:bg-[#F0D7DC]/50"
                >
                  <ImageIcon size={16} className="text-[#834760]" /> Upload Image
                </button>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#33202C] hover:bg-[#F0D7DC]/50"
                >
                  <FileText size={16} className="text-[#834760]" /> Upload Document
                </button>
              </div>
            )}

            <div className="flex items-center gap-3 rounded-2xl border border-[#E8D8DB] bg-white px-4 py-2.5 shadow-sm focus-within:border-[#834760] focus-within:ring-2 focus-within:ring-[#834760]/20">
              {/* Attachment Button */}
              <button
                onClick={() => setShowAttachMenu(!showAttachMenu)}
                className="text-[#887581] hover:text-[#834760] transition-colors"
                title="Attach image or file"
              >
                <Paperclip size={18} />
              </button>

              {/* Textarea */}
              <textarea
                ref={textareaRef}
                rows={1}
                value={input}
                onChange={(e) => {
                  setInput(e.target.value);
                  e.target.style.height = "auto";
                  e.target.style.height = `${Math.min(e.target.scrollHeight, 160)}px`;
                }}
                onKeyDown={handleKeyDown}
                placeholder="Ask anything about your studies..."
                className="max-h-40 w-full resize-none bg-transparent text-[14.5px] text-[#33202C] placeholder:text-[#887581]/60 focus:outline-none"
              />

              {/* Speech Recognition Mic Button */}
              <button
                onClick={toggleVoiceInput}
                className={clsx(
                  "p-1.5 transition-all rounded-full",
                  isListening
                    ? "bg-[#834760] text-white animate-pulse"
                    : "text-[#887581] hover:text-[#834760]"
                )}
                title={isListening ? "Listening... click to stop" : "Voice input"}
              >
                {isListening ? <MicOff size={17} /> : <Mic size={17} />}
              </button>

              {/* Send Button */}
              <button
                onClick={() => sendMessage(input)}
                disabled={(!input.trim() && attachments.length === 0) || isTyping}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#85445E] text-white shadow-xs transition-all hover:bg-[#6F3A50] disabled:bg-[#85445E]/40"
                aria-label="Send message"
              >
                <Send size={15} />
              </button>
            </div>
            <p className="mt-1.5 text-center text-[11px] text-[#887581]/70">
              Press Enter to send · Shift + Enter for new line · Click mic for voice mode
            </p>
          </div>
        </div>
      </div>

      <CameraModal
        isOpen={showCamera}
        onClose={() => setShowCamera(false)}
        onCapture={async (base64) => {
          const compressedBase64 = await compressImage(base64, 1024, 0.85);
          setAttachments((prev) => [
            ...prev,
            {
              id: `att_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
              type: "image",
              name: `photo_${new Date().toLocaleTimeString().replace(/\s+/g, "_")}.jpg`,
              mimeType: "image/jpeg",
              data: compressedBase64,
            },
          ]);
        }}
      />

      {/* Rename Conversation Title Modal */}
      <RenameModal
        isOpen={!!renameTarget}
        initialTitle={renameTarget?.title || ""}
        onClose={() => setRenameTarget(null)}
        onSave={handleSaveRename}
      />
    </div>
  );
}

export default function ChatPage() {
  return (
    <Suspense fallback={null}>
      <ChatPageInner />
    </Suspense>
  );
}
