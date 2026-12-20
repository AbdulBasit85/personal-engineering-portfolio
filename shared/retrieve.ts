import { Bm25Index } from './bm25'
import { knowledgeDocs } from './knowledge'
import type { RetrievalHit } from './types'

const index = new Bm25Index(knowledgeDocs.map((doc) => ({ id: doc.id, text: `${doc.title} ${doc.tags.join(' ')} ${doc.text}` })))

export function retrieveKnowledge(query: string, limit = 5): RetrievalHit[] {
  return index.search(query, limit).map((hit) => {
    const doc = knowledgeDocs.find((item) => item.id === hit.id)!
    return {
      id: doc.id,
      title: doc.title,
      href: doc.href,
      category: doc.category,
      score: Number(hit.score.toFixed(3)),
      excerpt: doc.text.slice(0, 420),
    }
  })
}

export function knowledgeContext(hits: RetrievalHit[]): string {
  if (!hits.length) {
    return 'No verified portfolio documents matched this question. If the question is about Abdul Basit, say the information has not been provided.'
  }
  return hits
    .map((hit, index) => `[${index + 1}] ${hit.title} (${hit.href})\n${hit.excerpt}`)
    .join('\n\n')
}
