import { Bm25Index } from './bm25'
import { knowledgeDocs } from './knowledge'
import type { ChatMessage, KnowledgeDoc, RetrievalHit } from './types'

export type RetrievalIntent = 'overview' | 'profile' | 'experience' | 'projects' | 'skills' | 'wordpress' | 'ai'

export type RetrievalDiagnostics = {
  query: string
  intents: RetrievalIntent[]
  hits: { id: string; category: string; score: number }[]
}

const CATEGORY_ALIASES: Record<string, string> = {
  profile: 'about biography profile who is abdul basit portfolio',
  experience: 'employment history career job employer professional experience current role worked',
  projects: 'product project portfolio built developed case study',
  skills: 'skills stack technology technologies specializations',
  wordpress: 'wordpress woocommerce lms plugin digital platforms',
  services: 'services consulting engagement',
  capabilities: 'capabilities products maturity',
  'case-studies': 'case studies architecture decisions',
  principles: 'principles approach governance',
}

function indexText(doc: KnowledgeDoc) {
  return [doc.id, doc.title, doc.category, doc.tags.join(' '), CATEGORY_ALIASES[doc.category] ?? '', doc.text].join(' ')
}

const index = new Bm25Index(knowledgeDocs.map((doc) => ({ id: doc.id, text: indexText(doc) })))

function expandQuery(query: string) {
  const lower = query.toLowerCase()
  const extras: string[] = []
  if (/\b(who is|about|profile|abdul|basit)\b/.test(lower)) extras.push('professional profile senior full stack engineer')
  if (/\b(experience|employment|career|professional)\b/.test(lower)) extras.push('employment experience career role company')
  if (/\b(product|products|project|projects|built|developed|portfolio)\b/.test(lower)) extras.push('project product built developed')
  if (/\b(skill|skills|java|spring|technology|technologies)\b/.test(lower)) extras.push('technical skills technology stack')
  if (/\b(wordpress|woocommerce|lms|learndash|elementor|wpml)\b/.test(lower)) extras.push('wordpress engineering capabilities learndash tutor lms')
  if (/\bkynoflow\b/.test(lower) && /\b(crm|autonomous)\b/.test(lower)) extras.push('kynoflow autonomous crm')
  if (/\b(chrome|google)\b/.test(lower) && /\bextension\b/.test(lower) || (/\bkynoflow\b/.test(lower) && /\bextension\b/.test(lower))) {
    extras.push('flowpilot chrome extension browser productivity kyno flowpilot')
  }
  if (/\bbritqual\b/.test(lower)) extras.push('britqual awarding body qualification learner enrolment academic verification')
  if (/\bflowpilot\b/.test(lower)) extras.push('flowpilot chrome extension')
  if (/\bai\b/.test(lower)) extras.push('ai engineering lab workers ai retrieval')
  return [query, ...extras].join(' ')
}

function prefersBrowserExtension(query: string) {
  return /\b(extension|chrome|google)\b/i.test(query) && !/\bcrm\b/i.test(query)
}

function namedProjectIds(query: string) {
  const lowered = query.toLowerCase()
  return knowledgeDocs
    .filter((doc) => doc.category === 'projects')
    .filter((doc) => {
      const names = [doc.id, doc.title, ...doc.tags].map((value) => value.toLowerCase())
      return names.some((name) => name.length > 2 && lowered.includes(name))
    })
    .map((doc) => doc.id)
}

export function detectIntents(query: string): RetrievalIntent[] {
  const q = query.toLowerCase()
  const intents = new Set<RetrievalIntent>()
  const aboutPerson = /\b(abdul|basit|portfolio|who is|tell me about|hire)\b/.test(q)
  const pronounFollowUp = /\b(he|his|him)\b/.test(q)

  if (aboutPerson) {
    intents.add('overview')
    intents.add('profile')
  }
  if (/\b(experience|employment|employer|employers|career|job|jobs|worked|history|sprintops|professional)\b/.test(q)) {
    intents.add('experience')
  }
  if (/\b(product|products|project|projects|built|build|developed|kynoflow|britqual|flowpilot|crm)\b/.test(q)) {
    intents.add('projects')
  }
  if (/\b(skill|skills|java|spring|react|stack|kubernetes|technology|technologies)\b/.test(q)) {
    intents.add('skills')
  }
  if (/\b(wordpress|woocommerce|learndash|lms|elementor|wpml|plugin)\b/.test(q)) {
    intents.add('wordpress')
  }
  if (/\b(ai|artificial intelligence|workers ai|rag)\b/.test(q)) {
    intents.add('ai')
  }
  if (pronounFollowUp && (intents.has('experience') || intents.has('projects') || intents.has('skills') || intents.has('ai'))) {
    intents.add('overview')
    intents.add('profile')
  }
  return [...intents]
}

