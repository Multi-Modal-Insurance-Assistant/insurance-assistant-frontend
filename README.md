# Insurance Assistant — Frontend

Next.js 15 (App Router) + TypeScript + Tailwind UI for the Secure Multi-Modal Insurance Assistant. Mobile-first, customer-tone copy, no streaming — shows a loading state while the backend answers.

Talks to the FastAPI backend in [`../insurance-assistant-backend`](../insurance-assistant-backend) via a Next.js rewrite proxy (`/api/backend/*` → `http://localhost:8000/api/v1/*`), so the browser sees a single origin and cookies stay first-party.

The UI is intentionally framed for an end customer rather than a developer: no "chunks", no "indexing", no "session ID" jargon. Internal hyperparameters and retrieval mechanics stay on the backend; the screen only ever talks about *documents*, *answers*, and *sources*.

## Stack

| Concern        | Choice                                                  |
| -------------- | ------------------------------------------------------- |
| Framework      | Next.js 15 (App Router, Server + Client components)    |
| Language       | TypeScript (strict, `noUncheckedIndexedAccess`)         |
| Styling        | Tailwind CSS v3, mobile-first                           |
| Icons          | lucide-react                                            |
| HTTP           | Native `fetch` with `credentials: "include"`            |
| Pkg manager    | npm                                                     |

## Project layout

```
insurance-assistant-frontend/
├── package.json
├── next.config.ts             # rewrite /api/backend/* → backend /api/v1/*
├── tsconfig.json
├── tailwind.config.ts
└── src/
    ├── app/
    │   ├── layout.tsx
    │   ├── page.tsx           # single-page UI (header + docs + chat)
    │   └── globals.css
    ├── lib/
    │   ├── api.ts             # typed fetch wrapper, ApiError
    │   ├── types.ts           # mirror of backend Pydantic schemas
    │   └── format.ts          # bytes / dates / file-kind helpers
    └── components/
        ├── Header.tsx
        ├── DocumentsPanel.tsx # drag-drop uploader + file list
        ├── ChatPanel.tsx      # scroll history + suggestions + input
        ├── MessageBubble.tsx  # parses [#N] markers into citation chips
        ├── ChatInput.tsx      # auto-resizing textarea
        ├── LoadingDots.tsx
        └── ErrorBanner.tsx
```

## Setup

### 1. Install

```bash
cd insurance-assistant-frontend
npm install
```

### 2. Environment

```bash
cp .env.local.example .env.local
# default points to http://localhost:8000 — adjust if your backend lives elsewhere
```

### 3. Run

Backend must be running first (`cd ../insurance-assistant-backend && uv run backend`).

```bash
npm run dev
```

Open <http://localhost:3000>.

### 4. Quality gates

```bash
npm run typecheck   # tsc --noEmit
npm run lint        # next lint
npm run build       # production build
```

## How it talks to the backend

`next.config.ts` declares a rewrite:

```
/api/backend/*  →  ${BACKEND_URL}/api/v1/*
```

The browser sees `/api/backend/upload` (same origin as the Next.js app), so:
- Cookies (`iasid`) are first-party — no `SameSite=None` headaches in dev.
- No CORS preflight on browser ↔ Next; the proxy hop is server-to-server.
- Switching between local Docker / staging / prod is one env var (`BACKEND_URL`).

The `lib/api.ts` client wraps every endpoint with typed responses and throws `ApiError(status, code, detail)` on non-2xx responses. The page surfaces `error.detail` in the red banner.

## Bar requirement coverage (frontend side)

| Requirement                          | Where                                                                       |
| ------------------------------------ | --------------------------------------------------------------------------- |
| Mobile-responsive                    | Tailwind mobile-first; layout stacks on `<md`, splits 80/auto on `≥md`      |
| Loading state during answer          | `ChatPanel` shows animated dots in a stub bubble while `thinking`           |
| Loading state during upload          | `DocumentsPanel` shows `Processing your document…` in the dropzone          |
| Max 2 files per session              | Client-side guard in `DocumentsPanel.selectFiles` — picking >`remaining` files shows the inline error banner instead of silently truncating; the backend's `assert_capacity` is a defence-in-depth fallback |
| 5 MB file-size guard                 | Pre-flight check in `DocumentsPanel.selectFiles` before upload; backend re-validates |
| Citations rendering                  | `MessageBubble` parses `[#N]` → in-line chips + below-bubble source list (filename + page/section, mirrored from backend) |
| "I don't know" fallback              | Backend returns plain text; rendered verbatim with no citation chips        |
| Session reset                        | `Header` → `DELETE /api/backend/session` → state cleared                    |
| English + Vietnamese                 | LLM answers in user's language; UI copy is English (intentional)            |

## What "session" means here (matches the brief)

The challenge spec defines session isolation as the minimum bar via *cookie / session ID* (Section 6.3). In this app:

- A session = the lifetime of the `iasid` cookie (24 h TTL, `HttpOnly`, `SameSite=Lax`).
- **Reloading the page is the same session** — files and chat history persist (vectors live on disk in Chroma; chat history in the backend's in-memory store).
- A new session starts when the user clicks **Reset**, opens an incognito window, switches browser, or the cookie expires.
- The *test guide* (`07_HuongDan_KiemThu_v*`) tells QA to reset between scenarios — that is operator action, not a system-level reset on reload.

## Customer-facing copy

The UI never says "indexed", "chunks", "embeddings", "RAG", "session cookie", or "vector store". Concrete examples:

- Upload progress: **"Processing your document…"** (not "Indexing").
- File row: type · pages · size · upload time. Chunk count is suppressed — the customer doesn't care.
- Empty list: **"No documents uploaded yet."** (not "indexed").
- Footer: **"Answers come only from your uploaded documents · Your session is private to you."**
- Empty-chat helper: **"Every answer comes from your uploaded files and shows the exact source it was taken from."**

Errors are surfaced through a single dismissible red banner at the top of the layout (`ErrorBanner`) — including the >2-file guard and the 5 MB pre-flight check — rather than `alert()` or silent truncation.

## Trade-offs and next steps

- **State lives in `page.tsx`.** No Redux/Zustand — the surface is small enough that a few `useState`s + callbacks are clearer. Move to a store if features grow.
- **No streaming.** Per the brief, we save tokens and keep things simple by waiting for the full response and showing a loading indicator.
- **Optimistic upload UI** isn't implemented — we wait for `getSession()` after upload. Adds ~50 ms; negligible compared to embedding latency.
- **No auth.** The backend uses cookie sessions; for a real product, layer SSO on top and bind sessions to user IDs.
- **Citations are not deep-linkable.** The chips scroll to the citation list within the bubble. Linking back to the source PDF page is a follow-up.
