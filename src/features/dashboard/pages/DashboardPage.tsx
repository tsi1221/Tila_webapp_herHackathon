import { ArrowUpRight, ClipboardList, FileText, HeartHandshake, Clock3, CheckCircle2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, PieChart, Pie, Cell } from 'recharts'
import { useAppData } from '../../../hooks/useAppData'
import StatusBadge from '../../../components/ui/StatusBadge'
import { useLanguage } from '../../../providers/LanguageProvider'

export default function DashboardPage() {
  const { reports, cases, referrals } = useAppData()
  const { t } = useLanguage()
  const stalled = cases.filter(c => c.delayReason || c.nextFollowUp < new Date().toISOString().slice(0,10))
  const stats = [
    { label: t('Total reports'), value: reports.length, icon: FileText, note: t('All submitted reports') },
    { label: t('Registered cases'), value: cases.length, icon: ClipboardList, note: t('Cases in the workspace') },
    { label: t('Stalled cases'), value: stalled.length, icon: Clock3, note: t('Need attention'), alert: true },
    { label: t('Active referrals'), value: referrals.filter(r => !['Completed','Rejected'].includes(r.status)).length, icon: HeartHandshake, note: t('Being coordinated') },
  ]
  const bars = ['Jan','Feb','Mar','Apr','May','Jun'].map((month,i)=>({month,reports:[12,18,15,24,20,28][i],cases:[8,11,10,16,13,19][i]}))
  const pie = [{name:'In progress',value:2,color:'#8318b5'},{name:'Open',value:1,color:'#c4a0dc'},{name:'On hold',value:1,color:'#e8b45c'}]
  return <div className="stack-lg">
    <div className="page-heading"><div><p className="eyebrow">{t('OVERVIEW')}</p><h1>{t('Good morning, Admin')}</h1><p className="muted">{t('Here’s what’s happening across your workspace today.')}</p></div><Link className="button button-primary" to="/reports"><FileText size={17}/> {t('Review reports')}</Link></div>
    <section className="stats-grid">{stats.map(s=><article className="stat-card" key={s.label}><div className={`stat-icon ${s.alert?'stat-alert':''}`}><s.icon size={20}/></div><p>{s.label}</p><strong>{s.value}</strong><small>{s.note}</small></article>)}</section>
    <section className="dashboard-grid"><article className="panel chart-panel"><div className="panel-heading"><div><h2>{t('Reports & cases')}</h2><p className="muted">{t('Monthly activity overview')}</p></div><span className="select-like">{t('Last 6 months')}</span></div><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><BarChart data={bars}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee7f2"/><XAxis dataKey="month" axisLine={false} tickLine={false}/><YAxis axisLine={false} tickLine={false}/><Tooltip/><Bar name={t('Reports')} dataKey="reports" fill="#8318b5" radius={[5,5,0,0]}/><Bar name={t('Cases')} dataKey="cases" fill="#d8c0e8" radius={[5,5,0,0]}/></BarChart></ResponsiveContainer></div><div className="legend"><span><i className="dot purple-dot"/> {t('Reports')}</span><span><i className="dot lilac-dot"/> {t('Cases')}</span></div></article>
    <article className="panel"><div className="panel-heading"><div><h2>{t('Case status')}</h2><p className="muted">{t('Current distribution')}</p></div></div><div className="donut-wrap"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={pie} dataKey="value" innerRadius={58} outerRadius={82} paddingAngle={4}>{pie.map(p=><Cell key={p.name} fill={p.color}/>)}</Pie><Tooltip/></PieChart></ResponsiveContainer><div className="donut-center"><strong>{cases.length}</strong><small>{t('Total cases')}</small></div></div><div className="status-legend">{pie.map(p=><div key={p.name}><span><i className="dot" style={{background:p.color}}/>{t(p.name)}</span><b>{p.value}</b></div>)}</div></article></section>
    <section className="dashboard-grid lower-grid"><article className="panel"><div className="panel-heading"><div><h2>{t('Recent reports')}</h2><p className="muted">{t('Latest submissions received')}</p></div><Link className="text-link" to="/reports">{t('View all')} <ArrowUpRight size={15}/></Link></div><div className="table-wrap"><table><thead><tr><th>{t('Reference')}</th><th>{t('Category')}</th><th>{t('Date')}</th><th>{t('Status')}</th></tr></thead><tbody>{reports.slice(0,4).map(r=><tr key={r.id}><td><b>{r.reference}</b></td><td>{t(r.category)}</td><td>{r.date}</td><td><StatusBadge>{r.status}</StatusBadge></td></tr>)}</tbody></table></div></article>
    <article className="panel"><div className="panel-heading"><div><h2>{t('Needs attention')}</h2><p className="muted">{t('Cases that may need a follow-up')}</p></div><Link className="text-link" to="/monitoring">{t('View all')} <ArrowUpRight size={15}/></Link></div><div className="attention-list">{stalled.slice(0,4).map(c=><div className="attention-item" key={c.id}><div className="attention-icon"><Clock3 size={17}/></div><div><b>{c.id} · {t(c.title)}</b><small>{t(c.delayReason || 'Follow-up date has passed')}</small></div><StatusBadge>Delayed</StatusBadge></div>)}{!stalled.length&&<p className="empty-note"><CheckCircle2/> {t('No stalled cases right now.')}</p>}</div></article></section>
  </div>
}
