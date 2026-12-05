import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { DemoUser, UserRole } from '../types'
import { apiEnabled, apiRequest, getApiToken, setApiToken } from '../services/api/client'

const USERS_KEY = 'tila-demo-users'
const SESSION_KEY = 'tila-demo-session'
const demoUsers: Omit<DemoUser, 'passwordHash'>[] = [
  { id: 'user-admin', name: 'Admin Manager', email: 'admin@tila.demo', role: 'Admin', organization: 'TILA Demo', active: true, createdAt: '2026-01-01' },
  { id: 'user-supervisor', name: 'Case Supervisor', email: 'supervisor@tila.demo', role: 'Supervisor', organization: 'TILA Demo', active: true, createdAt: '2026-01-01' },
  { id: 'user-caseworker', name: 'Caseworker', email: 'caseworker@tila.demo', role: 'Caseworker', organization: 'TILA Demo', active: true, createdAt: '2026-01-01' },
]

async function hashPassword(password: string) {
  const bytes = new TextEncoder().encode(password)
  const hash = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join('')
}

function readUsers(): DemoUser[] {
  try {
    const stored = localStorage.getItem(USERS_KEY)
    if (stored) return JSON.parse(stored) as DemoUser[]
  } catch { /* Reinitialize malformed demonstration data. */ }
  return []
}

interface AuthValue {
  user: DemoUser | null
  users: DemoUser[]
  ready: boolean
  login: (email: string, password: string, remember: boolean) => Promise<void>
  register: (details: { name: string; email: string; organization: string; phone?: string; password: string }) => Promise<void>
  createStaff: (details: { name: string; email: string; organization: string; password: string; role: UserRole }) => Promise<void>
  updateUser: (id: string, changes: Partial<Pick<DemoUser, 'name' | 'email' | 'role' | 'active'>>) => void
  logout: () => void
  resetPassword: (email: string, password: string) => Promise<void>
  updateProfile: (details: Partial<Pick<DemoUser, 'name' | 'email' | 'phone'>>) => void
}

