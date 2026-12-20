import { Link } from 'react-router-dom'
import type { ReactNode } from 'react'

type ButtonProps = {
  children: ReactNode
  href?: string
  to?: string
  variant?: 'primary' | 'secondary' | 'ghost'
  download?: boolean
  external?: boolean
  className?: string
}

const styles = {
  primary:
    'bg-ivory text-ink hover:bg-white',
  secondary:
    'border border-line bg-transparent text-ivory hover:border-ivory/30 hover:bg-white/5',
  ghost: 'text-muted hover:text-ivory',
}

export function Button({
  children,
  href,
  to,
  variant = 'primary',
  download,
  external,
  className = '',
}: ButtonProps) {
  const classes = `inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition ${styles[variant]} ${className}`

  if (to) {
    return (
      <Link to={to} className={classes}>
        {children}
      </Link>
    )
  }

  if (href) {
    return (
      <a
        href={href}
        className={classes}
        download={download}
        target={external ? '_blank' : undefined}
        rel={external ? 'noreferrer' : undefined}
      >
        {children}
      </a>
    )
  }

  return <span className={classes}>{children}</span>
}
