import { corsHeaders } from '../ai/handler'
import { checkRateLimit } from '../ai/rateLimit'
import { LIMITS } from '../limits'
import { generateArtifact, toPublicArtifact } from './generate'
import { isArtifactKind } from './intent'
import { isArtifactId, isArtifactToken, tokensEqual } from './paths'
import { ArtifactStorageError, deleteArtifact, loadArtifact, storageMode } from './store'
import { createZip } from './zip'
import type { ArtifactEnv, ArtifactGenerateRequest, ArtifactRecord } from './types'

function jsonError(status: number, code: string, message: string) {
  return Response.json({ error: { code, message } }, { status, headers: corsHeaders() })
}

function readToken(request: Request) {
  const url = new URL(request.url)
  return request.headers.get('X-Artifact-Token') || url.searchParams.get('token') || ''
}

function artifactHeaders(extra?: HeadersInit) {
  const headers = new Headers(corsHeaders())
  headers.set('Cache-Control', 'no-store')
  headers.set('Referrer-Policy', 'no-referrer')
  headers.set('X-Content-Type-Options', 'nosniff')
  if (extra) {
    new Headers(extra).forEach((value, key) => headers.set(key, value))
  }
  return headers
}

async function authorize(request: Request, id: string, env: ArtifactEnv) {
  if (!isArtifactId(id)) return { error: jsonError(400, 'invalid_id', 'Invalid artifact identifier.') }
  const token = readToken(request)
  if (!isArtifactToken(token)) return { error: jsonError(401, 'unauthorized', 'A valid artifact token is required.') }

  let record: ArtifactRecord | null
  try {
    record = await loadArtifact(id, env)
  } catch (error) {
    if (error instanceof ArtifactStorageError) {
      return { error: jsonError(500, 'storage_failed', 'Artifact storage is temporarily unavailable.') }
    }
    return { error: jsonError(500, 'storage_failed', 'Artifact storage is temporarily unavailable.') }
  }

  if (!record) return { error: jsonError(404, 'not_found', 'Artifact not found or expired.') }
  if (record.expiresAt <= Date.now()) {
    await deleteArtifact(id, env)
    return { error: jsonError(410, 'expired', 'This artifact has expired.') }
  }
  if (!tokensEqual(record.token, token)) {
    return { error: jsonError(403, 'forbidden', 'This artifact is private to the visitor who created it.') }
  }
  return { record }
}

function inlinePreviewHtml(html: string, files: ArtifactRecord['files']) {
  const css = files.find((file) => file.path.endsWith('.css'))
  const js = files.find((file) => file.path.endsWith('.js'))
  let next = html
  if (css) next = next.replace(/<link rel="stylesheet" href="\.\/styles\.css" \/>/, `<style>\n${css.content}\n</style>`)
  if (js) next = next.replace(/<script src="\.\/script\.js"><\/script>/, `<script>\n${js.content}\n</script>`)
  return next
}

function downloadBody(record: ArtifactRecord) {
  if (record.files.length === 1 && !record.downloadName.endsWith('.zip')) {
    return {
      body: record.files[0].content,
      type: record.files[0].contentType,
      name: record.downloadName,
    }
  }
  return {
    body: createZip(record.files),
    type: 'application/zip',
    name: record.downloadName.endsWith('.zip') ? record.downloadName : `${record.downloadName}.zip`,
  }
}

export async function handleArtifactRequest(request: Request, env: ArtifactEnv, visitorId: string) {
  if (request.method === 'OPTIONS') return new Response(null, { headers: artifactHeaders() })

  try {
    const url = new URL(request.url)
    const parts = url.pathname.split('/').filter(Boolean)

    if (parts[0] !== 'api' || parts[1] !== 'artifacts') {
      return jsonError(404, 'not_found', 'Unknown API route.')
    }

    if (parts.length === 3 && parts[2] === 'generate') {
      if (request.method !== 'POST') return jsonError(405, 'method', 'Use POST.')
      let payload: ArtifactGenerateRequest
      try {
        payload = (await request.json()) as ArtifactGenerateRequest
      } catch {
        return jsonError(400, 'invalid_json', 'Request body must be JSON.')
      }
      if (payload.kind && !isArtifactKind(payload.kind)) {
        return jsonError(400, 'invalid_kind', 'Unsupported artifact kind.')
      }
      if (typeof payload.prompt !== 'string') {
        return jsonError(400, 'invalid_prompt', 'A prompt is required.')
      }

      const limit = checkRateLimit(`artifact:${visitorId}`, LIMITS.dailyRequestBudget)
      if (!limit.ok) {
        return jsonError(429, limit.reason, 'Too many artifact requests. Please wait and try again.')
      }

      const result = await generateArtifact(payload, visitorId, env)
      if (!result.ok) return jsonError(result.status, result.code, result.message)
      return Response.json(
        { artifact: toPublicArtifact(result.artifact), storage: storageMode(env) },
        { headers: artifactHeaders() },
      )
    }

    if (parts.length === 3 || (parts.length === 4 && parts[3] === 'download')) {
      if (request.method !== 'GET') return jsonError(405, 'method', 'Use GET.')
      const auth = await authorize(request, parts[2], env)
      if ('error' in auth && auth.error) return auth.error
      const record = auth.record!

      if (parts.length === 3) {
        const publicArtifact = toPublicArtifact(record)
        return Response.json(
          {
            artifact: {
              ...publicArtifact,
              token: undefined,
            },
          },
          { headers: artifactHeaders() },
        )
      }

      const inline = url.searchParams.get('inline') === '1' && record.previewable
      const previewFile = inline ? record.files.find((file) => file.path.endsWith('index.html') || file.path.endsWith('preview.html') || file.path.endsWith('.html')) : undefined
      const previewHtml = previewFile ? inlinePreviewHtml(previewFile.content, record.files) : undefined
      const download = previewHtml && previewFile
        ? { body: previewHtml, type: previewFile.contentType, name: previewFile.path.split('/').pop() || record.downloadName }
        : downloadBody(record)
      const headers = artifactHeaders({
        'Content-Type': download.type,
        'Content-Disposition': `${inline ? 'inline' : 'attachment'}; filename="${download.name}"`,
      })
      if (inline) {
        headers.set('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'")
      }
      return new Response(download.body, { headers })
    }

    return jsonError(404, 'not_found', 'Unknown artifact route.')
  } catch (error) {
    if (error instanceof ArtifactStorageError) {
      return jsonError(500, 'storage_failed', 'Artifact storage is temporarily unavailable.')
    }
    return jsonError(500, 'artifact_failed', 'The artifact request could not be completed.')
  }
}
