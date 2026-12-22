import { ARTIFACT_LIMITS } from './limits'
import { byteLength, sanitizeArtifactPath } from './paths'
import type { ArtifactFile } from './types'

export function validateArtifactFiles(files: ArtifactFile[]) {
  if (!files.length) return { ok: false as const, error: 'At least one file is required.' }
  if (files.length > ARTIFACT_LIMITS.maxFiles) return { ok: false as const, error: 'Too many files in this artifact.' }

  const seen = new Set<string>()
  let total = 0
  for (const file of files) {
    const path = sanitizeArtifactPath(file.path)
    if (!path || path !== file.path) return { ok: false as const, error: 'Artifact paths must be relative, length-limited, and free of traversal.' }
    if (seen.has(path)) return { ok: false as const, error: 'Duplicate artifact paths are not allowed.' }
    seen.add(path)
    const size = byteLength(file.content)
    if (size > ARTIFACT_LIMITS.maxFileBytes) return { ok: false as const, error: 'A generated file exceeds the size limit.' }
    total += size
  }
  if (total > ARTIFACT_LIMITS.maxArtifactBytes) return { ok: false as const, error: 'The artifact exceeds the total size limit.' }
  return { ok: true as const, byteSize: total }
}
