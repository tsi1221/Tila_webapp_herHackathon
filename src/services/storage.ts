import { initialCases, initialReferrals, initialReports } from '../data/mock'
import type { CaseRecord, Referral, Report } from '../types'

function load<T>(key: string, fallback: T): T {
  try { const value = localStorage.getItem(key); return value ? JSON.parse(value) as T : fallback }
  catch { return fallback }
}
export const getReports = () => load<Report[]>('tila-reports', initialReports)
export const getCases = () => load<CaseRecord[]>('tila-cases', initialCases)
export const getReferrals = () => load<Referral[]>('tila-referrals', initialReferrals)
export const saveReports = (v: Report[]) => localStorage.setItem('tila-reports', JSON.stringify(v))
export const saveCases = (v: CaseRecord[]) => localStorage.setItem('tila-cases', JSON.stringify(v))
export const saveReferrals = (v: Referral[]) => localStorage.setItem('tila-referrals', JSON.stringify(v))
