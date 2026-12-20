export type ExperienceItem = {
  period: string
  title: string
  org: string
  location: string
  summary: string
  points: string[]
}

export const experience: ExperienceItem[] = [
  {
    period: 'January 2026 — Present',
    title: 'Full Stack Engineer (Contract)',
    org: 'SprintOps',
    location: 'Texas, United States · Remote',
    summary:
      'Contract full-stack delivery covering product features, WordPress platforms, and AI-enabled CRM and SaaS capabilities.',
    points: [
      'Develop full-stack web applications and product features with Next.js, Tailwind CSS, reusable components, and APIs.',
      'Build WordPress solutions, integrations, customer-facing portals, and conversion-focused digital experiences.',
      'Contribute to AI-enabled CRM and SaaS capabilities, including intelligent workflows, automation, dashboards, and third-party integrations.',
    ],
  },
  {
    period: 'May 2021 — Present',
    title: 'Senior Frontend Developer',
    org: 'Next Frontier Labs',
    location: 'Punjab, Pakistan',
    summary:
      'Lead frontend delivery for scalable web applications and mentor developers across product, design, backend, and QA.',
    points: [
      'Lead design and development of scalable web applications using React, Angular, Vue.js, and modern full-stack practices.',
      'Translate product and business requirements into responsive, reusable interface components.',
      'Introduced drag-and-drop workflows and communication capabilities; the CV reports a 20% reduction in support queries associated with those improvements.',
      'Improve performance, usability, and accessibility, and promote clean code, testing, review, and deployment standards.',
    ],
  },
  {
    period: 'January 2020 — April 2021',
    title: 'Web Developer',
    org: 'Argon Tech',
    location: 'Pakistan',
    summary: 'Delivered responsive websites and frontend features for client and business requirements.',
    points: [
      'Converted design concepts into functional interfaces.',
      'Supported testing, troubleshooting, production releases, and cross-browser consistency.',
    ],
  },
  {
    period: 'January 2019 — December 2020',
    title: 'Frontend Developer',
    org: 'Sector45',
    location: 'Lahore, Pakistan',
    summary: 'Built responsive frontend interfaces and reusable page components for web projects.',
    points: [
      'Implemented design specifications with attention to layout consistency, usability, and mobile responsiveness.',
      'Improved maintenance quality and defect resolution across delivered interfaces.',
    ],
  },
  {
    period: 'April 2016 — January 2019',
    title: 'Web Developer',
    org: 'WebKit Media',
    location: 'Johar Town, Lahore, Pakistan',
    summary: 'Developed WordPress and OpenCart websites and converted PSD designs into responsive pages.',
    points: [
      'Customized themes, layouts, and frontend components to meet project and client requirements.',
      'Tested and maintained websites across browsers and devices.',
    ],
  },
]

export const independentWork = [
  {
    period: 'In development / testing',
    title: 'Founder & Product Builder',
    org: 'KynoFlow Autonomous CRM',
    summary:
      'Independent AI-powered CRM and revenue operations product. Advanced prototype with selected Spring Boot services. Not presented as a production launch.',
  },
  {
    period: 'Implemented extension beta',
    title: 'Founder & Product Builder',
    org: 'Kyno FlowPilot AI',
    summary:
      'Chrome extension for Smart Refresh, page monitoring, and activity-aware browser automation. Public Chrome Web Store availability is not established.',
  },
  {
    period: 'Live public website',
    title: 'Product Engineer',
    org: 'BritQual International',
    summary:
      'Digital awarding-body management platform covering qualifications, centres, learners, verification, and academic documents. Live at britqualinternational.co.uk. Not presented as an accredited awarding organisation.',
  },
  {
    period: 'Implemented',
    title: 'AI Product Engineer',
    org: 'AI Engineering Lab',
    summary:
      'The portfolio itself: Basit AI, Workers AI integration, BM25 retrieval, structured generation modes, and free-tier operational controls.',
  },
]
