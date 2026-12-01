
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

import {
  BriefcaseBusiness,
  Send,
  MessageCircle,
  Trophy,
  TrendingUp,
  ShieldCheck,
  Code2
} from 'lucide-react'

const statusColors = {
  Saved: '#c8b8f4',
  Applied: '#f7d96c',
  Assessment: '#9cbde1',
  Interview: '#f47750',
  Offer: '#bbd5a3',
  Rejected: '#dfa4a4',
  Withdrawn: '#d5d0c9'
}

function Analytics({ applications = [] }) {

  // SUMMARY STATISTICS

  const total = applications.length

  const active = applications.filter(app =>
    ['Applied', 'Assessment', 'Interview'].includes(app.status)
  ).length

  const interviews = applications.filter(
    app => app.status === 'Interview'
  ).length

  const offers = applications.filter(
    app => app.status === 'Offer'
  ).length

  const stats = [
    {
      label: 'Total opportunities',
      value: total,
      color: 'lilac',
      icon: BriefcaseBusiness,
      description: 'Tracked opportunities'
    },
    {
      label: 'In progress',
      value: active,
      color: 'butter',
      icon: Send,
      description: 'Active applications'
    },
    {
      label: 'Interview stage',
      value: interviews,
      color: 'papaya',
      icon: MessageCircle,
      description: 'Getting closer'
    },
    {
      label: 'Offers',
      value: offers,
      color: 'pistachio',
      icon: Trophy,
      description: 'Worth celebrating'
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

  const unknownAuthorization = authorizationData
    .filter(item =>
      ['Unknown', 'Needs confirmation'].includes(item.name)
    )
    .reduce((sum, item) => sum + item.value, 0)

  // CHART STYLING

  const tooltipStyle = {
    backgroundColor: '#fff9f0',
    border: '1px solid #262321',
    borderRadius: '6px',
    fontSize: '12px'
  }

  return (
    <div className="analytics-page">

      {/* PAGE HEADER */}

      <section className="page-heading">
        <div>
          <p className="eyebrow">
            THE CAREER EDIT — ANALYTICS
          </p>

          <h1>Progress looks good on you.</h1>

          <p className="subtitle">
            Your career journey, in numbers.
          </p>
        </div>
      </section>

      {/* SUMMARY CARDS */}

      <section className="stats-section">

        <div className="stats-grid">
          {stats.map(stat => {
            const Icon = stat.icon

            return (
              <div
                key={stat.label}
                className={`stat-card ${stat.color}`}
              >
                <div className="stat-top">
                  <span>{stat.label}</span>
                  <Icon size={18} />
                </div>

                <h2>{stat.value}</h2>
                <p>{stat.description}</p>
              </div>
            )
          })}
        </div>

      </section>

      <div className="analytics-grid">

        {/* STATUS DISTRIBUTION */}

        <section className="panel analytics-panel">

          <div className="analytics-panel-heading">
            <div>
              <p className="eyebrow">01 — THE BREAKDOWN</p>
              <h2>Where you stand.</h2>
              <p>Current application stages.</p>
            </div>

            <BriefcaseBusiness size={20} />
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
                      stroke="#262321"
                      strokeWidth={1}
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

                <div className="donut-center">
                  <strong>{total}</strong>
                  <span>Opportunities</span>
                </div>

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
            <div>
              <p className="eyebrow">02 — THE MOMENTUM</p>
              <h2>Consistency is key.</h2>
              <p>Applications submitted in the last six months.</p>
            </div>

            <TrendingUp size={20} />
          </div>

          {hasMonthlyData ? (
            <div className="analytics-bar-chart">

              <ResponsiveContainer width="100%" height={220}>

                <BarChart data={monthlyData}>

                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#ded8ce"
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
                    stroke="#262321"
                    strokeWidth={1}
                    radius={[4, 4, 0, 0]}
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

          <div className="analytics-note butter">
            <TrendingUp size={16} />
            <p>Small steps add up. Keep showing up.</p>
          </div>

        </section>

        {/* SKILLS BREAKDOWN */}

        <section className="panel analytics-panel">

          <div className="analytics-panel-heading">
            <div>
              <p className="eyebrow">03 — THE SKILL SET</p>
              <h2>Skills in demand.</h2>
              <p>Top six skills across your opportunities.</p>
            </div>

            <Code2 size={20} />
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

          {skillData.length > 0 && (
            <div className="analytics-note pistachio">

              <Code2 size={16} />

              <p>
                <strong>{skillData[0].name}</strong> is your
                most frequently recorded skill.
              </p>

            </div>
          )}

        </section>

        {/* WORK AUTHORIZATION */}

        <section className="panel analytics-panel">

          <div className="analytics-panel-heading">
            <div>
              <p className="eyebrow">04 — THE FINE PRINT</p>
              <h2>Work authorization.</h2>
              <p>Recorded employment requirements.</p>
            </div>

            <ShieldCheck size={20} />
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

          {unknownAuthorization > 0 && (
            <div className="analytics-note lilac">

              <ShieldCheck size={16} />

              <p>
                <strong>{unknownAuthorization}</strong> opportunities
                need authorization confirmation.
              </p>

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

export default Analytics
