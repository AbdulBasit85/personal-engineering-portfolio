# Architecture

## Overview

The portfolio is a Cloudflare Worker with static assets:

1. Static React SPA in `src/`, built to `dist/`
2. Production Worker entry in `worker/index.ts`
3. Shared AI, retrieval, and validation modules in `shared/`
4. Verified knowledge files in `knowledge/`
5. Vite middleware for local `/api/*` during `npm run dev`

Pages Functions remain in `functions/` as the original handlers' reference implementation. Production traffic uses the Worker.

## Request lifecycle

1. The visitor submits a message in Basit AI.
2. The browser posts to `/api/chat`.
3. The Worker validates mode, length, and optional Turnstile.
4. Per-visitor and daily free-tier limits are applied.
5. BM25 retrieves verified knowledge.
6. Workers AI streams a response through the `AI` binding.
7. Structured modes validate JSON before the UI renders diagrams, prototypes, or workflows.
8. Engineering X-Ray displays measured latency, model, sources, and schema status.

## Modes

- `ask`: open-ended conversation
- `solution`: solution architecture JSON
- `fit`: recruiter assessment JSON plus deterministic match score
- `prototype`: allowlisted UI configuration
- `workflow`: allowlisted simulation graph
- `wordpress`: WordPress consultation JSON

## Memory and privacy

Conversation history is kept in the browser session and sent with follow-up requests. The server does not persist conversations by default.

## Safety

- No credentials in the frontend
- Safe Markdown rendering
- Allowlisted prototype widgets and workflow nodes
- Prompt-injection resistance in the system prompt
- Honest unavailable and quota states
