# AGENTS.md — EduAI Hub

This document provides an overview of the project structure for AI agents and developers working on this codebase.

## Project Overview

EduAI Hub is an AI-powered education platform with two tools: an **AI Notes Maker** (streaming study notes by topic) and an **AI Test Paper Analyzer** (vision/PDF-based paper analysis). Built with TanStack Start and deployed on Netlify.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | TanStack Start (React + Vite) |
| Routing | TanStack Router (file-based) |
| AI (Notes) | TanStack AI + `@tanstack/ai-anthropic` (SSE streaming) |
| AI (Analyzer) | `@anthropic-ai/sdk` (vision + document analysis, JSON response) |
| Styling | Tailwind CSS v4 |
| Markdown | `streamdown` (streaming Markdown renderer) |
| Deployment | Netlify |

## Directory Structure

```
src/
  routes/
    __root.tsx          — Root layout: sticky nav bar, HTML shell
    index.tsx           — Landing page (hero + feature cards)
    notes.tsx           — AI Notes Maker page (client component, SSE)
    analyzer.tsx        — AI Test Paper Analyzer page (client, JSON upload)
    api.chat.ts         — Legacy weather chat API (from template, unused by main UI)
    api.notes.ts        — Notes generation: POST, SSE stream via TanStack AI
    api.analyzer.ts     — Paper analysis: POST, JSON response via Anthropic SDK
  lib/
    ai-hook.ts          — Shared useAIChat hook (legacy chat)
    weather-tools.ts    — Weather tool definition (template, unused by main UI)
  styles.css            — Tailwind v4 entry + streamdown source
```

## Key Concepts

### File-Based Routing (TanStack Router)
- `__root.tsx` — Root layout wrapping all pages
- `index.tsx` — Route for `/`
- `api.*.ts` — Server API endpoints (`api.notes.ts` → `/api/notes`)

### AI Architecture
- **Notes API** (`api.notes.ts`): Uses TanStack AI `chat()` + `toServerSentEventsResponse()`. Model: `claude-haiku-4-5`. Notes page uses `useChat(notesOptions)` hook pointing at `/api/notes`.
- **Analyzer API** (`api.analyzer.ts`): Uses `new Anthropic()` directly. Accepts `{ fileData (base64), mediaType, fileName, instructions }`. PDF → `document` content block; images → `image` content block. Returns `{ analysis: string, fileName: string }`.
- Both rely on **Netlify AI Gateway** (zero-config, env vars injected automatically on Netlify).
- **Only use models listed in the AI Gateway skill** — check `.agents/skills/netlify-ai-gateway/SKILL.md` before changing models.

### File Upload Flow (Analyzer)
1. Client reads file via `FileReader.readAsDataURL`, strips the `data:...;base64,` prefix.
2. Sends raw base64 + `mediaType` as JSON to `/api/analyzer`.
3. Server forwards to Claude using the appropriate content block type.
4. Supported: `image/jpeg`, `image/png`, `image/webp`, `image/gif`, `application/pdf` — max 10 MB.

## Conventions

- Tailwind CSS utility classes only; no custom CSS beyond `styles.css` imports.
- Color palette: blue-600 for Notes feature, violet-600 for Analyzer feature — keep consistent.
- TypeScript strict mode; use `@/` path alias for `src/`.
- Do not run `tsc`, `vite build`, or `vite dev` manually — the Netlify build pipeline handles validation.

## Non-Obvious Decisions

- `api.notes.ts` wraps TanStack AI so the Notes page can use the `useChat` hook pattern — same as the template's chat UI but with a different endpoint + system prompt.
- The analyzer uses `@anthropic-ai/sdk` directly because TanStack AI's `chat()` abstraction doesn't expose the raw `content[]` array required for `document` and `image` blocks.
- `streamdown` renders Markdown during streaming without needing a full re-parse on each chunk.
