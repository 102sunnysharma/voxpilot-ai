import { useEffect, useState } from 'react'
import { apiClient } from '../api/client'
import { Badge, Button, Card, ErrorState, Skeleton } from '../components/ui'

export function HomePage({ onModeChange }) {
  const [status, setStatus] = useState('loading') // 'loading' | 'success' | 'error'
  const [health, setHealth] = useState(null)
  const [error, setError] = useState(null)
  const [refreshCount, setRefreshCount] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    let active = true

    async function load() {
      try {
        const data = await apiClient.getHealth(controller.signal)
        if (!active) return
        setHealth(data)
        setError(null)
        if (data?.mode && onModeChange) {
          onModeChange(data.mode)
        }
        setStatus('success')
      } catch (err) {
        if (!active || err.name === 'AbortError') return
        setHealth(null)
        setError({
          code: err.code || 'BACKEND_UNREACHABLE',
          message: err.message || 'Unable to reach the backend health endpoint.',
        })
        setStatus('error')
      }
    }

    load()
    return () => {
      active = false
      controller.abort()
    }
  }, [refreshCount, onModeChange])

  const handleRefresh = () => {
    setStatus('loading')
    setError(null)
    setRefreshCount((count) => count + 1)
  }

  return (
    <div>
      <section className="page-header-glow border-b border-border px-4 py-8 sm:px-6">
        <div className="mx-auto max-w-4xl">
          <Badge tone="primary">Phase 1 · Foundation</Badge>
          <h2 className="mt-3 text-2xl sm:text-3xl font-semibold tracking-tight text-text">
            VoxPilot AI System Status
          </h2>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-text-muted">
            Local, browser-based AI customer support platform. Verify live FastAPI backend
            connectivity and theme persistence before starting business setup.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-4xl space-y-6 px-4 py-6 sm:px-6">
        <Card
          title="Backend Health Check"
          subtitle={`Endpoint: ${apiClient.baseUrl}/health`}
          action={
            <Button
              variant="secondary"
              size="sm"
              loading={status === 'loading'}
              onClick={handleRefresh}
            >
              Refresh Health
            </Button>
          }
        >
          {status === 'loading' && (
            <div className="space-y-3" aria-label="Loading backend health">
              <Skeleton className="h-5 w-40" />
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
              </div>
            </div>
          )}

          {status === 'error' && (
            <ErrorState
              title="Backend Offline or Unreachable"
              code={error?.code}
              message={error?.message}
              onRetry={handleRefresh}
            />
          )}

          {status === 'success' && health && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-success/30 bg-success-soft px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-success" aria-hidden="true" />
                  <span className="text-sm font-semibold text-success">
                    Backend is healthy and responding
                  </span>
                </div>
                <Badge tone="success">status: {health.status}</Badge>
              </div>

              <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-[10px] border border-border bg-surface p-3.5">
                  <dt className="text-xs font-medium text-text-muted">Application</dt>
                  <dd className="mt-1 text-sm font-semibold text-text">{health.app_name}</dd>
                </div>
                <div className="rounded-[10px] border border-border bg-surface p-3.5">
                  <dt className="text-xs font-medium text-text-muted">Active Mode</dt>
                  <dd className="mt-1 text-sm font-semibold text-text">{health.mode}</dd>
                </div>
                <div className="rounded-[10px] border border-border bg-surface p-3.5">
                  <dt className="text-xs font-medium text-text-muted">Environment</dt>
                  <dd className="mt-1 text-sm font-semibold text-text">
                    {health.environment} (v{health.version})
                  </dd>
                </div>
                <div className="rounded-[10px] border border-border bg-surface p-3.5">
                  <dt className="text-xs font-medium text-text-muted">Server Timestamp (UTC)</dt>
                  <dd className="mt-1 font-mono text-xs text-text">{health.timestamp}</dd>
                </div>
              </dl>
            </div>
          )}
        </Card>

        <Card
          title="Build Roadmap"
          subtitle="Screens appear in the sidebar as each phase is verified."
        >
          <p className="text-sm text-text-muted">
            Phase 1 establishes the FastAPI health API, central JSON error handling, CORS
            restriction, React Router shell, and light/night theme tokens. Next up in Phase 2:
            SQLite database, demo businesses, and AI agent setup.
          </p>
        </Card>
      </div>
    </div>
  )
}
