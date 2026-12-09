
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts'

import { Plus } from 'lucide-react'

const statusColors = {
  Saved: '#c8b8f4',
  Applied: '#f7d96c',
  Assessment: '#9cbde1',
  Interview: '#f47750',
  Offer: '#bbd5a3',
  Rejected: '#dfa4a4',
  Withdrawn: '#d5d0c9'
}

function Overview({
  applications = [],
  onNavigate,
  readOnly = false
}) {

  // SUMMARY STATISTICS

  const total = applications.length

  const submitted = applications.filter(app =>
    ['Applied', 'Assessment'].includes(app.status)
  ).length

  const interviews = applications.filter(
    app => app.status === 'Interview'
  ).length

  const offers = applications.filter(
    app => app.status === 'Offer'
  ).length

  const stats = [
    {
      label: 'Total applications',
      value: total,
      color: 'lilac',
    },
    {
      label: 'Submitted',
      value: submitted,
      color: 'butter',
    },
    {
      label: 'Interviews',
      value: interviews,
      color: 'papaya',
    },
    {
      label: 'Offers',
      value: offers,
      color: 'pistachio',
    }
  ]

  // STATUS DISTRIBUTION

  const statusData = Object.entries(statusColors)
    .map(([status, color]) => ({
      name: status,
      value: applications.filter(
        app => app.status === status
      ).length,
      color
    }))
    .filter(item => item.value > 0)

  // MONTHLY APPLICATION ACTIVITY

  const monthlyData = Array.from(
    { length: 6 },
    (_, index) => {
      const now = new Date()

      const date = new Date(
        now.getFullYear(),
        now.getMonth() - (5 - index),
        1
      )

      const monthKey =
        `${date.getFullYear()}-${String(
          date.getMonth() + 1
        ).padStart(2, '0')}`

      return {
        month: date.toLocaleDateString('en-US', {
          month: 'short',
          year: '2-digit'
        }),

        applications: applications.filter(
          app => app.applied_date?.startsWith(monthKey)
        ).length
      }
    }
  )

  const hasMonthlyData = monthlyData.some(
    item => item.applications > 0
  )

  // MOST COMMON SKILLS

  const skillCounts = new Map()

  applications.forEach(app => {
    const uniqueSkills = new Map()

    const skills = app.skills || []

    skills.forEach(skill => {
      const name = skill.trim()

      if (name) {
        uniqueSkills.set(name.toLowerCase(), name)
      }
    })

    uniqueSkills.forEach((name, key) => {
      const existing = skillCounts.get(key)

      skillCounts.set(key, {
        name: existing?.name || name,
        count: (existing?.count || 0) + 1
      })
    })
  })

  const skillData = Array.from(skillCounts.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 6)

  const maxSkillCount = skillData[0]?.count || 1

  // WORK AUTHORIZATION

  const authorizationCategories = [
    {
      name: 'CPT/OPT accepted',
      color: '#bbd5a3'
    },
    {
      name: 'Sponsorship available',
      color: '#c8b8f4'
    },
    {
      name: 'Needs confirmation',
      color: '#f7d96c'
    },
    {
      name: 'Restrictions stated',
      color: '#f47750'
    },
    {
      name: 'Unknown',
      color: '#d5d0c9'
    }
  ]

  const authorizationData = authorizationCategories.map(
    category => ({
      ...category,

      value: applications.filter(app =>
        (app.eligibility || 'Unknown') === category.name
      ).length
    })
  )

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
    .sort((a, b) => a.deadline.localeCompare(b.deadline))

  const recentApplications = applications.slice(0, 5)

  const tooltipStyle = {
    backgroundColor: '#fff9f0',
    border: '1px solid #ded8ce',
    borderRadius: '4px',
    fontSize: '12px'
  }

  function formatDate(date) {
    return new Date(date + 'T00:00:00')
      .toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric'
      })
  }

  return (
    <div className="overview-page">

      <section className="page-heading">
        <div>
          <h1>Overview</h1>
        </div>

        {!readOnly && (
          <button
            className="primary-button"
            onClick={() => onNavigate?.('Applications')}
          >
            <Plus size={17} />
            Add application
          </button>
        )}
      </section>

      <section className="stats-section">
        <div className="section-heading">
          <h2>Application summary</h2>
        </div>

        <div className="stats-grid">
          {stats.map(stat => (
            <div
              key={stat.label}
              className={`stat-card ${stat.color}`}
            >
              <div className="stat-top">
                <span>{stat.label}</span>
              </div>

              <h2>{stat.value}</h2>
            </div>
          ))}
        </div>
      </section>

      <div className="overview-priority-grid">
        <section className="panel overview-priority-panel">
          <div className="section-heading">
            <h2>Upcoming deadlines</h2>
            <button
              className="text-button"
              onClick={() => onNavigate?.('Applications')}
            >
              View applications
            </button>
          </div>

          {deadlines.length ? (
            deadlines.slice(0, 4).map(app => (
              <div className="deadline-row" key={app.id}>
                <time className="date-box" dateTime={app.deadline}>
                  {formatDate(app.deadline)}
                </time>
                <div>
                  <h3>{app.company}</h3>
                  <p>{app.position}</p>
                </div>
              </div>
            ))
          ) : (
            <p className="overview-empty">No upcoming deadlines.</p>
          )}
        </section>

        <section className="panel overview-priority-panel">
          <div className="section-heading">
            <h2>Recent applications</h2>
            <button
              className="text-button"
              onClick={() => onNavigate?.('Applications')}
            >
              View all
            </button>
          </div>

          {recentApplications.length ? (
            recentApplications.map(app => (
              <div className="application-row" key={app.id}>
                <div className="application-info">
                  <h3>{app.company}</h3>
                  <p>{app.position}</p>
                </div>
                <span
                  className={`status-badge status-${app.status.toLowerCase()}`}
                >
                  {app.status}
                </span>
              </div>
            ))
          ) : (
            <p className="overview-empty">No applications yet.</p>
          )}
        </section>
      </div>

      <div className="overview-grid">

        {/* STATUS DISTRIBUTION */}

        <section className="panel analytics-panel">

          <div className="analytics-panel-heading">
            <h2>Application status</h2>
          </div>

          {total > 0 ? (
            <>
              <div className="analytics-donut">

                <ResponsiveContainer width="100%" height={190}>
                  <PieChart>

                    <Pie
                      data={statusData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={53}
                      outerRadius={82}
                      paddingAngle={3}
                      stroke="var(--cream)"
                      strokeWidth={2}
                    >
                      {statusData.map(item => (
                        <Cell
                          key={item.name}
                          fill={item.color}
                        />
                      ))}
                    </Pie>

                    <Tooltip contentStyle={tooltipStyle} />

                  </PieChart>
                </ResponsiveContainer>

              </div>

              <div className="analytics-legend">
                {statusData.map(item => (
                  <div
                    className="analytics-legend-row"
                    key={item.name}
                  >
                    <span
                      className="legend-dot"
                      style={{ backgroundColor: item.color }}
                    />

                    <span>{item.name}</span>

                    <strong>{item.value}</strong>

                    <span className="legend-percentage">
                      {Math.round(item.value / total * 100)}%
                    </span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="analytics-empty">
              No applications yet.
            </div>
          )}

        </section>

        {/* MONTHLY ACTIVITY */}

        <section className="panel analytics-panel">

          <div className="analytics-panel-heading">
            <h2>Applications by month</h2>
          </div>

          {hasMonthlyData ? (
            <div className="analytics-bar-chart">

              <ResponsiveContainer width="100%" height={220}>

                <BarChart data={monthlyData}>

                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#e9e3da"
                  />

                  <XAxis
                    dataKey="month"
                    tick={{ fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    width={25}
                  />

                  <Tooltip
                    contentStyle={tooltipStyle}
                    cursor={{ fill: '#fff9f0' }}
                  />

                  <Bar
                    dataKey="applications"
                    name="Applications"
                    fill="#c8b8f4"
                    radius={[3, 3, 0, 0]}
                    maxBarSize={36}
                  />

                </BarChart>

              </ResponsiveContainer>

            </div>
          ) : (
            <div className="analytics-empty">
              Add submission dates to track your activity.
            </div>
          )}

        </section>

        {/* SKILLS BREAKDOWN */}

        <section className="panel analytics-panel">

          <div className="analytics-panel-heading">
            <h2>Common skills</h2>
          </div>

          {skillData.length > 0 ? (
            <div className="skill-breakdown">

              {skillData.map(skill => (
                <div
                  className="skill-breakdown-row"
                  key={skill.name}
                >

                  <div className="skill-breakdown-label">
                    <span>{skill.name}</span>

                    <strong>
                      {skill.count}
                      {' '}
                      {skill.count === 1 ? 'job' : 'jobs'}
                    </strong>
                  </div>

                  <div className="analytics-progress-track">

                    <div
                      className="analytics-progress-fill"
                      style={{
                        width:
                          `${skill.count / maxSkillCount * 100}%`,
                        backgroundColor: '#bbd5a3'
                      }}
                    />

                  </div>

                </div>
              ))}

            </div>
          ) : (
            <div className="analytics-empty">
              No skills recorded yet.
            </div>
          )}

        </section>

        {/* WORK AUTHORIZATION */}

        <section className="panel analytics-panel">

          <div className="analytics-panel-heading">
            <h2>Work authorization</h2>
          </div>

          {total > 0 ? (
            <div className="authorization-breakdown">

              {authorizationData.map(item => (
                <div
                  className="authorization-breakdown-row"
                  key={item.name}
                >

                  <div className="skill-breakdown-label">

                    <span>{item.name}</span>

                    <strong>
                      {item.value}
                      {' · '}
                      {Math.round(item.value / total * 100)}%
                    </strong>

                  </div>

                  <div className="analytics-progress-track">

                    <div
                      className="analytics-progress-fill"
                      style={{
                        width: `${item.value / total * 100}%`,
                        backgroundColor: item.color
                      }}
                    />

                  </div>

                </div>
              ))}

            </div>
          ) : (
            <div className="analytics-empty">
              No authorization data recorded yet.
            </div>
          )}

          <p className="analytics-disclaimer">
            Recorded requirements do not determine personal eligibility.
          </p>

        </section>

      </div>

    </div>
  )
}

export default Overview
