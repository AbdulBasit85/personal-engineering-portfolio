# Deployment

This repository deploys to **Cloudflare Workers Builds**, not Cloudflare Pages.

## Workers Builds settings

| Setting | Value |
| --- | --- |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |
| Root directory | `/` |
| Production branch | `main` |
| Node version | 20 or later |

`wrangler.jsonc` publishes `./dist` as Worker static assets, serves the React SPA, and routes `/api/*` to `worker/index.ts`.

Do not use `npx wrangler pages deploy`. That command calls the Pages API and fails on a Workers Builds project.

## Authentication

Workers Builds supplies its own deploy token. Do not add `CLOUDFLARE_API_TOKEN` to the Workers Builds environment variables. A custom token overrides the build token and can fail with Cloudflare API authentication error `10000`.

Local optional AI credentials, if used, belong in gitignored `.dev.vars` as `LOCAL_WORKERS_AI_ACCOUNT_ID` and `LOCAL_WORKERS_AI_TOKEN`. Those names are not used by Wrangler deploy.

## Required dashboard configuration

1. Confirm the deploy command is `npx wrangler deploy`.
2. Remove any custom `CLOUDFLARE_API_TOKEN` from Workers Builds variables.
3. Add a Workers AI binding named `AI`.
4. Optional variables:
   - `AI_MODEL_CONVERSATION=@cf/zai-org/glm-4.7-flash`
   - `AI_MODEL_REASONING=@cf/openai/gpt-oss-20b`
   - `DAILY_REQUEST_BUDGET=250`
5. Redeploy after changing bindings or variables.

## Local Worker preview

```bash
npx wrangler login
npm run worker:dev
```

Workers AI local development uses the Cloudflare account and consumes free-tier Neurons.
