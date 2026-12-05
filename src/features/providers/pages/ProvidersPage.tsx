import { Search, MapPin, Phone, Mail } from 'lucide-react'
import { useMemo, useState } from 'react'
import { providers } from '../../../data/mock'
import { useLanguage } from '../../../providers/LanguageProvider'
export default function ProvidersPage(){
 const [q,setQ]=useState(''); const [category,setCategory]=useState('All services')
 const {t}=useLanguage()
 const rows=useMemo(()=>providers.filter(p=>(category==='All services'||p.category===category)&&`${p.name} ${p.location} ${p.category}`.toLowerCase().includes(q.toLowerCase())),[q,category])
 return <div className="stack-lg"><div className="page-heading"><div><p className="eyebrow">{t('SERVICE NETWORK')}</p><h1>{t('Service providers')}</h1><p className="muted">{t('Find support services by category and location.')}</p></div><span className="count-pill">{providers.length} {t('providers')}</span></div><div className="toolbar"><div className="search-box"><Search size={17}/><input placeholder={t('Search providers...')} value={q} onChange={e=>setQ(e.target.value)}/></div><select className="field-select" value={category} onChange={e=>setCategory(e.target.value)}><option value="All services">{t('All services')}</option>{[...new Set(providers.map(p=>p.category))].map(c=><option key={c} value={c}>{t(c)}</option>)}</select></div><div className="provider-grid">{rows.map(p=><article className="panel provider-card" key={p.id}><div className="provider-symbol">{p.name.slice(0,1)}</div><span className="category-chip">{t(p.category)}</span><h2>{p.name}</h2><p className="provider-meta"><MapPin size={15}/>{p.location}</p><p className="provider-meta"><Phone size={15}/>{p.phone}</p><p className="provider-meta"><Mail size={15}/>{p.email}</p></article>)}</div>{!rows.length&&<div className="panel empty-note">{t('No providers found.')}</div>}</div>
}
