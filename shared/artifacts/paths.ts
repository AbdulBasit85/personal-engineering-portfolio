import { ARTIFACT_LIMITS } from './limits'

const ALLOWED_EXTENSIONS = new Set([
  'html',
  'css',
  'js',
  'jsx',
  'ts',
  'tsx',
  'json',
  'md',
  'txt',
  'svg',
])

export function isSafeFilename(filename: string) {
  return filename.length > 0 && filename.length <= ARTIFACT_LIMITS.maxFilenameChars
}

export function sanitizeArtifactPath(input: string): string | null {
  const raw = input.replaceAll('\\', '/').trim()
  if (!raw || raw.includes('\0') || raw.startsWith('/') || /^[a-zA-Z]:/.test(raw)) return null
  if (raw.includes('..') || raw.includes('%2e') || raw.includes('%2E') || raw.includes('%2f') || raw.includes('%2F')) {
    return null
  }
  const parts = raw.split('/')
  if (parts.some((part) => !part || part === '.' || part === '..')) return null
  if (!parts.every((part) => /^[A-Za-z0-9._-]+$/.test(part) && isSafeFilename(part))) return null
  const filename = parts.at(-1) ?? ''
  const extension = filename.includes('.') ? filename.split('.').pop()?.toLowerCase() : ''
  if (!extension || !ALLOWED_EXTENSIONS.has(extension)) return null
  return parts.join('/')
}

export function tokensEqual(left: string, right: string) {
  const encoder = new TextEncoder()
  const a = encoder.encode(left)
  const b = encoder.encode(right)
  if (a.byteLength !== b.byteLength) return false
  let diff = 0
  for (let i = 0; i < a.byteLength; i += 1) diff |= a[i] ^ b[i]
  return diff === 0
}

export function isArtifactId(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)
}

export function isArtifactToken(value: string) {
  return /^[A-Za-z0-9_-]{32,128}$/.test(value)
}

export function contentTypeForPath(path: string) {
  const extension = path.split('.').pop()?.toLowerCase()
  if (extension === 'html') return 'text/html; charset=utf-8'
  if (extension === 'css') return 'text/css; charset=utf-8'
  if (extension === 'js' || extension === 'jsx') return 'text/javascript; charset=utf-8'
  if (extension === 'ts' || extension === 'tsx') return 'text/plain; charset=utf-8'
  if (extension === 'json') return 'application/json; charset=utf-8'
  if (extension === 'md') return 'text/markdown; charset=utf-8'
  if (extension === 'svg') return 'image/svg+xml; charset=utf-8'
  return 'text/plain; charset=utf-8'
}

export function byteLength(content: string) {
  return new TextEncoder().encode(content).length
}
