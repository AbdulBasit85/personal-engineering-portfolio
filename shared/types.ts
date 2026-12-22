import type { PublicArtifact } from './artifacts/types'

export type AiMode =
  | 'ask'
  | 'solution'
  | 'fit'
  | 'prototype'
  | 'workflow'
  | 'wordpress'

export type ChatRole = 'user' | 'assistant' | 'system'

export type ChatMessage = {
  role: ChatRole
  content: string
}

export type KnowledgeDoc = {
  id: string
  title: string
  category: string
  href: string
  text: string
  tags: string[]
}

export type RetrievalHit = {
  id: string
  title: string
  href: string
  category: string
  score: number
  excerpt: string
}

export type AiRequest = {
  mode: AiMode
  messages: ChatMessage[]
  conversationId?: string
  regenerate?: boolean
}

export type StreamMeta = {
  conversationId: string
  mode: AiMode
  model: string
  provider: 'cloudflare-workers-ai'
  sources: RetrievalHit[]
  retrievalMs: number
  diagnostics?: {
    query: string
    intents: string[]
    hits: { id: string; category: string; score: number }[]
  }
}

export type StreamDone = {
  latencyMs: number
  ttftMs: number | null
  usage?: { promptTokens?: number; completionTokens?: number }
  schemaValid?: boolean
  structured?: unknown
  artifact?: PublicArtifact
}

export type SolutionPlan = {
  problemSummary: string
  recommendedSolution: string
  userRoles: string[]
  functionalRequirements: string[]
  technologyStack: string[]
  alternativeTechnologies: string[]
  databaseEntities: { name: string; fields: string[] }[]
  apiStructure: { method: string; path: string; purpose: string }[]
  architecture: { nodes: { id: string; label: string; layer: string }[]; edges: { from: string; to: string; label?: string }[] }
  automationOpportunities: string[]
  securityConsiderations: string[]
  scalabilityConsiderations: string[]
  implementationPhases: { name: string; outcome: string }[]
  estimatedEffort: string
  relevantExperience: { title: string; href: string; why: string }[]
}

export type FitAssessment = {
  requiredSkills: string[]
  preferredSkills: string[]
  responsibilities: string[]
  experienceRequirements: string[]
  industryRequirements: string[]
  locationRequirements: string[]
  matchingSkills: string[]
  relevantExperience: string[]
  supportingProjects: { title: string; href: string }[]
  transferableSkills: string[]
  missingDocumentedExperience: string[]
  clarificationNeeded: string[]
  interviewQuestions: string[]
  firstThirtyDays: string[]
  candidateSummary: string
}

export type PrototypeConfig = {
  title: string
  theme: 'dark' | 'light'
  simulation: true
  navigation: { id: string; label: string }[]
  views: PrototypeView[]
}

export type PrototypeView = {
  id: string
  title: string
  widgets: PrototypeWidget[]
}

export type PrototypeWidget =
  | { type: 'stats'; items: { label: string; value: string }[] }
  | { type: 'table'; title: string; columns: string[]; rows: string[][]; searchable?: boolean; filterColumn?: string }
  | { type: 'chart'; title: string; kind: 'bar' | 'line'; labels: string[]; values: number[] }
  | { type: 'form'; title: string; fields: { name: string; label: string; kind: 'text' | 'select' | 'textarea'; options?: string[] }[] }
  | { type: 'kanban'; title: string; columns: { name: string; cards: { title: string; status: string }[] }[] }
  | { type: 'approvals'; title: string; items: { id: string; title: string; requester: string; status: 'pending' | 'approved' | 'rejected' }[] }
  | { type: 'detail'; title: string; fields: { label: string; value: string }[] }

export type WorkflowConfig = {
  title: string
  simulation: true
  nodes: WorkflowNode[]
  edges: { from: string; to: string; label?: string }[]
}

export type WorkflowNode = {
  id: string
  type: 'trigger' | 'ai' | 'condition' | 'api' | 'database' | 'approval' | 'notification' | 'retry' | 'error'
  label: string
  detail: string
}

export type WordpressAdvice = {
  recommendation: string
  architecture: string
  plugins: string[]
  customDevelopment: string[]
  integrations: string[]
  performance: string[]
  maintenance: string[]
  estimatedEffort: string
  caveat: string
}
