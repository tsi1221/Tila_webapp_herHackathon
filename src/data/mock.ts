import type { CaseRecord, Provider, Referral, Report } from '../types'

export const initialReports: Report[] = [
  { id: 'r1', reference: 'TILA-2026-0012', date: '2026-12-04', category: 'Psychological support', location: 'Bole', anonymous: true, status: 'New', summary: 'A person is requesting confidential counselling support.' },
  { id: 'r2', reference: 'TILA-2026-0011', date: '2026-12-03', category: 'Legal assistance', location: 'Arada', anonymous: false, status: 'Under review', summary: 'Request for information about available legal support.' },
  { id: 'r3', reference: 'TILA-2026-0010', date: '2026-12-02', category: 'Medical support', location: 'Kirkos', anonymous: true, status: 'Registered', summary: 'Medical support was requested through the public form.' }
]
export const initialCases: CaseRecord[] = [
  { id: 'C-1024', title: 'Confidential support request', category: 'Psychological support', location: 'Bole', worker: 'Marta Bekele', status: 'In progress', updated: '2026-12-04', nextFollowUp: '2026-12-06' },
  { id: 'C-1023', title: 'Legal support coordination', category: 'Legal assistance', location: 'Arada', worker: 'Samuel Tadesse', status: 'Open', updated: '2026-12-03', nextFollowUp: '2026-12-02', delayReason: 'Waiting for provider response' },
  { id: 'C-1022', title: 'Medical service referral', category: 'Medical support', location: 'Kirkos', worker: 'Marta Bekele', status: 'On hold', updated: '2026-12-01', nextFollowUp: '2026-12-03', delayReason: 'Alternative provider needed' }
]
export const providers: Provider[] = [
  { id: 'p1', name: 'Hope Wellness Centre', category: 'Psychological support', location: 'Bole, Addis Ababa', phone: '+251 911 000 101', email: 'hello@example.org' },
  { id: 'p2', name: 'Community Legal Aid', category: 'Legal assistance', location: 'Arada, Addis Ababa', phone: '+251 911 000 202', email: 'contact@example.org' },
  { id: 'p3', name: 'Unity Health Clinic', category: 'Medical support', location: 'Kirkos, Addis Ababa', phone: '+251 911 000 303', email: 'care@example.org' },
  { id: 'p4', name: 'Safe Steps Shelter', category: 'Shelter', location: 'Yeka, Addis Ababa', phone: '+251 911 000 404', email: 'support@example.org' }
]
export const initialReferrals: Referral[] = [
  { id: 'REF-301', caseId: 'C-1024', providerId: 'p1', service: 'Psychological support', consent: true, status: 'In progress', created: '2026-12-04' },
  { id: 'REF-300', caseId: 'C-1023', providerId: 'p2', service: 'Legal assistance', consent: true, status: 'Delayed', created: '2026-12-02', outcome: 'Provider has not responded yet' }
]
