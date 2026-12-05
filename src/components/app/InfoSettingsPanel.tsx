"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronRight, Cpu, Globe, Key, Moon, Sun, Zap } from "lucide-react";
import MountainBanner from "@/components/ui/MountainBanner";
import Logo from "@/components/ui/Logo";
import {
  getStoredApiKey,
  getStoredModel,
  setStoredApiKey,
  setStoredModel,
} from "@/lib/chat";

export default function InfoSettingsPanel({
  onClose,
}: {
  onClose?: () => void;
}) {
  const [appearance, setAppearance] = useState("Light");
  const [language, setLanguage] = useState("English");
  const [apiKeyInput, setApiKeyInput] = useState("");
  const [selectedModel, setSelectedModel] = useState("qwen/qwen3.8-27b");
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    setApiKeyInput(getStoredApiKey());
    setSelectedModel(getStoredModel());
  }, []);

  function handleSaveKey(val: string) {
    setApiKeyInput(val);
    setStoredApiKey(val);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  }

  function handleModelChange(mod: string) {
    setSelectedModel(mod);
    setStoredModel(mod);
  }

  return (
    <div className="flex h-full w-full max-w-sm flex-col border-l border-[#E8D8DB] bg-[#FAF2F2] overflow-y-auto">
      {/* Top Banner */}
      <div className="relative">
        <MountainBanner className="h-32 w-full" />
        {/* Avatar badge overlapping */}
        <div className="absolute -bottom-5 left-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#3B2232] text-white shadow-md border-2 border-[#FAF2F2]">
          <Logo markOnly variant="light" className="scale-90" />
        </div>
      </div>

      {/* Main Content */}
      <div className="px-6 pb-6 pt-8">
        <h2 className="font-display text-xl font-semibold text-[#33202C]">
          ConversAI
        </h2>
        <p className="mt-1 text-sm text-[#887581] leading-relaxed">
          Your intelligent assistant for real-time AI conversations.
        </p>

        {/* Divider */}
        <div className="my-6 border-b border-[#E8D8DB]" />

        {/* About Section */}
        <div>
          <h3 className="font-display text-sm font-semibold text-[#33202C]">
            About Engine
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-[#887581]">
            ConversAI is powered by Groq&apos;s Llama-3 & Qwen high-speed AI infrastructure for ultra-low latency real-time responses.
          </p>
          <div className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-[#834760]">
            <Zap size={14} className="text-amber-600" />
            <span>Groq Real-Time Stream Connected</span>
          </div>
        </div>

        {/* Divider */}
        <div className="my-6 border-b border-[#E8D8DB]" />

        {/* Settings Section */}
        <div>
          <h3 className="font-display text-sm font-semibold text-[#33202C]">
            AI Engine & API Settings
          </h3>

          <div className="mt-3 space-y-4">
            {/* Model Selection */}
            <div>
              <label className="flex items-center gap-2 text-xs font-medium text-[#33202C] mb-1.5">
                <Cpu size={15} className="text-[#834760]" />
                Active Model
              </label>
              <select
                value={selectedModel}
                onChange={(e) => handleModelChange(e.target.value)}
                className="w-full rounded-xl border border-[#E8D8DB] bg-white px-3 py-2 text-xs text-[#33202C] focus:outline-none focus:border-[#834760]"
              >
                <option value="qwen/qwen3.8-27b">Qwen 3.8 27B (Fast & Multimodal)</option>
                <option value="openai/gpt-oss-120b">GPT OSS 120B (High Reasoning)</option>
                <option value="openai/gpt-oss-20b">GPT OSS 20B (Ultra Fast)</option>
                <option value="groq/compound">Groq Compound (Composite)</option>
              </select>
            </div>

            {/* API Key Override */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="flex items-center gap-2 text-xs font-medium text-[#33202C]">
                  <Key size={15} className="text-[#834760]" />
                  Groq API Key
                </label>
                {savedSuccess && (
                  <span className="text-[11px] font-semibold text-emerald-600">Saved!</span>
                )}
              </div>
              <input
                type="password"
                value={apiKeyInput}
                onChange={(e) => handleSaveKey(e.target.value)}
                placeholder="Environment Key active (or enter custom gsk_...)"
                className="w-full rounded-xl border border-[#E8D8DB] bg-white px-3 py-2 text-xs text-[#33202C] placeholder:text-[#887581]/50 focus:outline-none focus:border-[#834760]"
              />
              <p className="mt-1 text-[11px] text-[#887581]">
                Leave empty to use server default environment key.
              </p>
            </div>

            {/* Appearance */}
            <div className="flex items-center justify-between pt-2 text-sm">
              <div className="flex items-center gap-2.5 text-[#33202C]">
                {appearance === "Light" ? (
                  <Sun size={16} className="text-[#887581]" />
                ) : (
                  <Moon size={16} className="text-[#887581]" />
                )}
                <span className="text-xs font-medium">Appearance</span>
              </div>
              <button
                onClick={() =>
                  setAppearance(appearance === "Light" ? "Dark" : "Light")
                }
                className="flex items-center gap-1 text-xs text-[#887581] hover:text-[#33202C]"
              >
                <span>{appearance}</span>
                <ChevronRight size={14} />
              </button>
            </div>

            {/* Language */}
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2.5 text-[#33202C]">
                <Globe size={16} className="text-[#887581]" />
                <span className="text-xs font-medium">Language</span>
              </div>
              <button className="flex items-center gap-1 text-xs text-[#887581] hover:text-[#33202C]">
                <span>{language}</span>
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
