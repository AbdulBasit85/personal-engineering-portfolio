import { ARTIFACT_LIMITS } from './limits'
import type { ArtifactEnv, ArtifactRecord } from './types'

export class ArtifactStorageError extends Error {
  readonly code = 'storage_failed' as const

  constructor(message = 'Artifact storage is temporarily unavailable.') {
    super(message)
    this.name = 'ArtifactStorageError'
  }
}

type VisitorQuotaEntry = {
  id: string
  byteSize: number
  expiresAt: number
}

type VisitorQuotaRecord = {
  visitorKey: string
  entries: VisitorQuotaEntry[]
}

const memory = new Map<string, ArtifactRecord>()
const quotaMemory = new Map<string, VisitorQuotaRecord>()

function cacheKey(id: string) {
  return `https://artifacts.local/${id}`
}

function quotaCacheKey(visitorKey: string) {
  return `https://artifacts.local/quota/${visitorKey}`
}

function r2Key(id: string) {
  return `artifacts/${id}.json`
}

function r2QuotaKey(visitorKey: string) {
  return `quotas/${visitorKey}.json`
}

async function cacheStore() {
  try {
    if (typeof caches === 'undefined') return null
    const storage = caches as CacheStorage & { default?: Cache }
    if (storage.default) return storage.default
    return await caches.open('basit-artifacts')
  } catch {
    return null
  }
}

async function visitorKeyFor(visitorId: string) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(visitorId))
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

function isArtifactRecord(value: unknown): value is ArtifactRecord {
  if (!value || typeof value !== 'object') return false
  const record = value as Partial<ArtifactRecord>
  return (
    typeof record.id === 'string' &&
    typeof record.token === 'string' &&
    typeof record.visitorId === 'string' &&
    typeof record.expiresAt === 'number' &&
    typeof record.byteSize === 'number' &&
    typeof record.downloadName === 'string' &&
    Array.isArray(record.files)
  )
}

function isQuotaRecord(value: unknown): value is VisitorQuotaRecord {
  if (!value || typeof value !== 'object') return false
  const record = value as Partial<VisitorQuotaRecord>
  return typeof record.visitorKey === 'string' && Array.isArray(record.entries)
}

function parseJson(text: string) {
  try {
    return JSON.parse(text) as unknown
  } catch {
    throw new ArtifactStorageError('Stored artifact data could not be read.')
  }
}

async function readPersistentJson(env: ArtifactEnv, r2ObjectKey: string, cacheObjectKey: string) {
  if (env.ARTIFACTS) {
    try {
      const object = await env.ARTIFACTS.get(r2ObjectKey)
      if (!object) return null
      return parseJson(await object.text())
    } catch (error) {
      if (error instanceof ArtifactStorageError) throw error
      throw new ArtifactStorageError()
    }
  }

  const cache = await cacheStore()
  if (!cache) return null
  try {
    const cached = await cache.match(cacheObjectKey)
    if (!cached) return null
    return parseJson(await cached.text())
  } catch (error) {
    if (error instanceof ArtifactStorageError) throw error
    throw new ArtifactStorageError()
  }
}

async function writePersistentJson(env: ArtifactEnv, r2ObjectKey: string, cacheObjectKey: string, payload: string) {
  if (env.ARTIFACTS) {
    try {
      await env.ARTIFACTS.put(r2ObjectKey, payload, { expirationTtl: Math.ceil(ARTIFACT_LIMITS.ttlMs / 1000) })
      return
    } catch {
      throw new ArtifactStorageError()
    }
  }

  const cache = await cacheStore()
  if (!cache) return
  try {
    await cache.put(
      cacheObjectKey,
      new Response(payload, {
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': `max-age=${Math.ceil(ARTIFACT_LIMITS.ttlMs / 1000)}`,
        },
      }),
    )
  } catch {
    throw new ArtifactStorageError()
  }
}

async function deletePersistent(env: ArtifactEnv, r2ObjectKey: string, cacheObjectKey: string) {
  try {
    if (env.ARTIFACTS) {
      await env.ARTIFACTS.delete(r2ObjectKey)
      return
    }
    const cache = await cacheStore()
    await cache?.delete(cacheObjectKey)
  } catch {
    // Best-effort cleanup after expiry or failed reads.
  }
}

