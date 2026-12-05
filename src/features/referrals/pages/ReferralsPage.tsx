import { useEffect, useState } from 'react'
import { Plus } from 'lucide-react'
import { providers } from '../../../data/mock'
import { useAppData } from '../../../hooks/useAppData'
import type { ReferralStatus } from '../../../types'
import StatusBadge from '../../../components/ui/StatusBadge'
import { useAuth } from '../../../providers/AuthProvider'
import { apiEnabled, apiRequest, getApiToken } from '../../../services/api/client'

type ProviderTask = { id: number; case_reference: string; organization: string; service: string; description: string; status: string; due_date: string | null }

export default function ReferralsPage() {
  const { referrals, setReferrals, cases } = useAppData()
  const { user } = useAuth()
  const [providerTasks, setProviderTasks] = useState<ProviderTask[]>([])
  const [taskError, setTaskError] = useState('')
  const [show, setShow] = useState(false)
  const [caseId, setCaseId] = useState(cases[0]?.id || '')
  const [providerId, setProviderId] = useState(providers[0].id)
  const [consent, setConsent] = useState(false)

  useEffect(() => {
    if (apiEnabled() && user?.role === 'Provider' && getApiToken()) {
      void apiRequest<ProviderTask[]>('/case/provider-referrals/').then(setProviderTasks).catch(e => setTaskError(e.message))
    }
  }, [user])

  async function updateProviderTask(id: number, status: string) {
    try {
      await apiRequest(`/case/provider-referrals/${id}/`, { method: 'PATCH', body: JSON.stringify({ status }) })
      setProviderTasks(rows => rows.map(row => row.id === id ? { ...row, status } : row))
    } catch (e) { setTaskError(e instanceof Error ? e.message : 'Could not update referral.') }
  }

  function createDemoReferral() {
    if (!consent || !caseId) return
    const provider = providers.find(item => item.id === providerId)
    if (!provider) return
    setReferrals([{ id: `REF-${Date.now().toString().slice(-5)}`, caseId, providerId, service: provider.category, consent, status: 'Pending', created: new Date().toISOString().slice(0, 10) }, ...referrals])
    setShow(false); setConsent(false)
  }

  if (apiEnabled() && user?.role === 'Provider') return <div className="stack-lg"><div className="page-heading"><div><p className="eyebrow">SERVICE COORDINATION</p><h1>Assigned referrals</h1><p className="muted">Update progress for requests assigned to your organization.</p></div></div>{taskError && <p className="form-error">{taskError}</p>}<section className="panel"><div className="table-wrap"><table><thead><tr><th>Case reference</th><th>Service</th><th>Request</th><th>Due</th><th>Status</th><th>Update</th></tr></thead><tbody>{providerTasks.map(task => <tr key={task.id}><td>{task.case_reference}</td><td>{task.service}</td><td>{task.description}</td><td>{task.due_date || '—'}</td><td><StatusBadge>{task.status}</StatusBadge></td><td><select className="compact-select" value={task.status} onChange={e => void updateProviderTask(task.id, e.target.value)}>{['IN_PROGRESS', 'COMPLETED', 'UNAVAILABLE'].map(item => <option key={item}>{item}</option>)}</select></td></tr>)}</tbody></table>{!providerTasks.length && <p className="empty-note">No provider referrals have been assigned yet.</p>}</div></section></div>

  return <div className="stack-lg"><div className="page-heading"><div><p className="eyebrow">SERVICE COORDINATION</p><h1>Referrals</h1><p className="muted">Coordinate services and track referral outcomes.</p></div><button className="button button-primary" onClick={() => setShow(true)}><Plus size={17}/> New referral</button></div><section className="panel"><div className="table-wrap"><table><thead><tr><th>Referral ID</th><th>Case</th><th>Provider</th><th>Service</th><th>Consent</th><th>Created</th><th>Status</th><th>Update</th></tr></thead><tbody>{referrals.map(r => <tr key={r.id}><td><b>{r.id}</b></td><td>{r.caseId}</td><td>{providers.find(p => p.id === r.providerId)?.name || 'Unknown'}</td><td>{r.service}</td><td>{r.consent ? 'Recorded' : 'Missing'}</td><td>{r.created}</td><td><StatusBadge>{r.status}</StatusBadge></td><td><select className="compact-select" value={r.status} onChange={e => setReferrals(referrals.map(x => x.id === r.id ? { ...x, status: e.target.value as ReferralStatus } : x))}>{['Pending', 'Sent', 'Accepted', 'In progress', 'Completed', 'Delayed'].map(s => <option key={s}>{s}</option>)}</select></td></tr>)}</tbody></table>{!referrals.length && <p className="empty-note">No referrals created yet.</p>}</div></section>{show && <div className="modal-backdrop"><div className="modal"><h2>Create a referral</h2><label className="field-label">Select case<select className="field-input" value={caseId} onChange={e => setCaseId(e.target.value)}>{cases.map(c => <option key={c.id} value={c.id}>{c.id} · {c.category}</option>)}</select></label><label className="field-label">Service provider<select className="field-input" value={providerId} onChange={e => setProviderId(e.target.value)}>{providers.map(p => <option key={p.id} value={p.id}>{p.name} · {p.category}</option>)}</select></label><label className="consent-check"><input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)}/> Consent has been obtained and recorded.</label><div className="modal-actions"><button className="button button-ghost" onClick={() => setShow(false)}>Cancel</button><button className="button button-primary" disabled={!consent || !caseId} onClick={createDemoReferral}>Create referral</button></div></div></div>}</div>
}
