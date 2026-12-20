import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { StreamDone, StreamMeta } from '../../shared/types'

export type AudienceMode = 'recruiter' | 'client'

type ExperienceState = {
  audience: AudienceMode
  setAudience: (mode: AudienceMode) => void
  engineering: boolean
  setEngineering: (value: boolean) => void
  lastMeta: StreamMeta | null
  lastDone: StreamDone | null
  lastError: string | null
  recordTelemetry: (meta: StreamMeta | null, done: StreamDone | null, error?: string | null) => void
}

const ExperienceContext = createContext<ExperienceState | null>(null)

export function ExperienceProvider({ children }: { children: ReactNode }) {
  const [audience, setAudience] = useState<AudienceMode>(() => {
    const storedAudience = sessionStorage.getItem('audience-mode')
    return storedAudience === 'recruiter' || storedAudience === 'client' ? storedAudience : 'client'
  })
  const [engineering, setEngineering] = useState(() => sessionStorage.getItem('engineering-mode') === '1')
  const [lastMeta, setLastMeta] = useState<StreamMeta | null>(null)
  const [lastDone, setLastDone] = useState<StreamDone | null>(null)
  const [lastError, setLastError] = useState<string | null>(null)

  useEffect(() => {
    sessionStorage.setItem('audience-mode', audience)
  }, [audience])

  useEffect(() => {
    sessionStorage.setItem('engineering-mode', engineering ? '1' : '0')
  }, [engineering])

  const value = useMemo(
    () => ({
      audience,
      setAudience,
      engineering,
      setEngineering,
      lastMeta,
      lastDone,
      lastError,
      recordTelemetry: (meta: StreamMeta | null, done: StreamDone | null, error: string | null = null) => {
        setLastMeta(meta)
        setLastDone(done)
        setLastError(error)
      },
    }),
    [audience, engineering, lastMeta, lastDone, lastError],
  )

  return <ExperienceContext.Provider value={value}>{children}</ExperienceContext.Provider>
}

export function useExperience() {
  const value = useContext(ExperienceContext)
  if (!value) throw new Error('useExperience must be used within ExperienceProvider')
  return value
}
