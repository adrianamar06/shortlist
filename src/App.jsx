
import { useEffect, useState } from 'react'

import {
  LayoutDashboard,
  BriefcaseBusiness,
  ScanText,
  CalendarDays,
  Users,
  ChartNoAxesCombined,
  Plus,
  ArrowUpRight,
  LogOut,
  Menu,
  X,
  Bookmark,
  Send,
  MessageCircle,
  Trophy
} from 'lucide-react'

import { supabase } from './lib/supabase'

import Login from './components/Login'
import Applications from './components/Applications'
import JobAnalyzer from './components/JobAnalyzer'
import Analytics from './components/Analytics'
import Interviews from './components/Interviews'
import Networking from './components/Networking'

import './App.css'

// SIDEBAR NAVIGATION

const navigation = [
  { name: 'Overview', icon: LayoutDashboard },
  { name: 'Applications', icon: BriefcaseBusiness },
  { name: 'Job analyzer', icon: ScanText },
  { name: 'Interviews', icon: CalendarDays },
  { name: 'Networking', icon: Users },
  { name: 'Analytics', icon: ChartNoAxesCombined }
]

// STATISTICS CARD

function StatCard({
  label,
  value,
  color,
  icon: Icon,
  description
}) {
  return (
    <div className={`stat-card ${color}`}>

      <div className="stat-top">
        <span>{label}</span>
        <Icon size={21} />
      </div>

      <h2>{value}</h2>

      <p>{description}</p>

    </div>
  )
}

// STATUS BADGE

function StatusBadge({ status }) {
  return (
    <span
      className={`status-badge status-${status.toLowerCase()}`}
    >
      {status}
    </span>
  )
}

// MAIN DASHBOARD

