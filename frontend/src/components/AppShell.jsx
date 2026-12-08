import { useEffect, useRef, useState } from 'react'
import { NavLink } from 'react-router-dom'
import { ThemeToggle } from './ThemeToggle'
import { Badge } from './ui'

const NAV_ITEMS = [
  { to: '/', label: 'System Health', end: true },
  { to: '/business', label: 'Business Setup', end: false },
  { to: '/agent', label: 'Agent Setup', end: false },
]

function SidebarLinks({ onNavigate }) {
  return (
    <nav aria-label="Primary navigation" className="flex-1 space-y-1 px-3 py-4">
      {NAV_ITEMS.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          onClick={onNavigate}
          className={({ isActive }) =>
            `flex items-center rounded-[10px] px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
              isActive
                ? 'bg-primary-soft text-primary'
                : 'text-text-muted hover:bg-surface hover:text-text'
            }`
          }
        >
          {item.label}
        </NavLink>
      ))}
    </nav>
  )
}

export function AppShell({
  title = 'VoxPilot AI',
  mode = 'DEMO',
  theme,
  onToggleTheme,
  tenants = [],
  selectedTenantId,
  onSelectTenant,
  children,
}) {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const closeButtonRef = useRef(null)
  const openButtonRef = useRef(null)

  useEffect(() => {
    if (!drawerOpen) return undefined
    closeButtonRef.current?.focus()

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setDrawerOpen(false)
        openButtonRef.current?.focus()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [drawerOpen])

  const closeDrawer = () => {
    setDrawerOpen(false)
    openButtonRef.current?.focus()
  }

  return (
    <div className="min-h-screen bg-bg text-text flex">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col border-r border-border bg-surface">
        <div className="flex h-16 items-center justify-between border-b border-border px-5">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-[10px] bg-primary text-sm font-bold text-on-primary">
              VP
            </span>
            <div>
              <p className="text-sm font-semibold text-text leading-tight">VoxPilot AI</p>
              <p className="text-xs text-text-muted">Local Workspace</p>
            </div>
          </div>
        </div>
        <SidebarLinks />
        <div className="border-t border-border px-4 py-3 text-xs text-text-muted">
          Demo mode, no authentication
        </div>
      </aside>

      {/* Mobile navigation drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          id="mobile-nav-drawer"
        >
          <div
            className="fixed inset-0"
            style={{ backgroundColor: 'var(--backdrop)' }}
            onClick={closeDrawer}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex w-72 max-w-[80vw] flex-col border-r border-border bg-bg shadow-lg">
            <div className="flex h-16 items-center justify-between border-b border-border px-4">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-[10px] bg-primary text-sm font-bold text-on-primary">
                  VP
                </span>
                <span className="text-sm font-semibold text-text">VoxPilot AI</span>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={closeDrawer}
                aria-label="Close navigation menu"
                className="rounded-[8px] border border-border bg-surface px-2.5 py-1 text-sm text-text hover:bg-primary-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                Close
              </button>
            </div>
            <SidebarLinks onNavigate={() => setDrawerOpen(false)} />
            <div className="border-t border-border px-4 py-3 text-xs text-text-muted">
              Demo mode, no authentication
            </div>
          </aside>
        </div>
      )}

      {/* Main area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-border bg-bg/95 px-4 sm:px-6 backdrop-blur-xs">
          <div className="flex min-h-16 flex-wrap items-center justify-between gap-2 py-2">
            <div className="flex items-center gap-3 min-w-0">
              <button
                ref={openButtonRef}
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label="Open navigation menu"
                aria-expanded={drawerOpen}
                aria-controls="mobile-nav-drawer"
                className="inline-flex lg:hidden items-center justify-center rounded-[10px] border border-border bg-surface p-2 text-text hover:bg-primary-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  className="h-5 w-5"
                >
                  <path d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              <h1 className="truncate text-base sm:text-lg font-semibold text-text">{title}</h1>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {tenants.length > 0 && (
                <div className="flex items-center gap-1.5">
                  <label htmlFor="demo-business-selector" className="sr-only">
                    Select demo business
                  </label>
                  <select
                    id="demo-business-selector"
                    aria-label="Select demo business"
                    value={selectedTenantId ?? ''}
                    onChange={(event) => onSelectTenant?.(event.target.value)}
                    className="max-w-[180px] sm:max-w-[220px] rounded-[10px] border border-border bg-surface px-2.5 py-1.5 text-xs sm:text-sm font-medium text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  >
                    {tenants.map((tenant) => (
                      <option key={tenant.id} value={tenant.id}>
                        {tenant.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <Badge tone="warning" className="hidden sm:inline-flex">
                Demo mode, no authentication
              </Badge>
              <Badge tone="primary">{mode} mode</Badge>
              <ThemeToggle theme={theme} onToggle={onToggleTheme} />
            </div>
          </div>
        </header>

        <main className="flex-1">{children}</main>
      </div>
    </div>
  )
}
