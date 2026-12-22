import { ARTIFACT_LIMITS } from './limits'
import { detectArtifactIntent, isArtifactKind } from './intent'
import { isSafeFilename, sanitizeArtifactPath } from './paths'
import { buildArtifactFiles } from './templates'
import { validateArtifactFiles } from './validate'
import { ArtifactStorageError, listVisitorArtifacts, recordVisitorArtifact, saveArtifact } from './store'
import type { ArtifactEnv, ArtifactGenerateRequest, ArtifactKind, ArtifactRecord, PublicArtifact } from './types'

const visitorLocks = new Map<string, Promise<void>>()

function randomToken() {
  const bytes = new Uint8Array(32)
  crypto.getRandomValues(bytes)
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
}

async function withVisitorLock<T>(visitorId: string, task: () => Promise<T>): Promise<T> {
  const previous = visitorLocks.get(visitorId) ?? Promise.resolve()
  let release!: () => void
  const gate = new Promise<void>((resolve) => {
    release = resolve
  })
  visitorLocks.set(
    visitorId,
    previous.then(() => gate),
  )
  await previous.catch(() => undefined)
  try {
    return await task()
  } finally {
    release()
  }
}

function filenamesAreSafe(downloadName: string, files: { path: string }[]) {
  if (!isSafeFilename(downloadName)) return false
  return files.every((file) => {
    const filename = file.path.split('/').at(-1) ?? ''
    return isSafeFilename(filename) && Boolean(sanitizeArtifactPath(file.path))
  })
}

export function toPublicArtifact(record: ArtifactRecord): PublicArtifact {
  return {
    id: record.id,
    token: record.token,
    name: record.name,
    kind: record.kind,
    mimeType: record.mimeType,
    description: record.description,
    previewable: record.previewable,
    downloadName: record.downloadName,
    files: record.files.map((file) => ({ path: file.path, bytes: new TextEncoder().encode(file.content).length })),
    byteSize: record.byteSize,
    expiresAt: record.expiresAt,
    downloadUrl: `/api/artifacts/${record.id}/download?token=${record.token}`,
    previewUrl: record.previewable ? `/api/artifacts/${record.id}/download?token=${record.token}&inline=1` : null,
  }
}

export async function generateArtifact(
  input: ArtifactGenerateRequest,
  visitorId: string,
  env: ArtifactEnv = {},
): Promise<{ ok: true; artifact: ArtifactRecord } | { ok: false; status: number; code: string; message: string }> {
  const prompt = input.prompt.replaceAll('\0', '').trim()
  if (!prompt) return { ok: false, status: 400, code: 'invalid_prompt', message: 'A prompt is required.' }
  if (prompt.length > ARTIFACT_LIMITS.maxPromptChars) {
    return { ok: false, status: 413, code: 'too_long', message: 'The artifact prompt exceeds the length limit.' }
  }

  const kind: ArtifactKind | null = input.kind ?? detectArtifactIntent(prompt)
  if (!kind || !isArtifactKind(kind)) {
    return { ok: false, status: 400, code: 'invalid_kind', message: 'A supported artifact kind is required.' }
  }

  if (input.filename && (!isSafeFilename(input.filename) || !sanitizeArtifactPath(input.filename))) {
    return { ok: false, status: 400, code: 'invalid_filename', message: 'The filename is invalid or attempts path traversal.' }
  }

  return withVisitorLock(visitorId, async () => {
    try {
      const existing = await listVisitorArtifacts(visitorId, env)
      const usedBytes = existing.reduce((sum, record) => sum + record.byteSize, 0)
      if (existing.length >= ARTIFACT_LIMITS.maxArtifactsPerVisitor || usedBytes >= ARTIFACT_LIMITS.maxVisitorBytes) {
        return { ok: false, status: 429, code: 'quota', message: 'Artifact storage quota reached for this visitor. Try again later.' }
      }

      const built = buildArtifactFiles(kind, prompt, input.filename)
      if (!filenamesAreSafe(built.downloadName, built.files)) {
        return { ok: false, status: 400, code: 'invalid_filename', message: 'The filename is invalid or attempts path traversal.' }
      }
      const validated = validateArtifactFiles(built.files)
      if (!validated.ok) return { ok: false, status: 413, code: 'too_large', message: validated.error }

      const now = Date.now()
      const record: ArtifactRecord = {
        id: crypto.randomUUID(),
        token: randomToken(),
        visitorId,
        createdAt: now,
        expiresAt: now + ARTIFACT_LIMITS.ttlMs,
        name: built.name,
        kind,
        mimeType: built.mimeType,
        description: built.description,
        previewable: built.previewable,
        downloadName: built.downloadName,
        files: built.files,
        byteSize: validated.byteSize,
      }
      await saveArtifact(record, env)
      await recordVisitorArtifact(visitorId, record, env)
      return { ok: true, artifact: record }
    } catch (error) {
      if (error instanceof ArtifactStorageError) {
        return { ok: false, status: 500, code: 'storage_failed', message: 'Artifact storage is temporarily unavailable.' }
      }
      return { ok: false, status: 500, code: 'generation_failed', message: 'The artifact could not be generated.' }
    }
  })
}
