# ConversAI

A polished AI chatbot portfolio product — landing page, mock authentication,
dashboard, and a fully interactive dummy chat experience — built with
Next.js (App Router), TypeScript, and Tailwind CSS.

## Getting started

```bash
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

To try the app without creating an account, use the demo credentials on the
login page ("Use demo credentials"):

- Email: `demo@conversai.app`
- Password: `demo1234`

## What's included

**Public pages**
- `/` — Landing page (hero, features, how it works, CTA)
- `/about` — About the project
- `/login`, `/signup` — Mock authentication (localStorage-backed)

**App (protected — redirects to `/login` if not signed in)**
- `/dashboard` — Overview, 4 stat boxes, recent conversations, quick prompts
- `/chat` — Fully interactive dummy chatbot: multi-turn conversation, typing
  indicator, Enter-to-send, suggested prompts, context indicator, clear/new
  chat
- `/history` — Searchable list of every past conversation
- `/favorites` — Pinned conversations
- `/settings` — Profile, preferences, and a "clear all data" danger zone

## Architecture notes

- `src/lib/auth.ts` — mock authentication (signup/login/session) via
  `localStorage`. No backend required.
- `src/lib/chat.ts` — conversation storage plus the dummy AI response engine
  (`generateDummyResponse`). This is the single place to swap in a real model
  API later — the chat UI itself doesn't need to change.
- `src/components/ui` — shared primitives (Button, TextField, Logo).
- `src/components/app` — dashboard/chat/sidebar building blocks.
- `src/components/landing` — marketing page sections.
- Route groups: `src/app/(app)` holds every authenticated page behind a
  single `AppShell` auth guard.

## Offline & Local AI (No API Required)

ConversAI is configured to run completely offline without any external API calls or API keys required. Responses, attachments analysis, multi-turn conversations, and speech-to-text processing execute locally on the client using the built-in knowledge engine in `src/lib/chat.ts`.


## Design

Colors: Slate `#41454A`, Dusty Rose `#B98F91`, Cream `#F4F0E9`, White
`#FAF9F6`, Charcoal `#242629`. No illustrations, stock photography, or
decorative gradients — the interface relies on typography, spacing, and the
palette above.
