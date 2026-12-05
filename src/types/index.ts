export type ReportStatus = 'New' | 'Under review' | 'Registered' | 'Closed'
export type CaseStatus = 'Open' | 'In progress' | 'On hold' | 'Closed'
export type ReferralStatus = 'Pending' | 'Sent' | 'Accepted' | 'In progress' | 'Completed' | 'Delayed'
export type UserRole = 'Admin' | 'Supervisor' | 'Caseworker' | 'Provider'

export interface DemoUser {
  id: string
  name: string
  email: string
  role: UserRole
  organization: string
  phone?: string
  active: boolean
  createdAt: string
  passwordHash: string
}

export interface Report {
  id: string; reference: string; date: string; category: string; location: string
  anonymous: boolean; status: ReportStatus; summary: string; possibleDuplicate?: boolean
}
export interface CaseRecord {
  id: string; title: string; category: string; location: string; worker: string
  status: CaseStatus; updated: string; nextFollowUp: string; delayReason?: string
  notes?: string[]
}
export interface Provider {
  id: string; name: string; category: string; location: string; phone: string; email: string
}
export interface Referral {
  id: string; caseId: string; providerId: string; service: string
  consent: boolean; status: ReferralStatus; created: string; outcome?: string
}