const AuthContext = createContext<AuthValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [users, setUsers] = useState<DemoUser[]>([])
  const [user, setUser] = useState<DemoUser | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let active = true
    void (async () => {
      let saved = readUsers()
      if (!saved.length) {
        const passwords = ['Admin123!', 'Super123!', 'Case123!']
        saved = await Promise.all(demoUsers.map(async (account, index) => ({ ...account, passwordHash: await hashPassword(passwords[index]) })))
      }
      if (!active) return
      setUsers(saved)
      localStorage.setItem(USERS_KEY, JSON.stringify(saved))
      if (apiEnabled() && getApiToken()) {
        try {
          const profile = await apiRequest<{ id: number; username: string; email: string; first_name: string; last_name: string; role: string }>('/users/me/')
          const apiUser: DemoUser = { id: String(profile.id), name: `${profile.first_name} ${profile.last_name}`.trim() || profile.username, email: profile.email, role: mapRole(profile.role), organization: '', active: true, createdAt: '', passwordHash: '' }
          if (active) setUser(apiUser)
        } catch { setApiToken(null) }
      }
      const sessionId = localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY)
      if (!apiEnabled()) setUser(saved.find(account => account.id === sessionId && account.active) ?? null)
      setReady(true)
    })()
    return () => { active = false }
  }, [])

  function persistUsers(next: DemoUser[]) {
    setUsers(next)
    localStorage.setItem(USERS_KEY, JSON.stringify(next))
  }

  async function login(email: string, password: string, remember: boolean) {
    if (apiEnabled()) {
      const tokens = await apiRequest<{ access: string; refresh: string }>('/auth/jwt/create/', { method: 'POST', body: JSON.stringify({ username: email.trim(), password }) }, null)
      setApiToken(tokens.access, remember)
      ;(remember ? localStorage : sessionStorage).setItem('tila-api-refresh-token', tokens.refresh)
      const profile = await apiRequest<{ id: number; username: string; email: string; first_name: string; last_name: string; role: string }>('/users/me/')
      setUser({ id: String(profile.id), name: `${profile.first_name} ${profile.last_name}`.trim() || profile.username, email: profile.email, role: mapRole(profile.role), organization: '', active: true, createdAt: '', passwordHash: '' })
      return
    }
    const account = users.find(item => item.email.toLowerCase() === email.trim().toLowerCase())
    if (!account || !account.active || account.passwordHash !== await hashPassword(password)) throw new Error('Email or password is incorrect.')
    localStorage.removeItem(SESSION_KEY)
    sessionStorage.removeItem(SESSION_KEY)
    ;(remember ? localStorage : sessionStorage).setItem(SESSION_KEY, account.id)
    setUser(account)
  }

  function logout() {
    setApiToken(null)
    localStorage.removeItem('tila-api-refresh-token')
    sessionStorage.removeItem('tila-api-refresh-token')
    localStorage.removeItem(SESSION_KEY)
    sessionStorage.removeItem(SESSION_KEY)
    setUser(null)
  }

  async function register(details: { name: string; email: string; organization: string; phone?: string; password: string }) {
    if (users.some(item => item.email.toLowerCase() === details.email.trim().toLowerCase())) throw new Error('An account with this email already exists.')
    const account: DemoUser = { ...details, id: crypto.randomUUID(), email: details.email.trim(), role: 'Caseworker', active: true, createdAt: new Date().toISOString().slice(0, 10), passwordHash: await hashPassword(details.password) }
    persistUsers([...users, account])
  }

  async function createStaff(details: { name: string; email: string; organization: string; password: string; role: UserRole }) {
    if (!hasRole(user, ['Admin'])) throw new Error('Only administrators can create staff accounts.')
    if (users.some(item => item.email.toLowerCase() === details.email.trim().toLowerCase())) throw new Error('An account with this email already exists.')
    const account: DemoUser = { ...details, id: crypto.randomUUID(), email: details.email.trim(), active: true, createdAt: new Date().toISOString().slice(0, 10), passwordHash: await hashPassword(details.password) }
    persistUsers([...users, account])
  }

  function updateUser(id: string, changes: Partial<Pick<DemoUser, 'name' | 'email' | 'role' | 'active'>>) {
    if (!hasRole(user, ['Admin'])) throw new Error('Only administrators can manage staff accounts.')
    const target = users.find(item => item.id === id)
    if (!target) throw new Error('The selected demo account no longer exists.')
    if (changes.email && users.some(item => item.id !== id && item.email.toLowerCase() === changes.email?.trim().toLowerCase())) throw new Error('An account with this email already exists.')
    const removesLastAdmin = target.role === 'Admin' && target.active && ((changes.role !== undefined && changes.role !== 'Admin') || changes.active === false)
    if (removesLastAdmin && users.filter(item => item.role === 'Admin' && item.active).length <= 1) throw new Error('Keep at least one active administrator in the demo.')
    const updated = { ...target, ...changes, ...(changes.email ? { email: changes.email.trim() } : {}) }
    persistUsers(users.map(item => item.id === id ? updated : item))
    if (user?.id === id) setUser(updated)
  }

  async function resetPassword(email: string, password: string) {
    const account = users.find(item => item.email.toLowerCase() === email.trim().toLowerCase())
    if (!account) throw new Error('No demo account was found for that email.')
    const passwordHash = await hashPassword(password)
    persistUsers(users.map(item => item.id === account.id ? { ...item, passwordHash } : item))
  }

  function updateProfile(details: Partial<Pick<DemoUser, 'name' | 'email' | 'phone'>>) {
    if (!user) return
    const updated = { ...user, ...details }
    persistUsers(users.map(item => item.id === user.id ? updated : item))
    setUser(updated)
  }

  const value = useMemo(() => ({ user, users, ready, login, register, createStaff, updateUser, logout, resetPassword, updateProfile }), [user, users, ready])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth must be used within AuthProvider')
  return value
}

export function hasRole(user: DemoUser | null, roles: UserRole[]) {
  return !!user && roles.includes(user.role)
}

function mapRole(role: string): UserRole {
  if (role === 'SUPER_ADMIN' || role === 'ORGANIZATION_ADMIN') return 'Admin'
  if (role === 'CENTER_SUPERVISOR') return 'Supervisor'
  if (role === 'PROVIDER') return 'Provider'
  return 'Caseworker'
}
