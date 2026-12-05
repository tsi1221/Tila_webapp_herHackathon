import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, ShieldCheck } from 'lucide-react'
import { useAuth } from '../../../providers/AuthProvider'
import { useLanguage } from '../../../providers/LanguageProvider'
import LanguageToggle from '../../../components/ui/LanguageToggle'
import { apiEnabled } from '../../../services/api/client'

function AuthFrame({ children, title, subtitle }: { children: React.ReactNode; title: string; subtitle: string }) {
  const { t } = useLanguage()
  return <main className="auth-page"><section className="auth-panel"><div className="auth-topline"><Link className="brand auth-brand" to="/report"><span className="brand-mark"><ShieldCheck size={22}/></span><span>TILA<small>{t('Case coordination demo')}</small></span></Link><LanguageToggle/></div><p className="eyebrow">{t('STAFF WORKSPACE')}</p><h1>{t(title)}</h1><p className="muted">{t(subtitle)}</p>{children}<p className="auth-warning">{t('Demonstration authentication only. Do not use real credentials or sensitive information.')}</p></section></main>
}

export function LoginPage() {
  const { t } = useLanguage()
  const { user, ready, login } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
  const [visible, setVisible] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const destination = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname || '/'
  if (user) return <Navigate to="/" replace/>

  async function submit(event: FormEvent) {
    event.preventDefault()
    setError('')
    setBusy(true)
    try { await login(email, password, remember); navigate(destination, { replace: true }) }
    catch (reason) { setError(reason instanceof Error ? reason.message : 'Unable to sign in.') }
    finally { setBusy(false) }
  }

  return <AuthFrame title="Welcome back" subtitle="Sign in to your TILA demonstration workspace.">
    <form className="form-stack auth-form" onSubmit={submit}>
      <label className="field-label">{t('Email address')}<input className="field-input" type="email" autoComplete="username" required value={email} onChange={event => setEmail(event.target.value)}/></label>
      <label className="field-label">{t('Password')}<span className="password-field"><input className="field-input" type={visible ? 'text' : 'password'} autoComplete="current-password" required value={password} onChange={event => setPassword(event.target.value)}/><button type="button" className="password-toggle" aria-label={visible ? 'Hide password' : 'Show password'} onClick={() => setVisible(!visible)}>{visible ? <EyeOff size={17}/> : <Eye size={17}/>}</button></span></label>
      <div className="auth-options"><label className="consent-check"><input type="checkbox" checked={remember} onChange={event => setRemember(event.target.checked)}/> {t('Remember me')}</label>{!apiEnabled() && <Link className="text-link" to="/forgot-password">{t('Forgot password?')}</Link>}</div>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="button button-primary full-width" type="submit" disabled={!ready || busy}>{busy ? 'Signing in…' : ready ? t('Sign in') : t('Loading demo accounts…')}</button>
    </form>
    {!apiEnabled() && <p className="auth-switch">{t('New to TILA?')} <Link to="/register">{t('Create a demo account')}</Link></p>}
  </AuthFrame>
}

export function RegisterPage() {
  const { user, register } = useAuth()
  const { t } = useLanguage()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  if (user) return <Navigate to="/" replace/>
  if (apiEnabled()) return <AuthFrame title="Staff account required" subtitle="A supervisor must create your staff account in the TILA system."><Link to="/login" className="button button-primary full-width">{t('Back to sign in')}</Link></AuthFrame>

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    const form = new FormData(event.currentTarget)
    const password = String(form.get('password'))
    if (password.length < 8) { setError('Use a password with at least 8 characters.'); return }
    if (password !== form.get('confirmPassword')) { setError('Passwords do not match.'); return }
    if (!form.get('terms')) { setError('Accept the demo terms to continue.'); return }
    setBusy(true)
    try {
      await register({ name: String(form.get('name')).trim(), email: String(form.get('email')).trim(), organization: String(form.get('organization')).trim(), phone: String(form.get('phone') || '').trim(), password })
      navigate('/login', { replace: true, state: { notice: 'Demo account created. Sign in to continue.' } })
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Unable to create account.') }
    finally { setBusy(false) }
  }

  return <AuthFrame title="Create your account" subtitle="Create a staff account for this local demonstration.">
    <form className="form-stack auth-form" onSubmit={submit}>
      <label className="field-label">{t('Full name')}<input className="field-input" name="name" autoComplete="name" required/></label>
      <label className="field-label">{t('Email address')}<input className="field-input" name="email" type="email" autoComplete="email" required/></label>
      <label className="field-label">{t('Phone number')} <span className="muted">({t('optional')})</span><input className="field-input" name="phone" type="tel" autoComplete="tel"/></label>
      <label className="field-label">{t('Organization')}<input className="field-input" name="organization" autoComplete="organization" required/></label>
      <label className="field-label">{t('Password')}<input className="field-input" name="password" type="password" autoComplete="new-password" minLength={8} required/></label>
      <label className="field-label">{t('Confirm password')}<input className="field-input" name="confirmPassword" type="password" autoComplete="new-password" minLength={8} required/></label>
      <label className="consent-check"><input type="checkbox" name="terms"/> {t('I agree to use synthetic demo data only.')}</label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="button button-primary full-width" disabled={busy}>{busy ? t('Creating account…') : t('Create account')}</button>
    </form>
    <p className="auth-switch">{t('Already registered?')} <Link to="/login">{t('Sign in')}</Link></p>
  </AuthFrame>
}

