# Deployment

Do not deploy publicly without authorization.

## Cloudflare Pages settings

| Setting | Value |
| --- | --- |
| Framework | Vite |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Production branch | `main` |
| Node version | 20 or later |

`public/_redirects` keeps SPA routes working.

## Required dashboard configuration

1. Open the Pages project.
2. Go to Settings → Bindings.
3. Add a Workers AI binding.
4. Variable name: `AI`
5. Optional environment variables:
   - `AI_MODEL_CONVERSATION=@cf/zai-org/glm-4.7-flash`
   - `AI_MODEL_REASONING=@cf/openai/gpt-oss-20b`
   - `DAILY_REQUEST_BUDGET=250`
6. Redeploy after adding the binding.

`wrangler.jsonc` records the same binding for local Pages development.

## Local Pages preview with AI

```bash
npx wrangler login
npm run pages:dev
```

Workers AI local development uses the Cloudflare account and consumes free-tier Neurons.

## Git

Preserve the existing repository. Do not create a second repository. Do not push unless asked.
