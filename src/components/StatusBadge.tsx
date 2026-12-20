type StatusBadgeProps = {
  children: string
  tone?: 'testing' | 'beta' | 'developed' | 'live' | 'neutral'
}

const tones = {
  testing: 'border-brass/30 bg-brass/10 text-brass',
  beta: 'border-accent/30 bg-accent/10 text-accent',
  developed: 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300',
  live: 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300',
  neutral: 'border-line bg-white/5 text-muted',
}

export function StatusBadge({ children, tone = 'neutral' }: StatusBadgeProps) {
  return (
    <span className={`inline-flex rounded-full border px-3 py-1 text-xs uppercase tracking-[0.16em] ${tones[tone]}`}>
      {children}
    </span>
  )
}
