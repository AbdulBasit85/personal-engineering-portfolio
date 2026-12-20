# AI configuration

## Provider

Cloudflare Workers AI through a native binding named `AI`.

No OpenAI, Anthropic, Gemini, OpenRouter, or paid vector database is required.

## Models

Verified against the Cloudflare catalog on 20 December 2026:

| Role | Default model | Notes |
| --- | --- | --- |
| Conversation | `@cf/zai-org/glm-4.7-flash` | Available, multilingual, streaming, free-tier eligible |
| Reasoning / structured modes | `@cf/openai/gpt-oss-20b` | Available, streaming, reasoning |

`@cf/meta/llama-3.1-8b-instruct-fp8-fast` was requested in the brief. The current model page reports that this ID is deprecated, removed, or not found. It is not the default. Model names remain configurable:

- `AI_MODEL_CONVERSATION`
- `AI_MODEL_REASONING`

## Free tier

Workers AI free allocation is 10,000 Neurons per day, reset at 00:00 UTC. The application also enforces a configurable daily request budget (`DAILY_REQUEST_BUDGET`, default 250) and a per-visitor window.

Paid Workers AI usage is not activated by this project.

## Local inference

Workers AI always runs on Cloudflare. Local options:

```bash
npx wrangler login
npm run worker:dev
```

or place local-only credentials in `.dev.vars` as `LOCAL_WORKERS_AI_ACCOUNT_ID` and `LOCAL_WORKERS_AI_TOKEN`. Never commit that file. Do not set `CLOUDFLARE_API_TOKEN` in Workers Builds.

## Optional Turnstile

Set `TURNSTILE_SECRET` on the server and `VITE_TURNSTILE_SITE_KEY` if bot protection is needed. The current workspace works without Turnstile.
