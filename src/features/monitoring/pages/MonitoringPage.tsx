import { AlertTriangle, Clock3 } from 'lucide-react'
import { useAppData } from '../../../hooks/useAppData'
import StatusBadge from '../../../components/ui/StatusBadge'
import { useLanguage } from '../../../providers/LanguageProvider'
export default function MonitoringPage(){
 const {cases,referrals}=useAppData(); const today=new Date().toISOString().slice(0,10)
 const {t}=useLanguage()
 const flagged=cases.filter(c=>c.status!=='Closed'&&(c.nextFollowUp<today||!!c.delayReason||referrals.some(r=>r.caseId===c.id&&r.status==='Delayed')))
 return <div className="stack-lg"><div className="page-heading"><div><p className="eyebrow">{t('SUPERVISION')}</p><h1>{t('Case monitoring')}</h1><p className="muted">{t('Identify delays and decide what needs attention next.')}</p></div><span className="count-pill danger-count">{flagged.length} {t('need attention')}</span></div><div className="notice warning"><AlertTriangle size={18}/><span>{t('Review flagged cases with care. These indicators are prompts for human follow-up, not automated decisions.')}</span></div><div className="monitor-grid">{flagged.map(c=><article className="panel monitor-card" key={c.id}><div className="monitor-top"><span className="monitor-icon"><Clock3/></span><StatusBadge>Delayed</StatusBadge></div><p className="eyebrow">{c.id}</p><h2>{t(c.title)}</h2><p className="muted">{t(c.category)} · {c.location}</p><div className="monitor-reason"><b>{t('Reason for attention')}</b><p>{t(c.delayReason||`Follow-up date ${c.nextFollowUp} has passed.`)}</p></div><div className="monitor-footer"><span>{t('Caseworker')}: {t(c.worker)}</span><span>{t('Follow-up')}: {c.nextFollowUp}</span></div></article>)}{!flagged.length&&<div className="panel empty-note">{t('No cases currently meet the demo delay rules.')}</div>}</div></div>
}
