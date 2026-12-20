export type CapabilityStatus = 'implemented' | 'in-progress' | 'pending'

export type Product = {
  slug: string
  name: string
  shortName: string
  category: string
  status: string
  statusTone: 'testing' | 'beta' | 'developed' | 'live'
  summary: string
  stack: string[]
  cover: string
  coverAlt: string
  gallery: { src: string; alt: string; caption: string }[]
  vision: string
  problem: string
  solution: string
  architecture: { title: string; detail: string }[]
  capabilities: { name: string; status: CapabilityStatus; detail: string }[]
  decisions: { title: string; detail: string }[]
  automation: string
  roadmap: string[]
  caveats: string[]
  liveUrl?: string
}

export const products: Product[] = [
  {
    slug: 'kynoflow-autonomous-crm',
    name: 'KynoFlow Autonomous CRM',
    shortName: 'KynoFlow',
    category: 'AI-powered CRM · SaaS · Business automation',
    status: 'In testing',
    statusTone: 'testing',
    summary:
      'A revenue operating system concept that moves beyond contact storage toward governed workflows, opportunity intelligence, and AI-assisted business processes.',
    stack: ['Next.js', 'React', 'TypeScript', 'Java', 'Spring Boot', 'JWT', 'H2 / PostgreSQL path'],
    cover: '/images/kynoflow/overview.jpg',
    coverAlt: 'KynoFlow CRM workspace overview with pipeline, tasks, and AI insights',
    gallery: [
      {
        src: '/images/kynoflow/overview.jpg',
        alt: 'KynoFlow dashboard overview',
        caption: 'Workspace overview with CRM activity, forecast, and recommendations. Figures shown are prototype interface data.',
      },
      {
        src: '/images/kynoflow/leads.jpg',
        alt: 'KynoFlow leads table',
        caption: 'Lead management surface with scoring, ownership, and status. Records shown are demonstration data.',
      },
      {
        src: '/images/kynoflow/deals.jpg',
        alt: 'KynoFlow deals pipeline',
        caption: 'Deal pipeline with stage totals. Values are prototype workspace data, not production revenue.',
      },
      {
        src: '/images/kynoflow/command-center.jpg',
        alt: 'KynoFlow AI Command Center',
        caption: 'AI Command Center concept for briefing, queues, and governed actions.',
      },
    ],
    vision:
      'Unify sales operations and move from passive record keeping toward controlled, evidence-informed action. The long-term objective is a traceable revenue loop with explainable recommendations.',
    problem:
      'Sales teams often work across separate contact records, research tools, messaging platforms, deal boards, and follow-up tasks. Context is lost between tools, prioritization is inconsistent, and the next step depends on manual coordination.',
    solution:
      'KynoFlow combines a CRM workspace, modular revenue intelligence, and governed automation. Discovery, research, qualification, action, and learning are treated as distinct responsibilities rather than a chatbot attached to a database.',
    architecture: [
      {
        title: 'Interaction layer',
        detail:
          'Next.js 16, React, and TypeScript provide the workspace shell, reusable forms, and command navigation across CRM and Revenue OS routes.',
      },
      {
        title: 'Service and adapter boundary',
        detail:
          'CRM services switch between demo persistence and API paths. The product UI can be developed independently of storage, and a production path must fail explicitly rather than silently fall back to synthetic records.',
      },
      {
        title: 'Demo adapter',
        detail:
          'Most CRM entities currently persist through localStorage or IndexedDB, with simulated signals and rule-based processing.',
      },
      {
        title: 'API adapter and Java backend',
        detail:
          'Spring Boot 3.4 provides JWT authentication, BCrypt password hashing, workspace membership checks, and lead APIs. Development uses H2 with a PostgreSQL production path.',
      },
    ],
    capabilities: [
      {
        name: 'CRM workspace',
        status: 'implemented',
        detail:
          'Contacts, companies, leads, deals, opportunity views, activity, tasks, and calendar interfaces, with a Command Center as a unified operational surface.',
      },
      {
        name: 'Approval queue and safety engine',
        status: 'implemented',
        detail:
          'Rule-based safety policies, saved approval queue, approve/reject interface, and tested policy rules for supported prototype actions.',
      },
      {
        name: 'Authenticated backend foundation',
        status: 'implemented',
        detail: 'Auth, workspaces, and leads CRUD with workspace isolation on the Spring Boot API.',
      },
      {
        name: 'Revenue intelligence modules',
        status: 'in-progress',
        detail:
          'Opportunity scoring, research, forecasting, and campaign sequencing exist as product modules. The current prototype uses simulated signals.',
      },
      {
        name: 'Live AI inference and outbound execution',
        status: 'pending',
        detail:
          'Live model calls and real outbound actions were not established in the reviewed baseline. Execution currently covers drafts, tasks, and selected demo-state operations.',
      },
      {
        name: 'Production persistence for the full CRM core',
        status: 'pending',
        detail:
          'REST coverage for deals, contacts, companies, and tasks, plus PostgreSQL production deployment, remain on the documented roadmap.',
      },
    ],
    decisions: [
      {
        title: 'UI-first prototype',
        detail:
          'The initial approach validated navigation, complex workflows, and the value proposition before connecting every backend domain.',
      },
      {
        title: 'Governed autonomy',
        detail:
          'Assist, Semi, and Full modes define when proposed actions require approval. High-risk actions remain gated. Automatic transition to a Lost deal is blocked.',
      },
      {
        title: 'AI-first agent mesh deferred',
        detail:
          'Model-driven autonomy is deferred until discovery provenance, evaluation, cost controls, and action safety are reliable.',
      },
    ],
    automation:
      'The core design is a human-governed pipeline: propose, assess risk, authorize, execute allowed actions, and record the result. Policy modes can progressively earn trust. Real external execution remains a future integration.',
    roadmap: [
      'Connect the complete CRM core to Spring Boot and PostgreSQL, with server-side access boundaries and durable activity history.',
      'Introduce permitted discovery and research integrations with evidence, refresh times, confidence, and deduplication.',
      'Add a server-side model gateway with evaluation, budget, and key controls before connected outreach.',
      'Measure acceptance, duplicate rate, proposal quality, overrides, and execution results before updating decision policies.',
    ],
    caveats: [
      'This product is in testing. It is not presented as a production launch.',
      'No active customers, revenue, or unverified integrations are claimed.',
      'Interface metrics in screenshots are prototype or demonstration data.',
    ],
  },
  {
    slug: 'kyno-flowpilot-ai',
    name: 'Kyno FlowPilot AI',
    shortName: 'FlowPilot AI',
    category: 'Browser automation · Chrome extension · Manifest V3',
    status: 'Extension beta',
    statusTone: 'beta',
    summary:
      'A Chrome extension for Smart Refresh, conditional page monitoring, and activity-aware protection so browser automation does not interrupt active work.',
    stack: ['Chrome MV3', 'React', 'TypeScript', 'Vite', 'Tailwind CSS', 'IndexedDB'],
    cover: '/images/flowpilot/dashboard.jpg',
    coverAlt: 'Kyno FlowPilot AI dashboard and Smart Refresh side panel',
    gallery: [
      {
        src: '/images/flowpilot/dashboard.jpg',
        alt: 'FlowPilot AI overview dashboard and extension panel',
        caption:
          'Automation dashboard and Smart Refresh panel. Counters shown are the local extension interface, not public usage metrics.',
      },
    ],
    vision:
      'Make repetitive browser monitoring configurable, observable, and interruptible. The product is designed to watch permitted pages without treating every reload as the only available action.',
    problem:
      'Traditional refresh extensions rely on intervals. They can reload a page while a person is typing, miss meaningful changes inside a single-page application, and lose session context after navigation, extension updates, or a service-worker restart.',
    solution:
      'FlowPilot combines user-configured refresh sessions with page observation and human-activity detection. Refresh becomes a managed operation, while FlowWatch evaluates text, elements, URL, title, and DOM conditions.',
    architecture: [
      {
        title: 'Popup and extension UI',
        detail: 'React, TypeScript, and Vite provide session configuration, Smart Refresh controls, and the automation dashboard.',
      },
      {
        title: 'Background service worker',
        detail:
          'Manifest V3 background runtime owns session state, message handling, refresh scheduling, and recovery after worker restart.',
      },
      {
        title: 'Content script runtime',
        detail:
          'Injected scripts observe page conditions, bridge activity events, and synchronize with the worker through typed messages.',
      },
      {
        title: 'Local session storage',
        detail: 'Refresh configuration, session records, and recovery state persist locally so automation can resume after interruption.',
      },
    ],
    capabilities: [
      {
        name: 'Smart Refresh',
        status: 'implemented',
        detail:
          'Fixed, random, and adaptive interval strategies with current-tab, selected-tab, and domain targeting. Start, pause, resume, and stop controls are explicit. Soft refresh is deferred; v0.1 uses full page refresh.',
      },
      {
        name: 'Human activity detection',
        status: 'implemented',
        detail:
          'Activity-aware pause is designed around trusted typing, clicks, movement, scrolling, and visibility so automation can yield to active work.',
      },
      {
        name: 'FlowWatch page monitoring',
        status: 'in-progress',
        detail:
          'Condition monitoring for text, elements, URL, title, and DOM mutations is part of the implemented extension architecture. Remaining real-browser acceptance continues.',
      },
      {
        name: 'AI Automation Builder',
        status: 'pending',
        detail:
          'The AI Builder is a product surface. Live model calls and public Chrome Web Store availability are not established by the available evidence.',
      },
    ],
    decisions: [
      {
        title: 'Single authority for session state',
        detail: 'The background runtime manages sessions. The popup sends commands, and content scripts report observations.',
      },
      {
        title: 'Hybrid monitoring',
        detail:
          'Timer-only refresh is simple but can interrupt work. Observation-only monitoring can miss conditions outside the observed DOM. The combined design keeps refresh deliberate.',
      },
      {
        title: 'Permissions and privacy',
        detail:
          'Monitoring is limited to user-configured pages. The extension is not presented as a comprehensive security scanner or vulnerability detector.',
      },
    ],
    automation:
      'Automation is interruptible by design. Sessions can pause on human activity, recover after navigation or worker restart, and keep refresh as an explicit user-controlled action.',
    roadmap: [
      'Complete remaining real-browser acceptance and lifecycle regressions, including permission revocation and restricted-page behavior.',
      'Document permissions and data practices before any marketplace submission.',
      'Explore natural-language rule creation with visible, editable conditions and explicit approval. Live model integration remains a future capability.',
    ],
    caveats: [
      'Status is based on the FlowPilot AI source: an implemented extension beta, not a published Chrome Web Store product.',
      'The original brief described an API-exposure detector. The current source implements browser automation, Smart Refresh, and page monitoring.',
      'No comprehensive vulnerability detection or security guarantee is claimed.',
    ],
  },
  {
    slug: 'britqual',
    name: 'BritQual International',
    shortName: 'BritQual',
    category: 'Education technology · Awarding body management',
    status: 'Live',
    statusTone: 'live',
    summary:
      'A digital awarding-body management platform for qualifications, units, colleges, learners, assessment, verification, and academic documentation.',
    stack: ['React', 'TypeScript', 'Vite', 'PHP 8.1', 'MySQL 8', 'PDF / QR generation', 'GitHub Actions'],
    cover: '/images/britqual/homepage.jpg',
    coverAlt: 'BritQual International public website homepage',
    liveUrl: 'https://britqualinternational.co.uk',
    gallery: [
      {
        src: '/images/britqual/homepage.jpg',
        alt: 'BritQual International homepage',
        caption: 'Public website for qualification discovery, centre partnership, and certificate verification.',
      },
      {
        src: '/images/britqual/full-page.jpg',
        alt: 'BritQual International public website full page',
        caption: 'Public catalogue, centre journey, and verification surfaces. No learner records are shown.',
      },
    ],
    vision:
      'Connect qualification administration, approved centres, learner delivery, assessment, and verifiable credential issuance in one accountable operating system.',
    problem:
      'Academic administration is often distributed across spreadsheets, separate college processes, and manually generated documents. When the same records determine enrolment, credit eligibility, assessment verification, and awards, inconsistent data undermines both operations and document integrity.',
    solution:
      'BritQual uses a version-aware academic domain model. Qualifications, units, credits, learning outcomes, and criteria stay linked to the published version. Enrolment retains the version on which the learner entered. Eligibility, approval, and issuance remain separate business states.',
    architecture: [
      {
        title: 'Role-aware interfaces',
        detail: 'React, TypeScript, and Vite power the public website, Super Admin portal, and college portal.',
      },
      {
        title: 'PHP domain API',
        detail:
          'PHP 8.1 services handle tenant checks, sessions, academic transitions, and document requests. Earlier cloud prototypes are distinct from the live PHP/MySQL implementation.',
      },
      {
        title: 'MySQL academic records',
        detail:
          'Qualification versions, learners, enrolments, reviews, invoices, and audit records are stored relationally, with additive migrations.',
      },
      {
        title: 'Document and deployment path',
        detail:
          'PDF and QR generation produce controlled academic documents. Reviewed packages deploy through GitHub Actions and FTPS, excluding environment files, storage, and database dumps.',
      },
    ],
    capabilities: [
      {
        name: 'Qualification and unit management',
        status: 'implemented',
        detail:
          'Versioned qualification definitions, required and optional units, credit handling, import review, and publication checks.',
      },
      {
        name: 'College and centre workflows',
        status: 'implemented',
        detail:
          'Centre application, approval, expiry checks, college login, and version-specific delivery permission.',
      },
      {
        name: 'Learner registration and enrolment',
        status: 'implemented',
        detail:
          'Staff-managed learner records, cohorts, registration wizard, and version-bound enrolment. Learner self-service login is not implemented.',
      },
      {
        name: 'IQA / EQA verification',
        status: 'implemented',
        detail:
          'Assessment attempts, independent internal and external review gates, and completion checks before an award can proceed.',
      },
      {
        name: 'Certificate, transcript, and Statement of Results',
        status: 'implemented',
        detail:
          'Certificate of Achievement, Transcript of Academic Record, and Statement of Results with QR-based public verification, unique references, revocation, and reissue routes.',
      },
      {
        name: 'Live payments, email delivery, and MFA',
        status: 'pending',
        detail:
          'Stripe test checkout exists separately from official settlement. Live charging, automated email delivery, MFA, and learner self-service remain unfinished.',
      },
    ],
    decisions: [
      {
        title: 'Custom domain model',
        detail:
          'A general LMS can publish courses. Specialized academic authorization, independent verification, and historical award records justify a dedicated application.',
      },
      {
        title: 'Decimal credit handling',
        detail: 'Credit values are treated as exact academic quantities rather than truncated whole numbers.',
      },
      {
        title: 'Issuance from verified state',
        detail:
          'Documents are generated from academic eligibility and administrative authorization. A generated file is never treated as proof of completion by itself.',
      },
    ],
    automation:
      'Academic workflows are governed rather than autonomous. Assessment, IQA, EQA, finance status, and issuance remain distinct checks so incomplete awards are rejected instead of inferred.',
    roadmap: [
      'Complete remaining staff access, centre monitoring, bulk academic review, and pricing workflows.',
      'Extend appeals, reasonable adjustments, complaints, and independent sampling.',
      'Finish verified payment reconciliation, MFA, backup drills, and accessibility work before wider rollout.',
    ],
    caveats: [
      'BritQual International has a live public website. It is not presented as externally accredited or Ofqual-recognised.',
      'No private learner information, credentials, or confidential production data is published here.',
      'Public website reference: britqualinternational.co.uk.',
    ],
  },
]

