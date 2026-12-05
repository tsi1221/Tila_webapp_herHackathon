import { useMemo, useState } from 'react'
import { Search, Eye, UserPlus, Flag, X } from 'lucide-react'
import StatusBadge from '../../../components/ui/StatusBadge'
import { useAppData } from '../../../hooks/useAppData'
import type { Report } from '../../../types'
import { useLanguage } from '../../../providers/LanguageProvider'

export default function ReportsPage() {
  const {reports,setReports,cases,setCases} = useAppData()
  const { t } = useLanguage()
  const [query,setQuery] = useState(''); const [selected,setSelected] = useState<Report|null>(null)
  const [status,setStatus] = useState('All statuses')
  const filtered = useMemo(()=>reports.filter(r=>(status==='All statuses'||r.status===status)&&`${r.reference} ${r.category} ${r.location}`.toLowerCase().includes(query.toLowerCase())),[reports,query,status])
  function register(r:Report) {
    if (cases.some(c=>c.id===`C-${r.reference.slice(-4)}`)) return
    setCases([...cases,{id:`C-${r.reference.slice(-4)}`,title:r.summary,category:r.category,location:r.location,worker:'Unassigned',status:'Open',updated:new Date().toISOString().slice(0,10),nextFollowUp:new Date(Date.now()+86400000*3).toISOString().slice(0,10)}])
    setReports(reports.map(x=>x.id===r.id?{...x,status:'Registered'}:x)); setSelected(null)
  }
  return <div className="stack-lg"><div className="page-heading"><div><p className="eyebrow">{t('INTAKE')}</p><h1>{t('Incoming reports')}</h1><p className="muted">{t('Review submissions and register reports as cases.')}</p></div><span className="count-pill">{reports.length} {t('reports')}</span></div>
    <section className="panel"><div className="toolbar"><div className="search-box"><Search size={17}/><input placeholder={t('Search reference, category or location...')} value={query} onChange={e=>setQuery(e.target.value)}/></div><select className="field-select" aria-label={t('Filter reports by status')} value={status} onChange={e=>setStatus(e.target.value)}><option value="All statuses">{t('All statuses')}</option><option>New</option><option>Under review</option><option>Registered</option><option>Closed</option></select></div>
    <div className="table-wrap"><table><thead><tr><th>{t('Report reference')}</th><th>{t('Category')}</th><th>{t('Location')}</th><th>{t('Submitted')}</th><th>{t('Reporter')}</th><th>{t('Status')}</th><th>{t('Actions')}</th></tr></thead><tbody>{filtered.map(r=><tr key={r.id}><td><b>{r.reference}</b></td><td>{t(r.category)}</td><td>{r.location}</td><td>{r.date}</td><td>{t(r.anonymous?'Anonymous':'Identified')}</td><td><StatusBadge>{r.status}</StatusBadge></td><td><div className="row-actions"><button className="small-icon" title={t('View report')} onClick={()=>setSelected(r)}><Eye size={16}/></button><button className="small-icon" title={t('Flag possible duplicate')} onClick={()=>setReports(reports.map(x=>x.id===r.id?{...x,possibleDuplicate:!x.possibleDuplicate}:x))}><Flag size={16}/></button><button className="small-icon" title={t('Register as case')} onClick={()=>register(r)} disabled={r.status==='Registered'}><UserPlus size={16}/></button></div></td></tr>)}</tbody></table>{!filtered.length&&<p className="empty-note">{t('No reports match your search.')}</p>}</div></section>
    {selected&&<div className="modal-backdrop" onClick={()=>setSelected(null)}><div className="modal" onClick={e=>e.stopPropagation()}><div className="modal-head"><h2>Report details</h2><button className="small-icon" onClick={()=>setSelected(null)}><X/></button></div><p className="eyebrow">{selected.reference}</p><h3>{selected.category}</h3><p>{selected.summary}</p><div className="detail-grid"><span>Location<b>{selected.location}</b></span><span>Submitted<b>{selected.date}</b></span><span>Reporter<b>{selected.anonymous?'Anonymous':'Identified'}</b></span><span>Status<b>{selected.status}</b></span></div>{selected.possibleDuplicate&&<p className="notice warning">Flagged for possible duplicate review.</p>}<button className="button button-primary full-width" onClick={()=>register(selected)}><UserPlus size={16}/> Register as case</button></div></div>}
  </div>
}
