export const expertiseGroups = [
  {
    title: 'Enterprise and full-stack engineering',
    emphasis: true,
    items: ['React', 'Next.js', 'TypeScript', 'Java', 'Spring Boot', 'REST APIs', 'PHP', 'JavaScript'],
    detail:
      'Product interfaces, authenticated APIs, workspace isolation, and systems that can move from prototype to durable persistence.',
  },
  {
    title: 'AI and intelligent automation',
    emphasis: true,
    items: ['AI agents', 'n8n', 'AI-assisted workflows', 'Governed automation', 'Approval policies', 'API integrations'],
    detail:
      'Automation is designed with explicit decision boundaries, review queues, and human control rather than unrestricted autonomous action.',
  },
  {
    title: 'WordPress and digital platforms',
    emphasis: true,
    items: ['WordPress', 'Custom themes', 'WooCommerce', 'LearnDash / Tutor LMS', 'Elementor', 'WPML', 'PHP / MySQL'],
    detail:
      'Custom functionality, integrations, LMS and commerce workflows, and business platforms beyond standard theme assembly.',
  },
  {
    title: 'Data, quality, and delivery',
    emphasis: false,
    items: ['PostgreSQL', 'MySQL', 'Microsoft SQL Server', 'ClickHouse', 'Docker', 'Jenkins', 'Kafka', 'Camunda', 'Drools', 'FHIR / BCDA', 'Cloudflare'],
    detail:
      'Relational and analytical data stores, workflow and rules engines, healthcare interoperability, deployment packaging, and operational constraints. Public case-study evidence is strongest for MySQL, PostgreSQL paths, PHP, and Cloudflare.',
  },
]

export const approach = [
  {
    step: '01',
    title: 'Problem discovery',
    detail: 'Start with the operational problem, the people affected, and the cost of the current workaround.',
  },
  {
    step: '02',
    title: 'Business and technical analysis',
    detail: 'Separate the business opportunity from the implementation request, then identify constraints, risks, and success conditions.',
  },
  {
    step: '03',
    title: 'Solution architecture',
    detail: 'Define domain boundaries, data ownership, authorization, and the path from prototype to a maintainable system.',
  },
  {
    step: '04',
    title: 'Technology selection',
    detail: 'Match the stack to the runtime: server APIs, browser extensions, shared hosting, or a CMS platform.',
  },
  {
    step: '05',
    title: 'Development and integration',
    detail: 'Build the product surface and the underlying workflows together, including adapters, permissions, and failure states.',
  },
  {
    step: '06',
    title: 'Testing and validation',
    detail: 'Validate lifecycle, authorization, document integrity, and recovery before treating a capability as complete.',
  },
  {
    step: '07',
    title: 'Deployment and continuous improvement',
    detail: 'Release in measured stages, keep unverified claims out of the product story, and improve from observed evidence.',
  },
]
