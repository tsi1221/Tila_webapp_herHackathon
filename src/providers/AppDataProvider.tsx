import { createContext, useContext, useEffect, useMemo, useState, type Dispatch, type ReactNode, type SetStateAction } from 'react'
import type { CaseRecord, Referral, Report } from '../types'
import { getCases, getReferrals, getReports, saveCases, saveReferrals, saveReports } from '../services/storage'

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
  const [reports, setReports] = useState<Report[]>(getReports)
  const [cases, setCases] = useState<CaseRecord[]>(getCases)
  const [referrals, setReferrals] = useState<Referral[]>(getReferrals)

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