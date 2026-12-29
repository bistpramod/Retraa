import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { ArrowRight, Eye, EyeOff } from 'lucide-react'
import { useStore } from '../context/Store'
import { api } from '../services/api'

export function Protected({ children, admin }) {
  const { user } = useStore()
  const location = useLocation()
  if (user === undefined) return null
  if (!user) return <Navigate to="/login" state={{ from: location.pathname + location.search }} replace />
  if (admin && user.role !== 'admin') return <Navigate to="/" replace />
  return children
}

export function Auth({ register = false }) {
  const { setUser, user } = useStore()
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const { state } = useLocation()
  if (user) return <Navigate to={state?.from || (user.role === 'admin' ? '/admin' : '/')} replace />
  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    const body = Object.fromEntries(new FormData(e.currentTarget))
    try {
      const account = await api(register ? '/auth/register' : '/auth/login', 'POST', body)
      setUser(account)
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }
  return (
    <section className="panel auth">
      <img width="47" alt="" src="/images/mark.svg" />
      <h1>{register ? 'Join Retraa' : 'Welcome back'}</h1>
      <p>{register ? 'One account to buy and sell gaming gear.' : 'Log in to your Retraa account.'}</p>
      <form className="fields" onSubmit={submit}>
        {register && (
          <label>
            Full name
            <input name="full_name" autoComplete="name" required minLength={2} maxLength={80} />
          </label>
        )}
        <label>
          Email
          <input type="email" autoComplete="email" name="email" required placeholder="you@example.com" />
        </label>
        <label>
          Password
          <div className="password">
            <input
              required
              type={show ? 'text' : 'password'}
              name="password"
              minLength={8}
              placeholder={register ? 'At least 8 characters' : ''}
              autoComplete={register ? 'new-password' : 'current-password'}
            />
            <button
              type="button"
              aria-label={show ? 'Hide password' : 'Show password'}
              onClick={() => setShow(!show)}
            >
              {show ? <EyeOff /> : <Eye />}
            </button>
          </div>
        </label>
        {register && (
          <label>
            Confirm password
            <input
              type={show ? 'text' : 'password'}
              autoComplete="new-password"
              name="confirm_password"
              required
              minLength={8}
            />
          </label>
        )}
        {error && (
          <div role="alert" className="error">
            {error}
          </div>
        )}
        <button className="btn" disabled={busy}>
          {register ? 'Create account' : 'Log in'} <ArrowRight />
        </button>
      </form>
      {register ? (
        <>
          Already a member?{' '}
          <Link className="purple" to="/login" state={state}>
            Log in
          </Link>
        </>
      ) : (
        <>
          New here?{' '}
          <Link className="purple" to="/register" state={state}>
            Sign up
          </Link>
        </>
      )}
    </section>
  )
}
