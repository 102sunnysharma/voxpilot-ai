import { Button } from './Button'

export function ErrorState({ title = 'Something went wrong', message, code, onRetry }) {
  return (
    <div
      role="alert"
      className="rounded-[12px] border border-danger/35 bg-danger-soft p-5 text-text"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h3 className="text-base font-semibold text-danger">{title}</h3>
            {code && (
              <span className="rounded bg-bg px-2 py-0.5 font-mono text-xs text-danger border border-danger/25">
                {code}
              </span>
            )}
          </div>
          {message && <p className="text-sm text-text">{message}</p>}
        </div>
        {onRetry && (
          <div className="shrink-0">
            <Button variant="secondary" size="sm" onClick={onRetry}>
              Retry
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