function Dashboard() {
  const [page, setPage] = useState('Overview')
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)

  // FETCH APPLICATIONS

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

  // DASHBOARD STATISTICS

  const saved = applications.filter(
    app => app.status === 'Saved'
  ).length

  const active = applications.filter(
    app => ['Applied', 'Assessment', 'Interview']
      .includes(app.status)
  ).length

  const interviews = applications.filter(
    app => app.status === 'Interview'
  ).length

  const offers = applications.filter(
    app => app.status === 'Offer'
  ).length

  // UPCOMING APPLICATION DEADLINES

  const now = new Date()

  const today = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0')
  ].join('-')

  const deadlines = applications
    .filter(app =>
      app.deadline &&
      app.deadline >= today &&
      app.status === 'Saved'
    )
    .sort((a, b) =>
      a.deadline.localeCompare(b.deadline)
    )

  // NAVIGATION

  function navigate(name) {
    setPage(name)
    setMenuOpen(false)
  }

  // FORMAT DATES

  function formatDate(date) {
    return new Date(date + 'T00:00:00')
      .toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric'
      })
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

        <p className="nav-label">WORKSPACE</p>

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

        <div className="sidebar-note">

          <span className="note-star">✳</span>

          <h3>Good things take applying.</h3>

          <p>One application at a time.</p>

        </div>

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

          <span>Workspace / {page}</span>

          <div className="profile-avatar">S</div>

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

          <>

            {/* OVERVIEW HEADER */}

            <section className="page-heading">

              <div>

                <p className="eyebrow">
                  THE CAREER EDIT — 01
                </p>

                <h1>What's next for you?</h1>

                <p className="subtitle">
                  Big ambitions. Small steps.
                  Let's get you there.
                </p>

              </div>

              <button
                className="primary-button"
                onClick={() => navigate('Applications')}
              >
                <Plus size={18} />
                Add application
              </button>

            </section>

            {/* HERO BANNER */}

            <section className="hero-banner">

              <div className="hero-content">

                <span className="hero-tag">
                  SUMMER 2027
                </span>

                <h2>
                  Your next chapter
                  <br />
                  starts here.
                </h2>

                <p>
                  A little progress every day adds up.
                  Keep showing up for yourself.
                </p>

                <button
                  className="hero-button"
                  onClick={() => navigate('Applications')}
                >
                  Explore applications
                  <ArrowUpRight size={17} />
                </button>

              </div>

              <div className="hero-art">

                <div className="paper paper-back" />

                <div className="paper paper-front">

                  <span>THE PLAN</span>

                  <h3>
                    Dream big.
                    <br />
                    Apply bigger.
                  </h3>

                  <div className="paper-line" />

                  <div className="paper-line short" />

                  <span className="paper-star">✳</span>

                </div>

              </div>

            </section>

            {/* STATISTICS */}

            <section className="stats-section">

              <div className="section-heading">

                <h2>The numbers.</h2>

                <span>
                  {applications.length} tracked opportunities
                </span>

              </div>

              <div className="stats-grid">

                <StatCard
                  label="Saved"
                  value={saved}
                  color="lilac"
                  icon={Bookmark}
                  description="On your radar"
                />

                <StatCard
                  label="In progress"
                  value={active}
                  color="butter"
                  icon={Send}
                  description="Active applications"
                />

                <StatCard
                  label="Interview stage"
                  value={interviews}
                  color="papaya"
                  icon={MessageCircle}
                  description="Getting closer"
                />

                <StatCard
                  label="Offers"
                  value={offers}
                  color="pistachio"
                  icon={Trophy}
                  description="Worth celebrating"
                />

              </div>

            </section>

            {/* RECENT APPLICATIONS AND DEADLINES */}

            <div className="bottom-grid">

              <section className="panel">

                <div className="section-heading">

                  <h2>Recent applications.</h2>

                  <button
                    className="text-button"
                    onClick={() => navigate('Applications')}
                  >
                    View all
                    <ArrowUpRight size={16} />
                  </button>

                </div>

                {applications.slice(0, 5).map((app, index) => (

                  <div
                    className="application-row"
                    key={app.id}
                  >

                    <div
                      className={`company-avatar ${
                        [
                          'lilac',
                          'butter',
                          'papaya',
                          'pistachio'
                        ][index % 4]
                      }`}
                    >
                      {app.company.charAt(0).toUpperCase()}
                    </div>

                    <div className="application-info">

                      <h3>{app.company}</h3>

                      <p>{app.position}</p>

                    </div>

                    <StatusBadge status={app.status} />

                  </div>

                ))}

                {!applications.length && (
                  <p>No applications yet.</p>
                )}

              </section>

              <div className="right-panels">

                {/* UPCOMING DEADLINES */}

                <section className="panel deadline-panel">

                  <h2>Coming up.</h2>

                  {deadlines.slice(0, 3).map(app => (

                    <div
                      className="deadline-row"
                      key={app.id}
                    >

                      <div className="date-box">
                        {formatDate(app.deadline)}
                      </div>

                      <div>

                        <h3>{app.company}</h3>

                        <p>Application deadline</p>

                      </div>

                    </div>

                  ))}

                  {!deadlines.length && (
                    <p>No upcoming deadlines.</p>
                  )}

                </section>

                {/* JOB ANALYZER */}

                <section className="analyzer-panel">

                  <span className="feature-label">
                    THE SMART STUFF
                  </span>

                  <ScanText size={30} />

                  <h2>Read between the lines.</h2>

                  <p>
                    Understand job descriptions
                    before you apply.
                  </p>

                  <button
                    className="primary-button"
                    onClick={() => navigate('Job analyzer')}
                  >
                    Analyze a job
                    <ArrowUpRight size={17} />
                  </button>

                </section>

              </div>

            </div>

          </>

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

        ) : page === 'Analytics' ? (

          <Analytics
            applications={applications}
          />

        ) : null}

        {/* FOOTER */}

        <footer className="main-footer">
          Shortlist. — Good things take applying.
        </footer>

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
