import { useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AppShell } from './components/AppShell'
import { useDemoTenant } from './hooks/useDemoTenant'
import { useTheme } from './hooks/useTheme'
import { AgentSetupPage } from './pages/AgentSetupPage'
import { BusinessSetupPage } from './pages/BusinessSetupPage'
import { HomePage } from './pages/HomePage'

const ROUTE_TITLES = {
  '/': 'System Health',
  '/business': 'Business Setup',
  '/agent': 'Agent Setup',
}

function AppRoutes() {
  const { theme, toggleTheme } = useTheme()
  const [mode, setMode] = useState('DEMO')
  const location = useLocation()
  const {
    tenants,
    selectedTenantId,
    selectedTenant,
    status: tenantStatus,
    error: tenantError,
    selectTenant,
    refreshTenants,
    upsertTenantInList,
  } = useDemoTenant()

  const pageTitle = ROUTE_TITLES[location.pathname] || 'VoxPilot AI'

  const handleTenantCreated = (created) => {
    upsertTenantInList(created)
    selectTenant(created.id)
  }

  return (
    <AppShell
      title={pageTitle}
      mode={mode}
      theme={theme}
      onToggleTheme={toggleTheme}
      tenants={tenants}
      selectedTenantId={selectedTenantId}
      onSelectTenant={selectTenant}
    >
      <Routes>
        <Route path="/" element={<HomePage onModeChange={setMode} />} />
        <Route
          path="/business"
          element={
            <BusinessSetupPage
              selectedTenantId={selectedTenantId}
              tenantStatus={tenantStatus}
              tenantError={tenantError}
              onRetryTenants={refreshTenants}
              onTenantSaved={upsertTenantInList}
              onTenantCreated={handleTenantCreated}
            />
          }
        />
        <Route
          path="/agent"
          element={
            <AgentSetupPage
              selectedTenantId={selectedTenantId}
              selectedTenant={selectedTenant}
              tenantStatus={tenantStatus}
              tenantError={tenantError}
              onRetryTenants={refreshTenants}
            />
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppShell>
  )
}

export function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  )
}

export default App
