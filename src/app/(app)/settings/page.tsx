"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Check, Cpu, Key } from "lucide-react";
import TextField from "@/components/ui/TextField";
import Button from "@/components/ui/Button";
import { AuthUser } from "@/lib/types";
import { getSession, signOut, updateUserProfile } from "@/lib/auth";
import {
  getStoredApiKey,
  getStoredModel,
  getStoredSoundOnReply,
  saveConversations,
  setStoredApiKey,
  setStoredModel,
  setStoredSoundOnReply,
} from "@/lib/chat";

function Toggle({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  description: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-3.5">
      <div>
        <p className="text-sm font-medium text-[#33202C]">{label}</p>
        <p className="mt-0.5 text-xs text-[#887581]">{description}</p>
      </div>
      <button
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
          checked ? "bg-[#834760]" : "bg-[#E8D8DB]"
        }`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-xs transition-transform ${
            checked ? "translate-x-[22px]" : "translate-x-0.5"
          }`}
        />
      </button>
    </div>
  );
}

export default function SettingsPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [name, setName] = useState("");
  const [savedProfile, setSavedProfile] = useState(false);
  const [savedPrefs, setSavedPrefs] = useState(false);
  const [soundOnReply, setSoundOnReply] = useState(false);
  const [selectedModel, setSelectedModel] = useState("qwen/qwen3.8-27b");
  const [apiKeyInput, setApiKeyInput] = useState("");
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    const session = getSession();
    setUser(session);
    setName(session?.name ?? "");
    setSoundOnReply(getStoredSoundOnReply());
    setSelectedModel(getStoredModel());
    setApiKeyInput(getStoredApiKey());
  }, []);

  function triggerPrefSaveNotice() {
    setSavedPrefs(true);
    window.setTimeout(() => setSavedPrefs(false), 2000);
  }

  function handleSaveProfile() {
    if (!user) return;
    const updated = updateUserProfile(name);
    if (updated) {
      setUser(updated);
    }
    setSavedProfile(true);
    window.setTimeout(() => setSavedProfile(false), 2000);
  }

  function handleToggleSound(val: boolean) {
    setSoundOnReply(val);
    setStoredSoundOnReply(val);
    triggerPrefSaveNotice();
  }

  function handleModelChange(mod: string) {
    setSelectedModel(mod);
    setStoredModel(mod);
    triggerPrefSaveNotice();
  }

  function handleApiKeyChange(val: string) {
    setApiKeyInput(val);
    setStoredApiKey(val);
    triggerPrefSaveNotice();
  }

  function handleClearData() {
    saveConversations([]);
    setConfirmClear(false);
  }

  function handleLogout() {
    signOut();
    router.push("/login");
  }

  return (
    <div className="mx-auto max-w-2xl px-6 py-10 sm:px-10">
      <h1 className="font-display text-2xl font-semibold tracking-tight text-[#33202C] sm:text-3xl">
        Settings
      </h1>
      <p className="mt-1 text-sm text-[#887581]">
        Manage your profile, AI model options, and workspace preferences.
      </p>

      {/* Profile Section */}
      <section className="mt-8 rounded-2xl border border-[#E8D8DB] bg-[#FAF2F2] p-6 shadow-2xs">
        <h2 className="font-display text-base font-semibold text-[#33202C]">
          Profile
        </h2>
        <div className="mt-4 flex flex-col gap-4">
          <TextField
            label="Full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <TextField label="Email" value={user?.email ?? ""} disabled readOnly />
          <div className="flex items-center gap-3">
            <Button onClick={handleSaveProfile}>Save profile</Button>
            {savedProfile && (
              <span className="flex items-center gap-1.5 text-sm text-[#834760] font-medium">
                <Check size={16} />
                Profile saved!
              </span>
            )}
          </div>
        </div>
      </section>

      {/* AI Model & API Configuration */}
      <section className="mt-6 rounded-2xl border border-[#E8D8DB] bg-[#FAF2F2] p-6 shadow-2xs">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base font-semibold text-[#33202C]">
            AI Engine & API Settings
          </h2>
          {savedPrefs && (
            <span className="flex items-center gap-1.5 text-xs text-[#834760] font-semibold animate-fade-in">
              <Check size={15} />
              Settings saved!
            </span>
          )}
        </div>

        <div className="mt-4 space-y-4">
          {/* Model Selection */}
          <div>
            <label className="flex items-center gap-2 text-xs font-semibold text-[#33202C] mb-1.5">
              <Cpu size={15} className="text-[#834760]" />
              Active AI Model
            </label>
            <select
              value={selectedModel}
              onChange={(e) => handleModelChange(e.target.value)}
              className="w-full rounded-xl border border-[#E8D8DB] bg-white px-3.5 py-2.5 text-xs text-[#33202C] focus:outline-none focus:border-[#834760] shadow-2xs"
            >
              <option value="qwen/qwen3.8-27b">Qwen 3.8 27B (Fast, Vision Multimodal)</option>
              <option value="openai/gpt-oss-120b">GPT OSS 120B (High Reasoning)</option>
              <option value="openai/gpt-oss-20b">GPT OSS 20B (Ultra Fast)</option>
              <option value="groq/compound">Groq Compound (Composite)</option>
            </select>
            <p className="mt-1 text-[11px] text-[#887581]">
              Select the LLM engine for processing text and vision prompts.
            </p>
          </div>

          {/* Groq API Key Override */}
          <div>
            <label className="flex items-center gap-2 text-xs font-semibold text-[#33202C] mb-1.5">
              <Key size={15} className="text-[#834760]" />
              Groq API Key
            </label>
            <input
              type="password"
              value={apiKeyInput}
              onChange={(e) => handleApiKeyChange(e.target.value)}
              placeholder="Default server environment key active"
              className="w-full rounded-xl border border-[#E8D8DB] bg-white px-3.5 py-2.5 text-xs text-[#33202C] placeholder:text-[#887581]/60 focus:outline-none focus:border-[#834760] shadow-2xs"
            />
            <p className="mt-1 text-[11px] text-[#887581]">
              Automatically saved locally. Leave blank to use server environment key.
            </p>
          </div>
        </div>
      </section>

      {/* Preferences Section */}
      <section className="mt-6 rounded-2xl border border-[#E8D8DB] bg-[#FAF2F2] p-6 shadow-2xs">
        <h2 className="font-display text-base font-semibold text-[#33202C]">
          Preferences
        </h2>
        <div className="mt-1 divide-y divide-[#E8D8DB]">
          <Toggle
            checked={soundOnReply}
            onChange={handleToggleSound}
            label="Sound on reply"
            description="Play a short sound when the assistant finishes responding."
          />
        </div>
      </section>

      {/* Danger Zone */}
      <section className="mt-6 rounded-2xl border border-[#834760]/30 bg-[#FAF2F2] p-6 shadow-2xs">
        <h2 className="flex items-center gap-2 font-display text-base font-semibold text-[#33202C]">
          <AlertTriangle size={18} className="text-[#834760]" />
          Danger zone
        </h2>
        <p className="mt-2 text-sm text-[#887581]">
          This clears every conversation stored in this browser. This cannot be undone.
        </p>
        <div className="mt-4 flex items-center gap-3">
          {confirmClear ? (
            <>
              <Button variant="secondary" onClick={handleClearData}>
                Confirm delete
              </Button>
              <Button variant="ghost" onClick={() => setConfirmClear(false)}>
                Cancel
              </Button>
            </>
          ) : (
            <Button variant="outline" onClick={() => setConfirmClear(true)}>
              Clear all conversations
            </Button>
          )}
        </div>
      </section>

      <div className="mt-8">
        <Button variant="ghost" onClick={handleLogout}>
          Log out of ConversAI
        </Button>
      </div>
    </div>
  );
}
