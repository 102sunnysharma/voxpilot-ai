export function Toast({ tone = 'success', message, onDismiss }) {
  if (!message) return null

  const styles = {
    success: 'border-success/35 bg-success-soft text-success',
    warning: 'border-warning/35 bg-warning-soft text-warning',
    danger: 'border-danger/35 bg-danger-soft text-danger',
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex items-center justify-between gap-3 rounded-[10px] border px-4 py-3 text-sm font-medium ${styles[tone] || styles.success}`}
    >
      <span>{message}</span>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="rounded px-2 py-0.5 text-xs underline hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary"
        >
          Dismiss
        </button>
      )}
    </div>
  )
}
