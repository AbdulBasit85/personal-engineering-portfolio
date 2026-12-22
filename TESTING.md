# Testing

## Automated

```bash
npm test
npm run lint
npm run build
```

Unit and integration tests cover:

- BM25 retrieval
- Portfolio profile, employment, project, skills, WordPress, and AI-product retrieval
- Context injection of retrieved documents into the Workers AI request
- Grounded knowledge injection into the Workers AI request
- Deterministic fit scoring
- JSON extraction and prototype allowlisting
- Request length and injection detection
- Handler validation, missing-binding 503, and streamed responses from a test binding
- Production Worker routing for `/api/health`, `/api/chat`, and SPA asset fallback
- SSE parsing across chunk boundaries, UTF-8 tokens, stream completion, and cancellation
- Incremental assistant message assembly and regenerate/stop state
- Artifact generation, ZIP packaging, private downloads, path traversal rejection, and size limits
- Artifact filename length, expired metadata cleanup, capability URL access, storage failures, concurrent quota enforcement, and isolate-restart quota persistence

## Manual AI checks

Use unfamiliar questions after Workers AI is connected:

- Design a dairy farm management system.
- Build an inventory system for 100 warehouses.
- How can I automate an insurance quotation process?
- Can I develop this using WordPress?
- How will the solution support 100,000 users?
- Explain the architecture in Roman Urdu.
- What experience does Abdul have with Kubernetes?
- Why should we hire Abdul?
- Generate a dental clinic dashboard.
- Reduce the cost of the previous solution.
- Replace PostgreSQL with MySQL.
- Add human approval before sending emails.

Confirm follow-up questions keep context.

## Unavailable AI

Without a binding, `/api/chat` must return a transparent unavailable message. Portfolio pages must still work.

## Responsive and accessibility

Check homepage, workspace, WordPress consultant, case studies, recruiter/client toggles, and X-Ray on desktop and mobile. Keyboard focus, labels, and reduced-motion behaviour should remain intact.
