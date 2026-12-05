import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ShieldCheck, CheckCircle2 } from 'lucide-react'
import type { Report } from '../../../types'
import { useAppData } from '../../../hooks/useAppData'
import { useLanguage } from '../../../providers/LanguageProvider'
import LanguageToggle from '../../../components/ui/LanguageToggle'
import { apiEnabled, apiRequest } from '../../../services/api/client'

const needs: Record<string, string> = {
  'Psychological support': 'PSYCHOSOCIAL', 'Medical support': 'MEDICAL',
  'Legal assistance': 'LEGAL', Shelter: 'SHELTER', 'Social support': 'BASIC_NEEDS',
}

export default function ReportFormPage() {
  const { reports, setReports } = useAppData()
  const { t } = useLanguage()
  const [anonymous, setAnonymous] = useState(true)
  const [category, setCategory] = useState('Psychological support')
  const [incident, setIncident] = useState('PREFER_NOT_TO_SAY')
  const [location, setLocation] = useState('')
  const [summary, setSummary] = useState('')
  const [reference, setReference] = useState('')
  const [error, setError] = useState('')
  const [demoFallback, setDemoFallback] = useState(false)
  const [busy, setBusy] = useState(false)

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (!location.trim() || !summary.trim()) return
    setBusy(true); setError('')
    try {
      if (apiEnabled()) {
        const result = await apiRequest<{ reference: string }>('/reports/', {
          method: 'POST',
          body: JSON.stringify({
            is_anonymous: anonymous,
            reporter_relationship: 'PREFER_NOT_TO_SAY',
            incident_category: incident,
            support_need: needs[category],
            location_description: location.trim(),
            description: summary.trim(),
            contact_permission: false,
            contact_method: '', contact_value: '', safe_contact_time: '',
            safe_to_leave_message: false,
          }),
        }, null)
        setReference(result.reference)
      } else {
        const ref = `TILA-${new Date().getFullYear()}-${crypto.randomUUID().slice(0, 6).toUpperCase()}`
        const item: Report = { id: crypto.randomUUID(), reference: ref, date: new Date().toISOString().slice(0, 10), category, location, anonymous, status: 'New', summary }
        setReports([item, ...reports])
        setReference(ref)
      }
    } catch (reason) {
      if (apiEnabled() && reason instanceof TypeError) {
        const ref = `TILA-${new Date().getFullYear()}-${crypto.randomUUID().slice(0, 6).toUpperCase()}`
        const item: Report = { id: crypto.randomUUID(), reference: ref, date: new Date().toISOString().slice(0, 10), category, location, anonymous, status: 'New', summary }
        setReports([item, ...reports]); setReference(ref); setDemoFallback(true)
      } else setError(reason instanceof Error ? `${reason.message} The report was not saved; please try again.` : 'Unable to submit the report.')
    } finally { setBusy(false) }
  }

  if (reference) return <div className="public-page"><div className="public-card success-card"><CheckCircle2 size={48}/><h1>{demoFallback ? 'Demo report saved in this browser' : 'Your report has been received'}</h1><p>{demoFallback ? 'The backend could not be reached. This report is only stored in this browser and was not sent to the server.' : 'Keep this reference number so you can refer to your submission later.'}</p><div className="reference-box">{reference}</div><Link className="button button-primary full-width" to="/report">Submit another report</Link><Link className="text-link" to="/">Return to staff demo</Link></div></div>
  return <div className="public-page"><div className="public-header"><div className="brand public-brand"><span className="brand-mark"><ShieldCheck/></span><span>TILA<small>{t('Support starts with being heard')}</small></span></div><div className="public-actions"><LanguageToggle/><Link to="/" className="text-link">{t('Staff demo')}</Link></div></div><div className="public-card"><div className="public-intro"><span className="eyebrow">{t('CONFIDENTIAL REPORTING')}</span><h1>{t('You deserve to be heard.')}</h1><p>{t('Share what happened at your own pace. You can choose to submit this report anonymously.')}</p></div><div className="privacy-note"><ShieldCheck size={20}/><span>{t('Your privacy matters. Do not submit real personal or sensitive information in this hackathon demo.')}</span></div><form onSubmit={submit} className="form-stack">
    <label className="consent-check"><input type="checkbox" checked={anonymous} onChange={e => setAnonymous(e.target.checked)}/> {t('Submit anonymously')}</label>
    <label className="field-label">Incident type<select className="field-input" value={incident} onChange={e => setIncident(e.target.value)}>{[['PREFER_NOT_TO_SAY','Prefer not to say'],['PHYSICAL','Physical violence'],['SEXUAL','Sexual violence'],['EMOTIONAL','Emotional or psychological violence'],['ECONOMIC','Economic violence'],['OTHER','Other']].map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>
    <label className="field-label">{t('What kind of support is needed?')}<select className="field-input" value={category} onChange={e => setCategory(e.target.value)}>{Object.keys(needs).map(item => <option key={item}>{t(item)}</option>)}</select></label>
    <label className="field-label">{t('Location or area')}<input className="field-input" value={location} onChange={e => setLocation(e.target.value)} placeholder={t('e.g. Bole, Addis Ababa')} required/></label>
    <label className="field-label">{t('Tell us what support is needed')}<textarea className="field-input" rows={5} value={summary} onChange={e => setSummary(e.target.value)} placeholder={t('Share only what you feel comfortable sharing...')} required/></label>
    {error && <p className="form-error" role="alert">{error}</p>}
    <button className="button button-primary full-width" type="submit" disabled={busy}>{busy ? 'Submitting…' : t('Submit report')}</button>
  </form></div><p className="public-foot">TILA · {t('A case coordination demo experience')}</p></div>
}
