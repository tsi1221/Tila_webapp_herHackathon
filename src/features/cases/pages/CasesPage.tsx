import { Search, Plus, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import StatusBadge from '../../../components/ui/StatusBadge'
import { useAppData } from '../../../hooks/useAppData'
import { useLanguage } from '../../../providers/LanguageProvider'
import ActionPlanEditor from '../components/ActionPlanEditor'
import { apiEnabled, apiRequest, getApiToken } from '../../../services/api/client'
export default function CasesPage() {
	const { cases, setCases } = useAppData()
	const { t } = useLanguage()
	const [query, setQuery] = useState('')
	const [activeId, setActiveId] = useState<string | null>(null)
	const [note, setNote] = useState('')
	const [apiError, setApiError] = useState('')
	const filtered = useMemo(() => cases.filter(item => `${item.id} ${item.title} ${item.worker}`.toLowerCase().includes(query.toLowerCase())), [cases, query])
	const activeCase = cases.find(item => item.id === activeId)

	function update(id: string, patch: Partial<(typeof cases)[number]>) {
		setCases(current => current.map(item => item.id === id ? { ...item, ...patch, updated: new Date().toISOString().slice(0, 10) } : item))
		if (apiEnabled() && getApiToken()) {
			const body: Record<string, unknown> = {}
			if (patch.status) body.status = patch.status === 'Closed' ? 'CLOSED' : patch.status === 'On hold' ? 'ON_HOLD' : 'ACTIVE'
			if (patch.nextFollowUp !== undefined) body.next_follow_up = patch.nextFollowUp || null
			if (patch.delayReason !== undefined) body.delay_reason = patch.delayReason
			if (patch.notes !== undefined) body.notes = patch.notes
			if (Object.keys(body).length) void apiRequest(`/case/${id}/`, { method: 'PATCH', body: JSON.stringify(body) }).then(() => setApiError('')).catch(e => setApiError(e instanceof Error ? e.message : 'Could not save case update.'))
		}
	}

	function saveNote() {
		if (!activeCase || !note.trim()) return
		update(activeCase.id, { notes: [...(activeCase.notes || []), note.trim()] })
		setNote('')
	}

	return <div className="stack-lg">
		<div className="page-heading"><div><p className="eyebrow">{t('CASEWORK')}</p><h1>{t('Cases')}</h1><p className="muted">{t('Manage assignments, progress and follow-ups.')}</p></div><span className="count-pill">{cases.length} {t('cases')}</span></div>
		<section className="panel">
			{apiError && <p className="form-error">{apiError}</p>}
			<div className="toolbar"><div className="search-box"><Search size={17}/><input placeholder={t('Search cases or caseworker...')} value={query} onChange={event => setQuery(event.target.value)}/></div></div>
			<div className="table-wrap"><table><thead><tr><th>{t('Case ID')}</th><th>{t('Case')}</th><th>{t('Location')}</th><th>{t('Caseworker')}</th><th>{t('Next follow-up')}</th><th>{t('Status')}</th><th>{t('Action')}</th></tr></thead><tbody>
				{filtered.map(item => <tr key={item.id}><td><b>{item.id}</b></td><td>{t(item.category)}</td><td>{item.location}</td><td>{t(item.worker)}</td><td>{item.nextFollowUp}</td><td><StatusBadge>{item.status}</StatusBadge></td><td><button className="text-link" onClick={() => { setActiveId(item.id); setNote('') }}>{t('Manage')}</button></td></tr>)}
			</tbody></table>{!filtered.length && <p className="empty-note">{t('No cases match your search.')}</p>}</div>
		</section>
		{activeCase && <div className="modal-backdrop" onClick={() => setActiveId(null)}><div className="modal form-stack" onClick={event => event.stopPropagation()}>
			<div className="modal-head"><div><p className="eyebrow">{activeCase.id}</p><h2>{t('Manage case')}</h2></div><button className="small-icon" aria-label={t('Close')} onClick={() => setActiveId(null)}><X/></button></div>
			<h3>{t(activeCase.title)}</h3>
			<ActionPlanEditor caseId={activeCase.id} />
			{!apiEnabled() && <label className="field-label">{t('Assign caseworker')}<select className="field-input" value={activeCase.worker} onChange={event => update(activeCase.id, { worker: event.target.value })}><option value="Unassigned">{t('Unassigned')}</option><option>Marta Bekele</option><option>Samuel Tadesse</option><option>Hana Alemu</option></select></label>}
			<label className="field-label">{t('Case status')}<select className="field-input" value={activeCase.status} onChange={event => update(activeCase.id, { status: event.target.value as typeof activeCase.status })}><option value="Open">{t('Open')}</option><option value="In progress">{t('In progress')}</option><option value="On hold">{t('On hold')}</option><option value="Closed">{t('Closed')}</option></select></label>
			<label className="field-label">{t('Follow-up date')}<input className="field-input" type="date" value={activeCase.nextFollowUp} onChange={event => update(activeCase.id, { nextFollowUp: event.target.value })}/></label>
			<label className="field-label">{t('Delay reason')}<input className="field-input" value={activeCase.delayReason || ''} placeholder={t('Optional')} onChange={event => update(activeCase.id, { delayReason: event.target.value })}/></label>
			<div><span className="field-label">{t('Case notes')}</span>{activeCase.notes?.length ? <ul className="case-notes">{activeCase.notes.map((item, index) => <li key={`${index}-${item}`}>{item}</li>)}</ul> : <p className="muted">{t('No notes added yet.')}</p>}</div>
			<label className="field-label">{t('Add case note')}<textarea className="field-input" rows={3} value={note} onChange={event => setNote(event.target.value)} placeholder={t('Write a brief case note...')}/></label>
			<button className="button button-primary full-width" onClick={() => { saveNote(); setActiveId(null) }}><Plus size={16}/> {t('Save updates')}</button>
		</div></div>}
	</div>
}
