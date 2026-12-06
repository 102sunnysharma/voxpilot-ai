export function Badge({ children, tone = 'neutral', className = '' }) {
  const tones = {
    neutral: 'border-border bg-surface text-text-muted',
    primary: 'border-primary/30 bg-primary-soft text-primary',
    success: 'border-success/30 bg-success-soft text-success',
    warning: 'border-warning/30 bg-warning-soft text-warning',
    danger: 'border-danger/30 bg-danger-soft text-danger',
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${tones[tone] || tones.neutral} ${className}`}
    >
      {children}
    </span>
  )
}
