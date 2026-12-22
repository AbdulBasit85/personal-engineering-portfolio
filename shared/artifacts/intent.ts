import { ARTIFACT_KINDS, type ArtifactKind } from './types'

const KIND_SET = new Set<string>(ARTIFACT_KINDS)

export function isArtifactKind(value: unknown): value is ArtifactKind {
  return typeof value === 'string' && KIND_SET.has(value)
}

export function detectArtifactIntent(prompt: string): ArtifactKind | null {
  const text = prompt.toLowerCase()
  const wantsFile = /\b(create|design|generate|build|make|download|export|write)\b/.test(text)
  if (!wantsFile && !/\blanding page\b/.test(text)) return null

  if (/\b(react\/vite|vite project|react project|complete react|project zip)\b/.test(text)) return 'react-project'
  if (/\breact component\b/.test(text) || (/\breact\b/.test(text) && /\bcomponent\b/.test(text))) return 'react-component'
  if (/\blanding page\b/.test(text) || (/\b(website|web page|homepage)\b/.test(text) && /\b(doctor|clinic|medical|theme)\b/.test(text))) {
    return 'landing-page'
  }
  if (/\b(html file|standalone html|html page)\b/.test(text)) return 'html'
  if (/\bcss file\b/.test(text) || (/\bcss\b/.test(text) && /\b(file|stylesheet)\b/.test(text))) return 'css'
  if (/\b(javascript|js) file\b/.test(text)) return 'javascript'
  if (/\bmarkdown\b/.test(text) || /\bmd file\b/.test(text)) return 'markdown'
  if (/\bjson file\b/.test(text) || (/\bjson\b/.test(text) && /\b(file|document)\b/.test(text))) return 'json'
  if (/\btext file\b/.test(text) || /\btxt file\b/.test(text)) return 'text'
  if (/\b(downloadable|zip)\b/.test(text) && /\b(site|website|page)\b/.test(text)) return 'landing-page'
  return null
}

export function detectTheme(prompt: string) {
  const text = prompt.toLowerCase()
  if (/\b(doctor|clinic|medical|physician|healthcare)\b/.test(text)) return 'doctor'
  return 'studio'
}
