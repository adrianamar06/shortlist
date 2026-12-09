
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

function createDemoApplications() {
  const dateDaysFromNow = days => {
    const date = new Date()
    date.setDate(date.getDate() + days)
    return date.toISOString().slice(0, 10)
  }

  return [
    {
      id: 'demo-1',
      company: 'Northstar Labs',
      position: 'Product Design Intern',
      location: 'New York, NY',
      status: 'Interview',
      applied_date: dateDaysFromNow(-18),
      created_at: `${dateDaysFromNow(-18)}T12:00:00.000Z`,
      employment_type: 'Internship',
      work_mode: 'Hybrid',
      salary: '$32–38 / hour',
      deadline: '',
      eligibility: 'Needs confirmation',
      skills: ['Figma', 'Prototyping', 'User research'],
      notes: '',
      job_description: '',
      ai_analysis: null
    },
    {
      id: 'demo-2',
      company: 'Juniper Creative',
      position: 'UX Research Co-op',
      location: 'Boston, MA',
      status: 'Applied',
      applied_date: dateDaysFromNow(-12),
      created_at: `${dateDaysFromNow(-12)}T12:00:00.000Z`,
      employment_type: 'Co-op',
      work_mode: 'On-site',
      salary: '$28 / hour',
      deadline: '',
      eligibility: 'CPT/OPT accepted',
      skills: ['Interviews', 'Research', 'Synthesis'],
      notes: '',
      job_description: '',
      ai_analysis: null
    },
    {
      id: 'demo-3',
      company: 'Brightside Health',
      position: 'Software Engineering Intern',
      location: 'Remote',
      status: 'Assessment',
      applied_date: dateDaysFromNow(-8),
      created_at: `${dateDaysFromNow(-8)}T12:00:00.000Z`,
      employment_type: 'Internship',
      work_mode: 'Remote',
      salary: '$35 / hour',
      deadline: '',
      eligibility: 'Unknown',
      skills: ['React', 'TypeScript', 'APIs'],
      notes: '',
      job_description: '',
      ai_analysis: null
    },
    {
      id: 'demo-4',
      company: 'Fieldwork Studio',
      position: 'Visual Design Intern',
      location: 'Chicago, IL',
      status: 'Saved',
      applied_date: null,
      created_at: `${dateDaysFromNow(-4)}T12:00:00.000Z`,
      employment_type: 'Internship',
      work_mode: 'Hybrid',
      salary: '$24 / hour',
      deadline: dateDaysFromNow(14),
      eligibility: 'Unknown',
      skills: ['Illustrator', 'Brand design', 'Figma'],
      notes: '',
      job_description: '',
      ai_analysis: null
    },
    {
      id: 'demo-5',
      company: 'Morrow Analytics',
      position: 'Data Product Intern',
      location: 'Austin, TX',
      status: 'Offer',
      applied_date: dateDaysFromNow(-35),
      created_at: `${dateDaysFromNow(-35)}T12:00:00.000Z`,
      employment_type: 'Internship',
      work_mode: 'On-site',
      salary: '$30 / hour',
      deadline: '',
      eligibility: 'Sponsorship available',
      skills: ['SQL', 'Python', 'Data visualization'],
      notes: '',
      job_description: '',
      ai_analysis: null
    }
  ]
}

function Dashboard({ demo = false, onExitDemo, onCreateAccount }) {
  const [page, setPage] = useState('Overview')
  const [applications, setApplications] = useState(
    () => demo ? createDemoApplications() : []
  )
  const [loading, setLoading] = useState(!demo)
  const [error, setError] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    if (demo) return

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
  }, [demo])

  function navigate(name) {
    setPage(name)
    setMenuOpen(false)
  }

  const visibleNavigation = demo
    ? navigation.filter(item =>
        ['Overview', 'Applications'].includes(item.name)
      )
    : navigation

  return (
    <div className="app">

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

          {visibleNavigation.map(({ name, icon: Icon }) => (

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
          onClick={() => demo ? onExitDemo?.() : supabase.auth.signOut()}
        >
          <LogOut size={18} />
          {demo ? 'Exit demo' : 'Sign out'}
        </button>

      </aside>

      <main className="main-content">

        {demo && (
          <div className="demo-banner">
            <p><strong>Demo workspace</strong> · Sample data only; changes are disabled.</p>
            <button type="button" onClick={onCreateAccount}>
              Create an account
            </button>
          </div>
        )}

        <header className="topbar">

          <button
            className="mobile-menu"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
          >
            <Menu />
          </button>

        </header>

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
            readOnly={demo}
          />

        ) : page === 'Applications' ? (

          <Applications
            applications={applications}
            setApplications={setApplications}
            readOnly={demo}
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

export default function App() {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)
  const [authError, setAuthError] = useState('')
  const [demoMode, setDemoMode] = useState(false)
  const [startAtSignup, setStartAtSignup] = useState(false)
  const [passwordRecovery, setPasswordRecovery] = useState(false)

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
      (event, session) => {
        if (event === 'PASSWORD_RECOVERY') {
          setPasswordRecovery(true)
        } else if (event === 'SIGNED_OUT') {
          setPasswordRecovery(false)
        } else if (event === 'SIGNED_IN') {
          setStartAtSignup(false)
        }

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

  if (passwordRecovery) {
    return (
      <Login
        passwordRecovery
        onPasswordUpdated={() => setPasswordRecovery(false)}
      />
    )
  }

  if (session) {
    return <Dashboard key={session.user.id} />
  }

  if (demoMode) {
    return (
      <Dashboard
        demo
        onExitDemo={() => setDemoMode(false)}
        onCreateAccount={() => {
          setDemoMode(false)
          setStartAtSignup(true)
        }}
      />
    )
  }

  return (
    <Login
      initialMode={startAtSignup ? 'signup' : 'signin'}
      onTryDemo={() => setDemoMode(true)}
    />
  )
}
