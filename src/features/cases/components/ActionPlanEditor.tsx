import { useEffect, useMemo, useState } from 'react'
import { apiEnabled, apiRequest, getApiToken } from '../../../services/api/client'

type Org = { id: number; name: string; services: Array<{ id: number; name: string }> }
type ServiceItem = { service: number; organization: number; description: string; priority: number; due_date: string }

export default function ActionPlanEditor({ caseId }: { caseId: string }) {
  const [organizations, setOrganizations] = useState<Org[]>([])
  const [items, setItems] = useState<ServiceItem[]>([{ service: 0, organization: 0, description: '', priority: 2, due_date: '' }])
  const [agreed, setAgreed] = useState(false)
  const [consentMethod, setConsentMethod] = useState('VERBAL')
  const [existing, setExisting] = useState(false)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const availableServices = useMemo(() => organizations.flatMap(org => org.services.map(service => ({ ...service, organization: org.id, organizationName: org.name }))), [organizations])

  useEffect(() => {
    if (!apiEnabled() || !getApiToken()) return
    void Promise.all([
      apiRequest<Org[]>('/providers/organizations/'),
      apiRequest('/case/' + caseId + '/action-plan/').then(() => setExisting(true)).catch(() => undefined),
    ]).then(([orgs]) => setOrganizations(orgs)).catch(e => setMessage(e instanceof Error ? e.message : 'Unable to load services.'))
  }, [caseId])

  function setService(index: number, serviceId: number) {
    const service = availableServices.find(item => item.id === serviceId)
    setItems(rows => rows.map((row, i) => i === index ? { ...row, service: serviceId, organization: service?.organization ?? 0 } : row))
  }

  async function save() {
    if (!agreed || !items.every(item => item.service && item.organization && item.description.trim())) return
    setBusy(true); setMessage('')
    try {
      await apiRequest(`/case/${caseId}/action-plan/`, { method: 'POST', body: JSON.stringify({
        survivor_agreed: true, notes: '', items: items.map(item => ({ ...item, due_date: item.due_date || null })),
        referral_consent: { method: consentMethod, information_provided: ['SERVICES', 'CONFIDENTIALITY_AND_LIMITS', 'DATA_USE', 'VOLUNTARY_CHOICE'], notes: 'Referral information sharing consent recorded by caseworker.' },
      }) })
      setExisting(true); setMessage('Action plan and referral consent saved.')
    } catch (e) { setMessage(e instanceof Error ? e.message : 'Unable to save action plan.') }
    finally { setBusy(false) }
  }

  if (!apiEnabled()) return <p className="notice">Action plans are available when API mode is enabled. Your local demo referrals remain available.</p>
  if (existing) return <p className="notice">An action plan is saved for this case. Provider updates appear on the Referrals page.</p>
  return <section className="form-stack"><h3>Agreed needs and referrals</h3>{items.map((item, index) => <div className="form-stack" key={index}><label className="field-label">Need and provider<select className="field-input" value={item.service || ''} onChange={e => setService(index, Number(e.target.value))}><option value="">Select service and provider</option>{availableServices.map(service => <option key={`${service.organization}-${service.id}`} value={service.id}>{service.name} · {service.organizationName}</option>)}</select></label><label className="field-label">Agreed action<textarea className="field-input" rows={2} value={item.description} onChange={e => setItems(rows => rows.map((row, i) => i === index ? { ...row, description: e.target.value } : row))}/></label><label className="field-label">Due date<input className="field-input" type="date" value={item.due_date} onChange={e => setItems(rows => rows.map((row, i) => i === index ? { ...row, due_date: e.target.value } : row))}/></label></div>)}<button className="button button-ghost" type="button" onClick={() => setItems(rows => [...rows, { service: 0, organization: 0, description: '', priority: 2, due_date: '' }])}>Add another need</button><label className="field-label">Referral consent method<select className="field-input" value={consentMethod} onChange={e => setConsentMethod(e.target.value)}><option value="VERBAL">Verbal</option><option value="WRITTEN">Written</option><option value="DIGITAL">Digital</option></select></label><label className="consent-check"><input type="checkbox" checked={agreed} onChange={e => setAgreed(e.target.checked)}/> Survivor agreed to this plan and the referral information sharing was explained.</label>{message && <p className={message.includes('saved') ? 'notice' : 'form-error'}>{message}</p>}<button className="button button-primary" type="button" disabled={!agreed || busy || !availableServices.length} onClick={() => void save()}>{busy ? 'Saving…' : 'Save action plan'}</button></section>
}
