# ConversAI

ConversAI – An AI-powered chatbot web application built with Next.js, TypeScript, and Tailwind CSS. Features an interactive chat interface, conversation history, and a modern user experience.

---

## Features

- **Real-Time Streaming AI Chat:** Streams responses over Server-Sent Events (SSE) via the Groq Chat Completions API (`POST /api/chat`), with automatic model fallback and a local fallback response engine (`generateDummyResponse`) if no API key is configured or the request fails.
- **Grade 9 CBSE Study Companion ("Ask Solvea"):** Subject presets and chapter prompts for Mathematics, Physics, Chemistry, Biology, English, and Computer Science, with Markdown and GFM rendering.
- **Multimodal & Voice Input:** Upload images (automatically downsampled client-side), capture photos with the built-in camera modal, attach text documents, or dictate messages using browser speech recognition.
- **Model & API Key Settings:** Switch between `qwen/qwen3.8-27b`, `openai/gpt-oss-120b`, `openai/gpt-oss-20b`, and `groq/compound`, or enter a custom Groq API key directly in the Settings panel.
- **Conversation Management:** Searchable conversation history (`/history`), pinned favorites (`/favorites`), conversation renaming, message regeneration, and a usage dashboard (`/dashboard`).
- **Demo & Local Authentication:** Signup, login, and one-click demo login backed by browser `localStorage`.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router) & React 19
- **Language:** TypeScript
- **Styling:** Tailwind CSS v4 & `lucide-react`
- **Markdown:** `react-markdown` & `remark-gfm`
- **AI Backend:** Groq API (`/api/chat` Node.js route handler)

---

## Getting Started

### 1. Clone and install dependencies

```bash
git clone https://github.com/rainagoel06/ConversAI.git
cd ConversAI
npm install
```

### 2. Set up environment variables

Copy `.env.example` to `.env.local` and add your Groq API key:

```bash
cp .env.example .env.local
```

```env
GROQ_API_KEY=your_groq_api_key_here
GROQ_MODEL=qwen/qwen3.8-27b
```

*(You can also leave `.env.local` without a key and enter a custom Groq API key inside the in-app **Settings** panel.)*

### 3. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Demo Credentials

You can sign up with a new account or click **"Use demo credentials"** on `/login`:

- **Email:** `demo@conversai.app`
- **Password:** `demo1234`

---

## Routes & Project Structure

### Pages
- **Public:** `/` (Landing), `/about`, `/login`, `/signup`
- **App (protected by `AppShell`):** `/dashboard`, `/chat`, `/history`, `/favorites`, `/settings`
- **API:** `POST /api/chat`

### Source Layout
```text
src/
├── app/
│   ├── (app)/              # Authenticated routes (dashboard, chat, history, favorites, settings)
│   ├── api/chat/route.ts   # Groq streaming & fallback API handler
│   ├── about/              # About page
│   ├── login/ & signup/    # Authentication pages
│   └── page.tsx            # Public landing page
├── components/
│   ├── app/                # AppShell, Sidebar, ChatBubble, CameraModal, InfoSettingsPanel, etc.
│   ├── auth/               # AuthLayout
│   ├── landing/            # Hero, Features, HowItWorks, About, CtaBand, Footer, PublicNav
│   └── ui/                 # Shared UI primitives (Button, TextField, Logo, etc.)
└── lib/
    ├── auth.ts             # localStorage-backed auth & session helpers
    ├── chat.ts             # Conversation storage, image compression, Groq stream & fallback engine
    └── types.ts            # Shared TypeScript interfaces
```

---

## Deploying to Vercel

1. Import the repository on [Vercel](https://vercel.com).
2. Under **Project Settings → Environment Variables**, add:
   - `GROQ_API_KEY`
   - `GROQ_MODEL` (`qwen/qwen3.8-27b`)
3. Deploy — the app will work across all devices without requiring users to configure local keys.

> **Note:** Accounts and chat history are currently stored in each browser's `localStorage`, so data stays local to each device/browser.