const aiLab: Product = {
  slug: 'ai-engineering-lab',
  name: 'AI Engineering Lab',
  shortName: 'AI Lab',
  category: 'AI product engineering · Cloudflare Workers AI · Retrieval',
  status: 'Implemented',
  statusTone: 'developed',
  summary:
    'This portfolio is Abdul Basit’s fourth software product: a working AI engineering lab with Basit AI, retrieval over verified knowledge, structured generation modes, and free-tier controls.',
  stack: ['React', 'TypeScript', 'Vite', 'Cloudflare Pages Functions', 'Workers AI', 'BM25'],
  cover: '/images/ai-lab/cover.svg',
  coverAlt: 'AI Engineering Lab architecture cover showing the React workspace, Pages Functions, retrieval, and Workers AI binding',
  gallery: [
    {
      src: '/images/ai-lab/cover.svg',
      alt: 'AI Engineering Lab architecture cover',
      caption: 'Architecture cover for the portfolio AI layer. This is a system diagram, not a fabricated product screenshot.',
    },
  ],
  vision:
    'Turn the portfolio into an interactive demonstration of problem analysis, architecture, AI integration, and product ownership.',
  problem:
    'A static portfolio can list skills, but it cannot show how an engineer reasons about unfamiliar requirements, follow-up constraints, or recruiter evidence.',
  solution:
    'Basit AI answers open-ended questions, retrieves verified portfolio knowledge, and runs structured modes for solution design, job-fit evaluation, prototype simulation, workflow simulation, and WordPress consultation.',
  architecture: [
    {
      title: 'React workspace',
      detail: 'The existing Vite React application hosts the conversational workspace, structured renderers, and Engineering X-Ray measurements.',
    },
    {
      title: 'Pages Functions',
      detail: 'Server-side routes validate requests, apply rate limits, retrieve knowledge, and call the Workers AI binding named AI.',
    },
    {
      title: 'BM25 retrieval',
      detail: 'Verified knowledge files are indexed locally. Personal answers are grounded in retrieved documents rather than invented biography.',
    },
    {
      title: 'Workers AI',
      detail: 'Inference uses Cloudflare Workers AI. Conversation uses a configurable multilingual model. Structured modes use a configurable reasoning model.',
    },
  ],
  capabilities: [
    { name: 'Open-ended assistant', status: 'implemented', detail: 'Basit AI streams answers, keeps session memory, and identifies itself as an AI representative.' },
    { name: 'Solution architect', status: 'implemented', detail: 'Structured JSON plans include architecture diagrams, stack options, and follow-up regeneration.' },
    { name: 'Recruiter fit evaluation', status: 'implemented', detail: 'Job descriptions are compared with documented skills using a transparent match formula.' },
    { name: 'Prototype and workflow simulations', status: 'implemented', detail: 'Allowlisted UI widgets and workflow nodes render fictional simulations only.' },
    { name: 'Permanent conversation storage', status: 'pending', detail: 'Conversations stay in the browser session by default and are not written to a database.' },
  ],
  decisions: [
    { title: 'Native AI binding', detail: 'Credentials stay on the server. The frontend never receives a Workers AI token.' },
    { title: 'No fake inference', detail: 'If the AI binding or free quota is unavailable, the interface says so and the rest of the portfolio remains usable.' },
    { title: 'Allowlisted rendering', detail: 'Prototype and workflow modes render validated configuration. Arbitrary model-generated code is never executed.' },
  ],
  automation:
    'The lab demonstrates governed AI: retrieval before personal claims, schema validation, rate limits, cancellation, and explicit simulation labels.',
  roadmap: [
    'Bind Workers AI in the Cloudflare Pages dashboard for production inference.',
    'Optionally enable Turnstile if abuse appears.',
    'Expand the verified knowledge files as new public evidence is added.',
  ],
  caveats: [
    'Basit AI is an AI representative. It is not Abdul Basit.',
    'Generated prototypes and workflows are simulations with fictional sample data.',
    'Live inference requires the Cloudflare Workers AI binding and remaining free-tier allocation.',
  ],
}

products.push(aiLab)

export function getProduct(slug: string) {
  return products.find((product) => product.slug === slug)
}