function activeEntries(entries: VisitorQuotaEntry[]) {
  const now = Date.now()
  return entries.filter((entry) => entry.expiresAt > now)
}

export function resetArtifactMemoryForTests() {
  memory.clear()
  quotaMemory.clear()
}

export function resetArtifactStoreForTests() {
  resetArtifactMemoryForTests()
}

export function expireArtifactForTests(id: string) {
  const record = memory.get(id)
  if (record) record.expiresAt = Date.now() - 1
}

export async function deleteArtifact(id: string, env: ArtifactEnv = {}) {
  memory.delete(id)
  await deletePersistent(env, r2Key(id), cacheKey(id))
}

export async function saveArtifact(record: ArtifactRecord, env: ArtifactEnv = {}) {
  memory.set(record.id, record)
  await writePersistentJson(env, r2Key(record.id), cacheKey(record.id), JSON.stringify(record))
}

export async function loadArtifact(id: string, env: ArtifactEnv = {}) {
  const local = memory.get(id)
  if (local) {
    if (local.expiresAt <= Date.now()) {
      await deleteArtifact(id, env)
      return local
    }
    return local
  }

  const stored = await readPersistentJson(env, r2Key(id), cacheKey(id))
  if (!stored) return null
  if (!isArtifactRecord(stored)) throw new ArtifactStorageError('Stored artifact data could not be read.')
  if (stored.expiresAt <= Date.now()) {
    await deleteArtifact(id, env)
    return stored
  }
  memory.set(id, stored)
  return stored
}

async function loadQuota(visitorId: string, env: ArtifactEnv) {
  const visitorKey = await visitorKeyFor(visitorId)
  const local = quotaMemory.get(visitorKey)
  if (local) {
    const entries = activeEntries(local.entries)
    const next = { visitorKey, entries }
    quotaMemory.set(visitorKey, next)
    if (entries.length !== local.entries.length) await saveQuota(next, env)
    return next
  }

  const stored = await readPersistentJson(env, r2QuotaKey(visitorKey), quotaCacheKey(visitorKey))
  if (!stored) {
    const empty = { visitorKey, entries: [] }
    quotaMemory.set(visitorKey, empty)
    return empty
  }
  if (!isQuotaRecord(stored)) throw new ArtifactStorageError('Stored artifact quota could not be read.')
  const next = { visitorKey, entries: activeEntries(stored.entries) }
  quotaMemory.set(visitorKey, next)
  if (next.entries.length !== stored.entries.length) await saveQuota(next, env)
  return next
}

async function saveQuota(record: VisitorQuotaRecord, env: ArtifactEnv) {
  quotaMemory.set(record.visitorKey, record)
  await writePersistentJson(env, r2QuotaKey(record.visitorKey), quotaCacheKey(record.visitorKey), JSON.stringify(record))
}

export async function listVisitorArtifacts(visitorId: string, env: ArtifactEnv = {}) {
  const quota = await loadQuota(visitorId, env)
  return quota.entries.map((entry) => ({
    id: entry.id,
    byteSize: entry.byteSize,
    expiresAt: entry.expiresAt,
    visitorId,
  }))
}

export async function recordVisitorArtifact(visitorId: string, artifact: Pick<ArtifactRecord, 'id' | 'byteSize' | 'expiresAt'>, env: ArtifactEnv = {}) {
  const quota = await loadQuota(visitorId, env)
  const entries = [...quota.entries.filter((entry) => entry.id !== artifact.id), {
    id: artifact.id,
    byteSize: artifact.byteSize,
    expiresAt: artifact.expiresAt,
  }]
  await saveQuota({ visitorKey: quota.visitorKey, entries }, env)
}

export function storageMode(env: ArtifactEnv = {}) {
  if (env.ARTIFACTS) return 'r2'
  try {
    if (typeof caches !== 'undefined') return 'cache'
  } catch {
    // Cache API is unavailable in this runtime.
  }
  return 'memory'
}
