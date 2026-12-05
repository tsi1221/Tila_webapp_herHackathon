import { createContext, useContext, useEffect, useMemo, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react'
import type { CaseRecord, Referral, Report } from '../types'
import { getCases, getReferrals, getReports, saveCases, saveReferrals, saveReports } from '../services/storage'
import { apiEnabled, apiRequest, getApiToken } from '../services/api/client'
import { useAuth } from './AuthProvider'

interface AppDataValue {
  reports: Report[]
  setReports: Dispatch<SetStateAction<Report[]>>
  cases: CaseRecord[]
  setCases: Dispatch<SetStateAction<CaseRecord[]>>
  referrals: Referral[]
  setReferrals: Dispatch<SetStateAction<Referral[]>>
}

const AppDataContext = createContext<AppDataValue | null>(null)

export function AppDataProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const [reports, setReports] = useState<Report[]>(getReports)
  const [cases, setCases] = useState<CaseRecord[]>(getCases)
  const [referrals, setReferrals] = useState<Referral[]>(getReferrals)

  useEffect(() => {
    if (!apiEnabled() || !user || !getApiToken()) return
    let alive = true
    void (async () => {
      try {
        const [apiReports, apiCases] = await Promise.all([
          apiRequest<Array<{ id: number; reference: string; incident_category: string; support_need: string; location_description: string; description: string; is_anonymous: boolean; status: string; submitted_at: string }>>('/reports/staff/'),
          apiRequest<Array<{ id: number; reference: string; status: string; caseworker: string; location: string; category: string; next_follow_up: string | null; delay_reason: string; notes: string[]; updated_at: string }>>('/case/'),
        ])
        if (!alive) return
        setReports(apiReports.map(r => ({ id: String(r.id), reference: r.reference, date: r.submitted_at.slice(0, 10), category: r.support_need || r.incident_category, location: r.location_description, anonymous: r.is_anonymous, status: r.status === 'REGISTERED' ? 'Registered' : r.status === 'UNDER_REVIEW' ? 'Under review' : r.status === 'CLOSED' ? 'Closed' : 'New', summary: r.description })))
        setCases(apiCases.map(c => ({ id: String(c.id), title: c.reference.slice(0, 8), category: c.category, location: c.location, worker: c.caseworker, status: c.status === 'CLOSED' ? 'Closed' : c.status === 'ON_HOLD' ? 'On hold' : 'In progress', updated: c.updated_at.slice(0, 10), nextFollowUp: c.next_follow_up || '', delayReason: c.delay_reason, notes: c.notes })))
      } catch (error) {
        console.error('API data load failed; showing saved demo data.', error)
      }
    })()
    return () => { alive = false }
  }, [user])

  useEffect(() => saveReports(reports), [reports])
  useEffect(() => saveCases(cases), [cases])
  useEffect(() => saveReferrals(referrals), [referrals])

  const value = useMemo(() => ({ reports, setReports, cases, setCases, referrals, setReferrals }), [reports, cases, referrals])
  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>
}

export function useSharedAppData() {
  const value = useContext(AppDataContext)
  if (!value) throw new Error('useSharedAppData must be used within AppDataProvider')
  return value
}
