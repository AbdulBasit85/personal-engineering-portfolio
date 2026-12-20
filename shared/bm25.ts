export type Bm25Document = {
  id: string
  text: string
}

const STOP = new Set([
  'a', 'an', 'the', 'and', 'or', 'of', 'to', 'in', 'on', 'for', 'with', 'is', 'are', 'was', 'be', 'as', 'by', 'at', 'from',
])

export function tokenize(input: string): string[] {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s-]/g, ' ')
    .split(/\s+/)
    .map((token) => token.trim())
    .filter((token) => token.length > 1 && !STOP.has(token))
}

export class Bm25Index {
  private readonly docs: { id: string; tokens: string[]; length: number }[]
  private readonly df = new Map<string, number>()
  private readonly avgLength: number
  private readonly k1 = 1.4
  private readonly b = 0.75

  constructor(documents: Bm25Document[]) {
    this.docs = documents.map((doc) => {
      const tokens = tokenize(doc.text)
      return { id: doc.id, tokens, length: tokens.length }
    })
    for (const doc of this.docs) {
      for (const term of new Set(doc.tokens)) {
        this.df.set(term, (this.df.get(term) ?? 0) + 1)
      }
    }
    const total = this.docs.reduce((sum, doc) => sum + doc.length, 0)
    this.avgLength = this.docs.length ? total / this.docs.length : 0
  }

  search(query: string, limit = 6): { id: string; score: number }[] {
    const terms = tokenize(query)
    if (!terms.length || !this.docs.length) return []
    const n = this.docs.length
    const scored = this.docs.map((doc) => {
      const tf = new Map<string, number>()
      for (const token of doc.tokens) tf.set(token, (tf.get(token) ?? 0) + 1)
      let score = 0
      for (const term of terms) {
        const freq = tf.get(term) ?? 0
        if (!freq) continue
        const df = this.df.get(term) ?? 0
        const idf = Math.log(1 + (n - df + 0.5) / (df + 0.5))
        const denom = freq + this.k1 * (1 - this.b + this.b * (doc.length / (this.avgLength || 1)))
        score += idf * ((freq * (this.k1 + 1)) / denom)
      }
      return { id: doc.id, score }
    })
    return scored
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
  }
}
