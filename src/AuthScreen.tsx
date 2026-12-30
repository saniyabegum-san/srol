import { useState, type FormEvent } from 'react'
import { ArrowRight, LoaderCircle, LockKeyhole, Mail, UserRound } from 'lucide-react'
import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database } from './lib/supabase'

type AuthMode = 'sign-in' | 'sign-up'

type AuthScreenProps = {
  client: SupabaseClient<Database> | null
  configurationError: string | null
  initialError?: string
}

export function AuthScreen({ client, configurationError, initialError = '' }: AuthScreenProps) {
  const [mode, setMode] = useState<AuthMode>('sign-in')
  const [displayName, setDisplayName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [errorMessage, setErrorMessage] = useState(initialError)
  const [successMessage, setSuccessMessage] = useState('')

  const changeMode = (nextMode: AuthMode) => {
    setMode(nextMode)
    setErrorMessage('')
    setSuccessMessage('')
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!client) return

    setBusy(true)
    setErrorMessage('')
    setSuccessMessage('')

    try {
      if (mode === 'sign-up') {
        const { data, error } = await client.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { display_name: displayName.trim() },
            emailRedirectTo: window.location.origin,
          },
        })

        if (error) {
          setErrorMessage(error.message)
        } else if (!data.session) {
          setSuccessMessage('Account created. Check your email for the confirmation link, then sign in.')
        }
      } else {
        const { error } = await client.auth.signInWithPassword({
          email: email.trim(),
          password,
        })

        if (error) setErrorMessage(error.message)
      }
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'The authentication request could not be completed.')
    } finally {
      setBusy(false)
    }
  }

  if (!client) {
    return (
      <main className="auth-page">
        <section className="auth-card" aria-labelledby="auth-setup-title">
          <div className="auth-brand"><span className="brand-mark">S</span><span>SROL</span></div>
          <span className="eyebrow">ACCOUNT SETUP</span>
          <h1 id="auth-setup-title">Connect your account service</h1>
          <p>Login is not available until Supabase is configured for this deployment.</p>
          <div className="auth-message error" role="alert">{configurationError}</div>
          <p className="auth-help">In Cloudflare Workers Builds, add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> as build variables, then redeploy. Never use a Supabase service-role key in this app.</p>
        </section>
      </main>
    )
  }

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="auth-title">
        <div className="auth-brand"><span className="brand-mark">S</span><span>SROL</span></div>
        <span className="eyebrow">YOUR LIFE. YOUR GOALS. YOUR RHYTHM.</span>
        <h1 id="auth-title">{mode === 'sign-up' ? 'Create your account' : 'Welcome back'}</h1>
        <p>{mode === 'sign-up' ? 'Create an account to keep your tasks with you.' : 'Sign in to continue to your tasks.'}</p>

        <form className="auth-form" onSubmit={submit}>
          {mode === 'sign-up' && (
            <label>
              Your name
              <span className="auth-input"><UserRound size={17} /><input autoComplete="name" maxLength={80} onChange={(event) => setDisplayName(event.target.value)} placeholder="Enter your name" required value={displayName} /></span>
            </label>
          )}
          <label>
            Email
            <span className="auth-input"><Mail size={17} /><input autoComplete="email" onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" required type="email" value={email} /></span>
          </label>
          <label>
            Password
            <span className="auth-input"><LockKeyhole size={17} /><input autoComplete={mode === 'sign-up' ? 'new-password' : 'current-password'} minLength={8} onChange={(event) => setPassword(event.target.value)} placeholder="At least 8 characters" required type="password" value={password} /></span>
          </label>

          {errorMessage && <div className="auth-message error" role="alert">{errorMessage}</div>}
          {successMessage && <div className="auth-message success" role="status">{successMessage}</div>}

          <button className="auth-submit" disabled={busy} type="submit">
            {busy ? <LoaderCircle className="auth-spinner" size={18} /> : <ArrowRight size={18} />}
            {busy ? 'Please wait…' : mode === 'sign-up' ? 'Create account' : 'Sign in'}
          </button>
        </form>

        <p className="auth-switch">
          {mode === 'sign-up' ? 'Already have an account?' : 'New to SROL?'}
          <button onClick={() => changeMode(mode === 'sign-up' ? 'sign-in' : 'sign-up')} type="button">
            {mode === 'sign-up' ? 'Sign in' : 'Create account'}
          </button>
        </p>
      </section>
    </main>
  )
}
