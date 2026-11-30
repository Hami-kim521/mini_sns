import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../lib/auth.jsx'
import { useLang } from '../lib/i18n.jsx'
import { SUPABASE_KEY, SUPABASE_URL, supabase } from '../lib/supabase.js'

const PROVIDERS = ['google', 'kakao', 'apple']
const ERROR_KEYS = {
  invalid_credentials: 'errCredentials',
  email_not_confirmed: 'errNotConfirmed',
  user_already_exists: 'errRegistered',
  over_email_send_rate_limit: 'errRate',
  over_request_rate_limit: 'errRate',
  email_address_not_authorized: 'errEmailAddress',
  email_address_invalid: 'errEmailAddress',
}
const redirectTo = () => window.location.origin + window.location.pathname

export default function Auth() {
  const { t } = useLang()
  const { session } = useAuth()
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ email: '', password: '', nickname: '', realName: '' })
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState(null) // { key, ok }

  if (session) return <Navigate to="/my" replace />

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })
  const fail = (error) => setMessage({ key: ERROR_KEYS[error.code] ?? 'error' })

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setMessage(null)
    const { email, password, nickname, realName } = form
    if (mode === 'login') {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) fail(error)
    } else {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: redirectTo(),
          data: { display_name: nickname.trim(), real_name: realName.trim() || null },
        },
      })
      if (error) fail(error)
      else if (!data.session) setMessage({ key: 'checkEmail', ok: true })
    }
    setBusy(false)
  }

  const social = async (provider) => {
    setMessage(null)
    try {
      // 설정되지 않은 SNS 로 이동하면 오류 화면이 나오므로 먼저 확인합니다.
      const res = await fetch(`${SUPABASE_URL}/auth/v1/settings`, { headers: { apikey: SUPABASE_KEY } })
      const settings = await res.json()
      if (!settings.external?.[provider]) { setMessage({ key: 'snsNotReady' }); return }
      const { error } = await supabase.auth.signInWithOAuth({ provider, options: { redirectTo: redirectTo() } })
      if (error) fail(error)
    } catch {
      setMessage({ key: 'error' })
    }
  }

  return (
    <div className="page">
      <div className="tabs" role="tablist">
        {['login', 'signup'].map((m) => (
          <button key={m} role="tab" aria-selected={mode === m} className={mode === m ? 'on' : ''}
            onClick={() => { setMode(m); setMessage(null) }}>{t(m)}</button>
        ))}
      </div>

      <form className="form" onSubmit={submit}>
        {mode === 'signup' && (
          <>
            <label>{t('nickname')}
              <input value={form.nickname} onChange={set('nickname')} maxLength={30} required autoComplete="nickname" />
            </label>
            <label>{t('realName')}
              <input value={form.realName} onChange={set('realName')} maxLength={50} autoComplete="name" />
            </label>
          </>
        )}
        <label>{t('email')}
          <input type="email" value={form.email} onChange={set('email')} required autoComplete="email" />
        </label>
        <label>{t('password')}
          <input type="password" value={form.password} onChange={set('password')} minLength={6} required
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />
        </label>
        {message && <p className={message.ok ? 'form-ok' : 'form-error'} role="alert">{t(message.key)}</p>}
        <button className="btn block" disabled={busy}>{t(mode)}</button>
      </form>

      <p className="divider">{t('orSns')}</p>
      <div className="social">
        {PROVIDERS.map((p) => (
          <button key={p} className={`btn block ${p}`} onClick={() => social(p)}>{t(p)}</button>
        ))}
      </div>
    </div>
  )
}
