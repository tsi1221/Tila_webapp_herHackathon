import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { hasRole, useAuth } from '../providers/AuthProvider'
import type { UserRole } from '../types'

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, ready } = useAuth()
  const location = useLocation()
  if (!ready) return <div className="loading-screen">Loading TILA demo…</div>
  return user ? children : <Navigate to="/login" replace state={{ from: location }}/>
}

export function RoleGuard({ roles, children }: { roles: UserRole[]; children: ReactNode }) {
  const { user } = useAuth()
  return hasRole(user, roles) ? children : <Navigate to="/access-denied" replace/>
}