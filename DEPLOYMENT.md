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

## Optional artifact storage

Artifact generation works without a new Cloudflare resource. Temporary files are kept in Worker memory and the Cache API, then expire after one hour.

Possession of the complete download URL, including the capability token, grants access to that artifact. Do not publish or log those URLs. Visitor identifiers derived from `CF-Connecting-IP` are used only for quota accounting and are not authentication credentials.

Cache-only quotas survive ordinary isolate restarts in the same colo when the Cache API still holds the record. Cache entries can be evicted, are not globally consistent across colos, and are weaker than R2. Isolate memory alone resets quotas when the isolate restarts.

For more durable private downloads and quota counters, create an R2 bucket and add this binding after the bucket exists:

```jsonc
"r2_buckets": [
  { "binding": "ARTIFACTS", "bucket_name": "portfolio-artifacts" }
]
```

Do not add the binding until the bucket is created. R2 is optional and is not required for the current free-tier deployment.

## Local Worker preview

```bash
npx wrangler login
npm run worker:dev
```

Workers AI local development uses the Cloudflare account and consumes free-tier Neurons.
