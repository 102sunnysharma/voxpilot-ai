const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api/v1').replace(/\/$/, '')

export class ApiError extends Error {
  constructor(message, { code = 'REQUEST_FAILED', status = 0 } = {}) {
    super(message)
    this.name = 'ApiError'
    this.code = code
    this.status = status
  }
}

async function request(path, options = {}) {
  const url = `${API_BASE_URL}${path}`
  const headers = {
    Accept: 'application/json',
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...options.headers,
  }

  let response
  try {
    response = await fetch(url, { ...options, headers })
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
}
