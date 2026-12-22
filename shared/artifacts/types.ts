export const ARTIFACT_KINDS = [
  'landing-page',
  'html',
  'css',
  'javascript',
  'react-component',
  'react-project',
  'markdown',
  'json',
  'text',
] as const

export type ArtifactKind = (typeof ARTIFACT_KINDS)[number]

export type ArtifactFile = {
  path: string
  content: string
  contentType: string
}

export type ArtifactRecord = {
  id: string
  token: string
  visitorId: string
  createdAt: number
  expiresAt: number
  name: string
  kind: ArtifactKind
  mimeType: string
  description: string
  previewable: boolean
  downloadName: string
  files: ArtifactFile[]
  byteSize: number
}

export type PublicArtifact = {
  id: string
  token: string
  name: string
  kind: ArtifactKind
  mimeType: string
  description: string
  previewable: boolean
  downloadName: string
  files: { path: string; bytes: number }[]
  byteSize: number
  expiresAt: number
  downloadUrl: string
  previewUrl: string | null
}

export type ArtifactGenerateRequest = {
  kind?: ArtifactKind
  prompt: string
  filename?: string
}

export type ArtifactEnv = {
  ARTIFACTS?: {
    put: (key: string, value: string, options?: { expirationTtl?: number }) => Promise<unknown>
    get: (key: string) => Promise<{ text: () => Promise<string> } | null>
    delete: (key: string) => Promise<void>
  }
}
