
import { useState } from 'react'
import {
  ArrowRight,
  BriefcaseBusiness,
  CalendarDays,
  ChartNoAxesCombined
} from 'lucide-react'

import { supabase } from '../lib/supabase'

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleLogin(event) {
    event.preventDefault()

    setLoading(true)
    setError('')

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password
      })

      if (error) throw error

    } catch (error) {
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="shortlist-login">

      {/* LEFT SIDE */}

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

          {/* DECORATIVE DASHBOARD PREVIEW */}

          <div
            className="login-illustration"
            aria-hidden="true"
          >

            <div className="login-preview-back" />

            <div className="login-preview-card">

              <div className="login-preview-header">
                <span>MY WORKSPACE</span>
                <span className="login-preview-star">✳</span>
              </div>

              <div className="login-preview-row">

                <div className="login-preview-icon lilac">
                  <BriefcaseBusiness size={22} />
                </div>

                <div>
                  <h3>Applications</h3>
                  <div className="login-preview-line" />
                </div>

              </div>

              <div className="login-preview-row">

                <div className="login-preview-icon butter">
                  <CalendarDays size={22} />
                </div>

                <div>
                  <h3>Interviews</h3>
                  <div className="login-preview-line short" />
                </div>

              </div>

              <div className="login-preview-row">

                <div className="login-preview-icon pistachio">
                  <ChartNoAxesCombined size={22} />
                </div>

                <div>
                  <h3>Analytics</h3>
                  <div className="login-preview-line" />
                </div>

              </div>

            </div>

          </div>

        </div>

        <div className="shortlist-login-footer">
          © {new Date().getFullYear()} Shortlist
        </div>

      </section>

      {/* RIGHT SIDE */}

      <section className="shortlist-login-form-section">

        <div className="shortlist-login-form-wrapper">

          <h2>Welcome back.</h2>

          <p className="shortlist-login-subtitle">
            Sign in to your workspace.
          </p>

          <form
            className="shortlist-login-form"
            onSubmit={handleLogin}
          >

            <label>
              Email address

              <input
                type="email"
                value={email}
                onChange={event =>
                  setEmail(event.target.value)
                }
                placeholder="you@email.com"
                autoComplete="email"
                required
              />
            </label>

            <label>
              Password

              <input
                type="password"
                value={password}
                onChange={event =>
                  setPassword(event.target.value)
                }
                placeholder="Enter your password"
                autoComplete="current-password"
                required
              />
            </label>

            {error && (
              <p className="error-message" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="shortlist-signin-button"
              disabled={loading}
            >
              {loading ? 'Signing in...' : 'Sign in'}

              {!loading && <ArrowRight size={19} />}
            </button>

          </form>

        </div>

      </section>

    </div>
  )
}

export default Login