function pinnedIds(query: string, intents: RetrievalIntent[]) {
  const ids: string[] = []
  const named = namedProjectIds(query)
  const overview = intents.includes('overview')

  if (overview || intents.includes('profile')) ids.push('profile')
  if (overview || intents.includes('experience')) {
    ids.push(...knowledgeDocs.filter((doc) => doc.category === 'experience').map((doc) => doc.id))
  }
  if (named.length && !overview) {
    ids.push(...named, 'case-studies')
  } else if (overview || intents.includes('projects')) {
    ids.push(...knowledgeDocs.filter((doc) => doc.category === 'projects').map((doc) => doc.id), 'case-studies', 'capabilities')
  }
  if (overview || intents.includes('skills')) ids.push('skills')
  if (intents.includes('wordpress')) ids.push('wordpress')
  if (intents.includes('ai')) ids.push('ai-lab', 'flowpilot', 'kynoflow', 'case-studies')
  return [...new Set(ids)]
}

function toHit(doc: KnowledgeDoc, score: number): RetrievalHit {
  return {
    id: doc.id,
    title: doc.title,
    href: doc.href,
    category: doc.category,
    score: Number(score.toFixed(3)),
    excerpt: doc.text,
  }
}

export function buildRetrievalQuery(messages: Pick<ChatMessage, 'role' | 'content'>[]) {
  const users = messages.filter((message) => message.role === 'user').map((message) => message.content.trim()).filter(Boolean)
  const latest = users.at(-1) ?? ''
  const previous = users.at(-2)
  if (previous && /\b(he|his|him|that|those|it|this|more|also|they)\b/i.test(latest)) {
    return `${previous}\n${latest}`
  }
  return latest
}

export function retrieveKnowledge(query: string, limit = 8): RetrievalHit[] {
  const intents = detectIntents(query)
  const pinned = pinnedIds(query, intents)
  const bm25 = index.search(expandQuery(query), Math.max(limit, 10))
  const scores = new Map<string, number>()

  for (const hit of bm25) scores.set(hit.id, hit.score)
  pinned.forEach((id, position) => {
    scores.set(id, (scores.get(id) ?? 0) + 12 - position * 0.01)
  })
  if (prefersBrowserExtension(query)) {
    scores.set('flowpilot', (scores.get('flowpilot') ?? 0) + 20)
  }

  const selected = [...scores.entries()]
    .filter(([, score]) => score > 0)
    .sort((a, b) => b[1] - a[1])
    .map(([id]) => id)

  const cap = Math.max(limit, pinned.length)
  const ids = selected.slice(0, cap)
  for (const id of pinned) {
    if (!ids.includes(id)) ids.push(id)
  }

  return ids.flatMap((id) => {
    const doc = knowledgeDocs.find((item) => item.id === id)
    if (!doc) return []
    return [toHit(doc, scores.get(id) ?? 0)]
  })
}

export function knowledgeContext(hits: RetrievalHit[]): string {
  if (!hits.length) {
    return 'No verified portfolio documents matched this question. Do not claim the portfolio has no such information until relevant profile, experience, project, and skills sources have been checked. If a specific detail is absent, say it has not been provided.'
  }
  return hits
    .map((hit, index) => {
      const doc = knowledgeDocs.find((item) => item.id === hit.id)
      const body = doc?.text ?? hit.excerpt
      return `[${index + 1}] ${hit.title} (${hit.category}, ${hit.href})\n${body}`
    })
    .join('\n\n')
}

export function retrievalDiagnostics(query: string, hits: RetrievalHit[]): RetrievalDiagnostics {
  return {
    query,
    intents: detectIntents(query),
    hits: hits.map((hit) => ({ id: hit.id, category: hit.category, score: hit.score })),
  }
}

export function isLocalDiagnosticRequest(request: Request) {
  const host = new URL(request.url).hostname
  return host === 'localhost' || host === '127.0.0.1'
}