export function ForgotPasswordPage() {
  const { user, users } = useAuth()
  const { t } = useLanguage()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  if (user) return <Navigate to="/" replace/>
  function submit(event: FormEvent) {
    event.preventDefault()
    const account = users.find(item => item.email.toLowerCase() === email.trim().toLowerCase())
    if (!account) { setError('No demo account was found for that email.'); return }
    setError('')
    setMessage('No recovery email is sent in this demo. Continue to the local reset form to set a new password.')
  }
  return <AuthFrame title="Reset your password" subtitle="Enter the email address on your demo account.">
    <form className="form-stack auth-form" onSubmit={submit}><label className="field-label">{t('Email address')}<input className="field-input" type="email" required value={email} onChange={event => setEmail(event.target.value)}/></label>{error && <p className="form-error" role="alert">{t(error)}</p>}{message && <p className="notice" role="status">{t(message)}</p>}<button className="button button-primary full-width">{t('Continue')}</button>{message && <button type="button" className="button button-secondary full-width" onClick={() => navigate('/reset-password', { state: { email } })}>{t('Set a new password')}</button>}</form>
    <p className="auth-switch"><Link to="/login">{t('Back to sign in')}</Link></p>
  </AuthFrame>
}

export function ResetPasswordPage() {
  const { user, resetPassword } = useAuth()
  const { t } = useLanguage()
  const location = useLocation()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  if (user) return <Navigate to="/" replace/>
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const email = String(form.get('email')).trim()
    const password = String(form.get('password'))
    if (password.length < 8) { setError('Use a password with at least 8 characters.'); return }
    if (password !== form.get('confirmPassword')) { setError('Passwords do not match.'); return }
    setBusy(true)
    try { await resetPassword(email, password); navigate('/login', { replace: true, state: { notice: 'Demo password updated. Sign in with your new password.' } }) }
    catch (reason) { setError(reason instanceof Error ? reason.message : 'Unable to reset password.') }
    finally { setBusy(false) }
  }
  const suggestedEmail = (location.state as { email?: string } | null)?.email || ''
  return <AuthFrame title="Choose a new password" subtitle="This local reset form does not send or verify email.">
    <form className="form-stack auth-form" onSubmit={submit}><label className="field-label">{t('Registered email')}<input className="field-input" name="email" type="email" defaultValue={suggestedEmail} required/></label><label className="field-label">{t('New password')}<input className="field-input" name="password" type="password" minLength={8} required/></label><label className="field-label">{t('Confirm password')}<input className="field-input" name="confirmPassword" type="password" minLength={8} required/></label>{error && <p className="form-error" role="alert">{t(error)}</p>}<button className="button button-primary full-width" disabled={busy}>{busy ? t('Updating…') : t('Update password')}</button></form>
    <p className="auth-switch"><Link to="/login">{t('Back to sign in')}</Link></p>
  </AuthFrame>
}

export function AccessDeniedPage() {
  const { t } = useLanguage()
  return <AuthFrame title="Access denied" subtitle="Your demo account does not have permission to view this page."><Link to="/" className="button button-primary full-width">{t('Return to dashboard')}</Link></AuthFrame>
}
