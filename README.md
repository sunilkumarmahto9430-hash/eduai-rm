# EduAI Hub

AI-powered education tools for schools — a modern web app featuring an **AI Notes Maker** and an **AI Test Paper Analyzer**.

## Features

- **📝 AI Notes Maker** — Enter any subject topic and receive comprehensive, structured study notes with key concepts, examples, practice questions, and a quick revision summary. Notes stream in real time.
- **📊 AI Test Paper Analyzer** — Upload a test paper (image or PDF, up to 10 MB) and receive a detailed AI report covering topics, difficulty, key concepts, common mistakes, study recommendations, and more.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | [TanStack Start](https://tanstack.com/start) (React + Vite) |
| Routing | TanStack Router (file-based) |
| AI (Notes) | TanStack AI + Anthropic via Netlify AI Gateway |
| AI (Analyzer) | Anthropic SDK (`@anthropic-ai/sdk`) via Netlify AI Gateway |
| Styling | Tailwind CSS v4 |
| Markdown | `streamdown` (streaming Markdown renderer) |
| Deployment | Netlify |

## Running Locally

```bash
npm install
npm run dev
```

The dev server starts on [http://localhost:3000](http://localhost:3000).

**AI features require Netlify AI Gateway** — they work automatically on Netlify deploys. For local development, set `ANTHROPIC_API_KEY` in a `.env` file:

```
ANTHROPIC_API_KEY=your-key-here
```

Then run using the Netlify CLI for full local emulation:

```bash
netlify dev
```
