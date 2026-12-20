import profile from '../knowledge/profile.json'
import experience from '../knowledge/experience.json'
import skills from '../knowledge/skills.json'
import projects from '../knowledge/projects.json'
import wordpress from '../knowledge/wordpress.json'
import services from '../knowledge/services.json'
import principles from '../knowledge/principles.json'
import capabilities from '../knowledge/capabilities.json'
import caseStudies from '../knowledge/case-studies.json'
import type { KnowledgeDoc } from './types'

export const verifiedSkills = [
  'React',
  'Next.js',
  'TypeScript',
  'JavaScript',
  'Java',
  'Spring Boot',
  'PHP',
  'WordPress',
  'WooCommerce',
  'Elementor',
  'Custom Plugin Development',
  'LearnDash',
  'Tutor LMS',
  'WPML',
  'REST APIs',
  'PostgreSQL',
  'MySQL',
  'SQL Server',
  'ClickHouse',
  'n8n',
  'AI Agents',
  'Docker',
  'Jenkins',
  'Kafka',
  'Camunda',
  'Drools',
  'FHIR',
  'BCDA',
  'Angular',
  'Vue.js',
  'Tailwind CSS',
  'HTML',
  'CSS',
  'Git',
  'GitHub Actions',
  'Cloudflare',
]

export const knowledgeDocs: KnowledgeDoc[] = [
  profile,
  ...experience,
  skills,
  ...projects,
  wordpress,
  services,
  principles,
  capabilities,
  caseStudies,
]

export const skillAliases: Record<string, string[]> = {
  react: ['react', 'react.js'],
  'next.js': ['next.js', 'nextjs', 'next'],
  typescript: ['typescript', 'ts'],
  javascript: ['javascript', 'js'],
  java: ['java'],
  'spring boot': ['spring boot', 'springboot', 'spring'],
  php: ['php'],
  wordpress: ['wordpress', 'wp'],
  woocommerce: ['woocommerce', 'woo'],
  mysql: ['mysql'],
  postgresql: ['postgresql', 'postgres'],
  'sql server': ['sql server', 'mssql'],
  docker: ['docker'],
  kubernetes: ['kubernetes', 'k8s'],
  fhir: ['fhir'],
  kafka: ['kafka'],
  camunda: ['camunda'],
  drools: ['drools'],
  python: ['python'],
  clickhouse: ['clickhouse'],
  n8n: ['n8n'],
}
