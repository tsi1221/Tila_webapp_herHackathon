import { useMemo, useState, type FormEvent } from 'react'
import { Search, UserPlus, X } from 'lucide-react'
import { useAuth } from '../../../providers/AuthProvider'
import type { UserRole } from '../../../types'

export default function UserManagementPage() {
  const { users, createStaff, updateUser } = useAuth()
  const [query, setQuery] = useState('')
  const [role, setRole] = useState('All roles')
  const [status, setStatus] = useState('All accounts')
  const [showForm, setShowForm] = useState(false)
  const [message, setMessage] = useState('')
  const filtered = useMemo(() => users.filter(item =>
    (role === 'All roles' || item.role === role) &&
    (status === 'All accounts' || (status === 'Active' ? item.active : !item.active)) &&
    `${item.name} ${item.email} ${item.organization}`.toLowerCase().includes(query.toLowerCase()),
  ), [users, role, status, query])

  async function addStaff(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const password = String(form.get('password'))
    if (password.length < 8) { setMessage('Use a password with at least 8 characters.'); return }
    try {
      await createStaff({ name: String(form.get('name')).trim(), email: String(form.get('email')).trim(), organization: String(form.get('organization')).trim(), password, role: String(form.get('role')) as UserRole })
      setMessage('Staff account created.')
      setShowForm(false)
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Unable to create account.') }
  }

  function changeAccount(id: string, changes: Parameters<typeof updateUser>[1]) {
    try { updateUser(id, changes); setMessage('Account updated.') }
    catch (error) { setMessage(error instanceof Error ? error.message : 'Unable to update account.') }
  }

  return <div className="stack-lg"><div className="page-heading"><div><p className="eyebrow">ADMINISTRATION</p><h1>User management</h1><p className="muted">Manage staff demo accounts and access roles.</p></div><button className="button button-primary" onClick={() => { setMessage(''); setShowForm(true) }}><UserPlus size={16}/> Add staff</button></div>
    {message && <p className="notice" role="status">{message}</p>}
    <section className="panel"><div className="toolbar"><div className="search-box"><Search size={17}/><input aria-label="Search users" placeholder="Search name, email or organization" value={query} onChange={event => setQuery(event.target.value)}/></div><select className="field-select" aria-label="Filter by role" value={role} onChange={event => setRole(event.target.value)}><option>All roles</option><option>Admin</option><option>Supervisor</option><option>Caseworker</option></select><select className="field-select" aria-label="Filter by status" value={status} onChange={event => setStatus(event.target.value)}><option>All accounts</option><option>Active</option><option>Inactive</option></select></div>
      <div className="table-wrap"><table><thead><tr><th>Name</th><th>Email</th><th>Organization</th><th>Created</th><th>Role</th><th>Status</th></tr></thead><tbody>{filtered.map(item => <tr key={item.id}><td><b>{item.name}</b></td><td>{item.email}</td><td>{item.organization}</td><td>{item.createdAt}</td><td><select className="compact-select" aria-label={`Role for ${item.name}`} value={item.role} onChange={event => changeAccount(item.id, { role: event.target.value as UserRole })}><option>Admin</option><option>Supervisor</option><option>Caseworker</option></select></td><td><button className={`status-toggle ${item.active ? 'is-active' : ''}`} onClick={() => changeAccount(item.id, { active: !item.active })}>{item.active ? 'Active' : 'Inactive'}</button></td></tr>)}</tbody></table>{!filtered.length && <p className="empty-note">No accounts match your filters.</p>}</div>
    </section>
    {showForm && <div className="modal-backdrop" onClick={() => setShowForm(false)}><form className="modal form-stack" onSubmit={addStaff} onClick={event => event.stopPropagation()}><div className="modal-head"><h2>New staff account</h2><button className="small-icon" type="button" aria-label="Close" onClick={() => setShowForm(false)}><X size={18}/></button></div><label className="field-label">Full name<input className="field-input" name="name" required/></label><label className="field-label">Email<input className="field-input" name="email" type="email" required/></label><label className="field-label">Organization<input className="field-input" name="organization" required/></label><label className="field-label">Temporary demo password<input className="field-input" name="password" type="password" minLength={8} required/></label><label className="field-label">Role<select className="field-input" name="role"><option>Caseworker</option><option>Supervisor</option><option>Admin</option></select></label><p className="muted">Demo credentials are stored in this browser only.</p><button className="button button-primary full-width">Create account</button></form></div>}
  </div>
}