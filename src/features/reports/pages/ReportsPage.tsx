import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Search, Eye, UserPlus, Flag, X, Plus } from 'lucide-react'
import StatusBadge from '../../../components/ui/StatusBadge'
import { useAppData } from '../../../hooks/useAppData'
import type { Report } from '../../../types'
import { useLanguage } from '../../../providers/LanguageProvider'
import { apiEnabled, apiRequest, getApiToken } from '../../../services/api/client'

type Worker = { id: number; username: string; first_name: string; last_name: string }
const supportNeedCodes: Record<string, string> = { 'Psychological support': 'PSYCHOSOCIAL', 'Medical support': 'MEDICAL', 'Legal assistance': 'LEGAL', Shelter: 'SHELTER', 'Social support': 'BASIC_NEEDS' }

export default function ReportsPage() {
  const { reports, setReports, cases, setCases } = useAppData()
  const { t } = useLanguage()
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<Report | null>(null)
  const [registering, setRegistering] = useState<Report | null>(null)
  const [showCreate, setShowCreate] = useState(false)
  const [createError, setCreateError] = useState('')
  const [creating, setCreating] = useState(false)
  const [status, setStatus] = useState('All statuses')
  const [workers, setWorkers] = useState<Worker[]>([])
  const [workerId, setWorkerId] = useState('')
  const [consent, setConsent] = useState(false)
  const [consentMethod, setConsentMethod] = useState('VERBAL')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [newAnonymous, setNewAnonymous] = useState(true)
  const [newIncident, setNewIncident] = useState('PREFER_NOT_TO_SAY')
  const [newNeed, setNewNeed] = useState('Psychological support')
  const [newLocation, setNewLocation] = useState('')
  const [newDescription, setNewDescription] = useState('')
  useEffect(() => {
    if (!apiEnabled() || !getApiToken()) return
    void apiRequest<Worker[]>('/users/caseworkers/').then(setWorkers).catch(() => setWorkers([]))
  }, [])

  const filtered = useMemo(() => reports.filter(r => (status === 'All statuses' || r.status === status) && `${r.reference} ${r.category} ${r.location}`.toLowerCase().includes(query.toLowerCase())), [reports, query, status])
  function beginRegister(r: Report) {
    if (r.status === 'Registered') return
    if (apiEnabled()) { setRegistering(r); setError(''); setConsent(false); setConsentMethod('VERBAL'); setWorkerId(String(workers[0]?.id ?? '')); return }
    if (cases.some(c => c.id === `C-${r.reference.slice(-4)}`)) return
    setCases([...cases, { id: `C-${r.reference.slice(-4)}`, title: r.summary, category: r.category, location: r.location, worker: 'Unassigned', status: 'Open', updated: new Date().toISOString().slice(0, 10), nextFollowUp: new Date(Date.now() + 86400000 * 3).toISOString().slice(0, 10) }])
    setReports(reports.map(x => x.id === r.id ? { ...x, status: 'Registered' } : x)); setSelected(null)
  }
  async function registerReport() {
    if (!registering || !workerId || !consent) return
    setBusy(true); setError('')
    try {
      const result = await apiRequest<{ case_id: number; case_reference: string; status: string }>(`/case/reports/${registering.id}/register/`, {
        method: 'POST', body: JSON.stringify({ caseworker_id: Number(workerId), reason: 'Assigned during report review', consent: { method: consentMethod, information_provided: ['SERVICES', 'CONFIDENTIALITY_AND_LIMITS', 'DATA_USE', 'VOLUNTARY_CHOICE'], notes: 'Consent recorded by staff during registration.' } }),
      })
      setReports(current => current.map(r => r.id === registering.id ? { ...r, status: 'Registered' } : r))
      setCases(current => [{ id: String(result.case_id), title: result.case_reference.slice(0, 8), category: registering.category, location: registering.location, worker: workers.find(w => String(w.id) === workerId)?.first_name || 'Assigned caseworker', status: 'In progress', updated: new Date().toISOString().slice(0, 10), nextFollowUp: '' }, ...current])
      setRegistering(null); setSelected(null)
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Unable to register the report.') }
    finally { setBusy(false) }
  }

  async function createReport(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setCreating(true); setCreateError('')
    const reference = `TILA-${new Date().getFullYear()}-${crypto.randomUUID().slice(0, 6).toUpperCase()}`
    const localReport: Report = { id: crypto.randomUUID(), reference, date: new Date().toISOString().slice(0, 10), category: newNeed, location: newLocation.trim(), anonymous: newAnonymous, status: 'New', summary: newDescription.trim() }
    try {
      if (apiEnabled()) {
        const created = await apiRequest<{ id: number; reference: string }>('/reports/', { method: 'POST', body: JSON.stringify({
          is_anonymous: newAnonymous, reporter_relationship: 'PREFER_NOT_TO_SAY', incident_category: newIncident,
          support_need: supportNeedCodes[newNeed], location_description: newLocation.trim(), description: newDescription.trim(),
          contact_permission: false, contact_method: '', contact_value: '', safe_contact_time: '', safe_to_leave_message: false,
        }) }, null)
        setReports(current => [{ ...localReport, id: String(created.id), reference: created.reference }, ...current])
      } else setReports(current => [localReport, ...current])
      setShowCreate(false); setNewLocation(''); setNewDescription(''); setNewAnonymous(true)
    } catch (reason) {
      if (apiEnabled() && reason instanceof TypeError) {
        setReports(current => [localReport, ...current]); setShowCreate(false)
        setCreateError('The API is offline; this report was saved only in this browser demo.')
      } else setCreateError(reason instanceof Error ? reason.message : 'Could not create report.')
    } finally { setCreating(false) }
  }

  return <div className="stack-lg"><div className="page-heading"><div><p className="eyebrow">{t('INTAKE')}</p><h1>{t('Incoming reports')}</h1><p className="muted">{t('Review submissions and register reports as cases.')}</p></div><div className="row-actions"><span className="count-pill">{reports.length} {t('reports')}</span><button className="button button-primary" onClick={() => { setCreateError(''); setShowCreate(true) }}><Plus size={16}/> New report</button></div></div>{createError && !showCreate && <p className="notice">{createError}</p>}
    <section className="panel"><div className="toolbar"><div className="search-box"><Search size={17}/><input placeholder={t('Search reference, category or location...')} value={query} onChange={e => setQuery(e.target.value)}/></div><select className="field-select" aria-label={t('Filter reports by status')} value={status} onChange={e => setStatus(e.target.value)}><option value="All statuses">{t('All statuses')}</option><option>New</option><option>Under review</option><option>Registered</option><option>Closed</option></select></div>
    <div className="table-wrap"><table><thead><tr><th>{t('Report reference')}</th><th>{t('Category')}</th><th>{t('Location')}</th><th>{t('Submitted')}</th><th>{t('Reporter')}</th><th>{t('Status')}</th><th>{t('Actions')}</th></tr></thead><tbody>{filtered.map(r => <tr key={r.id}><td><b>{r.reference}</b></td><td>{t(r.category)}</td><td>{r.location}</td><td>{r.date}</td><td>{t(r.anonymous ? 'Anonymous' : 'Identified')}</td><td><StatusBadge>{r.status}</StatusBadge></td><td><div className="row-actions"><button className="small-icon" title={t('View report')} onClick={() => setSelected(r)}><Eye size={16}/></button><button className="small-icon" title={t('Flag possible duplicate')} onClick={() => setReports(reports.map(x => x.id === r.id ? { ...x, possibleDuplicate: !x.possibleDuplicate } : x))}><Flag size={16}/></button><button className="small-icon" title={t('Register as case')} onClick={() => beginRegister(r)} disabled={r.status === 'Registered'}><UserPlus size={16}/></button></div></td></tr>)}</tbody></table>{!filtered.length && <p className="empty-note">{t('No reports match your search.')}</p>}</div></section>
    {selected && <div className="modal-backdrop" onClick={() => setSelected(null)}><div className="modal" onClick={e => e.stopPropagation()}><div className="modal-head"><h2>Report details</h2><button className="small-icon" onClick={() => setSelected(null)}><X/></button></div><p className="eyebrow">{selected.reference}</p><h3>{selected.category}</h3><p>{selected.summary}</p><div className="detail-grid"><span>Location<b>{selected.location}</b></span><span>Submitted<b>{selected.date}</b></span><span>Reporter<b>{selected.anonymous ? 'Anonymous' : 'Identified'}</b></span><span>Status<b>{selected.status}</b></span></div>{selected.possibleDuplicate && <p className="notice warning">Flagged for possible duplicate review.</p>}<button className="button button-primary full-width" disabled={selected.status === 'Registered'} onClick={() => beginRegister(selected)}><UserPlus size={16}/> Register as case</button></div></div>}
    {showCreate && <div className="modal-backdrop" onClick={() => setShowCreate(false)}><form className="modal form-stack" onSubmit={createReport} onClick={e => e.stopPropagation()}><div className="modal-head"><h2>Create incoming report</h2><button type="button" className="small-icon" onClick={() => setShowCreate(false)}><X/></button></div><label className="consent-check"><input type="checkbox" checked={newAnonymous} onChange={e => setNewAnonymous(e.target.checked)}/> Submit anonymously</label><label className="field-label">Incident type<select className="field-input" value={newIncident} onChange={e => setNewIncident(e.target.value)}>{[['PREFER_NOT_TO_SAY','Prefer not to say'],['PHYSICAL','Physical violence'],['SEXUAL','Sexual violence'],['EMOTIONAL','Emotional or psychological violence'],['ECONOMIC','Economic violence'],['OTHER','Other']].map(([value,label]) => <option key={value} value={value}>{label}</option>)}</select></label><label className="field-label">Support needed<select className="field-input" value={newNeed} onChange={e => setNewNeed(e.target.value)}>{Object.keys(supportNeedCodes).map(need => <option key={need}>{need}</option>)}</select></label><label className="field-label">Location or area<input className="field-input" required maxLength={255} value={newLocation} onChange={e => setNewLocation(e.target.value)}/></label><label className="field-label">Report details<textarea className="field-input" required maxLength={4000} rows={5} value={newDescription} onChange={e => setNewDescription(e.target.value)}/></label><p className="muted">Do not add contact details unless safe-contact permission and the survivor’s safe contact preferences have been recorded.</p>{createError && <p className="form-error" role="alert">{createError}</p>}<button className="button button-primary full-width" disabled={creating}>{creating ? 'Saving…' : 'Create report'}</button></form></div>}
    {registering && <div className="modal-backdrop" onClick={() => setRegistering(null)}><div className="modal form-stack" onClick={e => e.stopPropagation()}><div className="modal-head"><h2>Register report as a case</h2><button className="small-icon" onClick={() => setRegistering(null)}><X/></button></div><p>Record that the survivor agreed to case management, then assign a caseworker.</p><label className="field-label">Caseworker<select className="field-input" value={workerId} onChange={e => setWorkerId(e.target.value)}><option value="">Select caseworker</option>{workers.map(w => <option key={w.id} value={w.id}>{`${w.first_name} ${w.last_name}`.trim() || w.username}</option>)}</select></label><label className="field-label">Consent method<select className="field-input" value={consentMethod} onChange={e => setConsentMethod(e.target.value)}><option value="VERBAL">Verbal</option><option value="WRITTEN">Written</option><option value="DIGITAL">Digital</option></select></label><label className="consent-check"><input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)}/> Consent for case management has been explained and recorded.</label>{error && <p className="form-error" role="alert">{error}</p>}<button className="button button-primary full-width" disabled={!workerId || !consent || busy} onClick={registerReport}>{busy ? 'Registering…' : 'Confirm registration'}</button></div></div>}
  </div>
}
