# Abdul Basit Engineering Portfolio

Interactive AI-powered engineering portfolio for **Abdul Basit**, Senior Full-Stack Engineer in Lahore, Pakistan.

The site remains a React + Vite + TypeScript application. It now includes **Basit AI**, a genuine Cloudflare Workers AI assistant with retrieval over verified portfolio knowledge.

## What this site contains

- Homepage with the original professional sections plus an interactive AI workspace
- Product case studies:
  - `/work/kynoflow-autonomous-crm`
  - `/work/kyno-flowpilot-ai`
  - `/work/britqual`
  - `/work/ai-engineering-lab`
- WordPress engineering page with an AI consultant: `/wordpress`
- Recruiter and Client audience modes
- Engineering X-Ray mode with live request measurements
- Downloadable CV at `/cv/Abdul_Basit_CV.pdf`

## Stack

- React, Vite, TypeScript, Tailwind CSS, React Router
- Cloudflare Workers + static assets
- Cloudflare Workers AI binding named `AI`
- BM25 retrieval over `knowledge/*.json`

## Local development

```bash
npm install
npm run dev
```

`npm run dev` serves the portfolio and `/api/*` routes. Live generation requires either:

1. `npm run worker:dev` after `wrangler login`, or
2. local `.dev.vars` values for `LOCAL_WORKERS_AI_ACCOUNT_ID` and `LOCAL_WORKERS_AI_TOKEN`

If Workers AI is not connected, the workspace says so. It does not invent answers.

## Production build

```bash
npm run build
npm run preview
```

## Tests

```bash
npm test
npm run lint
```

## Honesty rules

Employment history is taken from the CV. Product case studies follow reviewed source and public product notes.

The site does not invent employers, revenue, customers, certifications, or Kubernetes experience. Basit AI is an AI representative, not Abdul Basit.

WordPress remains a major specialization.

## Contact

- LinkedIn: https://www.linkedin.com/in/abdul-basit-72ab4ab1/
- Fiverr: https://www.fiverr.com/abdulbasit612
- Upwork: https://www.upwork.com/freelancers/~019b8db1325bcdd001
- Email: abdulbasiit85@gmail.com

## Further documentation

- [ARCHITECTURE.md](./ARCHITECTURE.md)
- [AI_CONFIGURATION.md](./AI_CONFIGURATION.md)
- [DEPLOYMENT.md](./DEPLOYMENT.md)
- [TESTING.md](./TESTING.md)
- [CONTENT_GUIDE.md](./CONTENT_GUIDE.md)
