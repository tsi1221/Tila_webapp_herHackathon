const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000/api').replace(/\/$/, '')
const TOKEN_KEY = 'tila-api-access-token'
export const getApiToken = () => localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY)
export const setApiToken = (token: string | null, remember = Boolean(localStorage.getItem(TOKEN_KEY))) => {
  localStorage.removeItem(TOKEN_KEY); sessionStorage.removeItem(TOKEN_KEY)
  if (token) (remember ? localStorage : sessionStorage).setItem(TOKEN_KEY, token)
}

export async function apiRequest<T>(path: string, init?: RequestInit, token = getApiToken()): Promise<T> {
  const send = (accessToken: string | null) => fetch(`${API_BASE_URL}${path}`, {
    ...init, headers: { 'Content-Type': 'application/json', ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}), ...init?.headers },
  })
  let response = await send(token)
  if (response.status === 401 && token) {
    const refresh = localStorage.getItem('tila-api-refresh-token') || sessionStorage.getItem('tila-api-refresh-token')
    if (refresh) {
      const refreshed = await fetch(`${API_BASE_URL}/auth/jwt/refresh/`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ refresh }) })
      if (refreshed.ok) {
        const tokens = await refreshed.json() as { access: string }
        setApiToken(tokens.access, Boolean(localStorage.getItem('tila-api-refresh-token')))
        response = await send(tokens.access)
      } else {
        setApiToken(null)
        localStorage.removeItem('tila-api-refresh-token')
        sessionStorage.removeItem('tila-api-refresh-token')
      }
    }
  }
  if (!response.ok) {
    const data = await response.json().catch(() => undefined)
    const detail = data && typeof data === 'object' ? (data as { detail?: string }).detail : undefined
    throw new Error(detail ?? `API request failed: ${response.status}`)
  }
  return response.json() as Promise<T>
}

export function apiEnabled() {
  return import.meta.env.VITE_USE_API === 'true'
}
