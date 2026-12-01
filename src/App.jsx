
import { useEffect, useState } from 'react'

import {
  LayoutDashboard,
  BriefcaseBusiness,
  ScanText,
  CalendarDays,
  Users,
  LogOut,
  Menu,
  X
} from 'lucide-react'

import { supabase } from './lib/supabase'

import Login from './components/Login'
import Applications from './components/Applications'
import JobAnalyzer from './components/JobAnalyzer'
import Overview from './components/Overview'
import Interviews from './components/Interviews'
import Networking from './components/Networking'

import './App.css'

const navigation = [
  { name: 'Overview', icon: LayoutDashboard },
  { name: 'Applications', icon: BriefcaseBusiness },
  { name: 'Job analyzer', icon: ScanText },
  { name: 'Interviews', icon: CalendarDays },
  { name: 'Networking', icon: Users }
]

function Dashboard() {
  const [page, setPage] = useState('Overview')
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    async function fetchApplications() {
      const { data, error } = await supabase
        .from('applications')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) {
        setError(error.message)
      } else {
        setApplications(data || [])
      }

      setLoading(false)
    }

    fetchApplications()
  }, [])

  function navigate(name) {
    setPage(name)
    setMenuOpen(false)
  }

  return (
    <div className="app">

      {/* SIDEBAR */}

      <aside className={`sidebar ${menuOpen ? 'open' : ''}`}>

        <div className="brand">

          <h1>
            shortlist<span>.</span>
          </h1>

          <p>Make your next move.</p>

        </div>

        <button
          className="close-menu"
          onClick={() => setMenuOpen(false)}
          aria-label="Close menu"
        >
          <X />
        </button>

        <nav className="navigation">

          {navigation.map(({ name, icon: Icon }) => (

            <button
              key={name}
              className={`nav-item ${page === name ? 'active' : ''}`}
              onClick={() => navigate(name)}
            >
              <Icon size={19} />
              {name}
            </button>

          ))}

        </nav>

        <button
          className="logout-button"
          onClick={() => supabase.auth.signOut()}
        >
          <LogOut size={18} />
          Sign out
        </button>

      </aside>

      {/* MAIN CONTENT */}

      <main className="main-content">

        {/* TOPBAR */}

        <header className="topbar">

          <button
            className="mobile-menu"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
          >
            <Menu />
          </button>

        </header>

        {/* PAGE CONTENT */}

        {loading ? (

          <p className="loading-message">
            Loading your applications...
          </p>

        ) : error ? (

          <p className="error-message">
            {error}
          </p>

        ) : page === 'Overview' ? (

          <Overview
            applications={applications}
            onNavigate={navigate}
          />

        ) : page === 'Applications' ? (

          <Applications
            applications={applications}
            setApplications={setApplications}
          />

        ) : page === 'Job analyzer' ? (

          <JobAnalyzer
            setApplications={setApplications}
          />

        ) : page === 'Interviews' ? (

          <Interviews
            applications={applications}
          />

        ) : page === 'Networking' ? (

          <Networking
            applications={applications}
          />

        ) : null}

      </main>

    </div>
  )
}

// AUTHENTICATION

export default function App() {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)
  const [authError, setAuthError] = useState('')

  useEffect(() => {

    // CHECK EXISTING SESSION

    supabase.auth.getSession().then(({ data, error }) => {

      if (error) {
        setAuthError(error.message)
      }

      setSession(data.session)
      setLoading(false)

    })

    // LISTEN FOR LOGIN AND LOGOUT

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session)
        setLoading(false)
      }
    )

    return () => subscription.unsubscribe()

  }, [])

  if (loading) {
    return (
      <div className="auth-loading">
        Loading Shortlist...
      </div>
    )
  }

  if (authError) {
    return (
      <p className="error-message">
        {authError}
      </p>
    )
  }

  if (!session) {
    return <Login />
  }

  return <Dashboard key={session.user.id} />
}
