import { useState } from 'react'
import {
  ArrowRight,
  BriefcaseBusiness,
  CalendarDays,
  LayoutDashboard
} from 'lucide-react'

import { supabase } from '../lib/supabase'

function Login({
  onTryDemo,
  initialMode = 'signin',
  passwordRecovery = false,
  onPasswordUpdated
}) {
  const [mode, setMode] = useState(
    passwordRecovery ? 'reset' : initialMode
  )
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  function changeMode(nextMode) {
    setMode(nextMode)
    setPassword('')
    setConfirmPassword('')
    setError('')
    setNotice('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setLoading(true)
    setError('')
    setNotice('')

    try {
      const activeMode = passwordRecovery ? 'reset' : mode

      if (activeMode === 'signin') {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password
        })

        if (error) throw error
      } else if (activeMode === 'signup') {
        if (password.length < 6) {
          throw new Error('Your password must be at least 6 characters.')
        }

        if (password !== confirmPassword) {
          throw new Error('Your passwords do not match.')
        }

        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: window.location.origin
          }
        })

        if (error) throw error

        if (!data.session) {
          setNotice('Check your email for a confirmation link to finish creating your account.')
        }
      } else if (activeMode === 'forgot') {
        const { error } = await supabase.auth.resetPasswordForEmail(
          email.trim(),
          { redirectTo: window.location.origin }
        )

        if (error) throw error

        setNotice('If an account exists for that email, you’ll receive a password reset link shortly.')
      } else if (activeMode === 'reset') {
        if (password.length < 6) {
          throw new Error('Your password must be at least 6 characters.')
        }

        if (password !== confirmPassword) {
          throw new Error('Your passwords do not match.')
        }

        const { error } = await supabase.auth.updateUser({ password })

        if (error) throw error

        onPasswordUpdated?.()
      }
    } catch (submitError) {
      setError(submitError.message)
    } finally {
      setLoading(false)
    }
  }

  const titles = {
    signin: 'Welcome back.',
    signup: 'Create your account.',
    forgot: 'Reset your password.',
    reset: 'Choose a new password.'
  }

  const subtitles = {
    signin: 'Sign in to your workspace.',
    signup: 'Start organizing your next move.',
    forgot: 'We’ll email you a link to reset it.',
    reset: 'Choose a new password for your account.'
  }

  const activeMode = passwordRecovery ? 'reset' : mode

  return (
    <div className="shortlist-login">
      <section className="shortlist-login-art">
        <div className="shortlist-login-brand">
          shortlist<span>.</span>
        </div>

        <div className="shortlist-login-intro">
          <h1>
            Make your
            <br />
            next move.
          </h1>

          <p>
            Your applications, interviews and connections.
            All in one place.
          </p>

          <div className="login-illustration" aria-hidden="true">
            <div className="login-preview-back" />

            <div className="login-preview-card">
              <div className="login-preview-row">
                <div className="login-preview-icon lilac">
                  <BriefcaseBusiness size={22} />
                </div>
                <div><h3>Applications</h3></div>
              </div>

              <div className="login-preview-row">
                <div className="login-preview-icon butter">
                  <CalendarDays size={22} />
                </div>
                <div><h3>Interviews</h3></div>
              </div>

              <div className="login-preview-row">
                <div className="login-preview-icon pistachio">
                  <LayoutDashboard size={22} />
                </div>
                <div><h3>Overview</h3></div>
              </div>
            </div>
          </div>
        </div>

        <div className="shortlist-login-footer">
          © {new Date().getFullYear()} Shortlist
        </div>
      </section>

      <section className="shortlist-login-form-section">
        <div className="shortlist-login-form-wrapper">
          <h2>{titles[activeMode]}</h2>
          <p className="shortlist-login-subtitle">{subtitles[activeMode]}</p>

          <form className="shortlist-login-form" onSubmit={handleSubmit}>
            {activeMode !== 'reset' && (
              <label>
                Email address
                <input
                  type="email"
                  value={email}
                  onChange={event => setEmail(event.target.value)}
                  placeholder="you@email.com"
                  autoComplete="email"
                  required
                />
              </label>
            )}

            {(activeMode === 'signin' || activeMode === 'signup' || activeMode === 'reset') && (
              <label>
                Password
                <input
                  type="password"
                  value={password}
                  onChange={event => setPassword(event.target.value)}
                  placeholder={activeMode === 'signin' ? 'Enter your password' : 'At least 6 characters'}
                  autoComplete={activeMode === 'signin' ? 'current-password' : 'new-password'}
                  minLength={activeMode === 'signin' ? undefined : 6}
                  required
                />
              </label>
            )}

            {(activeMode === 'signup' || activeMode === 'reset') && (
              <label>
                Confirm password
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={event => setConfirmPassword(event.target.value)}
                  placeholder="Enter your password again"
                  autoComplete="new-password"
                  minLength={6}
                  required
                />
              </label>
            )}

            {error && (
              <p className="error-message" role="alert">{error}</p>
            )}

            {notice && (
              <p className="success-message" role="status">{notice}</p>
            )}

            <button
              type="submit"
              className="shortlist-signin-button"
              disabled={loading}
            >
              {loading
                ? 'Please wait...'
                : activeMode === 'signin'
                  ? 'Sign in'
                  : activeMode === 'signup'
                    ? 'Create account'
                    : activeMode === 'forgot'
                      ? 'Send reset link'
                      : 'Update password'}
              {!loading && <ArrowRight size={19} />}
            </button>
          </form>

          <div className="login-actions">
            {activeMode === 'signin' && (
              <>
                <button
                  type="button"
                  className="login-text-button"
                  onClick={() => changeMode('forgot')}
                >
                  Forgot password?
                </button>
                <p>
                  New to Shortlist?{' '}
                  <button
                    type="button"
                    className="login-text-button"
                    onClick={() => changeMode('signup')}
                  >
                    Create an account
                  </button>
                </p>
                <button
                  type="button"
                  className="demo-button"
                  onClick={onTryDemo}
                >
                  Explore the demo
                  <ArrowRight size={17} />
                </button>
              </>
            )}

            {activeMode === 'signup' && (
              <p>
                Already have an account?{' '}
                <button
                  type="button"
                  className="login-text-button"
                  onClick={() => changeMode('signin')}
                >
                  Sign in
                </button>
              </p>
            )}

            {(activeMode === 'forgot' || (activeMode === 'reset' && !passwordRecovery)) && (
              <button
                type="button"
                className="login-text-button"
                onClick={() => changeMode('signin')}
              >
                Back to sign in
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}

export default Login
