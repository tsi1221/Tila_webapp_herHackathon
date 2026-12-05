import { NavLink, Outlet } from 'react-router-dom'
import { Activity, Bell, ClipboardList, FileText, HeartHandshake, LayoutDashboard, LogOut, Menu, Settings, ShieldCheck, Users, X, ChartNoAxesCombined } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '../../providers/AuthProvider'
import { useNavigate } from 'react-router-dom'
import { useLanguage } from '../../providers/LanguageProvider'
import LanguageToggle from '../ui/LanguageToggle'

const links = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/reports', label: 'Incoming reports', icon: FileText },
  { to: '/cases', label: 'Cases', icon: ClipboardList },
  { to: '/providers', label: 'Service providers', icon: HeartHandshake },
  { to: '/referrals', label: 'Referrals', icon: Users },
  { to: '/monitoring', label: 'Case monitoring', icon: Activity },
  { to: '/analytics', label: 'Analytics', icon: ChartNoAxesCombined },
  { to: '/users', label: 'User management', icon: Users, roles: ['Admin'] },
  { to: '/settings', label: 'Settings', icon: Settings },
]
export default function AppLayout() {
  const [open, setOpen] = useState(false)
  const { user, logout } = useAuth()
  const { t } = useLanguage()
  const navigate = useNavigate()
  const initials = user?.name.split(' ').map(part => part[0]).slice(0, 2).join('').toUpperCase() || 'TU'
  return <div className="app-shell">
    {open && <button className="mobile-overlay" aria-label="Close menu" onClick={() => setOpen(false)} />}
    <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
      <div className="brand"><span className="brand-mark"><ShieldCheck size={22}/></span><span>TILA<small>Care coordination</small></span><button className="mobile-close" onClick={() => setOpen(false)}><X/></button></div>
      <div className="nav-caption">{t('WORKSPACE')}</div>
      <nav>{links.filter(link => !link.roles || link.roles.includes(user?.role || '')).map(({to,label,icon:Icon,end}) => <NavLink key={to} to={to} end={end} onClick={() => setOpen(false)} className={({isActive}) => `nav-link ${isActive ? 'active' : ''}`}><Icon size={18}/><span>{t(label)}</span></NavLink>)}</nav>
      <div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><HeartHandshake size={18}/></div><strong>{t('Need a hand?')}</strong><p>{t('Keep every case moving with clear next steps.')}</p></div><div className="profile"><div className="avatar">{initials}</div><div className="profile-copy"><strong>{user?.name}</strong><small>{t(user?.role || 'Caseworker')} · {t('Demo account')}</small></div><button className="small-icon" aria-label={t('Sign out')} title={t('Sign out')} onClick={()=>{logout();navigate('/login',{replace:true})}}><LogOut size={16}/></button></div></div>
    </aside>
    <main className="main-area">
      <header className="topbar"><button className="menu-toggle" onClick={() => setOpen(true)} aria-label={t('Open menu')}><Menu/></button><div className="topbar-label">{t('Workspace')} <span>/</span> <b>TILA</b></div><div className="topbar-right"><LanguageToggle/><span className="demo-pill">{t('DEMO DATA')}</span><button className="icon-button" aria-label={t('Notifications')}><Bell size={19}/><i/></button><div className="avatar" title={`${user?.name} · ${user?.role}`}>{initials}</div></div></header>
      <div className="page-content"><Outlet/></div>
    </main>
  </div>
}
