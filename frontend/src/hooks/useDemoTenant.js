import { useCallback, useEffect, useMemo, useState } from 'react'
import { apiClient, getStoredTenantId, setStoredTenantId } from '../api/client'

export function useDemoTenant() {
  const [tenants, setTenants] = useState([])
  const [selectedTenantId, setSelectedTenantId] = useState(getStoredTenantId)
  const [status, setStatus] = useState('loading') // 'loading' | 'success' | 'error'
  const [error, setError] = useState(null)
  const [refreshCount, setRefreshCount] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    let active = true

    async function loadTenants() {
      try {
        const res = await apiClient.listTenants(1, 50, controller.signal)
        if (!active) return
        const items = res?.items || []
        setTenants(items)
        setError(null)
        setSelectedTenantId((prev) => {
          const validPrev = items.find((item) => item.id === prev)
          const resolved = validPrev ? validPrev.id : (items[0]?.id ?? null)
          setStoredTenantId(resolved)
          return resolved
        })
        setStatus('success')
      } catch (err) {
        if (!active || err.name === 'AbortError') return
        setError({
          code: err.code || 'TENANTS_LOAD_FAILED',
          message: err.message || 'Unable to load demo businesses.',
        })
        setStatus('error')
      }
    }

    loadTenants()
    return () => {
      active = false
      controller.abort()
    }
  }, [refreshCount])

  const selectTenant = useCallback((tenantId) => {
    const parsed = Number.parseInt(String(tenantId), 10)
    if (!Number.isInteger(parsed) || parsed <= 0) return
    setSelectedTenantId(parsed)
    setStoredTenantId(parsed)
  }, [])

  const refreshTenants = useCallback(() => {
    setStatus('loading')
    setError(null)
    setRefreshCount((count) => count + 1)
  }, [])

  const upsertTenantInList = useCallback((updatedTenant) => {
    setTenants((prev) => {
      const exists = prev.some((item) => item.id === updatedTenant.id)
      if (!exists) return [...prev, updatedTenant]
      return prev.map((item) => (item.id === updatedTenant.id ? updatedTenant : item))
    })
  }, [])

  const selectedTenant = useMemo(
    () => tenants.find((item) => item.id === selectedTenantId) || null,
    [tenants, selectedTenantId],
  )

  return {
    tenants,
    selectedTenantId,
    selectedTenant,
    status,
    error,
    selectTenant,
    refreshTenants,
    upsertTenantInList,
  }
}
