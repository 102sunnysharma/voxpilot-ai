const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api/v1').replace(/\/$/, '')
const TENANT_STORAGE_KEY = 'voxpilot_demo_tenant_id'

export class ApiError extends Error {
  constructor(message, { code = 'REQUEST_FAILED', status = 0 } = {}) {
    super(message)
    this.name = 'ApiError'
    this.code = code
    this.status = status
  }
}

export function getStoredTenantId() {
  try {
    const raw = localStorage.getItem(TENANT_STORAGE_KEY)
    if (!raw) return null
    const parsed = Number.parseInt(raw, 10)
    return Number.isInteger(parsed) && parsed > 0 ? parsed : null
  } catch {
    return null
  }
}

export function setStoredTenantId(tenantId) {
  try {
    if (tenantId) {
      localStorage.setItem(TENANT_STORAGE_KEY, String(tenantId))
    } else {
      localStorage.removeItem(TENANT_STORAGE_KEY)
    }
  } catch {
    // Ignore storage errors in restricted browser contexts.
  }
}

async function request(path, options = {}) {
  const { tenantId, headers: customHeaders, ...fetchOptions } = options
  const url = `${API_BASE_URL}${path}`
  const headers = {
    Accept: 'application/json',
    ...(fetchOptions.body ? { 'Content-Type': 'application/json' } : {}),
    ...(tenantId ? { 'X-Demo-Tenant': String(tenantId) } : {}),
    ...customHeaders,
  }

  let response
  try {
    response = await fetch(url, { ...fetchOptions, headers })
  } catch {
    throw new ApiError(
      'Cannot reach the backend server. Make sure FastAPI is running on http://127.0.0.1:8000.',
      { code: 'BACKEND_UNREACHABLE', status: 0 },
    )
  }

  let payload = null
  try {
    payload = await response.json()
  } catch {
    payload = null
  }

  if (!response.ok) {
    const code = payload?.error?.code || 'HTTP_ERROR'
    const message = payload?.error?.message || `Request failed with status ${response.status}.`
    throw new ApiError(message, { code, status: response.status })
  }

  return payload
}

export const apiClient = {
  baseUrl: API_BASE_URL,

  getHealth(signal) {
    return request('/health', { method: 'GET', signal })
  },

  listTenants(page = 1, pageSize = 50, signal) {
    return request(`/tenants?page=${page}&page_size=${pageSize}`, { method: 'GET', signal })
  },

  createTenant(data) {
    return request('/tenants', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  },

  getCurrentTenant(tenantId, signal) {
    return request('/tenants/current', { method: 'GET', tenantId, signal })
  },

  updateCurrentTenant(tenantId, data) {
    return request('/tenants/current', {
      method: 'PUT',
      tenantId,
      body: JSON.stringify(data),
    })
  },

  listAgents(tenantId, page = 1, pageSize = 50, signal) {
    return request(`/agents?page=${page}&page_size=${pageSize}`, {
      method: 'GET',
      tenantId,
      signal,
    })
  },

  createAgent(tenantId, data) {
    return request('/agents', {
      method: 'POST',
      tenantId,
      body: JSON.stringify(data),
    })
  },

  getAgent(tenantId, agentId, signal) {
    return request(`/agents/${agentId}`, {
      method: 'GET',
      tenantId,
      signal,
    })
  },

  updateAgent(tenantId, agentId, data) {
    return request(`/agents/${agentId}`, {
      method: 'PUT',
      tenantId,
      body: JSON.stringify(data),
    })
  },
}
