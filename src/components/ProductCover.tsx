import { useState } from 'react'

export function ProductCover({
  src,
  alt,
  className,
  loading,
}: {
  src: string
  alt: string
  className?: string
  loading?: 'eager' | 'lazy'
}) {
  const [failed, setFailed] = useState(false)

  if (failed) {
    return (
      <div
        className={`flex h-full min-h-[260px] w-full items-center justify-center bg-panel-2 px-6 text-center text-sm leading-6 text-muted ${className ?? ''}`}
        role="img"
        aria-label={alt}
      >
        Preview unavailable. {alt}
      </div>
    )
  }

  return <img src={src} alt={alt} className={className} loading={loading} onError={() => setFailed(true)} />
}
